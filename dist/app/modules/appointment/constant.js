"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentsFilterableFields = exports.generateTokens = exports.generateAppointmentCode = exports.appointmentPopulate = void 0;
const helper_1 = require("../../../helper");
exports.appointmentPopulate = {
    doctor: {
        select: {
            id: true,
            name: true,
            image: true,
            email: true,
            doctor: { select: { department: true, specialization: true } },
        },
    },
    patient: {
        select: {
            id: true,
            name: true,
            image: true,
            email: true,
            patient: { select: { phoneNumber: true, bloodGroup: true } }, // Profile info
        },
    },
    clinic: {
        select: {
            id: true,
            name: true,
            image: true,
            clinic: { select: { address: true, city: true, district: true } }, // Profile info
        },
    },
    medicalRecords: true,
};
const generateAppointmentCode = (length = 8) => {
    return Math.random()
        .toString(36)
        .substring(2, 2 + length)
        .toUpperCase();
};
exports.generateAppointmentCode = generateAppointmentCode;
const generateTokens = (user) => {
    const payload = { userId: user.id, email: user.email, role: user.role };
    return {
        accessToken: helper_1.jwtTokenHelper.accessToken(payload),
        refreshToken: helper_1.jwtTokenHelper.refreshToken(payload),
    };
};
exports.generateTokens = generateTokens;
exports.AppointmentsFilterableFields = ['status', 'date'];
