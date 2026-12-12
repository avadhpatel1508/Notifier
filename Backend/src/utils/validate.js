const validator = require("validator");
const { NAME_MIN_LENGTH, NAME_MAX_LENGTH, validNameLength } = require("./userNameRules");

function validate(data) {
    const { name, emailId, password } = data || {};

    if ([name, emailId, password].some((value) => typeof value !== "string" || !value.trim())) {
        return "All fields are required.";
    }

    if (!validNameLength(name.trim())) {
        return `Name must be between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH} characters.`;
    }

    if (!validator.isEmail(emailId.trim())) {
        return "Invalid email address.";
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return "Password must be at most 72 bytes.";
    }

    if (!validator.isStrongPassword(password, {
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
    })) {
        return "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.";
    }

    return null;
}

module.exports = validate;
