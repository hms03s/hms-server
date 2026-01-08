"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
exports.sendVerificationEmail = sendVerificationEmail;
const dotenv_1 = __importDefault(require("dotenv"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = __importDefault(require("../../config/config"));
const templete_1 = require("./templete");
dotenv_1.default.config();
class EmailService {
    /**
     * Send Email
     */
    static async sendEmail(to, subject, html, text) {
        try {
            const mailOptions = {
                from: `"Medixa Support" <${process.env.EMAIL_USER}>`,
                to,
                subject,
                html,
                text,
            };
            const info = await this.transporter.sendMail(mailOptions);
            console.log('📩 Email sent:', info.messageId);
            return {
                success: true,
                message: 'Email sent successfully',
                id: info.messageId,
            };
        }
        catch (error) {
            console.error('❌ Email sending failed:', error.message);
            return {
                success: false,
                message: 'Email sending failed',
                error: error.message,
            };
        }
    }
}
exports.EmailService = EmailService;
EmailService.transporter = nodemailer_1.default.createTransport({
    service: 'gmail',
    auth: {
        user: config_1.default.email_user,
        pass: config_1.default.email_password,
    },
});
async function sendVerificationEmail(email, name, token) {
    const link = `${config_1.default.client_url}/verify-email?token=${token}`;
    const template = templete_1.emailTemplates.verifyEmail(name, link);
    await EmailService.sendEmail(email, template.subject, template.html, template.text);
}
