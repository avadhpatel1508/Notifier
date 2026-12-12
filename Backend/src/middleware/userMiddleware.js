const { getRequestToken, verifyToken, isCurrentSession, sessionUnavailable } = require("../services/sessionService");

const userMiddleware = async (req, res, next) => {
    const token = getRequestToken(req);
    if (!token) {
        return res.status(401).json({ success: false, message: "Access denied. Token missing." });
    }

    let decoded;
    try {
        decoded = verifyToken(token);
    } catch {
        return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }

    let current;
    try {
        current = await isCurrentSession(decoded.id, token);
    } catch {
        return sessionUnavailable(res);
    }

    if (!current) {
        return res.status(401).json({ success: false, message: "Session expired. Please login again." });
    }

    req.user = decoded;
    next();
};

module.exports = userMiddleware;
