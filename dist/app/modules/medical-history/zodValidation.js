"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MedicalHistoryZodValidation = exports.updateMedicalHistorySchema = exports.createMedicalHistorySchema = exports.medicalHistorySchema = void 0;
const zod_1 = require("zod");
exports.medicalHistorySchema = zod_1.z.object({
    appointmentId: zod_1.z.string().cuid(),
    name: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    document: zod_1.z.string().optional(),
});
exports.createMedicalHistorySchema = zod_1.z.object({
    body: exports.medicalHistorySchema,
});
exports.updateMedicalHistorySchema = zod_1.z.object({
    body: exports.medicalHistorySchema.partial(),
});
exports.MedicalHistoryZodValidation = {
    medicalHistorySchema: exports.medicalHistorySchema,
    createMedicalHistorySchema: exports.createMedicalHistorySchema,
    updateMedicalHistorySchema: exports.updateMedicalHistorySchema,
};
