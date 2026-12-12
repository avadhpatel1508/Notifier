const { createHash, randomUUID } = require("node:crypto");
const jwt = require("jsonwebtoken");
const redis = require("../config/redis");

const sessionClient = redis.duplicate({
    lazyConnect: false,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    commandTimeout: 5000,
});
sessionClient.on("error", (error) => console.error("Session Redis error:", error.code || error.name));

const sessionSeconds = 7 * 24 * 60 * 60;
const tokenCookieOptions = { httpOnly: true, secure: process.env.COOKIE_SECURE === "true", sameSite: "lax", path: "/" };

const sessionKey = (id) => `token:${id}`;
const digest = (token) => createHash("sha256").update(token).digest("hex");

function getRequestToken(req) {
    const authorization = req.headers.authorization;
    return authorization?.match(/^Bearer (.+)$/i)?.[1] || req.cookies?.token;
}

function verifyToken(token) {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof decoded.id !== "string") throw new Error("Invalid session");
    return decoded;
}

async function createSession(user) {
    const token = jwt.sign(
        { id: String(user._id), emailId: user.emailId },
        process.env.JWT_SECRET,
        { expiresIn: sessionSeconds, jwtid: randomUUID() }
    );
    await sessionClient.set(sessionKey(user._id), digest(token), "EX", sessionSeconds);
    return token;
}

async function isCurrentSession(id, token) {
    const stored = await sessionClient.get(sessionKey(id));
    // Sessions issued before hashed storage remain valid until expiry or logout.
    return stored === digest(token) || stored === token;
}

function revokeSession(id, token) {
    return sessionClient.eval(
        `local stored = redis.call("GET", KEYS[1])
         if stored == ARGV[1] or stored == ARGV[2] then
           return redis.call("DEL", KEYS[1])
         end
         return 0`,
        1, sessionKey(id), digest(token), token
    );
}

const sessionUnavailable = (res) => res.status(503).json({
    success: false,
    message: "The session service is temporarily unavailable. Please try again.",
});

module.exports = {
    createSession, getRequestToken, isCurrentSession, revokeSession, verifyToken,
    sessionSeconds, tokenCookieOptions, sessionUnavailable,
};
