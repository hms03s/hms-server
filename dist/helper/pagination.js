"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginationCalculator = void 0;
/**
 * Calculate pagination parameters for Prisma queries
 */
const paginationCalculator = (options) => {
    const page = Number(options?.page) || 1;
    const limit = Number(options?.limit) || 10;
    const skip = (page - 1) * limit;
    const sortBy = options?.sortBy || 'createdAt';
    const sortOrder = options?.sortOrder || 'desc';
    return {
        page,
        limit,
        skip,
        sortBy,
        sortOrder,
    };
};
exports.paginationCalculator = paginationCalculator;
