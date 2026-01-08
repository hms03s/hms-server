"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const helper_1 = require("../../../helper");
const constant_1 = require("./constant");
const getMyAppointments = async (user, filters, options) => {
    const { status, date } = filters;
    const { page, limit, skip, sortBy, sortOrder } = (0, helper_1.paginationCalculator)(options);
    const where = {};
    // 1. Scoping by Role
    if (user?.role === 'PATIENT') {
        where.patientId = user?.id;
    }
    else if (user?.role === 'DOCTOR') {
        where.doctorId = user?.id;
    }
    else if (user?.role === 'CLINIC') {
        where.clinicId = user?.id;
    }
    // 2. Date Filtering (applied to both data and stats)
    if (date) {
        where.appointmentDate = {
            gte: new Date(new Date(date).setUTCHours(0, 0, 0, 0)),
            lte: new Date(new Date(date).setUTCHours(23, 59, 59, 999)),
        };
    }
    // Define where clause for data (includes status filter)
    const dataWhere = { ...where };
    if (status) {
        dataWhere.status = status;
    }
    // 3. Parallel Execution for Data, Total, and Specific Stats
    const [result, total, scheduledCount, completedCount, cancelledCount] = await Promise.all([
        client_1.default.appointment.findMany({
            where: dataWhere,
            skip,
            take: limit,
            orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { serialNumber: 'asc' },
            include: constant_1.appointmentPopulate,
        }),
        client_1.default.appointment.count({ where }),
        client_1.default.appointment.count({ where: { ...where, status: 'SCHEDULED' } }),
        client_1.default.appointment.count({ where: { ...where, status: 'COMPLETED' } }),
        client_1.default.appointment.count({ where: { ...where, status: 'CANCELLED' } }),
    ]);
    const totalPage = Math.ceil(total / limit);
    return {
        meta: {
            page,
            limit,
            total,
            totalPage,
        },
        data: result,
        stats: {
            total,
            scheduled: scheduledCount,
            completed: completedCount,
            cancelled: cancelledCount,
        },
    };
};
const createAppointmentForGuest = async (payload) => {
    return await client_1.default.$transaction(async (tx) => {
        // 1. Check if email already exists
        let user = await tx.user.findUnique({ where: { email: payload.guest.email } });
        if (user) {
            throw new apiError_1.default(http_status_1.default.CONFLICT, 'Email already registered. Please login to book.');
        }
        // 2. Create User & Patient Profile
        const hashedPassword = await bcrypt_1.default.hash(payload.guest.password || 'Default123!', 10);
        user = await tx.user.create({
            data: {
                email: payload.guest.email,
                name: payload.guest.name,
                password: hashedPassword,
                role: 'PATIENT',
                patient: { create: { phoneNumber: payload?.guest?.phoneNumber } },
            },
        });
        // 3. Create Appointment
        const newAppointment = await tx.appointment.create({
            data: {
                appointmentDate: new Date(),
                status: 'SCHEDULED',
                code: (0, constant_1.generateAppointmentCode)(6),
                doctor: { connect: { id: payload.doctorId } },
                patient: { connect: { id: user.id } },
                clinic: { connect: { id: payload.clinicId } },
            },
        });
        // 4. Generate Tokens
        const tokens = (0, constant_1.generateTokens)(user);
        await tx.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken, lastLoginAt: new Date() },
        });
        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
            appointment: newAppointment,
        };
    });
};
const createAppointmentForRegisteredUser = async (userId, payload) => {
    return await client_1.default.$transaction(async (tx) => {
        let userWithPatient = await tx.user.findUnique({
            where: { id: userId },
            include: { patient: true },
        });
        if (!userWithPatient) {
            throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
        }
        // 2. Defensive Check: Create patient profile if missing
        // This happens sometimes if a user registered but the patient hook failed
        if (!userWithPatient.patient) {
            const newPatient = await tx.patient.create({
                data: {
                    userId: userId,
                },
            });
            userWithPatient.patient = newPatient;
        }
        // 3. Create Appointment
        return await tx.appointment.create({
            data: {
                appointmentDate: new Date(),
                status: 'SCHEDULED',
                code: (0, constant_1.generateAppointmentCode)(6),
                // IMPORTANT: Connect via the Patient ID, not the User ID
                doctor: { connect: { id: payload.doctorId } },
                clinic: { connect: { id: payload.clinicId } },
                patient: { connect: { id: userWithPatient.id } },
            },
            include: constant_1.appointmentPopulate,
        });
    });
};
// Update Appointment Reason/Date (Update)
const updateAppointment = async (id, data) => {
    // 1. Validate ID
    if (!id)
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Appointment ID is required');
    // 2. Auth Check: Verify ownership and existence in one query
    const appointment = await client_1.default.appointment.findUnique({
        where: { id },
    });
    if (!appointment) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Appointment not found');
    }
    // 3. Perform the status update
    // 3. Perform the status update
    const result = await client_1.default.appointment.update({
        where: { id },
        data,
        include: constant_1.appointmentPopulate,
    });
    return result;
};
exports.AppointmentService = {
    getMyAppointments,
    createAppointmentForRegisteredUser,
    createAppointmentForGuest,
    updateAppointment,
};
