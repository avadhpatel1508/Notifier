const validator = require("validator");

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 50;
const validNameLength = (name) => validator.isLength(name, { min: NAME_MIN_LENGTH, max: NAME_MAX_LENGTH });

module.exports = { NAME_MIN_LENGTH, NAME_MAX_LENGTH, validNameLength };
