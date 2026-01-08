"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorReviewZodValidation = exports.updateDoctorReviewSchema = exports.createDoctorReviewSchema = exports.doctorReviewSchema = void 0;
const zod_1 = require("zod");
// Base Doctor Review schema
exports.doctorReviewSchema = zod_1.z.object({
    body: zod_1.z.object({
        id: zod_1.z.string().cuid(),
        patientId: zod_1.z.string().cuid(),
        doctorId: zod_1.z.string().cuid(),
        rating: zod_1.z.number().min(1).max(5),
        comment: zod_1.z.string().optional(),
        createdAt: zod_1.z.string(),
        updatedAt: zod_1.z.string(),
    }),
});
// Schema for creating a new Doctor Review
exports.createDoctorReviewSchema = zod_1.z.object({
    body: zod_1.z.object({
        patientId: zod_1.z.string().cuid(),
        doctorId: zod_1.z.string().cuid(),
        rating: zod_1.z.number().min(1).max(5),
        comment: zod_1.z.string().optional(),
    }),
});
// Schema for updating an existing Doctor Review
exports.updateDoctorReviewSchema = zod_1.z.object({
    patientId: zod_1.z.string().cuid().optional(),
    doctorId: zod_1.z.string().cuid().optional(),
    rating: zod_1.z.number().min(1).max(5).optional(),
    comment: zod_1.z.string().optional(),
});
exports.DoctorReviewZodValidation = {
    doctorReviewSchema: exports.doctorReviewSchema,
    createDoctorReviewSchema: exports.createDoctorReviewSchema,
    updateDoctorReviewSchema: exports.updateDoctorReviewSchema,
};
