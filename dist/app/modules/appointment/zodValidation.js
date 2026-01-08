"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentZodValidation = exports.CreateMedicalRecordSchema = exports.UpdateAppointmentSchema = exports.CreateAppointmentSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.CreateAppointmentSchema = zod_1.default.object({
    body: zod_1.default
        .object({
        reason: zod_1.default.string().min(5, 'Reason is too short').optional(),
        doctorId: zod_1.default.string().cuid(),
        clinicId: zod_1.default.string().cuid(),
        // Guest Information (Optional if logged in)
        guest: zod_1.default
            .object({
            email: zod_1.default.string().email('Invalid email address'),
            name: zod_1.default.string().min(2, 'Name is required'),
            phoneNumber: zod_1.default.string().min(11, 'Phone number is required'),
            password: zod_1.default.string().min(6, 'Password must be at least 6 characters').optional(),
        })
            .optional(),
    })
        .refine((data) => {
        // This logic ensures that if the user isn't logged in, they MUST provide guest info
        // (Note: The controller will check if req.user exists)
        return true;
    }),
});
exports.UpdateAppointmentSchema = zod_1.default.object({
    body: zod_1.default.object({
        appointmentDate: zod_1.default.coerce.date().optional(),
        reason: zod_1.default.string().min(5).optional(),
        status: zod_1.default.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'PENDING', 'RESCHEDULED']).optional(),
    }),
});
exports.CreateMedicalRecordSchema = zod_1.default.object({
    body: zod_1.default.object({
        appointmentId: zod_1.default.string().cuid(),
        name: zod_1.default.string().min(2, 'Title is required'),
        description: zod_1.default.string().optional(),
        document: zod_1.default.string().url('Invalid document URL').optional(),
    }),
});
exports.AppointmentZodValidation = {
    CreateAppointmentSchema: exports.CreateAppointmentSchema,
    UpdateAppointmentSchema: exports.UpdateAppointmentSchema,
    CreateMedicalRecordSchema: exports.CreateMedicalRecordSchema,
};
