"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
// lib/email.ts
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = __importDefault(require("../config/config"));
async function sendEmail({ to, subject, text, }) {
    const transporter = nodemailer_1.default.createTransport({
        service: 'Gmail',
        auth: {
            user: config_1.default.email_user,
            pass: config_1.default.email_password,
        },
    });
    await transporter.sendMail({
        from: `"MRK247" <${config_1.default.email_user}>`,
        to,
        subject,
        text,
    });
}
