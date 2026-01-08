"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const service_1 = require("./service");
const createSchedule = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const payload = req.body;
    // Logic: Create a new schedule linked to a membership
    const result = await service_1.ScheduleService.createSchedule(payload);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Schedule created successfully',
        data: result,
    });
});
const updateSchedule = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params; // Get schedule ID from URL params
    const payload = req.body;
    if (!id)
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Schedule ID is required');
    // Logic: Update the specific schedule using its ID and the data payload
    const result = await service_1.ScheduleService.updateSchedule(id, payload);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Schedule updated successfully',
        data: result,
    });
});
const deleteSchedule = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    if (!id)
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Schedule ID is required');
    await service_1.ScheduleService.deleteSchedule(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Schedule deleted successfully',
        data: null,
    });
});
exports.ScheduleController = {
    createSchedule,
    updateSchedule,
    deleteSchedule,
};
