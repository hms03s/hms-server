"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const routes = express_1.default.Router();
routes.post('/register', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.registerSchema), controllers_1.AuthController.register);
routes.post('/verify-email', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.verifyEmailSchema), controllers_1.AuthController.verifyEmail);
routes.post('/resend-verification', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.resendVerificationSchema), controllers_1.AuthController.resendVerification);
routes.post('/login', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.loginSchema), controllers_1.AuthController.login);
routes.post('/forgot-password', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.forgotPasswordSchema), controllers_1.AuthController.forgotPassword);
routes.post('/reset-password', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.resetPasswordSchema), controllers_1.AuthController.resetPassword);
routes.post('/verify-otp', (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.verifyOtpSchema), controllers_1.AuthController.verifyOtp);
/* =========================
   PROTECTED ROUTES
========================= */
routes.post('/refresh-token', controllers_1.AuthController.refreshToken);
routes.post('/logout', authMiddleware_1.protect, controllers_1.AuthController.logout);
routes.post('/change-password', authMiddleware_1.protect, (0, zodValidation_1.zodValidate)(zodValidation_2.AuthValidation.changePasswordSchema), controllers_1.AuthController.changePassword);
exports.AuthRoutes = routes;
