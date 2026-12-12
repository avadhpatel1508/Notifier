const Notification = require("../models/Notification");
const { isObjectIdOrHexString } = require("mongoose");
const { isISO8601 } = require("validator");
const { addNotificationJob, addScheduledNotificationJobs } = require("../services/notificationQueueService");
const transporter = require("../config/mail"); 

function parseSchedule(value) {
    if (value === undefined) return undefined;
    if (typeof value !== "string" ||
        !/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value) ||
        !isISO8601(value, { strict: true, strictSeparator: true })) {
        return null;
    }
    const date = new Date(value);
    return date.getTime() > Date.now() ? date : null;
}

async function enqueueScheduled(notifications, scheduledFor) {
    let timeout;
    try {
        // Redis can keep an enqueue pending during a disconnect.
        const deadline = new Promise((_, reject) => {
            timeout = setTimeout(() => reject(new Error("Queue response timed out")), 10_000);
        });
        await Promise.race([addScheduledNotificationJobs(notifications, scheduledFor), deadline]);
        return true;
    } catch (error) {
        console.error("Could not enqueue scheduled notifications:", error.message);
        await Notification.updateMany(
            { _id: { $in: notifications.map(({ _id }) => _id) }, status: "scheduled" },
            { $set: { status: "failed" } }
        );
        return false;
    } finally {
        clearTimeout(timeout);
    }
}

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

        const scheduledFor = parseSchedule(req.body.scheduledFor);
        if (scheduledFor === null) {
            return res.status(400).json({ success: false, message: "Choose a future date and time with a timezone." });
        }

        const notification = await Notification.create({
            user: id,
            recipient,
            channel,
            title,
            message,
            status: scheduledFor ? "scheduled" : "queued",
            scheduledFor,
            attempts: 0
        });
        if (scheduledFor) {
            if (!await enqueueScheduled([notification], scheduledFor)) {
                return res.status(503).json({ success: false, message: "The schedule could not be confirmed. Check the notification archive." });
            }
        } else {
            await addNotificationJob(notification._id);
        }
        return res.status(201).json({
            success: true,
            message: scheduledFor ? "Notification scheduled." : "Notification queued successfully.",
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

        const scheduledFor = parseSchedule(req.body.scheduledFor);
        if (scheduledFor === null) {
            return res.status(400).json({ success: false, message: "Choose a future date and time with a timezone." });
        }

        const notifications = await Notification.insertMany(
            uniqueRecipients.map((recipient) => ({
                user: id,
                recipient,
                channel,
                title,
                message,
                status: scheduledFor ? "scheduled" : "queued",
                scheduledFor,
                attempts: 0
            }))
        );

        if (scheduledFor) {
            if (!await enqueueScheduled(notifications, scheduledFor)) {
                return res.status(503).json({ success: false, message: "The schedule could not be confirmed. Check the notification archive." });
            }
        } else {
            await Promise.all(notifications.map((notification) => addNotificationJob(notification._id)));
        }

        return res.status(201).json({
            success: true,
            count: notifications.length,
            message: `${notifications.length} notification${notifications.length === 1 ? "" : "s"} ${scheduledFor ? "scheduled" : "queued successfully"}.`,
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

const cancelNotification = async (req, res) => {
    const { id } = req.params;
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ success: false, message: "Invalid notification ID." });
    }

    const owner = { _id: id, user: req.user.id };

    try {
        const cancelled = await Notification.findOneAndUpdate(
            { ...owner, status: "scheduled" },
            { $set: { status: "cancelled" } },
            { returnDocument: "after" }
        );
        if (cancelled) {
            return res.json({ success: true, notification: cancelled });
        }

        const notification = await Notification.findOne(owner);
        if (!notification) {
            return res.status(404).json({ success: false, message: "Notification not found." });
        }
        if (notification.status === "cancelled") {
            return res.json({ success: true, notification });
        }

        return res.status(409).json({
            success: false,
            message: "Only notifications still waiting to dispatch can be cancelled.",
            notification,
        });
    } catch (error) {
        console.error("Could not cancel notification:", error.message);
        return res.status(500).json({ success: false, message: "Could not cancel the notification." });
    }
};

const syncCreate = async (req, res) => {
    if (req.body?.scheduledFor !== undefined) {
        return res.status(400).json({ success: false, message: "Use the queue to schedule a notification." });
    }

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



module.exports = {createNotificaiton, createBulkNotifications, ListNotifications, getNotification, cancelNotification, syncCreate};