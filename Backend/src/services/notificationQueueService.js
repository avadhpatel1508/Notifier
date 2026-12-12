const notificationQueue = require("../queues/notificationQueue");

const addNotificationJob = (notificationId) => {
    return notificationQueue.add(
        "send-notification",
        { notificationId },
        {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
            removeOnComplete: true,
            removeOnFail: false,
        }
    );
};

module.exports = { addNotificationJob };
