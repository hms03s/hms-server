"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientZodValidation = exports.updatePatientSchema = void 0;
const zod_1 = require("zod");
exports.updatePatientSchema = zod_1.z.object({
    body: zod_1.z
        .object({
        age: zod_1.z.number().nullable().optional(), // Now accepts number, undefined, or null
        gender: zod_1.z.enum(['MALE', 'FEMALE', 'OTHER']),
        bloodGroup: zod_1.z.string().nullable().optional(),
        phoneNumber: zod_1.z.string().nullable().optional(), // This fixes your specific error
        address: zod_1.z.string().nullable().optional(),
        district: zod_1.z.string().nullable().optional(),
        city: zod_1.z.string().nullable().optional(),
        country: zod_1.z.string().nullable().optional(),
        name: zod_1.z.string().min(2),
        email: zod_1.z.string().email(),
        image: zod_1.z.string(),
        deactivate: zod_1.z.boolean().default(false),
    })
        .partial(),
});
exports.PatientZodValidation = {
    updatePatientSchema: exports.updatePatientSchema,
};
