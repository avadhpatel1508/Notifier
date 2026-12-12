const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = require("./src/app");
const connectDB = require("./src/config/db");
const startNotificationWorker = require("./src/workers/notificationWorker");
const PORT = process.env.PORT || 3000;

(async () => {
    await connectDB();

    if (process.env.RUN_NOTIFICATION_WORKER !== "false") {
        startNotificationWorker();
    }

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
})();