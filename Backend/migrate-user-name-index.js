const path = require("node:path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

async function migrate() {
    await mongoose.connect(process.env.MONGO_URL);
    const users = mongoose.connection.collection("users");
    const indexes = await users.listIndexes().toArray().catch((error) => {
        if (error.code === 26) return []; // Uninitialized database.
        throw error;
    });

    const legacyIndex = indexes.find(({ key, name, unique }) =>
        name === "name_1" && unique === true && key.name === 1 && Object.keys(key).length === 1
    );

    if (!legacyIndex) {
        console.log("No legacy unique display-name index found.");
        return;
    }

    try {
        await users.dropIndex(legacyIndex.name);
        console.log("Removed the legacy unique display-name index.");
    } catch (error) {
        if (error.code !== 27) throw error; // Another migration already removed it.
    }
}

migrate().catch((error) => {
    console.error("Display-name index migration failed:", error.code || error.name);
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
