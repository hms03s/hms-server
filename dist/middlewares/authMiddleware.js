"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.restrictTo = exports.protect = void 0;
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../config/config"));
const jwtHelper_1 = require("../helper/jwtHelper");
const client_1 = __importDefault(require("../prisma/client"));
const apiError_1 = __importDefault(require("../utils/apiError"));
// auth.middleware.ts
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'You are not authorized');
        }
        const token = authHeader.split(' ')[1];
        // 🔍 FIX: Wrap verification to catch "TokenExpiredError"
        let decoded;
        try {
            decoded = jwtHelper_1.jwtTokenHelper.verifyToken(token, config_1.default.jwt.access_secret);
        }
        catch (err) {
            // If token is expired or invalid, send 401 to trigger frontend refresh
            throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Token expired or invalid');
        }
        if (!decoded.userId) {
            throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Invalid token payload');
        }
        const user = await client_1.default.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, role: true, deactivate: true },
        });
        if (!user || user.deactivate) {
            throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'User not found or disabled');
        }
        req.user = { id: user.id, role: user.role };
        next();
    }
    catch (error) {
        next(error); // Pass to global error handler
    }
};
exports.protect = protect;
// Role-based access
const restrictTo = (...roles) => (req, res, next) => {
    if (!req.user) {
        return next(new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Not authorized'));
    }
    if (!roles.includes(req.user.role)) {
        return next(new apiError_1.default(http_status_1.default.BAD_REQUEST, 'You do not have permission to perform this action'));
    }
    next();
};
exports.restrictTo = restrictTo;
