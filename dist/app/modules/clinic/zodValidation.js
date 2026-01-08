"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicZodValidation = exports.updateClinicSchema = exports.createClinicSchema = exports.clinicSchema = void 0;
const zod_1 = require("zod");
const constant_1 = require("../../../constants/constant");
exports.clinicSchema = zod_1.z.object({
    id: zod_1.z.string().cuid(),
    userId: zod_1.z.string().cuid(),
    user: zod_1.z.object({
        name: zod_1.z.string().min(2),
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(8),
        deactivate: zod_1.z.boolean().default(true),
        image: zod_1.z.string().default('null'),
        emailVerified: zod_1.z.boolean().optional(),
        role: constant_1.userRoleEnum,
    }),
    phoneNumber: zod_1.z.string().min(11, 'Phone number is too short'),
    description: zod_1.z.string().nullable(),
    openingHour: zod_1.z.string().nullable(),
    establishedYear: zod_1.z.number().nullable(),
    active: zod_1.z.boolean().default(false),
    website: zod_1.z.string().nullable(),
    address: zod_1.z.string().nullable(),
    district: zod_1.z.string().nullable(),
    city: zod_1.z.string().nullable(),
    country: zod_1.z.string().min(1, 'Country is required'),
    createdAt: zod_1.z.coerce.date(),
    updatedAt: zod_1.z.coerce.date(),
});
// --- CREATE CLINIC SCHEMA ---
// We omit system-generated fields and relations
exports.createClinicSchema = zod_1.z.object({
    body: exports.clinicSchema
        .omit({
        id: true,
        createdAt: true,
        updatedAt: true,
    })
        .extend({
        userId: zod_1.z.string().cuid().optional(),
    }),
});
exports.updateClinicSchema = zod_1.z.object({
    body: exports.createClinicSchema.shape.body.partial(),
});
exports.ClinicZodValidation = {
    clinicSchema: exports.clinicSchema,
    createClinicSchema: exports.createClinicSchema,
    updateClinicSchema: exports.updateClinicSchema,
};
