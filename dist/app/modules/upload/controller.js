"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileController = exports.uploadSingleFile = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
exports.uploadSingleFile = (0, catchAsync_1.catchAsync)(async (req, res) => {
    if (!req.file) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'No file uploaded');
    }
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User profile retrieved successfully',
        data: {
            url: req.file.path,
        },
    });
});
const uploadMultipleFiles = (0, catchAsync_1.catchAsync)(async (req, res) => {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new apiError_1.default(400, 'No files uploaded');
    }
    const urls = req.files.map((file) => file.path);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Files uploaded successfully',
        data: { urls },
    });
});
exports.FileController = {
    uploadSingleFile: exports.uploadSingleFile,
    uploadMultipleFiles,
};
