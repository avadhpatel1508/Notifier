const IORedis = require("ioredis");

const redisOptions = {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    username: "default",
    password: process.env.REDIS_PASS,
    maxRetriesPerRequest: null,
    lazyConnect: true,
    enableOfflineQueue: true,
};

if (process.env.REDIS_TLS === "true") {
    redisOptions.tls = { rejectUnauthorized: false };
}

const connection = new IORedis(redisOptions);

connection.on("connect", () => {
    console.log("Redis connected");
});

connection.on("error", (err) => {
    console.log("Redis Error:", err.message);
});

module.exports = connection;