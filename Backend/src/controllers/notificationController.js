require("dotenv").config();
const Notification = require("../models/Notification");
const { addNotificationJob } = require("../services/notificationQueueService");
const transporter = require("../config/mail"); 

const createNotificaiton = async (req, res) => {
    try {
        const {id}= req.user;
        const { recipient, channel, title, message } = req.body;

        if (!recipient || !channel || !title || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const notification = await Notification.create({
            user: id,
            recipient,
            channel,
            title,
            message,
            status: "queued",
            attempts: 0
        });
        await addNotificationJob(notification._id);
        return res.status(201).json({
            success: true,
            message: "Notification created and sent successfully.",
            notification
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const createBulkNotifications = async (req, res) => {
    try {
        const { id } = req.user;
        const { recipients, channel, title, message } = req.body;

        if (!Array.isArray(recipients) || recipients.length === 0 || !channel || !title || !message) {
            return res.status(400).json({
                success: false,
                message: "Recipients, channel, title, and message are required."
            });
        }

        const uniqueRecipients = [...new Set(
            recipients
                .filter((recipient) => typeof recipient === "string")
                .map((recipient) => recipient.trim())
                .filter(Boolean)
        )];

        if (uniqueRecipients.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one recipient is required."
            });
        }

        const notifications = await Notification.insertMany(
            uniqueRecipients.map((recipient) => ({
                user: id,
                recipient,
                channel,
                title,
                message,
                status: "queued",
                attempts: 0
            }))
        );

        await Promise.all(notifications.map((notification) => addNotificationJob(notification._id)));

        return res.status(201).json({
            success: true,
            count: notifications.length,
            message: `${notifications.length} notification${notifications.length === 1 ? "" : "s"} queued successfully.`,
            notifications
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


const ListNotifications = async (req, res) => {
    try {
        const {id} = req.user;
        const notifications = await Notification.find({
            user: id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

const getNotification = async (req, res) => {
    try {
        const {id} = req.user;
        const notification = await Notification.findOne({
            _id: req.params.id,
            user: id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            success: true,
            notification
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

// Your Nodemailer transporter

const syncCreate = async (req, res) => {
    try {
        const { id } = req.user;
        const { recipient, channel, title, message } = req.body;

        if (!recipient || !channel || !title || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const notification = await Notification.create({
            user: id,
            recipient,
            channel,
            title,
            message,
            status: "processing",
            attempts: 1
        });

        // Send email synchronously
        if (channel === "email") {
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: recipient,
                    subject: title,
                    text: message
                });

                notification.status = "sent";
            } catch (err) {
                notification.status = "failed";
                await notification.save();

                return res.status(500).json({
                    success: false,
                    message: "Failed to send email.",
                    error: err.message
                });
            }
        } else {
            notification.status = "failed";
            await notification.save();

            return res.status(400).json({
                success: false,
                message: "Unsupported notification channel."
            });
        }

        await notification.save();

        return res.status(201).json({
            success: true,
            message: "Notification sent successfully.",
            notification
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};



module.exports = {createNotificaiton, createBulkNotifications, ListNotifications, getNotification, syncCreate};