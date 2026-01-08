"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../helper/pagination");
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
// current logged in   user
const getCurrentUser = async (userId) => {
    const user = await client_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            deactivate: true,
            lastLoginAt: true,
        },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    return user;
};
const getUsers = async (filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, ...filterData } = filter;
    const andConditions = [];
    if (searchTerm) {
        andConditions.push({
            OR: [
                { name: { contains: searchTerm, mode: 'insensitive' } },
                { email: { contains: searchTerm, mode: 'insensitive' } },
            ],
        });
    }
    Object.entries(filterData).forEach(([key, value]) => {
        if (!value)
            return;
        if (key === 'emailVerified' || key === 'active') {
            const parsedBool = value === 'true';
            if (key === 'emailVerified') {
                andConditions.push({ emailVerified: parsedBool });
                return;
            }
            if (key === 'active') {
                if (parsedBool) {
                    andConditions.push({ deactivate: parsedBool });
                }
            }
        }
        if (key === 'role') {
            andConditions.push({ role: value });
            return;
        }
    });
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    const result = await client_1.default.user.findMany({
        where: whereCondition,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            deactivate: true,
            lastLoginAt: true,
        },
    });
    const total = await client_1.default.user.count({ where: whereCondition });
    return {
        meta: { page, limit, total },
        data: result,
    };
};
const getUserById = async (id) => {
    const user = await client_1.default.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            deactivate: true,
            createdAt: true,
            updatedAt: true,
            lastLoginAt: true,
        },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    return user;
};
const updateUserRole = async (id, role) => {
    const user = await client_1.default.user.findUnique({
        where: { id },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    const updatedUser = await client_1.default.user.update({
        where: { id },
        data: { role },
        select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            deactivate: true,
            lastLoginAt: true,
        },
    });
    return updatedUser;
};
const deleteUser = async (id) => {
    const user = await client_1.default.user.findUnique({
        where: { id },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    // Delete user
    await client_1.default.user.delete({
        where: { id },
    });
    return { message: 'User deleted successfully' };
};
exports.UserService = {
    getUsers,
    getUserById,
    updateUserRole,
    getCurrentUser,
    deleteUser,
};
