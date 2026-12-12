const Notification = require('../models/Notification')

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const activity = { user: userId };
    if (req.query.activity === "active") activity.status = { $in: ["queued", "processing"] };
    if (req.query.activity === "finished") activity.status = { $in: ["sent", "failed", "delivery_unknown"] };

    const [
      total,
      queued,
      processing,
      sent,
      failed,
      scheduled,
      cancelled,
      delivery_unknown,
      recentActivities,
    ] = await Promise.all([
      Notification.countDocuments({
        user: userId,
      }),

      Notification.countDocuments({
        user: userId,
        status: "queued",
      }),

      Notification.countDocuments({
        user: userId,
        status: "processing",
      }),

      Notification.countDocuments({
        user: userId,
        status: "sent",
      }),

      Notification.countDocuments({
        user: userId,
        status: "failed",
      }),

      Notification.countDocuments({ user: userId, status: "scheduled" }),
      Notification.countDocuments({ user: userId, status: "cancelled" }),

      Notification.countDocuments({ user: userId, status: "delivery_unknown" }),

      Notification.find(activity)
        .sort({ createdAt: -1, _id: -1 })
        .limit(5)
        .select("recipient channel title message status createdAt scheduledFor attempts")
        .lean(),
    ]);

    const successRate =
      total === 0 ? 0 : Number(((sent / total) * 100).toFixed(2));

    res.status(200).json({
      success: true,
      data: {
        stats: {
          total,
          queued,
          processing,
          sent,
          failed,
          scheduled,
          cancelled,
          delivery_unknown,
          successRate,
        },
        recentActivities,
      },
    });
  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard data.",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboard,
};