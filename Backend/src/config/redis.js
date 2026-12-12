const IORedis = require("ioredis");

const redisUrl = process.env.REDIS_URL;
const endpoint = redisUrl ? new URL(redisUrl) : null;
if (endpoint && !["redis:", "rediss:"].includes(endpoint.protocol)) {
    throw new Error("REDIS_URL must use redis:// or rediss://.");
}
const useTls = endpoint ? endpoint.protocol === "rediss:" : process.env.REDIS_TLS === "true";
const host = endpoint?.hostname || process.env.REDIS_HOST || "localhost";
const port = Number(process.env.REDIS_PORT || 6379);

if (!useTls && !["localhost", "127.0.0.1", "::1", "[::1]"].includes(host)) {
    if (process.env.REDIS_REQUIRE_TLS === "true") {
        throw new Error("Remote Redis must use a TLS endpoint.");
    }
    console.warn("Remote Redis is configured without TLS.");
}

const connectionOptions = {
    maxRetriesPerRequest: null,
    lazyConnect: true,
    enableOfflineQueue: true,
};

if (useTls) {
    const { isIP } = require("node:net");
    const ca = process.env.REDIS_CA_CERT?.replace(/\\n/g, "\n");
    connectionOptions.tls = { rejectUnauthorized: true };
    if (ca) connectionOptions.tls.ca = ca;
    if (!isIP(host) && !host.startsWith("[")) connectionOptions.tls.servername = host;
}

const connection = redisUrl
    ? new IORedis(connectionOptions, redisUrl)
    : new IORedis({
        host,
        port,
        username: "default",
        password: process.env.REDIS_PASS,
        ...connectionOptions,
    });

connection.on("ready", () => console.log("Redis connected"));
connection.on("error", (error) => console.error("Redis error:", error.code || error.name));

module.exports = connection;
