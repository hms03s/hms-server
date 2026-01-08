"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserZodValidation = exports.updateUserRoleSchema = exports.updateUserSchema = exports.createUserSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const userCoreSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    role: client_1.UserRole,
    image: zod_1.z.string().nullable().optional(),
});
exports.createUserSchema = userCoreSchema.extend({
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
exports.updateUserSchema = userCoreSchema.partial().extend({
    body: zod_1.z.object({ id: zod_1.z.string().cuid().optional() }),
});
exports.updateUserRoleSchema = zod_1.z.object({
    body: zod_1.z.object({
        role: client_1.UserRole,
    }),
});
exports.UserZodValidation = {
    createUserSchema: exports.createUserSchema,
    updateUserSchema: exports.updateUserSchema,
    updateUserRoleSchema: exports.updateUserRoleSchema,
};
