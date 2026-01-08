"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicMembershipZodValidation = exports.updateClinicMembershipSchema = exports.createClinicMembershipSchema = exports.clinicMembershipSchema = void 0;
const zod_1 = require("zod");
// Base ClinicMembership schema
exports.clinicMembershipSchema = zod_1.z.object({
    id: zod_1.z.string().cuid(),
    doctorId: zod_1.z.string().cuid(),
    clinicId: zod_1.z.string().cuid(),
    isActive: zod_1.z.boolean(),
    fee: zod_1.z.number(),
    slotDuration: zod_1.z.number(),
    maxAppointments: zod_1.z.number(),
    discount: zod_1.z.number(),
    joinedAt: zod_1.z.string(),
});
// Schema for creating a new ClinicMembership
exports.createClinicMembershipSchema = zod_1.z.object({
    doctorId: zod_1.z.string().cuid(),
    clinicId: zod_1.z.string().cuid(),
    isActive: zod_1.z.boolean().optional(),
    fee: zod_1.z.number(),
    slotDuration: zod_1.z.number().optional(),
    maxAppointments: zod_1.z.number().optional(),
    discount: zod_1.z.number().optional(),
    joinedAt: zod_1.z.string().optional(),
});
// Schema for updating an existing ClinicMembership
exports.updateClinicMembershipSchema = zod_1.z.object({
    doctorId: zod_1.z.string().cuid().optional(),
    clinicId: zod_1.z.string().cuid().optional(),
    isActive: zod_1.z.boolean().optional(),
    fee: zod_1.z.number().optional(),
    slotDuration: zod_1.z.number().optional(),
    maxAppointments: zod_1.z.number().optional(),
    discount: zod_1.z.number().optional(),
    joinedAt: zod_1.z.string().optional(),
});
exports.ClinicMembershipZodValidation = {
    clinicMembershipSchema: exports.clinicMembershipSchema,
    createClinicMembershipSchema: exports.createClinicMembershipSchema,
    updateClinicMembershipSchema: exports.updateClinicMembershipSchema,
};
