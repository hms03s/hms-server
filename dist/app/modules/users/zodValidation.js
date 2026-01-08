"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserZodValidation = exports.updateUserRoleSchema = void 0;
const zod_1 = require("zod");
const constant_1 = require("../../../constants/constant");
exports.updateUserRoleSchema = zod_1.z.object({
    body: zod_1.z.object({
        role: constant_1.userRoleEnum,
    }),
});
exports.UserZodValidation = {
    updateUserRoleSchema: exports.updateUserRoleSchema,
};
