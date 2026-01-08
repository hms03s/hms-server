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
const utils_1 = require("../replay/utils");
const createReview = async (userId, payload) => {
    const { targetId, targetType } = payload;
    // 1. IDENTITY CHECK: Find the user writing the review
    const user = await client_1.default.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found.');
    }
    // Security: Only Patients can write reviews
    if (user.role !== 'PATIENT') {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Access Denied: Only Patients are allowed to submit reviews.');
    }
    // 2. DUPLICATE CHECK: Use the unique constraint [reviewerId, targetId]
    const existingReview = await client_1.default.review.findUnique({
        where: {
            reviewerId_targetId: {
                reviewerId: user.id,
                targetId: targetId,
            },
        },
    });
    if (existingReview) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Duplicate Review: You have already submitted a review for this profile.');
    }
    // 3. MAP DATA: Simplified for User-to-User relation
    // We no longer need to conditionally connect to 'doctor' or 'clinic' models inside the Review
    const reviewData = {
        rating: payload.rating,
        comment: payload.comment,
        targetType: payload.targetType,
        status: 'APPROVED',
        reviewer: {
            connect: { id: user.id },
        },
        target: {
            connect: { id: targetId },
        },
    };
    // 4. EXECUTE TRANSACTION
    const result = await client_1.default.$transaction(async (tx) => {
        const newReview = await tx.review.create({
            data: reviewData,
            select: {
                id: true,
                rating: true,
                comment: true,
                reviewerId: true,
                targetId: true,
                targetType: true,
                status: true,
                createdAt: true,
                updatedAt: true,
                reviewer: {
                    select: {
                        name: true,
                        image: true,
                        role: true,
                        patient: {
                            select: {
                                gender: true,
                                city: true,
                            },
                        },
                    },
                },
                target: { select: { name: true, image: true } },
            },
        });
        // Recalculate average rating for the Doctor or Clinic
        await (0, utils_1.recallRating)(targetId, targetType, tx);
        return newReview;
    });
    return result;
};
const replyToReview = async (reviewId, userId, content) => {
    const review = await client_1.default.review.findUnique({
        where: { id: reviewId },
        include: {
            reviewer: {
                select: {
                    name: true,
                    role: true,
                },
            },
            reviewReply: true,
        },
    });
    if (!review) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Review not found');
    }
    // 2. Security: Check if user owns the Doctor or Clinic profile being reviewed
    // We compare the userId from the JWT with the userId associated with the Doctor/Clinic
    const isOwner = review.targetId === userId;
    if (!isOwner) {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Unauthorized: You can only reply to reviews on your own profile.');
    }
    // 3. Upsert Logic: If reply exists, update it; otherwise, create it.
    // This is better for UX than throwing an error on "Duplicate Reply"
    const result = await client_1.default.reviewReply.upsert({
        where: { reviewId },
        update: {
            content,
            updatedAt: new Date(),
        },
        create: {
            content,
            reviewId,
            repliedById: userId,
        },
    });
    return result;
};
const getAllReviews = async (user, filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, rating, targetType, status } = filter;
    const andConditions = [];
    // --- 🛡️ ROLE-BASED RESTRICTION ---
    if (user.role === 'ADMIN') {
        // Admin can see everything, but if they chose a targetType filter, apply it
        if (targetType) {
            andConditions.push({ targetType });
        }
    }
    else if (user.role === 'DOCTOR' || user.role === 'CLINIC') {
        // Doctors and Clinics are LOCKED to their own reviews
        // We ignore the targetType filter from the user and force their own role/id
        andConditions.push({
            targetId: user.id,
            targetType: user.role,
        });
    }
    else {
        // If a Patient or other role tries to access this, return empty or throw error
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, "You don't have access to these reviews");
    }
    // --- 🔍 REMAINING FILTERS ---
    if (rating && rating !== 'all') {
        andConditions.push({ rating: Number(rating) });
    }
    if (status) {
        andConditions.push({ status: status });
    }
    if (searchTerm) {
        andConditions.push({
            OR: [
                { comment: { contains: searchTerm, mode: 'insensitive' } },
                { reviewer: { name: { contains: searchTerm, mode: 'insensitive' } } },
            ],
        });
    }
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    // --- 📊 DATA FETCHING ---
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
                createdAt: true,
                status: true,
                reviewer: {
                    select: {
                        name: true,
                        image: true,
                        id: true,
                    },
                },
                target: { select: { name: true, image: true } },
                reviewReply: true,
            },
        }),
        client_1.default.review.count({ where: whereCondition }),
    ]);
    return {
        meta: { page, limit, total },
        data: reviews,
    };
};
const getSingleTargetReviews = async (targetId, targetType, 
// 1. Add filter parameters to the signature
filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, rating, status } = filter;
    // 2. Build dynamic AND conditions
    const andConditions = [
        { targetId },
        { targetType },
        // Default to APPROVED if no status filter is provided
        { status: status || 'APPROVED' },
    ];
    // Filter by Rating
    if (rating && rating !== 'all') {
        andConditions.push({ rating: Number(rating) });
    }
    // Search by Comment or Reviewer Name
    if (searchTerm) {
        andConditions.push({
            OR: [
                { comment: { contains: searchTerm, mode: 'insensitive' } },
                { reviewer: { name: { contains: searchTerm, mode: 'insensitive' } } },
            ],
        });
    }
    const whereCondition = { AND: andConditions };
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
                        id: true,
                    },
                },
                reviewReply: true,
            },
        }),
        client_1.default.review.count({ where: whereCondition }),
    ]);
    return {
        meta: { page, limit, total },
        data: reviews,
    };
};
const getReviewStats = async (user, filter) => {
    const { rating, targetType, status } = filter;
    const andConditions = [];
    // --- 🛡️ ROLE-BASED RESTRICTION ---
    if (user.role === 'ADMIN') {
        if (targetType)
            andConditions.push({ targetType });
    }
    else if (user.role === 'DOCTOR' || user.role === 'CLINIC') {
        andConditions.push({
            targetId: user.id,
            targetType: user.role,
        });
    }
    else {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, "You don't have access to these reviews");
    }
    // --- 🔍 REMAINING FILTERS ---
    if (rating && rating !== 'all')
        andConditions.push({ rating: Number(rating) });
    if (status)
        andConditions.push({ status: status });
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    // --- 📊 MULTI-QUERY EXECUTION ---
    const [statusStats, ratingStats, aggregateStats, replyCount] = await Promise.all([
        // Group by Status
        client_1.default.review.groupBy({
            by: ['status'],
            where: whereCondition,
            _count: { id: true },
        }),
        // Group by Rating for Breakdown
        client_1.default.review.groupBy({
            by: ['rating'],
            where: whereCondition,
            _count: { id: true },
        }),
        // Calculate Average Rating
        client_1.default.review.aggregate({
            where: whereCondition,
            _avg: { rating: true },
            _count: { id: true },
        }),
        // Count reviews that have a reply
        client_1.default.review.count({
            where: {
                ...whereCondition,
                reviewReply: { isNot: null }, // Only count if reviewReply exists
            },
        }),
    ]);
    // --- 🔄 TRANSFORMATION ---
    const statuses = statusStats.reduce((acc, curr) => {
        acc[curr.status.toLowerCase()] = curr._count.id;
        return acc;
    }, { pending: 0, approved: 0, rejected: 0 });
    const ratings = ratingStats.reduce((acc, curr) => {
        acc[curr.rating] = curr._count.id;
        return acc;
    }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    const totalReviews = aggregateStats._count.id;
    const averageRating = aggregateStats._avg.rating?.toFixed(1) || '0.0';
    // Calculate Reply Percentage
    const replyRate = totalReviews > 0 ? Math.round((replyCount / totalReviews) * 100) : 0;
    return {
        totalReviews,
        averageRating,
        replyCount,
        replyRate,
        ...statuses,
        ratingBreakdown: ratings,
    };
};
const updateReview = async (reviewId, data, user) => {
    return await client_1.default.$transaction(async (tx) => {
        const existing = await tx.review.findUnique({
            where: { id: reviewId },
            include: {
                reviewer: {
                    select: { name: true, id: true },
                },
            },
        });
        if (!existing) {
            throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Review not found');
        }
        // RBAC: Only Owner or Admin
        if (user.role !== 'ADMIN' && user.id !== existing.reviewer.id) {
            throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Unauthorized');
        }
        const updatedReview = await tx.review.update({
            where: { id: reviewId },
            data: { ...data },
        });
        await (0, utils_1.recallRating)(existing.targetId, existing.targetType, tx);
        return updatedReview;
    });
};
const deleteReview = async (reviewId, user) => {
    return await client_1.default.$transaction(async (tx) => {
        const existing = await tx.review.findUnique({
            where: { id: reviewId },
            include: {
                reviewer: { select: { name: true, id: true } },
            },
        });
        if (!existing) {
            throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Review not found');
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
    replyToReview,
    createReview,
    getAllReviews,
    getReviewStats,
    getSingleTargetReviews,
    updateReview,
    deleteReview,
};
