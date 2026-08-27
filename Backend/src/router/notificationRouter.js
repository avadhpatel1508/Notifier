const express = require('express');
const {createNotification, ListNotifications, getNotification, syncCreate} = require('../controllers/notificationController');
const userMMiddleware = require('../middleware/userMiddleware');

const notificationRouter = express.Router();

notificationRouter.post("/create", userMMiddleware, createNotification);
notificationRouter.get("/", userMMiddleware,  ListNotifications);
notificationRouter.get("/:id", userMMiddleware, getNotification);
notificationRouter.post("/create/sync", userMMiddleware, syncCreate);

module.exports = notificationRouter;