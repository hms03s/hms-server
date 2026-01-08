"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
/**
 * Create a new schedule
 */
const createSchedule = async (data) => {
    const isMembershipExist = await client_1.default.membership.findUnique({
        where: { id: data.membershipId },
    });
    if (!isMembershipExist) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Clinic Membership not found');
    }
    const result = await client_1.default.schedule.create({
        data,
    });
    return result;
};
/**
 * Update an existing schedule
 */
const updateSchedule = async (id, payload) => {
    const isExist = await client_1.default.schedule.findUnique({
        where: { id },
    });
    if (!isExist) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Schedule not found');
    }
    const result = await client_1.default.schedule.update({
        where: { id },
        data: payload,
    });
    return result;
};
/**
 * Delete a schedule
 */
const deleteSchedule = async (id) => {
    const isExist = await client_1.default.schedule.findUnique({
        where: { id },
    });
    if (!isExist) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Schedule not found');
    }
    const result = await client_1.default.schedule.delete({
        where: { id },
    });
    return result;
};
exports.ScheduleService = {
    createSchedule,
    updateSchedule,
    deleteSchedule,
};
