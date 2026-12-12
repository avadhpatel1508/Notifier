const express = require("express");
const authRouter = require('./router/userAuth');
const notificationRouter = require('./router/notificationRouter');
const dashBoardRouter= require('./router/dashboardRoute');
const cookieParser = require("cookie-parser");

const app = express();
const cors = require("cors");

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || false,
    credentials: true,
  })
);
// Middlewares

app.use(cookieParser());
app.use(express.json());
app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
app.use("/api/auth", authRouter);
app.use("/api/dashboard" ,dashBoardRouter);
app.use("/api/notification", notificationRouter);




// Export app
module.exports = app;