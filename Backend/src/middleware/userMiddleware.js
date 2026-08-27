const jwt = require("jsonwebtoken");
const redisClient = require("../config/redis");

const userMiddleware = async (req, res, next) => {
  try {
    const cookieToken = req.cookies?.token;
    const headerToken = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null;
    const token = headerToken || cookieToken;

    if(!token){
      return res.status(401).json({
        success: false,
        message: "Access denied. Token missing.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (redisClient.status === "ready") {
      const savedToken = await redisClient.get(`token:${decoded.id}`);

      if(!savedToken || savedToken !== token){
        return res.status(401).json({
          success: false,
          message: "Session expired. Please login again.",
        });
      }
    }

    req.user = decoded;
    next();
  }
  catch(err){
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

module.exports = userMiddleware;