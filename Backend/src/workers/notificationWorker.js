function startNotificationWorker() {
    const { DelayedError, Worker } = require("bullmq");
    const connection = require("../config/redis");
    const Notification = require("../models/Notification");
    const ProviderFactory = require("../providers/ProviderFactory");

    const worker = new Worker(
        "notificationQueue",
        async (job, token) => {
            let notification = await Notification.findById(job.data.notificationId);

            if (!notification) {
                throw new Error("Invalid notification");
            }

            if (["sent", "cancelled", "failed"].includes(notification.status)) {
                return;
            }

            const attempt = job.attemptsMade + 1;
            if (notification.status === "scheduled") {
                const scheduledTime = notification.scheduledFor.getTime();
                if (scheduledTime > Date.now()) {
                    await job.moveToDelayed(scheduledTime, token);
                    throw new DelayedError();
                }

                // Cancellation and dispatch both claim the same scheduled status.
                notification = await Notification.findOneAndUpdate(
                    { _id: notification._id, status: "scheduled" },
                    { $set: { status: "processing", attempts: attempt } },
                    { returnDocument: "after" }
                );
                if (!notification) {
                    return;
                }
            } else {
                notification.attempts = Math.max(notification.attempts ?? 0, attempt);
                notification.status = "processing";
                await notification.save();
            }

            try {
                const provider = ProviderFactory.getProvider(notification.channel);
                await provider.send(notification);
            } catch (error) {
                notification.status = attempt < (job.opts.attempts ?? 1) ? "queued" : "failed";
                await notification.save();
                throw error;
            }

            notification.status = "sent";
            await notification.save();
        },
        { connection }
    );

    worker.once("ready", () => {
        console.log("Notification worker ready");
    });

    worker.on("completed", (job) => {
        console.log(`Job ${job.id} completed`);
    });

    worker.on("failed", (job, error) => {
        console.error(`Job ${job?.id ?? "unknown"} failed:`, error.message);
    });

    worker.on("error", (error) => {
        console.error("Notification worker error:", error.message);
    });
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
