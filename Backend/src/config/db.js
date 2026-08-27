const mongoose = require("mongoose");

const connectDB = async () => {
    try{
        if (!process.env.MONGO_URL) {
            throw new Error('MONGO_URL environment variable is not defined');
        }
        await mongoose.connect(process.env.MONGO_URL);

        console.log("MongoDB connected successfully");
    } 
    catch(err){
        console.error("MongoDB connection failed:", err.message);
        process.exit(1);
    }
};

module.exports = connectDB;