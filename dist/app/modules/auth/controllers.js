"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
// src/app/modules/auth/controllers/index.ts
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../../../config/config"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const service_1 = require("./service");
// ==================== PUBLIC ROUTES ====================
const register = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userData = req.body;
    const result = await service_1.AuthService.register(userData);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'User registered successfully. Please check your email to verify your account.',
        data: result,
    });
});
const verifyEmail = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { token } = req.body;
    const result = await service_1.AuthService.verifyEmail(token);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Email verified successfully',
        data: result,
    });
});
const resendVerification = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { email } = req.body;
    const result = await service_1.AuthService.resendVerification(email);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Verification email sent successfully',
        data: result,
    });
});
const login = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await service_1.AuthService.login(req.body);
    res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: config_1.default.env === 'production',
        sameSite: config_1.default.env === 'production' ? 'none' : 'lax',
        maxAge: 365 * 24 * 60 * 60 * 1000,
        path: '/',
    });
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User logged in successfully',
        data: {
            accessToken: result.accessToken,
            message: 'User logged in successfully',
            user: result.user,
        },
    });
});
const forgotPassword = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { email } = req.body;
    const result = await service_1.AuthService.forgotPassword(email);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Password reset instructions sent to your email',
        data: result,
    });
});
const resetPassword = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const resetData = req.body;
    const result = await service_1.AuthService.resetPassword(resetData);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Password reset successful',
        data: result,
    });
});
const verifyOtp = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const resetData = req.body;
    const result = await service_1.AuthService.verifyOtp(resetData);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Password reset successful',
        data: result,
    });
});
// ==================== PROTECTED ROUTES ====================
const refreshToken = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken)
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Refresh token is required');
    const result = await service_1.AuthService.refreshToken(refreshToken);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Access token refreshed successfully',
        data: { accessToken: result.accessToken },
    });
});
const logout = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId)
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Not authenticated');
    await service_1.AuthService.logout(userId);
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: config_1.default.env === 'production',
        sameSite: config_1.default.env === 'production' ? 'none' : 'lax',
        path: '/',
    });
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Logged out successfully',
        data: null,
    });
});
const changePassword = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;
    if (!userId)
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Not authenticated');
    await service_1.AuthService.changePassword(userId, currentPassword, newPassword);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Password changed successfully',
        data: null,
    });
});
// ==================== EXPORT ====================
exports.AuthController = {
    register,
    login,
    forgotPassword,
    resetPassword,
    refreshToken,
    verifyOtp,
    logout,
    changePassword,
    verifyEmail,
    resendVerification,
};
