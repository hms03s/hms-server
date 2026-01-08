"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const interface_1 = require("./interface");
const service_1 = require("./service");
const getPatients = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    const filter = (0, pick_1.default)(req.query, interface_1.PatientFilterableFields);
    const result = await service_1.PatientService.getPatients(filter, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Patients retrieved successfully',
        meta: result?.meta || null,
        data: result?.data || null,
    });
});
const getPatientStats = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const result = await service_1.PatientService.getPatientStats();
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Patient statics retrieved successfully',
        data: result,
    });
});
const getPatientById = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    const result = await service_1.PatientService.getPatientById(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Patient retrieved successfully',
        data: result,
    });
});
const updatePatient = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const requesterId = req?.user?.id; // Logged-in person
    const requesterRole = req?.user?.role; // Get role from auth middleware
    const targetId = req?.params?.id; // ID from URL: /patients/:id
    if (!requesterId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'You are not authorized');
    }
    // Determine which ID to use for the update
    // If ADMIN, use the ID from params. If PATIENT, use their own session ID.
    const idToUpdate = requesterRole === 'ADMIN' && targetId ? targetId : requesterId;
    // result now takes the ID we decided on
    const result = await service_1.PatientService.updatePatient(idToUpdate, req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Patient updated successfully',
        data: result,
    });
});
const deletePatient = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId } = req?.params;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'userid is required');
    }
    const deletedPatient = await service_1.PatientService.deletePatient(userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Patient deleted successfully',
        data: deletedPatient,
    });
});
exports.PatientController = {
    getPatients,
    getPatientStats,
    deletePatient,
    getPatientById,
    updatePatient,
};
