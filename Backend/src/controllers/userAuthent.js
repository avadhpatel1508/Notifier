const bcrypt = require("bcryptjs");
const User = require("../models/User");
const validate = require("../utils/validate");
const {
    createSession, getRequestToken, revokeSession, verifyToken,
    sessionSeconds, tokenCookieOptions, sessionUnavailable,
} = require("../services/sessionService");

function publicUser(user) {
    return { id: user._id, name: user.name, emailId: user.emailId };
}

const register = async (req, res) => {
    const error = validate(req.body);
    if (error) {
        return res.status(400).json({ success: false, message: error });
    }

    const { name, emailId, password } = req.body;
    try {
        const existingUser = await User.findOne({ emailId: emailId.trim() });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "Email already registered." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = publicUser(await User.create({ name, emailId, password: hashedPassword }));

        return res.status(201).json({ success: true, message: "User registered successfully", user, data: user });
    } catch (error) {
        if (error.code === 11000 && error.keyPattern?.emailId) {
            return res.status(409).json({ success: false, message: "Email already registered." });
        }
        if (error.code === 11000 && error.keyPattern?.name) {
            return res.status(503).json({ success: false, message: "Registration is awaiting a database update." });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ success: false, message: error.message });
        }

        return res.status(500).json({ success: false, message: "Could not create the account." });
    }
};

const login = async (req, res) => {
    const { emailId, password } = req.body || {};
    if (typeof emailId !== "string" || typeof password !== "string") {
        return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    try {
        const account = await User.findOne({ emailId: emailId.trim() });
        if (!account || !await bcrypt.compare(password, account.password)) {
            return res.status(401).json({ success: false, message: "Invalid credentials." });
        }

        let token;
        try {
            token = await createSession(account);
        } catch {
            return sessionUnavailable(res);
        }

        const user = publicUser(account);
        res.cookie("token", token, { ...tokenCookieOptions, maxAge: sessionSeconds * 1000 });
        return res.status(200).json({ success: true, message: "User logged in successfully", token, user, data: user });
    } catch {
        return res.status(500).json({ success: false, message: "Could not sign in." });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        return res.status(200).json({ success: true, user, data: user });
    } catch {
        return res.status(500).json({ success: false, message: "Could not load the account." });
    }
};

const logout = async (req, res) => {
    const token = getRequestToken(req);
    let decoded;
    if (token) {
        try {
            decoded = verifyToken(token);
        } catch {
            // An absent, invalid, or expired session can always be cleared.
        }
    }

    if (decoded) {
        try {
            await revokeSession(decoded.id, token);
        } catch {
            return sessionUnavailable(res);
        }
    }

    res.clearCookie("token", tokenCookieOptions);
    return res.status(204).end();
};

module.exports = { register, login, logout, getMe };
