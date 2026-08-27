const mongoose = require('mongoose')
const bcrypt = require('bcrypt')

const userSchema=new  mongoose.Schema({
    name:{
        type:String,
        minLength:4,
        maxLength:15,
        required: true,
        unique: true,
        trim: true
    },
    emailId:{
        type:String,
        required: true,
        unique: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password:{
        type:String,
        required: true,
        trim: true
    }
});

userSchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

const User= mongoose.model('User', userSchema);

module.exports = User;
