"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicService = exports.getClinicById = void 0;
const client_1 = require("@prisma/client");
const http_status_1 = __importDefault(require("http-status"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const pagination_1 = require("../../../helper/pagination");
const client_2 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const constant_1 = require("./constant");
const createClinic = async (clinicData) => {
    const defaultPassword = 'Password@123';
    const hashedPassword = await bcrypt_1.default.hash(clinicData.user?.password || defaultPassword, 10);
    const clinic = await client_2.default.clinic.create({
        data: {
            user: {
                create: {
                    name: clinicData.user?.name,
                    email: clinicData.user?.email,
                    password: hashedPassword,
                    role: client_1.UserRole.CLINIC,
                    image: clinicData.user?.image,
                },
            },
            phoneNumber: clinicData.phoneNumber,
            active: clinicData?.active,
            description: clinicData?.description,
            openingHour: clinicData?.openingHour,
            address: clinicData?.address,
            establishedYear: clinicData?.establishedYear,
            district: clinicData.district,
            city: clinicData.city,
            country: clinicData.country ?? 'Bangladesh',
        },
        select: constant_1.CLINIC_SELECT,
    });
    if (!clinic) {
        throw new apiError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Failed to create doctor');
    }
    return clinic;
};
const getClinics = async (filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, active, minRating, ...filterData } = filter;
    const andConditions = [];
    if (searchTerm) {
        andConditions.push({
            OR: [
                { user: { name: { contains: searchTerm, mode: 'insensitive' } } },
                { city: { contains: searchTerm, mode: 'insensitive' } },
                { district: { contains: searchTerm, mode: 'insensitive' } },
            ],
        });
    }
    if (active !== undefined && active !== null && active !== '') {
        const isActive = active === 'true';
        andConditions.push({
            active: isActive,
        });
    }
    if (minRating) {
        const ratingNum = parseFloat(minRating);
        if (!isNaN(ratingNum)) {
            andConditions.push({ averageRating: { gte: ratingNum } });
        }
    }
    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.entries(filterData).map(([key, value]) => ({
                [key]: { equals: value, mode: 'insensitive' },
            })),
        });
    }
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    const [data, total] = await Promise.all([
        client_2.default.clinic.findMany({
            where: whereCondition,
            skip,
            take: limit,
            orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
            select: constant_1.CLINIC_SELECT,
        }),
        client_2.default.clinic.count({ where: whereCondition }),
    ]);
    return {
        meta: { page, limit, total },
        data,
    };
};
const getClinicStats = async () => {
    const [activeCount, inactiveCount] = await Promise.all([
        // Count based on the 'active' boolean in Doctor model
        client_2.default.clinic.count({
            where: { active: true },
        }),
        // Count based on 'active' boolean being false
        client_2.default.clinic.count({
            where: { active: false },
        }),
    ]);
    return {
        total: activeCount + inactiveCount,
        active: activeCount,
        inactive: inactiveCount,
    };
};
const getClinicById = async (userId) => {
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'userid is required');
    }
    // Fetch Clinic info
    const clinic = await client_2.default.clinic.findUnique({
        where: { userId },
        select: constant_1.CLINIC_SELECT,
    });
    if (!clinic) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Clinic not found');
    }
    return clinic;
};
exports.getClinicById = getClinicById;
const updateClinic = async (userId, clinicData) => {
    // Prepare user update data
    const userData = {};
    if (clinicData.user) {
        if (clinicData.user.password) {
            userData.password = await bcrypt_1.default.hash(clinicData.user.password, 10);
        }
        if (clinicData.user.name)
            userData.name = clinicData.user.name;
        if (clinicData.user.deactivate)
            userData.deactivate = clinicData.user.deactivate;
        if (clinicData.user.email)
            userData.email = clinicData.user.email;
        if (clinicData.user.emailVerified !== undefined)
            userData.emailVerified = clinicData.user.emailVerified;
        if (clinicData.user.image)
            userData.image = clinicData.user.image;
    }
    // Check if the user exists
    const existingUser = await client_2.default.user.findUnique({ where: { id: userId } });
    if (!existingUser) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    const clinic = await client_2.default.clinic.upsert({
        where: { userId },
        create: {
            userId,
            address: clinicData.address ?? '',
            district: clinicData.district ?? '',
            city: clinicData.city ?? '',
            country: clinicData.country ?? 'Bangladesh',
            phoneNumber: clinicData.phoneNumber ?? '',
            establishedYear: clinicData.establishedYear,
            description: clinicData.description,
            active: clinicData?.active,
            openingHour: clinicData.openingHour,
            website: clinicData.website,
        },
        update: {
            address: clinicData.address,
            district: clinicData.district,
            city: clinicData.city,
            active: clinicData?.active,
            country: clinicData.country,
            website: clinicData.website,
            phoneNumber: clinicData.phoneNumber,
            description: clinicData.description,
            openingHour: clinicData.openingHour,
            establishedYear: clinicData.establishedYear,
            user: {
                update: {
                    deactivate: clinicData.user?.deactivate,
                    name: clinicData.user?.name,
                    image: clinicData.user?.image,
                },
            },
        },
        select: constant_1.CLINIC_SELECT,
    });
    if (Object.keys(userData).length > 0) {
        await client_2.default.user.update({
            where: { id: userId },
            data: userData,
        });
    }
    return clinic;
};
const deleteClinic = async (userId) => {
    // 1️⃣ Check if Clinic exists
    const existingClinic = await client_2.default.clinic.findUnique({
        where: { userId },
        select: { id: true, userId: true },
    });
    if (!existingClinic) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Clinic not found');
    }
    // 2️⃣ Soft delete: update user.active to false
    const clinic = await client_2.default.clinic.update({
        where: { userId },
        data: {
            active: false,
        },
        select: constant_1.CLINIC_SELECT,
    });
    return clinic;
};
exports.ClinicService = {
    createClinic,
    getClinics,
    getClinicStats,
    getClinicById: exports.getClinicById,
    updateClinic,
    deleteClinic,
};
