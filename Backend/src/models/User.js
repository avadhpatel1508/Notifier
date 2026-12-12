const mongoose = require("mongoose");
const { NAME_MIN_LENGTH, NAME_MAX_LENGTH, validNameLength } = require("../utils/userNameRules");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        validate: {
            validator: validNameLength,
            message: `Name must be between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH} characters.`,
        },
    },
    emailId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
});

module.exports = mongoose.model("User", userSchema);
