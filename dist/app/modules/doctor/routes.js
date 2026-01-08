"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
router.post('/', (0, zodValidation_1.zodValidate)(zodValidation_2.DoctorZodValidation.createDoctorSchema), authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.DoctorController.createDoctor);
router.get('/', controllers_1.DoctorController.getDoctors);
router.get('/statistics', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.DoctorController.getDoctorStats);
router.get('/:id', controllers_1.DoctorController.getDoctorById);
router.patch('/:userId', (0, zodValidation_1.zodValidate)(zodValidation_2.DoctorZodValidation.updateDoctorSchema), authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN', 'DOCTOR'), controllers_1.DoctorController.updateDoctor);
// soft inactive  user
router.delete('/:userId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.DoctorController.deleteDoctor);
exports.DoctorRoutes = router;
