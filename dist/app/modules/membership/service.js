"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MembershipService = exports.getClinicMemberships = exports.createMembership = void 0;
const http_status_1 = __importDefault(require("http-status"));
const pagination_1 = require("../../../helper/pagination");
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
// current logged in   user
const createMembership = async (userId, payload) => {
    const { doctorId, fee, maxAppointments, discount } = payload;
    const exitingClinic = await client_1.default.clinic.findFirst({
        where: { userId },
    });
    if (!exitingClinic) {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'First setup your profile !');
    }
    const existingMembership = await client_1.default.membership.findFirst({
        where: {
            doctorId,
            clinicId: exitingClinic?.id,
        },
        select: { id: true },
    });
    if (existingMembership) {
        throw new apiError_1.default(http_status_1.default.CONFLICT, 'Membership between this doctor and clinic already exists');
    }
    // ---- CREATE MEMBERSHIP ----
    const membership = await client_1.default.membership.create({
        data: {
            doctorId,
            clinicId: exitingClinic?.id,
            fee,
            maxAppointments,
            discount,
        },
    });
    return membership;
};
exports.createMembership = createMembership;
const getClinicMemberships = async (userId, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    // 1. Check user exists
    const existingUser = await client_1.default.user.findUnique({
        where: { id: userId },
        select: { clinic: { select: { id: true } } },
    });
    if (!existingUser) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    // 2. Check user has a clinic
    if (!existingUser.clinic || !existingUser.clinic.id) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'User does not belong to any clinic');
    }
    const clinicId = existingUser.clinic.id;
    // 4. Fetch memberships
    const memberships = await client_1.default.membership.findMany({
        where: { clinicId },
        include: {
            doctor: {
                select: {
                    id: true,
                    userId: true,
                    specialization: true,
                    department: true,
                    position: true,
                    hospital: true,
                    averageRating: true,
                    reviewsCount: true,
                    country: true,
                    gender: true,
                    user: {
                        select: {
                            name: true,
                            email: true,
                            image: true,
                            id: true,
                        },
                    },
                },
            },
            schedules: true,
        },
    });
    // 5. Count total
    const total = await client_1.default.membership.count({
        where: { clinicId },
    });
    return {
        meta: {
            page: Number(page),
            limit: Number(limit),
            total,
        },
        data: memberships,
    };
};
exports.getClinicMemberships = getClinicMemberships;
const updateMembership = async (userId, membershipId, payload) => {
    // 1. Find the clinic associated with the logged-in user
    const existingClinic = await client_1.default.clinic.findFirst({
        where: { userId },
        select: { id: true },
    });
    if (!existingClinic) {
        throw new apiError_1.default(http_status_1.default.FORBIDDEN, 'Clinic profile not found!');
    }
    // 2. Ensure the membership exists and belongs to THIS clinic
    const membershipToUpdate = await client_1.default.membership.findUnique({
        where: {
            id: membershipId,
            clinicId: existingClinic.id,
        },
    });
    if (!membershipToUpdate) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Membership not found or you do not have permission to edit it');
    }
    // 3. Perform the update
    const updatedMembership = await client_1.default.membership.update({
        where: { id: membershipId },
        data: payload,
        include: {
            doctor: {
                include: {
                    user: true,
                },
            },
        },
    });
    return updatedMembership;
};
const deleteMembership = async (membershipId, id) => {
    const user = await client_1.default.user.findUnique({
        where: { id },
        select: { clinic: { select: { id: true } } },
    });
    if (!user) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    // Delete user
    await client_1.default.membership.delete({
        where: { id: membershipId },
    });
    return { message: 'User deleted successfully' };
};
exports.MembershipService = {
    createMembership: exports.createMembership,
    getClinicMemberships: exports.getClinicMemberships,
    updateMembership,
    deleteMembership,
};
