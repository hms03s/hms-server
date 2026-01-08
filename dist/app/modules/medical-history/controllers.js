"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MedicalHistoryController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = require("../../../shared/catchAsync");
const sendResponse_1 = require("../../../shared/sendResponse");
const apiError_1 = __importDefault(require("../../../utils/apiError"));
const service_1 = require("./service");
// Add medical history
const addMedicalHistory = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const userId = req.user?.id;
    const data = req.body;
    if (!userId) {
        throw new apiError_1.default(http_status_1.default.UNAUTHORIZED, 'Unauthorized');
    }
    const history = await service_1.MedicalHistoryService.addMedicalHistory(data);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Medical history added successfully',
        data: history,
    });
});
// Update medical history
// const updateMedicalHistory = catchAsync(async (req: Request, res: Response) => {
//   const user = req.user;
//   const { historyId } = req.params;
//   const data = req.body;
//   if (!user) {
//     throw new ApiError(httpStatus.UNAUTHORIZED, 'Unauthorized');
//   }
//   const updated = await MedicalHistoryService.updateMedicalHistory(historyId, data, user);
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Medical history updated successfully',
//     data: updated,
//   });
// });
// Delete medical history
// const removeMedicalHistory = catchAsync(async (req: Request, res: Response) => {
//   const user = req.user;
//   const { historyId } = req.params;
//   if (!user) {
//     throw new ApiError(httpStatus.UNAUTHORIZED, 'Unauthorized');
//   }
//   await MedicalHistoryService.removeMedicalHistory(historyId, user);
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Medical history deleted successfully',
//     data: null,
//   });
// });
// Export in the requested format
exports.MedicalHistoryController = {
    addMedicalHistory,
    // updateMedicalHistory,
    // removeMedicalHistory,
};
