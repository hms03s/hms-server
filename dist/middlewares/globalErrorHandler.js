"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const config_1 = __importDefault(require("../config/config"));
const apiError_1 = __importDefault(require("../utils/apiError"));
// --- PRISMA ERROR HANDLERS ---
// Handle Prisma P2002 Unique constraint error
const handlePrismaUniqueError = (error) => {
    const statusCode = 400;
    const target = error.meta?.target?.join(', ') || 'field';
    return {
        statusCode,
        message: 'Duplicate value',
        errorMessages: [
            {
                path: target,
                message: `${target} already exists`,
            },
        ],
    };
};
// Handle Prisma P2023 (Invalid ID / cast error)
const handlePrismaCastError = (error) => {
    return {
        statusCode: 400,
        message: 'Invalid ID format',
        errorMessages: [
            {
                path: 'id',
                message: `Invalid ID value`,
            },
        ],
    };
};
// Handle Prisma P2003 (Foreign key error)
const handlePrismaForeignKeyError = (error) => {
    const field = String(error.meta?.field_name || 'reference');
    return {
        statusCode: 400,
        message: 'Invalid reference',
        errorMessages: [
            {
                path: field,
                message: `Referenced ${field} does not exist`,
            },
        ],
    };
};
// Handle Zod validation error
const handleZodError = (error) => {
    const errors = error.issues.map((issue) => ({
        path: issue.path[issue.path.length - 1],
        message: issue.message,
    }));
    return {
        statusCode: 400,
        message: 'Validation Error',
        errorMessages: errors,
    };
};
// --- GLOBAL ERROR HANDLER ---
const globalErrorHandler = (error, req, res, next) => {
    let statusCode = 500;
    let message = 'Something went wrong!';
    let errorMessages = [];
    // 🔥 Prisma Known Errors
    if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case 'P2002': {
                const simplified = handlePrismaUniqueError(error);
                statusCode = simplified.statusCode;
                message = simplified.message;
                errorMessages = simplified.errorMessages;
                break;
            }
            case 'P2023': {
                const simplified = handlePrismaCastError(error);
                statusCode = simplified.statusCode;
                message = simplified.message;
                errorMessages = simplified.errorMessages;
                break;
            }
            case 'P2003': {
                const simplified = handlePrismaForeignKeyError(error);
                statusCode = simplified.statusCode;
                message = simplified.message;
                errorMessages = simplified.errorMessages;
                break;
            }
            default:
                message = error.message;
                errorMessages = [{ path: '', message: error.message }];
                break;
        }
    }
    // 🔥 Zod errors
    else if (error instanceof zod_1.ZodError) {
        const simplified = handleZodError(error);
        statusCode = simplified.statusCode;
        message = simplified.message;
        errorMessages = simplified.errorMessages;
    }
    // 🔥 Custom ApiError
    else if (error instanceof apiError_1.default) {
        statusCode = error.statusCode;
        message = error.message;
        errorMessages = [{ path: '', message: error.message }];
    }
    // 🔥 Native JS Error
    else if (error instanceof Error) {
        message = error.message;
        errorMessages = error.message ? [{ path: '', message: error.message }] : [];
    }
    // 🔥 Final Response
    res.status(statusCode).json({
        success: false,
        message,
        errorMessages,
        stack: config_1.default.env !== 'production' ? error?.stack : undefined,
    });
};
exports.default = globalErrorHandler;
