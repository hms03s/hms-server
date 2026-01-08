"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const interface_1 = require("./interface");
const service_1 = require("./service");
// ======================================================
// CREATE REVIEW
// ======================================================
const createReviews = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'unauthorized');
    }
    const result = await service_1.ReviewsService.createReview(user?.id, req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: ' review created successfully',
        data: result,
    });
});
const replyToReview = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    const { content } = req.body;
    const user = req.user;
    const result = await service_1.ReviewsService.replyToReview(id, user.id, content);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Reply posted successfully',
        data: result,
    });
});
// ======================================================
// GET ALL REVIEWS (By )
// ======================================================
const getAllReviews = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    const filter = (0, pick_1.default)(req.query, interface_1.ReviewFilterableFields);
    const user = req?.user;
    if (!user) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    const result = await service_1.ReviewsService.getAllReviews(user, filter, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: ' reviews retrieved successfully',
        meta: result.meta,
        data: result.data,
    });
});
const getSingleTargetReviews = (0, catchAsync_1.catchAsync)(async (req, res) => {
    // 1. Extract path parameters
    const { targetId } = req.params;
    const { targetType } = req.query; // Or req.params depending on your route design
    // 2. Extract query filters and pagination options
    const filters = (0, pick_1.default)(req.query, interface_1.ReviewFilterableFields);
    const options = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    // 3. Call the service
    const result = await service_1.ReviewsService.getSingleTargetReviews(targetId, targetType, filters, options);
    // 4. Send standard response
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Reviews fetched successfully',
        meta: result.meta,
        data: result.data,
    });
});
const getReviewStats = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const filter = (0, pick_1.default)(req.query, interface_1.ReviewFilterableFields);
    const user = req?.user;
    if (!user) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    const result = await service_1.ReviewsService.getReviewStats(user, filter);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Review statistics fetched successfully',
        data: null,
        stats: result,
    });
});
// ======================================================
// UPDATE REVIEW
// ======================================================
const updateReview = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const reviewId = req.params.reviewId;
    const user = req.user;
    if (!user) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'unauthorized');
    }
    const updated = await service_1.ReviewsService.updateReview(reviewId, req.body, user);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Review updated successfully',
        data: updated,
    });
});
// ======================================================
// DELETE REVIEW
// ======================================================
const deleteReview = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const reviewId = req.params.reviewId;
    const user = req.user;
    if (!user) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'unauthorized');
    }
    const result = await service_1.ReviewsService.deleteReview(reviewId, user);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: ' review deleted successfully',
        data: result,
    });
});
exports.ReviewsController = {
    replyToReview,
    createReviews,
    getAllReviews,
    getReviewStats,
    getSingleTargetReviews,
    updateReview,
    deleteReview,
};
