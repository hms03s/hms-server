"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
/**
 * @route   GET /api/v1/patients
 * @desc    Get all patients with filters & pagination
 * @access  Private (Admin Only)
 */
router.get('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.PatientController.getPatients);
router.get('/statistics', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.PatientController.getPatientStats);
/**
 * @route   GET /api/v1/patients/:id
 * @desc    Get single patient details (Flattened)
 * @access  Private (Admin, Doctor, or the Patient themselves)
 */
router.get('/:id', authMiddleware_1.protect, 
// Doctors can view records, Admins manage all, Patients view their own
(0, authMiddleware_1.restrictTo)('ADMIN', 'DOCTOR', 'PATIENT'), controllers_1.PatientController.getPatientById);
/**
 * @route   PATCH /api/v1/patients/:userId
 * @desc    Update patient profile or status
 * @access  Private (Admin or the Patient themselves)
 */
router.patch('/:id', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('PATIENT', 'ADMIN'), (0, zodValidation_1.zodValidate)(zodValidation_2.PatientZodValidation.updatePatientSchema), controllers_1.PatientController.updatePatient);
/**
 * @route   DELETE /api/v1/patients/:userId
 * @desc    Delete patient profile
 * @access  Private (Admin Only)
 */
router.delete('/:userId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.PatientController.deletePatient);
exports.PatientRoutes = router;
