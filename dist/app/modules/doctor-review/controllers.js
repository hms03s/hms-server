"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorReviewsController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const service_1 = require("./service");
const createDoctorReviews = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await service_1.DoctorReviewsService.createDoctorReview(req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctors retrieved successfully',
        data: result || null,
    });
});
exports.DoctorReviewsController = {
    createDoctorReviews,
};
