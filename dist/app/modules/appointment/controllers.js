"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentsController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const constant_1 = require("./constant");
const service_1 = require("./service");
// Create Appointment
const createAppointmentForGuest = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const appointmentData = req.body;
    // 2. Call service with both payload and existing user ID
    const result = await service_1.AppointmentService.createAppointmentForGuest(appointmentData);
    const { refreshToken, accessToken, appointment, user } = result;
    // 3. Set Refresh Token in HTTP-only cookie for security
    const cookieOptions = {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: true, // Prevents CSRF
    };
    res.cookie('refreshToken', refreshToken, cookieOptions);
    // 4. Send response including the appointment details and access token
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Appointment booked successfully',
        data: {
            accessToken,
            user,
            appointment,
        },
    });
});
const createAppointmentForRegisteredUser = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const appointmentData = req.body;
    const userId = req.user?.id;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    // 2. Call service with both payload and existing user ID
    const result = await service_1.AppointmentService.createAppointmentForRegisteredUser(userId, appointmentData);
    // 4. Send response including the appointment details and access token
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Appointment booked successfully',
        data: result,
    });
});
const getMyAppointments = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const user = req.user;
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    const filters = (0, pick_1.default)(req.query, constant_1.AppointmentsFilterableFields);
    const result = await service_1.AppointmentService.getMyAppointments(user, filters, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Appointments retrieved successfully',
        meta: result?.meta || null,
        data: result?.data || null,
        stats: result?.stats,
    });
});
// Reschedule/Update Appointment
const updateAppointment = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { aptId } = req.params;
    const updateData = req.body;
    if (!aptId) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not fount');
    }
    const result = await service_1.AppointmentService.updateAppointment(aptId, updateData);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Appointment updated successfully',
        data: result,
    });
});
exports.AppointmentsController = {
    getMyAppointments,
    createAppointmentForRegisteredUser,
    createAppointmentForGuest,
    updateAppointment,
};
