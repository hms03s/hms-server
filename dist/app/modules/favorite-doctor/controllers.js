"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FavoriteDoctorController = exports.removeFavoriteDoctor = exports.getUserFavorites = exports.addFavoriteDoctor = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const service_1 = require("./service");
// Add favorite doctor
exports.addFavoriteDoctor = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    const { doctorId, patientId } = req.body;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    const favorite = await service_1.FavoriteDoctorService.addFavoriteDoctor(userId, doctorId, patientId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Doctor added to favorites',
        data: favorite,
    });
});
// Get user favorites
exports.getUserFavorites = (0, catchAsync_1.catchAsync)(async (req, res, next) => {
    const userId = req.user?.id;
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    const result = await service_1.FavoriteDoctorService.getUserFavorites(userId, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Favorite doctors fetched successfully',
        meta: result.meta,
        data: result.data,
    });
});
// Remove favorite doctor
exports.removeFavoriteDoctor = (0, catchAsync_1.catchAsync)(async (req, res, next) => {
    const userId = req.user?.id; // from protect middleware
    const { doctorId } = req.params;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    await service_1.FavoriteDoctorService.removeFavoriteDoctor(userId, doctorId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctor removed from favorites',
        data: null,
    });
});
exports.FavoriteDoctorController = {
    addFavoriteDoctor: exports.addFavoriteDoctor,
    getUserFavorites: exports.getUserFavorites,
    removeFavoriteDoctor: exports.removeFavoriteDoctor,
};
