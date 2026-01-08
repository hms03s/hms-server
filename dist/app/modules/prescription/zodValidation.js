"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrescriptionZodValidation = exports.updatePrescriptionSchema = exports.createPrescriptionSchema = exports.prescriptionSchema = void 0;
const zod_1 = require("zod");
// Base Prescription schema
exports.prescriptionSchema = zod_1.z.object({
    id: zod_1.z.string().cuid(),
    doctorId: zod_1.z.string().cuid(),
    patientId: zod_1.z.string().cuid(),
    appointmentId: zod_1.z.string().cuid().optional(),
    image: zod_1.z.string().optional(),
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
});
// Schema for creating a new Prescription
exports.createPrescriptionSchema = zod_1.z.object({
    doctorId: zod_1.z.string().cuid(),
    patientId: zod_1.z.string().cuid(),
    appointmentId: zod_1.z.string().cuid().optional(),
    image: zod_1.z.string().optional(),
});
// Schema for updating an existing Prescription
exports.updatePrescriptionSchema = zod_1.z.object({
    doctorId: zod_1.z.string().cuid().optional(),
    patientId: zod_1.z.string().cuid().optional(),
    appointmentId: zod_1.z.string().cuid().optional(),
    image: zod_1.z.string().optional(),
});
exports.PrescriptionZodValidation = {
    prescriptionSchema: exports.prescriptionSchema,
    createPrescriptionSchema: exports.createPrescriptionSchema,
    updatePrescriptionSchema: exports.updatePrescriptionSchema,
};
