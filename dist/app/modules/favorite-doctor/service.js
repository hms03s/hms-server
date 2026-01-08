"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FavoriteDoctorService = exports.removeFavoriteDoctor = exports.getUserFavorites = exports.addFavoriteDoctor = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../helper/pagination");
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const addFavoriteDoctor = async (userId, doctorId, patientId) => {
    // Check if already exists
    const existing = await client_1.default.favoriteDoctor.findUnique({
        where: { userId_doctorId: { userId, doctorId } },
    });
    if (existing) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Doctor already in favorites');
    }
    // Create favorite doctor
    return await client_1.default.favoriteDoctor.create({
        data: { userId, doctorId, patientId },
        include: {
            doctor: true,
            patient: true,
        },
    });
};
exports.addFavoriteDoctor = addFavoriteDoctor;
const getUserFavorites = async (userId, options) => {
    const { page, limit, skip } = (0, pagination_1.paginationCalculator)(options);
    const favorites = await client_1.default.favoriteDoctor.findMany({
        where: { userId },
        include: {
            doctor: {
                select: { id: true, specialization: true, user: { select: { name: true, image: true } } },
            },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
    });
    const total = await client_1.default.favoriteDoctor.count({ where: { userId } });
    return {
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
        data: favorites,
    };
};
exports.getUserFavorites = getUserFavorites;
const removeFavoriteDoctor = async (userId, doctorId) => {
    const existing = await client_1.default.favoriteDoctor.findUnique({
        where: { userId_doctorId: { userId, doctorId } },
    });
    if (!existing) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Favorite doctor not found');
    }
    return await client_1.default.favoriteDoctor.delete({
        where: { userId_doctorId: { userId, doctorId } },
    });
};
exports.removeFavoriteDoctor = removeFavoriteDoctor;
exports.FavoriteDoctorService = {
    addFavoriteDoctor: exports.addFavoriteDoctor,
    getUserFavorites: exports.getUserFavorites,
    removeFavoriteDoctor: exports.removeFavoriteDoctor,
};
