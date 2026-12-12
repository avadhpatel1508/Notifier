const Notification = require("../models/Notification");
const { isObjectIdOrHexString } = require("mongoose");
const { isISO8601 } = require("validator");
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
            nextAttemptAt: scheduledFor ?? new Date(),
            attempts: 0
        });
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

        const nextAttemptAt = scheduledFor ?? new Date();
        const notifications = await Notification.insertMany(
            uniqueRecipients.map((recipient) => ({
                user: id,
                recipient,
                channel,
                title,
                message,
                status: scheduledFor ? "scheduled" : "queued",
                scheduledFor,
                nextAttemptAt,
                attempts: 0
            }))
        );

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
        const { id } = req.user;
        const { status = "all", search = "", page: requestedPage = "1" } = req.query;
        const pageSize = 25;
        const page = Number(requestedPage);
        const validStatuses = Notification.schema.path("status").enumValues;
        if (typeof requestedPage !== "string" || !/^\d+$/.test(requestedPage) ||
            !Number.isSafeInteger(page * pageSize) || page < 1 ||
            typeof search !== "string" || search.length > 100 ||
            (status !== "all" && !validStatuses.includes(status))) {
            return res.status(400).json({ success: false, message: "Invalid notification filters." });
        }

        const filter = { user: id };
        if (status !== "all") filter.status = status;
        const term = search.trim();
        if (term) {
            const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [{ title: pattern }, { recipient: pattern }, { message: pattern }];
        }

        const sort = status === "scheduled" ? { scheduledFor: 1, _id: 1 } : { createdAt: -1, _id: -1 };
        const records = await Notification.find(filter)
            .sort(sort)
            .skip((page - 1) * pageSize)
            .limit(pageSize + 1)
            .lean();
        const notifications = records.slice(0, pageSize);
        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications,
            page,
            hasMore: records.length > pageSize,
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