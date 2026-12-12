const express = require('express');
const {createNotificaiton, createBulkNotifications, ListNotifications, getNotification, cancelNotification, syncCreate} = require('../controllers/notificationController');
const userMMiddleware = require('../middleware/userMiddleware');

const notificationRouter = express.Router();

notificationRouter.post("/create", userMMiddleware, createNotificaiton);
notificationRouter.post("/bulk", userMMiddleware, createBulkNotifications);
notificationRouter.post("/:id/cancel", userMMiddleware, cancelNotification);
notificationRouter.get("/", userMMiddleware,  ListNotifications);
notificationRouter.get("/:id", userMMiddleware, getNotification);
notificationRouter.post("/create/sync", userMMiddleware, syncCreate);

module.exports = notificationRouter;