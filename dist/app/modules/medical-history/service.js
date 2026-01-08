"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MedicalHistoryService = exports.addMedicalHistory = void 0;
// services/MedicalHistoryService.ts
const http_status_1 = __importDefault(require("http-status"));
const client_1 = __importDefault(require("../../../prisma/client"));
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const addMedicalHistory = async (data) => {
    const existingAppointment = await client_1.default.appointment.findFirst({
        where: { id: data.appointmentId },
    });
    if (!existingAppointment) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Appointment not found!');
    }
    // 2. Create the record
    const result = await client_1.default.medicalRecord.create({
        data: {
            name: data.title || data.name,
            description: data.description,
            date: data.date ? new Date(data.date) : new Date(),
            document: data.document,
            appointmentId: data.appointmentId,
        },
        include: {
            appointment: true, // Optional: include appointment details in response
        },
    });
    return result;
};
exports.addMedicalHistory = addMedicalHistory;
// export const updateMedicalHistory = async (
//   historyId: string,
//   data: IMedicalHistoryUpdateInput,
//   user: JwtPayload,
// ) => {
//   const existing = await prisma.medicalRecord.findUnique({
//     where: { id: historyId },
//     select: { id: true, patient: { select: { userId: true } } },
//   });
//   if (!existing) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Medical history not found');
//   }
//   if (user.id !== existing.patient?.userId) {
//     throw new ApiError(httpStatus.FORBIDDEN, 'Your are not permission action this ');
//   }
//   // Prevent updating patientId or id
//   const safeData = { ...data };
//   delete (safeData as any).patientId;
//   delete (safeData as any).id;
//   return await prisma.medicalRecord.update({
//     where: { id: historyId },
//     data: safeData,
//   });
// };
// export const removeMedicalHistory = async (historyId: string, user: JwtPayload) => {
//   const existing = await prisma.medicalRecord.findUnique({
//     where: { id: historyId },
//     select: { id: true, patient: { select: { userId: true } } },
//   });
//   if (!existing) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Medical history not found');
//   }
//   if (user.id !== existing.patient.userId) {
//     throw new ApiError(httpStatus.FORBIDDEN, 'Access denied');
//   }
//   return await prisma.medicalRecord.delete({
//     where: { id: historyId },
//   });
// };
exports.MedicalHistoryService = {
    addMedicalHistory: exports.addMedicalHistory,
    // updateMedicalHistory,
    // removeMedicalHistory,
};
