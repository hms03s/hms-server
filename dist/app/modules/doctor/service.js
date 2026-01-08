"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorService = void 0;
const client_1 = require("@prisma/client");
const http_status_1 = __importDefault(require("http-status"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const pagination_1 = require("../../../helper/pagination");
const client_2 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const constant_1 = require("./constant");
const createDoctor = async (doctorData) => {
    const defaultPassword = 'Password@123';
    const hashedPassword = await bcrypt_1.default.hash(doctorData.user?.password || defaultPassword, 10);
    const doctor = await client_2.default.doctor.create({
        data: {
            user: {
                create: {
                    name: doctorData.user?.name,
                    email: doctorData.user?.email,
                    password: hashedPassword,
                    role: client_1.UserRole.DOCTOR,
                    emailVerified: doctorData.user?.emailVerified ?? false,
                    image: doctorData.user?.image,
                },
            },
            department: doctorData.department,
            specialization: doctorData.specialization,
            hospital: doctorData.hospital,
            position: doctorData.position,
            bio: doctorData.bio,
            gender: doctorData.gender,
            district: doctorData.district,
            city: doctorData.city,
            country: doctorData.country ?? 'Bangladesh',
            education: doctorData.education,
        },
        select: constant_1.DOCTOR_SELECT,
    });
    if (!doctor) {
        throw new apiError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Failed to create doctor');
    }
    return doctor;
};
const getDoctors = async (filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, active, minRating, gender, ...filterData } = filter;
    const andConditions = [];
    // 1. 🔍 Global Search (OR Condition)
    if (searchTerm) {
        andConditions.push({
            OR: [
                { user: { name: { contains: searchTerm, mode: 'insensitive' } } },
                { department: { contains: searchTerm, mode: 'insensitive' } },
                { specialization: { contains: searchTerm, mode: 'insensitive' } },
                { district: { contains: searchTerm, mode: 'insensitive' } }, // Changed from equals to contains
                { city: { contains: searchTerm, mode: 'insensitive' } },
            ],
        });
    }
    // 2. 🟢 Active/Deactivate Status (Corrected Logic)
    if (active !== undefined && active !== null && active !== '') {
        const isActive = active === 'true';
        // If user wants active doctors, deactivate must be false
        andConditions.push({
            user: {
                deactivate: !isActive,
            },
        });
    }
    // 3. ⭐ Rating Filter
    if (minRating) {
        const ratingNum = parseFloat(minRating);
        if (!isNaN(ratingNum)) {
            andConditions.push({ averageRating: { gte: ratingNum } });
        }
    }
    // 4. 🚻 Gender Filter
    if (gender) {
        andConditions.push({ gender });
    }
    // 5. 📍 Specific Filters (Department, District, etc.)
    if (Object.keys(filterData).length > 0) {
        const specificFilters = Object.entries(filterData)
            .filter(([_, value]) => value !== undefined && value !== '')
            .map(([key, value]) => ({
            [key]: { equals: value, mode: 'insensitive' },
        }));
        if (specificFilters.length > 0) {
            andConditions.push({ AND: specificFilters });
        }
    }
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    // 6. 🚀 Database Query
    const [data, total] = await Promise.all([
        client_2.default.doctor.findMany({
            where: whereCondition,
            skip,
            take: limit,
            orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
            select: constant_1.DOCTOR_SELECT,
        }),
        client_2.default.doctor.count({ where: whereCondition }),
    ]);
    const totalPage = Math.ceil(total / limit);
    return {
        meta: { page, limit, total, totalPage },
        data: data,
    };
};
const getDoctorStats = async () => {
    const [activeCount, inactiveCount, departmentStats] = await Promise.all([
        // Count based on the 'active' boolean in Doctor model
        client_2.default.doctor.count({
            where: { active: true },
        }),
        // Count based on 'active' boolean being false
        client_2.default.doctor.count({
            where: { active: false },
        }),
        // Grouping by department
        client_2.default.doctor.groupBy({
            by: ['department'],
            _count: {
                id: true,
            },
            // Since department is String (required) in schema,
            // we just filter for non-empty strings if needed
            where: {
                department: { not: '' },
            },
        }),
    ]);
    return {
        total: activeCount + inactiveCount,
        active: activeCount,
        inactive: inactiveCount,
        departments: departmentStats.map((d) => ({
            name: d.department, // No 'as string' needed now as it's required in schema
            count: d._count.id,
        })),
    };
};
const getDoctorById = async (userId) => {
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'userid is required');
    }
    // Fetch doctor info
    const doctor = await client_2.default.doctor.findUnique({
        where: { userId },
        select: constant_1.DOCTOR_SELECT,
    });
    if (!doctor) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor not found');
    }
    return doctor;
};
const updateDoctor = async (userId, doctorData) => {
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'User ID is required');
    }
    // 1. Verify existence
    const existingDoctor = await client_2.default.doctor.findUnique({
        where: { userId },
    });
    if (!existingDoctor) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor profile not found!');
    }
    const { user, ...restDoctorData } = doctorData;
    const userUpdateData = doctorData.user
        ? {
            name: doctorData.user.name,
            email: doctorData.user.email,
            image: doctorData.user.image,
            password: doctorData.user.password
                ? await bcrypt_1.default.hash(doctorData.user.password, 12)
                : undefined,
        }
        : {};
    // Clean undefined values so they don't overwrite DB with nothing
    const finalUserUpdate = Object.fromEntries(Object.entries(userUpdateData).filter(([_, v]) => v !== undefined));
    const updatedDoctor = await client_2.default.doctor.update({
        where: { userId },
        data: {
            ...restDoctorData,
            user: Object.keys(finalUserUpdate).length > 0 ? { update: finalUserUpdate } : undefined,
        },
        select: constant_1.DOCTOR_SELECT,
    });
    return updatedDoctor;
};
const deleteDoctor = async (userId) => {
    // 1️⃣ Check if doctor exists
    const existingDoctor = await client_2.default.doctor.findUnique({
        where: { userId },
        select: { id: true, userId: true },
    });
    if (!existingDoctor) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor not found');
    }
    // 2️⃣ Soft delete: update user.active to false
    const doctor = await client_2.default.doctor.update({
        where: { userId },
        data: {
            active: false,
        },
        select: constant_1.DOCTOR_SELECT,
    });
    return doctor;
};
exports.DoctorService = {
    createDoctor,
    getDoctors,
    getDoctorStats,
    getDoctorById,
    updateDoctor,
    deleteDoctor,
};
