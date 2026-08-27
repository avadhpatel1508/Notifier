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

            console.log(`Email sent to ${notification.recipient}`);
        } catch (error) {
            console.error(`Failed to send email to ${notification.recipient}: ${error.message}`);
            throw error;
        }
    }
}

module.exports = EmailProvider;