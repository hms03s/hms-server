"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const constant_1 = require("./constant");
const service_1 = require("./service");
const createDoctor = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await service_1.DoctorService.createDoctor(req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Doctors retrieved successfully',
        data: result || null,
    });
});
const getDoctors = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    const filter = (0, pick_1.default)(req.query, constant_1.DoctorFilterableFields);
    const result = await service_1.DoctorService.getDoctors(filter, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctors retrieved successfully',
        meta: result?.meta || null,
        data: result?.data || null,
    });
});
const getDoctorById = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    if (!id) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'userid is required');
    }
    const result = await service_1.DoctorService.getDoctorById(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctors retrieved successfully',
        data: result,
    });
});
const getDoctorStats = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await service_1.DoctorService.getDoctorStats();
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctors statics retrieved successfully',
        data: result,
    });
});
const updateDoctor = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const targetUserId = req.params.userId;
    const loggedInUserId = req.user?.id;
    const loggedInUserRole = req.user?.role;
    if (!targetUserId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'User ID is required');
    }
    if (loggedInUserRole === 'DOCTOR' && targetUserId !== loggedInUserId) {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Doctors can only update their own profile');
    }
    const result = await service_1.DoctorService.updateDoctor(targetUserId, req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctor updated successfully',
        data: result,
    });
});
const deleteDoctor = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId } = req?.params;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'userid is required');
    }
    const deletedDoctor = await service_1.DoctorService.deleteDoctor(userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Doctor deleted successfully',
        data: deletedDoctor,
    });
});
exports.DoctorController = {
    createDoctor,
    getDoctors,
    getDoctorStats,
    deleteDoctor,
    getDoctorById,
    updateDoctor,
};
