"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
// src/app/modules/auth/service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const http_status_1 = __importDefault(require("http-status"));
const uuid_1 = require("uuid");
const config_1 = __importDefault(require("../../../config/config"));
const send_email_1 = require("../../../helper/email/send-email");
const templete_1 = require("../../../helper/email/templete");
const jwtHelper_1 = require("../../../helper/jwtHelper");
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const constant_1 = require("../user/constant");
// ---------------------- CONSTANTS ----------------------
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
// ---------------------- HELPERS ----------------------
const generateTokens = (user) => {
    const payload = { userId: user.id, email: user.email, role: user.role };
    return {
        accessToken: jwtHelper_1.jwtTokenHelper.accessToken(payload),
        refreshToken: jwtHelper_1.jwtTokenHelper.refreshToken(payload),
    };
};
// ---------------------- AUTH SERVICES ----------------------
// ............. register , verify email or resend verification email .................
const register = async (data) => {
    const { email, password, name, role } = data;
    // 1. Check for existing user
    const existingUser = await client_1.default.user.findUnique({
        where: { email },
        select: { id: true, emailVerified: true, name: true },
    });
    if (existingUser?.emailVerified) {
        throw new apiError_1.default(http_status_1.default.CONFLICT, 'Email already registered and verified.');
    }
    const emailVerifiedToken = (0, uuid_1.v4)();
    const emailVerifiedTokenExpires = new Date(Date.now() + 12 * 60 * 60 * 1000);
    // 2. Scenario: Re-verifying an unverified user
    if (existingUser && !existingUser.emailVerified) {
        const updatedUser = await client_1.default.user.update({
            where: { email },
            data: {
                emailVerifiedToken,
                emailVerifiedTokenExpires,
                name: name ?? existingUser.name,
            },
            select: constant_1.USER_SELECT,
        });
        await (0, send_email_1.sendVerificationEmail)(updatedUser.email, updatedUser.name, emailVerifiedToken);
        return updatedUser;
    }
    // 3. Scenario: New User Registration
    if (!PASSWORD_REGEX.test(password)) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid password format');
    }
    const hashedPassword = await bcrypt_1.default.hash(password, 12);
    // 4. Transaction: Atomic User + Profile Creation
    const newUser = await client_1.default.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                email,
                password: hashedPassword,
                name: name ?? '',
                emailVerifiedToken,
                emailVerifiedTokenExpires,
                role: role || 'PATIENT',
            },
            select: constant_1.USER_SELECT,
        });
        // Automatically create the specific profile based on role
        switch (user.role) {
            case 'CLINIC':
                await tx.clinic.create({ data: { userId: user.id } });
                break;
            case 'DOCTOR':
                await tx.doctor.create({
                    data: {
                        userId: user.id,
                        department: 'General', // Default required field from your schema
                    },
                });
                break;
            case 'PATIENT':
                await tx.patient.create({ data: { userId: user.id } });
                break;
        }
        return user;
    });
    // 5. Send Verification Email
    await (0, send_email_1.sendVerificationEmail)(newUser.email, newUser.name, emailVerifiedToken);
    return newUser;
};
const verifyEmail = async (token) => {
    const user = await client_1.default.user.findFirst({
        where: {
            emailVerifiedToken: token,
            emailVerifiedTokenExpires: { gt: new Date() },
        },
    });
    if (!user)
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid or expired verification token');
    await client_1.default.user.update({
        where: { id: user.id },
        data: { emailVerified: true, emailVerifiedToken: null, emailVerifiedTokenExpires: null },
    });
    return { message: 'Email verified successfully' };
};
const resendVerification = async (email) => {
    const user = await client_1.default.user.findUnique({ where: { email }, select: constant_1.USER_SELECT });
    if (!user)
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    if (user && user.emailVerified) {
        throw new apiError_1.default(http_status_1.default.CONFLICT, 'Email already registered and verified. Please login.');
    }
    const emailVerifiedToken = (0, uuid_1.v4)();
    const emailVerifiedTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await client_1.default.user.update({
        where: { id: user.id },
        data: { emailVerifiedToken, emailVerifiedTokenExpires },
    });
    const link = `${config_1.default.client_url}/verify-email?token=${emailVerifiedToken}`;
    const template = templete_1.emailTemplates.verifyEmail(user.name, link);
    await send_email_1.EmailService.sendEmail(user.email, template.subject, template.html, template.text);
    return { message: 'Verification email sent successfully' };
};
// AuthService.login
const login = async (payload) => {
    const { email, password } = payload;
    const user = await client_1.default.user.findUnique({
        where: { email },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            image: true,
            password: true,
            emailVerified: true,
            deactivate: true,
            refreshToken: true,
            lastLoginAt: true,
        },
    });
    if (!user || !(await bcrypt_1.default.compare(password, user.password))) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Incorrect  email or password!');
    }
    if (user.deactivate) {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Your account is inactive .Please contact support');
    }
    if (!user.emailVerified) {
        const emailVerifiedToken = (0, uuid_1.v4)();
        const emailVerifiedTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await client_1.default.user.update({
            where: { id: user.id },
            data: { emailVerifiedToken, emailVerifiedTokenExpires },
        });
        const link = `${config_1.default.client_url}/verify-email?token=${emailVerifiedToken}`;
        const template = templete_1.emailTemplates.verifyEmail(user.name, link);
        await send_email_1.EmailService.sendEmail(user.email, template.subject, template.html, template.text);
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Your email address is not verified. Please check your email to activate your account.');
    }
    const tokens = generateTokens(user);
    await client_1.default.user.update({
        where: { id: user.id },
        data: { refreshToken: tokens.refreshToken, lastLoginAt: new Date() },
    });
    return {
        accessToken: tokens?.accessToken,
        refreshToken: tokens?.refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};
const forgotPassword = async (email) => {
    const user = await client_1.default.user.findUnique({ where: { email } });
    // Security Tip: In production, you might want to return success
    // even if the user doesn't exist to prevent "email harvesting."
    if (!user)
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'This account does not exist');
    // 1. Generate 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    // 2. Set shorter expiration (e.g., 10 minutes)
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    // 3. Update User with OTP fields
    await client_1.default.user.update({
        where: { id: user.id },
        data: {
            otp: otp,
            otpExpires: otpExpires,
        },
    });
    // 4. Send Email with the Code
    const template = templete_1.emailTemplates.passwordResetOtp(user.name, otp);
    await send_email_1.EmailService.sendEmail(user.email, template.subject, template.html, template.text);
    return { message: '6-digit OTP sent to your email' };
};
const verifyOtp = async (payload) => {
    const user = await client_1.default.user.findUnique({
        where: { email: payload.email },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    if (!user.otp || user.otp !== payload.otp) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid OTP code');
    }
    const currentTime = new Date();
    if (user.otpExpires && currentTime > user.otpExpires) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'OTP has expired');
    }
    return {
        success: true,
        message: 'OTP verified successfully',
    };
};
const resetPassword = async (payload) => {
    const user = await client_1.default.user.findUnique({ where: { email: payload.email } });
    if (!user || user.otp !== payload.otp) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid or expired OTP');
    }
    // Hash the new password
    const hashedPassword = await bcrypt_1.default.hash(payload.newPassword, 10);
    await client_1.default.user.update({
        where: { id: user.id },
        data: {
            password: hashedPassword,
            otp: null,
            otpExpires: null,
        },
    });
    return { message: 'Password reset successful' };
};
//
const refreshToken = async (token) => {
    let verifiedToken;
    try {
        verifiedToken = jwtHelper_1.jwtTokenHelper.verifyToken(token, config_1.default.jwt.refresh_secret);
    }
    catch {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Invalid or expired refresh token');
    }
    const userId = verifiedToken.userId;
    if (!userId)
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Invalid token payload');
    const user = await client_1.default.user.findUnique({ where: { id: userId } });
    if (!user || user.refreshToken !== token)
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Refresh token mismatch or user not found');
    const tokens = generateTokens(user);
    return tokens;
};
const logout = async (userId) => {
    await client_1.default.user.update({ where: { id: userId }, data: { refreshToken: null } });
    return { success: true };
};
const changePassword = async (userId, currentPassword, newPassword) => {
    if (!PASSWORD_REGEX.test(newPassword)) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'New password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character');
    }
    const user = await client_1.default.user.findUnique({ where: { id: userId }, select: { password: true } });
    if (!user)
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    const isPasswordCorrect = await bcrypt_1.default.compare(currentPassword, user.password);
    if (!isPasswordCorrect)
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Current password is incorrect');
    const hashedPassword = await bcrypt_1.default.hash(newPassword, 12);
    await client_1.default.user.update({
        where: { id: userId },
        data: { password: hashedPassword, refreshToken: null },
    });
    // Optional: send email notification for password change
    return { message: 'Password changed successfully' };
};
exports.AuthService = {
    login,
    register,
    forgotPassword,
    resetPassword,
    refreshToken,
    verifyOtp,
    logout,
    changePassword,
    verifyEmail,
    resendVerification,
};
