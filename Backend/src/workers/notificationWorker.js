const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const db = require("../config/db");

(async () => {
    await db();

    const { Worker } = require("bullmq");
    const connection = require("../config/redis");
    const Notification = require("../models/Notification");
    const ProviderFactory = require("../providers/ProviderFactory");

    const worker = new Worker(
        "notificationQueue",
        async (job) => {
            const notification = await Notification.findById(job.data.notificationId);

            if (!notification) {
                throw new Error("Invalid notification");
            }

            if (notification.status === "sent") {
                return;
            }

            const attempt = job.attemptsMade + 1;
            notification.attempts = Math.max(notification.attempts ?? 0, attempt);
            notification.status = "processing";
            await notification.save();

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

    worker.on("completed", (job) => {
        console.log(`Job ${job.id} completed`);
    });

    worker.on("failed", (job, error) => {
        console.error(`Job ${job?.id ?? "unknown"} failed:`, error.message);
    });

    worker.on("error", (error) => {
        console.error("Notification worker error:", error.message);
    });
})();
