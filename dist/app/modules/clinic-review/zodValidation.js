"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicReviewZodValidation = exports.updateClinicReviewSchema = exports.createClinicReviewSchema = exports.clinicReviewSchema = void 0;
const zod_1 = require("zod");
const zodValidation_1 = require("../clinic/zodValidation");
const zodValidation_2 = require("../patient/zodValidation");
// Base ClinicReview schema
exports.clinicReviewSchema = zod_1.z.object({
    id: zod_1.z.string().cuid(),
    patientId: zod_1.z.string().cuid(),
    patient: zodValidation_2.patientSchema.optional(),
    clinicId: zod_1.z.string().cuid(),
    clinic: zodValidation_1.clinicSchema.optional(),
    rating: zod_1.z.number().min(1).max(5),
    comment: zod_1.z.string().optional(),
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
});
// Schema for creating a new ClinicReview
exports.createClinicReviewSchema = zod_1.z.object({
    patientId: zod_1.z.string().cuid(),
    clinicId: zod_1.z.string().cuid(),
    rating: zod_1.z.number().min(1).max(5),
    comment: zod_1.z.string().optional(),
});
// Schema for updating an existing ClinicReview
exports.updateClinicReviewSchema = zod_1.z.object({
    rating: zod_1.z.number().min(1).max(5).optional(),
    comment: zod_1.z.string().optional(),
});
exports.ClinicReviewZodValidation = {
    clinicReviewSchema: exports.clinicReviewSchema,
    createClinicReviewSchema: exports.createClinicReviewSchema,
    updateClinicReviewSchema: exports.updateClinicReviewSchema,
};
