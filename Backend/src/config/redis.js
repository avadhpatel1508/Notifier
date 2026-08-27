const IORedis = require("ioredis");

const requiredEnvVars = ['REDIS_HOST', 'REDIS_PORT', 'REDIS_PASS'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
    throw new Error(`Missing required Redis environment variables: ${missingVars.join(', ')}`);
}

const connection = new IORedis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    username: process.env.REDIS_USERNAME || "default",
    password: process.env.REDIS_PASS,
    maxRetriesPerRequest: null,
});

connection.on("connect", ()=>{
    console.log("Redis connected");
})
connection.on("error", (err) => {
    console.log("Redis Error:", err.message);
});

module.exports = connection;