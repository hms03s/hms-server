"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewZodValidation = exports.updateReviewSchema = exports.createReviewSchema = exports.reviewSchema = void 0;
const zod_1 = require("zod");
const ReviewTargetType = zod_1.z.enum(['DOCTOR', 'CLINIC']);
const ReviewStatus = zod_1.z.enum(['PENDING', 'APPROVED', 'REJECTED']);
exports.reviewSchema = zod_1.z.object({
    reviewerId: zod_1.z.string().cuid('Invalid cuid format'),
    targetId: zod_1.z.string().cuid(),
    targetType: ReviewTargetType,
    rating: zod_1.z.number().int().min(1).max(5).default(1),
    comment: zod_1.z.string().optional().nullable(),
    status: ReviewStatus.default('PENDING'),
});
exports.createReviewSchema = zod_1.z.object({
    body: exports.reviewSchema,
});
exports.updateReviewSchema = zod_1.z.object({
    body: exports.reviewSchema.partial(),
});
exports.ReviewZodValidation = {
    createReviewSchema: exports.createReviewSchema,
    updateReviewSchema: exports.updateReviewSchema,
};
