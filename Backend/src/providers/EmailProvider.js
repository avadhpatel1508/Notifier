const nodemailer = require("nodemailer");

const transporter = require('../config/mail');

class EmailProvider {
    static async send(notification) {
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_FROM,
                to: notification.recipient,
                subject: notification.title,
                text: notification.message,
            });

            console.log('Email sent successfully');
        } catch (error) {
            console.error('Failed to send email:', error.message);
            throw error;
        }
    }
}

module.exports = EmailProvider;