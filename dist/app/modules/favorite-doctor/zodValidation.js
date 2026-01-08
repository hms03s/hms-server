"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FavoriteDoctorZodValidation = exports.updateFavoriteDoctorSchema = exports.createFavoriteDoctorSchema = exports.favoriteDoctorSchema = void 0;
const zod_1 = require("zod");
// Base Favorite Doctor schema
exports.favoriteDoctorSchema = zod_1.z.object({
    id: zod_1.z.string().cuid(),
    userId: zod_1.z.string().cuid(),
    doctorId: zod_1.z.string().cuid(),
    patientId: zod_1.z.string().cuid(),
    createdAt: zod_1.z.string(),
});
// Schema for creating a new Favorite Doctor entry
exports.createFavoriteDoctorSchema = zod_1.z.object({
    userId: zod_1.z.string().cuid(),
    doctorId: zod_1.z.string().cuid(),
    patientId: zod_1.z.string().cuid(),
});
// Schema for updating an existing Favorite Doctor entry
exports.updateFavoriteDoctorSchema = zod_1.z.object({
    userId: zod_1.z.string().cuid().optional(),
    doctorId: zod_1.z.string().cuid().optional(),
    patientId: zod_1.z.string().cuid().optional(),
});
exports.FavoriteDoctorZodValidation = {
    favoriteDoctorSchema: exports.favoriteDoctorSchema,
    createFavoriteDoctorSchema: exports.createFavoriteDoctorSchema,
    updateFavoriteDoctorSchema: exports.updateFavoriteDoctorSchema,
};
