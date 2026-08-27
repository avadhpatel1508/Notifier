const express = require("express");
const authRouter = require('./router/userAuth');
const notificationRouter = require('./router/notificationRouter');
const app = express();
const cors = require("cors");

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
// Middlewares
app.use(express.json());
app.use((req, res, next) => {
    console.log("Content-Type:", req.headers["content-type"]);
    next();
});
app.use("/api/auth", authRouter);
app.use("/api/notification", notificationRouter);




// Export app
module.exports = app;