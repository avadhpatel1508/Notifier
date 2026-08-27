const express = require("express");
const authRouter = require('./router/userAuth');
const notificationRouter = require('./router/notificationRouter');
const dashBoardRouter= require('./router/dashboardRoute');
const cookieParser = require("cookie-parser");

const app = express();
const cors = require("cors");

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
// Middlewares

app.use(cookieParser());
app.use((req, res, next) => {
    console.log("Content-Type:", req.headers["content-type"]);
    next();
});
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/dashboard" ,dashBoardRouter);
app.use("/api/notification", notificationRouter);




// Export app
module.exports = app;