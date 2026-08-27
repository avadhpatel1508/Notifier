const notificationQueue = require("../queues/notificationQueue");

const addNotificationJob = async (notificationId) => {
    console.log("Adding Job:", notificationId);

    try {
        const job = await notificationQueue.add(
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

        console.log("Job Created:", job.id);
        try {
            const counts = await notificationQueue.getJobCounts();
            console.log(counts);
        } catch (countsError) {
            console.error("Failed to retrieve job counts:", countsError);
        }
    } catch (error) {
        console.error("Failed to add notification job:", notificationId, error);
        throw error;
    }
};

module.exports = { addNotificationJob };