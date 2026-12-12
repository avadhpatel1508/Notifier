const IORedis = require("ioredis");

const redisOptions = {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    username: "default",
    password: process.env.REDIS_PASS,
};

if (process.env.REDIS_TLS === "true") {
    redisOptions.tls = { rejectUnauthorized: false };
}

const redisUrl = process.env.REDIS_URL;
const connectionOptions = {
    maxRetriesPerRequest: null,
    lazyConnect: true,
    enableOfflineQueue: true,
};

const connection = redisUrl
    ? new IORedis(redisUrl, connectionOptions)
    : new IORedis({ ...redisOptions, ...connectionOptions });

connection.on("ready", () => {
    console.log("Redis connected");
});

connection.on("error", (err) => {
    console.log("Redis Error:", err.message);
});

module.exports = connection;