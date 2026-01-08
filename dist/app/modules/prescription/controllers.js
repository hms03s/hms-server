"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const interface_1 = require("../user/interface");
const service_1 = require("./service");
const getCurrentUser = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId)
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Not authenticated');
    const user = await service_1.UserService.getCurrentUser(userId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User profile retrieved successfully',
        data: user,
    });
});
const getUsers = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    const filter = (0, pick_1.default)(req.query, interface_1.UserFilterableFields);
    const result = await service_1.UserService.getUsers(filter, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Users retrieved successfully',
        meta: result?.meta || null,
        data: result?.data || null,
    });
});
const getUserById = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    const user = await service_1.UserService.getUserById(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User retrieved successfully',
        data: user,
    });
});
const updateUserRole = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    const updatedUser = await service_1.UserService.updateUserRole(id, role);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User role updated successfully',
        data: updatedUser,
    });
});
const deleteUser = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    await service_1.UserService.deleteUser(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User deleted successfully',
        data: null,
    });
});
exports.UserController = {
    getUsers,
    getUserById,
    updateUserRole,
    deleteUser,
    getCurrentUser,
};
