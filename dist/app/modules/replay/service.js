"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../helper/pagination");
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const utils_1 = require("./utils");
const createReview = async (payload) => {
    const { targetId, targetType, reviewerId } = payload;
    const patient = await client_1.default.patient.findUnique({
        where: { userId: reviewerId },
    });
    if (!patient) {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Access Denied: Only registered patients are allowed to submit reviews.');
    }
    // 2. ONE-TO-ONE CHECK: Check if this patient already reviewed this target
    const existingReview = await client_1.default.review.findFirst({
        where: {
            reviewerId: patient.id,
            targetId: targetId,
        },
    });
    if (existingReview) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Duplicate Review: You have already submitted a review for this profile.');
    }
    // 3. Map Data for Prisma
    const reviewData = {
        rating: payload.rating,
        comment: payload.comment,
        target: {
            connect: { id: targetId },
        },
        targetType: payload.targetType,
        status: 'APPROVED',
        reviewer: {
            connect: { id: patient.id },
        },
        ...(targetType === 'DOCTOR' && { doctor: { connect: { id: targetId } } }),
        ...(targetType === 'CLINIC' && { clinic: { connect: { id: targetId } } }),
    };
    // 4. Execute Transaction
    const result = await client_1.default.$transaction(async (tx) => {
        const newReview = await tx.review.create({
            data: reviewData,
            select: {
                id: true,
                rating: true,
                comment: true,
                reviewerId: true,
                targetId: true,
                createdAt: true,
                status: true,
                updatedAt: true,
                targetType: true,
                reviewer: {
                    select: {
                        name: true,
                        image: true,
                    },
                },
            },
        });
        await (0, utils_1.recallRating)(targetId, targetType, tx);
        return newReview;
    });
    return result;
};
const getAllReviews = async (filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, rating, targetType } = filter;
    // 1. Initialize AND conditions
    const andConditions = [];
    // 2. Filter by Rating
    if (rating) {
        andConditions.push({ rating: Number(rating) });
    }
    // 3. Filter by Target Type (Doctor vs Clinic)
    if (targetType) {
        andConditions.push({ targetType });
    }
    // 4. Search Logic (Comments or Reviewer Name)
    if (searchTerm) {
        andConditions.push({
            OR: [
                { comment: { contains: searchTerm, mode: 'insensitive' } },
                { reviewer: { name: { contains: searchTerm, mode: 'insensitive' } } },
            ],
        });
    }
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    // 5. Query
    const [reviews, total] = await Promise.all([
        client_1.default.review.findMany({
            where: whereCondition,
            skip,
            take: limit,
            orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
            select: {
                id: true,
                rating: true,
                comment: true,
                targetType: true,
                targetId: true,
                status: true,
                createdAt: true,
                reviewer: {
                    select: {
                        name: true,
                        image: true,
                    },
                },
                target: {
                    select: { name: true, image: true },
                },
            },
        }),
        client_1.default.review.count({ where: whereCondition }),
    ]);
    return {
        meta: { page, limit, total },
        data: reviews,
    };
};
const getSingleTargetReviews = async (targetId, targetType, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    // Dynamic filter conditions
    const whereCondition = {
        targetId,
        targetType,
        status: 'APPROVED',
    };
    const [reviews, total] = await Promise.all([
        client_1.default.review.findMany({
            where: whereCondition,
            skip,
            take: limit,
            orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
            select: {
                id: true,
                rating: true,
                comment: true,
                createdAt: true,
                status: true,
                reviewer: {
                    select: {
                        name: true,
                        image: true,
                    },
                },
            },
        }),
        client_1.default.review.count({ where: whereCondition }),
    ]);
    return {
        meta: {
            page,
            limit,
            total,
        },
        data: reviews,
    };
};
const updateReview = async (reviewId, data, user) => {
    return await client_1.default.$transaction(async (tx) => {
        const existing = await tx.review.findUnique({
            where: { id: reviewId },
            include: {
                reviewer: true,
            },
        });
        if (!existing) {
            throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Review not found');
        }
        // RBAC: Only Owner or Admin
        if (user.role !== 'ADMIN' && user.id !== existing.reviewer.id) {
            throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Unauthorized');
        }
        const { rating, comment, status } = data;
        const updateData = { rating, comment, status };
        const updatedReview = await tx.review.update({
            where: { id: reviewId },
            data: updateData,
        });
        const wasApproved = existing.status === 'APPROVED';
        const isNowApproved = updatedReview.status === 'APPROVED';
        const ratingChanged = existing.rating !== updatedReview.rating;
        if (wasApproved || isNowApproved || (isNowApproved && ratingChanged)) {
            await (0, utils_1.recallRating)(existing.targetId, existing.targetType, tx);
        }
        return updatedReview;
    });
};
const deleteReview = async (reviewId, user) => {
    return await client_1.default.$transaction(async (tx) => {
        // 1️⃣ Find review and include patient → user
        const existing = await tx.review.findUnique({
            where: { id: reviewId },
            include: {
                reviewer: true,
            },
        });
        if (!existing) {
            throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Review not found');
        }
        // 2️⃣ Security: Only owner or admin can delete
        if (user.role !== 'ADMIN' && user.id !== existing.reviewer.id) {
            throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Unauthorized');
        }
        // 3️⃣ Delete review
        await tx.review.delete({
            where: { id: reviewId },
        });
        // 4️⃣ Recalculate 's rating
        await (0, utils_1.recallRating)(existing.targetId, existing.targetType, tx);
        return;
    });
};
exports.ReviewsService = {
    createReview,
    getAllReviews,
    getSingleTargetReviews,
    updateReview,
    deleteReview,
};
