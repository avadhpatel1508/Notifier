const Notification = require("../models/Notification");
const notificationQueue = require("../queues/notificationQueue");
const redis = require("../config/redis");

const outboxIntervalMs = 2_000;
const deliveryLeaseMs = 15 * 60_000;

async function dispatchPendingNotifications() {
    const now = new Date();
    const stale = new Date(now.getTime() - deliveryLeaseMs);
    // A stopped worker may already have submitted its message to SMTP.
    await Notification.updateMany(
        {
            status: "processing",
            $or: [
                { processingStartedAt: { $lte: stale } },
                { processingStartedAt: null, updatedAt: { $lte: stale } },
            ],
        },
        {
            $set: { status: "delivery_unknown" },
            $unset: { processingStartedAt: "" },
        }
    );

    if (redis.status !== "ready") return;

    const pending = await Notification.find({
        status: { $in: ["queued", "scheduled"] },
        $or: [
            { nextAttemptAt: { $lte: now } },
            { nextAttemptAt: null, scheduledFor: { $lte: now } },
            { nextAttemptAt: null, scheduledFor: null },
        ],
    })
        .sort({ nextAttemptAt: 1, scheduledFor: 1, _id: 1 })
        .limit(50)
        .select("_id attempts")
        .lean();

    if (!pending.length) return;

    await notificationQueue.addBulk(pending.map(({ _id, attempts = 0 }) => ({
        name: "send-notification",
        data: { notificationId: _id.toString(), expectedAttempts: attempts },
        opts: {
            jobId: `${_id}-${attempts}`,
            removeOnComplete: true,
            removeOnFail: true,
        },
    })));
}

function startNotificationOutbox(worker) {
    let stopped = false;
    let timer;

    async function poll() {
        try {
            await dispatchPendingNotifications();
        } catch (error) {
            console.error("Notification outbox scan failed:", error.message);
        } finally {
            if (!stopped) {
                timer = setTimeout(poll, outboxIntervalMs);
                timer.unref();
            }
        }
    }

    worker.once("closing", () => {
        stopped = true;
        clearTimeout(timer);
    });
    poll();
}

module.exports = startNotificationOutbox;
