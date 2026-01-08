"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClinicRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
router.post('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), (0, zodValidation_1.zodValidate)(zodValidation_2.ClinicZodValidation.createClinicSchema), controllers_1.ClinicController.createClinic);
router.get('/', controllers_1.ClinicController.getClinics);
router.get('/statistics', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.ClinicController.getClinicStats);
router.get('/:clinicId', controllers_1.ClinicController.getClinicById);
router.patch('/:userId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN', 'CLINIC'), controllers_1.ClinicController.updateClinic);
router.delete('/:clinicId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.ClinicController.deleteClinic);
exports.ClinicRoutes = router;
