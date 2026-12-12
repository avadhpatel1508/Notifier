const notificationQueue = require("../queues/notificationQueue");

const deliveryOptions = {
    attempts: 3,
    backoff: {
        type: "exponential",
        delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
};

const addNotificationJob = (notificationId) => {
    return notificationQueue.add("send-notification", { notificationId }, deliveryOptions);
};

const addScheduledNotificationJobs = (notifications, scheduledFor) => {
    const timestamp = Date.now();
    return notificationQueue.addBulk(notifications.map(({ _id }) => ({
        name: "send-notification",
        data: { notificationId: _id },
        opts: {
            ...deliveryOptions,
            jobId: _id.toString(),
            timestamp,
            delay: Math.max(0, scheduledFor.getTime() - timestamp),
        },
    })));
};

module.exports = { addNotificationJob, addScheduledNotificationJobs };
