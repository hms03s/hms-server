"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicMembershipZodValidation = exports.updateClinicMembershipSchema = exports.createClinicMembershipSchema = exports.clinicMembershipSchema = void 0;
const zod_1 = require("zod");
exports.clinicMembershipSchema = zod_1.z.object({
    doctorId: zod_1.z.string(),
    fee: zod_1.z.coerce.number().min(0, 'Fee cannot be negative'),
    maxAppointments: zod_1.z.coerce.number().min(1, 'At least 1 appointment is required').default(20),
    discount: zod_1.z.coerce
        .number()
        .min(0, 'Discount cannot be negative')
        .max(100, 'Discount cannot exceed 100%')
        .default(0),
});
// Schema for creating a new ClinicMembership
exports.createClinicMembershipSchema = zod_1.z.object({
    body: exports.clinicMembershipSchema,
});
// Schema for updating an existing ClinicMembership
exports.updateClinicMembershipSchema = zod_1.z.object({
    body: exports.clinicMembershipSchema.partial(),
});
exports.ClinicMembershipZodValidation = {
    createClinicMembershipSchema: exports.createClinicMembershipSchema,
    updateClinicMembershipSchema: exports.updateClinicMembershipSchema,
};
