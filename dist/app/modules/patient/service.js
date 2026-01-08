"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = __importDefault(require("../../../prisma/client"));
const pagination_1 = require("../../../helper/pagination");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const constant_1 = require("./constant");
const getPatients = async (filter, options) => {
    const { page, limit, skip, sortBy, sortOrder } = (0, pagination_1.paginationCalculator)(options);
    const { searchTerm, active, gender, ...filterData } = filter;
    const andConditions = [];
    // --- Filter Logic ---
    if (searchTerm) {
        andConditions.push({
            OR: [
                { user: { name: { contains: searchTerm, mode: 'insensitive' } } },
                { district: { contains: searchTerm, mode: 'insensitive' } },
                { city: { contains: searchTerm, mode: 'insensitive' } },
            ],
        });
    }
    if (active !== undefined && active !== '') {
        andConditions.push({
            user: { deactivate: active === 'true' },
        });
    }
    if (gender) {
        andConditions.push({ gender });
    }
    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.entries(filterData).map(([key, value]) => ({
                [key]: { equals: value, mode: 'insensitive' },
            })),
        });
    }
    const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};
    // --- Database Query ---
    const [patients, total] = await Promise.all([
        client_1.default.patient.findMany({
            where: whereCondition,
            skip,
            take: limit,
            orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
            select: {
                id: true,
                gender: true,
                address: true,
                age: true,
                phoneNumber: true,
                bloodGroup: true,
                district: true,
                city: true,
                createdAt: true,
                updatedAt: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                        deactivate: true,
                        _count: {
                            select: { appointmentsAsPatient: true },
                        },
                        appointmentsAsPatient: {
                            orderBy: { appointmentDate: 'desc' },
                            take: 1,
                            select: {
                                id: true,
                                appointmentDate: true,
                                status: true,
                                doctor: { select: { name: true, image: true } },
                                clinic: { select: { name: true, image: true } },
                                _count: { select: { medicalRecords: true } },
                            },
                        },
                    },
                },
            },
        }),
        client_1.default.patient.count({ where: whereCondition }),
    ]);
    // --- Data Formatting & Flattening ---
    const formattedData = patients.map((patient) => {
        const { user, ...patientData } = patient;
        const latestApp = user.appointmentsAsPatient[0] || null;
        return {
            ...patientData,
            // User details merged into root
            name: user.name,
            email: user.email,
            image: user.image,
            deactivate: user.deactivate,
            userId: user.id,
            totalAppointments: user._count.appointmentsAsPatient,
            latestAppointment: latestApp
                ? {
                    id: latestApp.id,
                    date: latestApp.appointmentDate,
                    status: latestApp.status,
                    doctorName: latestApp.doctor?.name,
                    clinicName: latestApp.clinic?.name,
                    medicalRecordsCount: latestApp._count.medicalRecords,
                }
                : null,
        };
    });
    return {
        meta: { page, limit, total },
        data: formattedData,
    };
};
const getPatientStats = async () => {
    const [activeCount, inactiveCount] = await Promise.all([
        // Count based on the 'active' boolean in Doctor model
        client_1.default.patient.count({
            where: { user: { deactivate: false } },
        }),
        client_1.default.patient.count({
            where: { user: { deactivate: true } },
        }),
    ]);
    return {
        total: activeCount + inactiveCount,
        active: activeCount,
        inactive: inactiveCount,
    };
};
const updatePatient = async (userId, // This could be userId OR patientId
payload) => {
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'User ID is required');
    }
    // 1. Find the patient first to get their ACTUAL userId and id
    const existingPatient = await client_1.default.patient.findFirst({
        where: {
            OR: [{ userId: userId }, { id: userId }],
        },
    });
    if (!existingPatient) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Patient profile not found!');
    }
    const { name, email, image, deactivate, ...patientData } = payload;
    const userUpdateData = {};
    if (name !== undefined)
        userUpdateData.name = name;
    if (email !== undefined)
        userUpdateData.email = email;
    if (image !== undefined)
        userUpdateData.image = image;
    if (deactivate !== undefined)
        userUpdateData.deactivate = deactivate;
    // 4. Execute Update using the verified userId from the existing record
    const updatedData = await client_1.default.patient.update({
        where: {
            userId: existingPatient.userId, // FIX: Use the userId from the record we found
        },
        data: {
            ...patientData,
            country: patientData.country || 'Bangladesh',
            ...(Object.keys(userUpdateData).length > 0 && {
                user: {
                    update: userUpdateData,
                },
            }),
        },
        include: {
            user: {
                select: {
                    name: true,
                    email: true,
                    image: true,
                    deactivate: true,
                    _count: {
                        select: { appointmentsAsPatient: true },
                    },
                },
            },
        },
    });
    return {
        id: updatedData.id,
        userId: updatedData.userId,
        age: updatedData.age,
        gender: updatedData.gender,
        address: updatedData.address,
        district: updatedData.district,
        city: updatedData.city,
        bloodGroup: updatedData.bloodGroup,
        phoneNumber: updatedData.phoneNumber,
        name: updatedData.user.name,
        email: updatedData.user.email,
        image: updatedData.user.image,
        deactivate: updatedData.user.deactivate,
        latestAppointment: null,
        totalAppointments: updatedData.user._count.appointmentsAsPatient,
        createdAt: updatedData.createdAt,
        updatedAt: updatedData.updatedAt,
    };
};
const getPatientById = async (id) => {
    if (!id) {
        throw new apiError_1.default(http_status_1.default.BAD_REQUEST, 'Patient ID is required');
    }
    const patient = await client_1.default.patient.findUnique({
        where: { userId: id },
        select: {
            id: true,
            userId: true,
            gender: true,
            address: true,
            age: true,
            phoneNumber: true,
            bloodGroup: true,
            district: true,
            city: true,
            createdAt: true,
            updatedAt: true,
            user: {
                select: {
                    name: true,
                    email: true,
                    image: true,
                    deactivate: true,
                    _count: {
                        select: { appointmentsAsPatient: true },
                    },
                    appointmentsAsPatient: {
                        orderBy: { appointmentDate: 'desc' },
                        take: 1,
                        select: {
                            id: true,
                            appointmentDate: true,
                            status: true,
                            doctor: { select: { name: true } },
                            clinic: { select: { name: true } },
                            _count: { select: { medicalRecords: true } },
                        },
                    },
                },
            },
        },
    });
    if (!patient) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Patient not found');
    }
    // --- Flattening logic to match IPatientResponse ---
    const latestApp = patient.user.appointmentsAsPatient[0] || null;
    return {
        id: patient.id,
        userId: patient.userId,
        age: patient.age,
        gender: patient.gender,
        address: patient.address,
        district: patient.district,
        city: patient.city,
        bloodGroup: patient.bloodGroup,
        phoneNumber: patient.phoneNumber,
        name: patient.user.name,
        email: patient.user.email,
        image: patient.user.image,
        deactivate: patient.user.deactivate,
        totalAppointments: patient.user._count.appointmentsAsPatient,
        latestAppointment: latestApp
            ? {
                id: latestApp.id,
                date: latestApp.appointmentDate,
                status: latestApp.status,
                doctorName: latestApp.doctor?.name || 'N/A',
                clinicName: latestApp.clinic?.name || 'N/A',
                medicalRecordsCount: latestApp._count.medicalRecords,
            }
            : null,
        createdAt: patient.createdAt,
        updatedAt: patient.updatedAt,
    };
};
const deletePatient = async (userId) => {
    // 1️⃣ Check if Patient exists
    const existingPatient = await client_1.default.patient.findUnique({
        where: { userId },
        select: { id: true, userId: true },
    });
    if (!existingPatient) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Patient not found');
    }
    const updatedData = await client_1.default.patient.update({
        where: { userId },
        data: {
            user: {
                update: { deactivate: false },
            },
        },
        select: constant_1.PATIENT_SELECT,
    });
    return {
        id: updatedData.id,
        userId: updatedData.userId,
        age: updatedData.age,
        gender: updatedData.gender,
        address: updatedData.address,
        district: updatedData.district,
        city: updatedData.city,
        bloodGroup: updatedData.bloodGroup,
        phoneNumber: updatedData.phoneNumber,
        // Flattened User fields
        name: updatedData.user.name,
        email: updatedData.user.email,
        image: updatedData.user.image,
        deactivate: updatedData.user.deactivate,
        // Latest Appointment (usually null on update unless specifically fetched)
        latestAppointment: null,
        totalAppointments: updatedData.user._count.appointmentsAsPatient,
        createdAt: updatedData.createdAt,
        updatedAt: updatedData.updatedAt,
    };
};
exports.PatientService = {
    getPatients,
    getPatientStats,
    getPatientById,
    updatePatient,
    deletePatient,
};
