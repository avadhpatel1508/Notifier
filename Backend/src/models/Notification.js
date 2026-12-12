const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    recipient: {
        type: String,
        required: true,
        trim: true,
    },

    channel: {
        type: String,
        enum: ["console", "email"],
        default: "console",
    },

    title: {
        type: String,
        required: true,
    },

    message: {
        type: String,
        required: true,
    },

    status: {
        type: String,
        enum: ["pending", "scheduled", "queued", "processing", "sent", "failed", "cancelled", "delivery_unknown"],
        default: "queued",
    },

    scheduledFor: Date,
    nextAttemptAt: Date,
    processingStartedAt: Date,

    attempts: {
        type: Number,
        default: 0,
    }
}, { timestamps: true });

notificationSchema.index({ status: 1, nextAttemptAt: 1, scheduledFor: 1 });
notificationSchema.index({ status: 1, processingStartedAt: 1 });
notificationSchema.index({ user: 1, createdAt: -1, _id: -1 });
notificationSchema.index({ user: 1, status: 1, createdAt: -1, _id: -1 });
notificationSchema.index({ user: 1, status: 1, scheduledFor: 1, _id: 1 });

module.exports =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);