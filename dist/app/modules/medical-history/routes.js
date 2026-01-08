"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MedicalHistoryRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
router.post('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('PATIENT'), (0, zodValidation_1.zodValidate)(zodValidation_2.MedicalHistoryZodValidation.createMedicalHistorySchema), controllers_1.MedicalHistoryController.addMedicalHistory);
// router.get('/', protect, restrictTo('PATIENT'), MedicalHistoryController.getUserMedicalHistories);
// router.patch(
//   '/:historyId',
//   protect,
//   restrictTo('PATIENT'),
//   zodValidate(MedicalHistoryZodValidation.updateMedicalHistorySchema),
//   MedicalHistoryController.updateMedicalHistory,
// );
// router.delete(
//   '/:historyId',
//   protect,
//   restrictTo('PATIENT'),
//   MedicalHistoryController.removeMedicalHistory,
// );
exports.MedicalHistoryRoutes = router;
