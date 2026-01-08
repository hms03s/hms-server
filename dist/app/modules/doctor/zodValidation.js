"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorZodValidation = exports.updateDoctorSchema = exports.createDoctorSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const constant_1 = require("../../../constants/constant");
const doctorBodySchema = zod_1.z.object({
    department: zod_1.z.string().min(1, 'Department is required'),
    specialization: zod_1.z.string().optional(),
    bio: zod_1.z.string().max(1000).optional(),
    gender: zod_1.z.nativeEnum(client_1.Gender).optional(),
    website: zod_1.z.string().url().optional().or(zod_1.z.literal('')),
    position: zod_1.z.string().optional(),
    hospital: zod_1.z.string().optional(),
    active: zod_1.z.boolean().default(true),
    district: zod_1.z.string().optional(),
    city: zod_1.z.string().optional(),
    country: zod_1.z.string().default('Bangladesh'),
    education: zod_1.z.string().optional(),
    user: zod_1.z.object({
        name: zod_1.z.string().min(2),
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(8),
        image: zod_1.z.string().default('null'),
        emailVerified: zod_1.z.boolean().optional(),
        active: zod_1.z.boolean(),
        role: constant_1.userRoleEnum,
    }),
});
exports.createDoctorSchema = zod_1.z.object({
    body: doctorBodySchema,
});
exports.updateDoctorSchema = zod_1.z.object({
    body: doctorBodySchema.partial(),
});
exports.DoctorZodValidation = {
    createDoctorSchema: exports.createDoctorSchema,
    updateDoctorSchema: exports.updateDoctorSchema,
};
