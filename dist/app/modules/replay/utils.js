"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recallRating = void 0;
const client_1 = require("@prisma/client");
const recallRating = async (targetId, targetType, tx) => {
    const stats = await tx.review.aggregate({
        where: { targetId, targetType },
        _avg: { rating: true },
        _count: { rating: true },
    });
    const data = {
        averageRating: stats._avg.rating ?? 0,
        reviewsCount: stats._count.rating,
    };
    if (targetType === client_1.ReviewTargetType.DOCTOR) {
        await tx.doctor.update({
            where: { id: targetId },
            data,
        });
        return;
    }
    if (targetType === client_1.ReviewTargetType.CLINIC) {
        await tx.clinic.update({
            where: { id: targetId },
            data,
        });
        return;
    }
};
exports.recallRating = recallRating;
