"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthValidation = exports.resetPasswordSchema = exports.changePasswordSchema = exports.verifyOtpSchema = exports.forgotPasswordSchema = exports.resendVerificationSchema = exports.verifyEmailSchema = exports.registerSchema = exports.loginSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
// ---------------------- LOGIN ----------------------
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email format'),
        password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    }),
});
// ---------------------- REGISTER ----------------------
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z
            .string()
            .min(2, 'Name must be at least 2 characters')
            .max(100, 'Name must be less than 100 characters'),
        email: zod_1.z.string().email('Invalid email address'),
        password: zod_1.z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number')
            .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
        role: zod_1.z.nativeEnum(client_1.UserRole).default(client_1.UserRole.PATIENT),
    }),
});
exports.verifyEmailSchema = zod_1.z.object({
    body: zod_1.z.object({
        token: zod_1.z.string(),
    }),
});
exports.resendVerificationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email format'),
    }),
});
// ---------------------- FORGOT PASSWORD ----------------------
exports.forgotPasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email format'),
    }),
});
// ---------------------- VERIFY OTP ----------------------
exports.verifyOtpSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email address'), // Fixed: was z.email()
        otp: zod_1.z.string().length(6, 'OTP must be exactly 6 digits'),
    }),
});
// ---------------------- CHANGE PASSWORD ----------------------
exports.changePasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        currentPassword: zod_1.z.string().min(6),
        newPassword: zod_1.z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number')
            .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    }),
});
// ---------------------- RESET PASSWORD ----------------------
exports.resetPasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email address'),
        otp: zod_1.z.string().length(6, 'OTP must be 6 digits'), // Added for security context
        newPassword: zod_1.z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number'),
    }),
});
// ---------------------- EXPORT ALL ----------------------
exports.AuthValidation = {
    loginSchema: exports.loginSchema,
    registerSchema: exports.registerSchema,
    forgotPasswordSchema: exports.forgotPasswordSchema,
    verifyOtpSchema: exports.verifyOtpSchema,
    changePasswordSchema: exports.changePasswordSchema,
    resetPasswordSchema: exports.resetPasswordSchema,
    verifyEmailSchema: exports.verifyEmailSchema,
    resendVerificationSchema: exports.resendVerificationSchema,
};
