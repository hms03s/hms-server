"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MembershipController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../constants/pagination");
const pick_1 = __importDefault(require("../../../helper/pick"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const service_1 = require("./service");
const createMembership = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'userid is required');
    }
    const result = await service_1.MembershipService.createMembership(userId, req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Membership created successfully',
        data: result || null,
    });
});
const getClinicMemberships = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    const paginationOptions = (0, pick_1.default)(req.query, pagination_1.paginationFields);
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized ');
    }
    const result = await service_1.MembershipService.getClinicMemberships(userId, paginationOptions);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Memberships retrieved successfully',
        data: result?.data || null,
    });
});
const updateMemberships = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    const { membershipId } = req.params;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized ');
    }
    const result = await service_1.MembershipService.updateMembership(userId, membershipId, req.body);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Memberships retrieved successfully',
        data: result || null,
    });
});
const deleteMembership = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { membershipId } = req.params;
    const id = req.user?.id;
    if (!id) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    await service_1.MembershipService.deleteMembership(membershipId, id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Membership deleted successfully',
        data: null,
    });
});
exports.MembershipController = {
    createMembership,
    getClinicMemberships,
    updateMemberships,
    deleteMembership,
};
