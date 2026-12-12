function startNotificationWorker() {
    const { DelayedError, Worker } = require("bullmq");
    const connection = require("../config/redis");
    const Notification = require("../models/Notification");
    const ProviderFactory = require("../providers/ProviderFactory");
    const startNotificationOutbox = require("../services/notificationQueueService");

    const worker = new Worker(
        "notificationQueue",
        async (job, token) => {
            const { notificationId, expectedAttempts } = job.data;
            const current = await Notification.findById(notificationId).select("status scheduledFor nextAttemptAt attempts");
            if (!current || !["queued", "scheduled"].includes(current.status)) return;

            const previousAttempts = current.attempts ?? 0;
            if (expectedAttempts !== undefined && expectedAttempts !== previousAttempts) return;

            const due = current.nextAttemptAt ?? current.scheduledFor;
            if (due && due.getTime() > Date.now()) {
                // Legacy BullMQ jobs may still exist from before the outbox.
                await job.moveToDelayed(due.getTime(), token);
                throw new DelayedError();
            }

            const attempts = previousAttempts + 1;
            const notification = await Notification.findOneAndUpdate(
                {
                    _id: notificationId,
                    status: current.status,
                    attempts: previousAttempts === 0 ? { $in: [0, null] } : previousAttempts,
                },
                {
                    $set: { status: "processing", processingStartedAt: new Date(), attempts },
                    $unset: { nextAttemptAt: "" },
                },
                { returnDocument: "after" }
            );
            if (!notification) return;

            const claim = { _id: notification._id, status: "processing", attempts };
            const clearClaim = { processingStartedAt: "" };
            try {
                const provider = ProviderFactory.getProvider(notification.channel);
                await provider.send(notification);
            } catch (error) {
                const code = error.responseCode;
                const rejected = Number.isInteger(code) && code >= 400 && code < 600;
                const retry = rejected && code < 500 && attempts < 3;
                const update = {
                    status: retry ? "queued" : rejected ? "failed" : "delivery_unknown",
                };
                if (retry) {
                    update.nextAttemptAt = new Date(Date.now() + 5000 * 2 ** (attempts - 1));
                }

                await Notification.updateOne(claim, { $set: update, $unset: clearClaim });
                console.error(`Delivery attempt ${attempts} for ${notification._id} ended as ${update.status}`, error.code || "");
                return;
            }

            await Notification.updateOne(claim, { $set: { status: "sent" }, $unset: clearClaim });
        },
        { connection }
    );

    worker.once("ready", () => console.log("Notification worker ready"));
    worker.on("failed", (job, error) => {
        console.error(`Job ${job?.id ?? "unknown"} failed:`, error.message);
    });
    worker.on("error", (error) => console.error("Notification worker error:", error.message));
    startNotificationOutbox(worker);
    return worker;
}

module.exports = startNotificationWorker;

if (require.main === module) {
    const path = require("path");
    require("dotenv").config({ path: path.join(__dirname, "../../.env") });

    const connectDB = require("../config/db");
    connectDB().then(() => startNotificationWorker()).catch((error) => {
        console.error("Could not start notification worker:", error.message);
        process.exitCode = 1;
    });
}
