"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentsRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
// User routes
router.post('/', (0, zodValidation_1.zodValidate)(zodValidation_2.AppointmentZodValidation.CreateAppointmentSchema), controllers_1.AppointmentsController.createAppointmentForGuest);
router.post('/logged-in', authMiddleware_1.protect, (0, zodValidation_1.zodValidate)(zodValidation_2.AppointmentZodValidation.CreateAppointmentSchema), controllers_1.AppointmentsController.createAppointmentForRegisteredUser);
// Admin routes
router.get('/', authMiddleware_1.protect, controllers_1.AppointmentsController.getMyAppointments);
router.get('/:aptId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN', 'CLINIC'), controllers_1.AppointmentsController.getMyAppointments);
router.patch('/:aptId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN', 'CLINIC'), (0, zodValidation_1.zodValidate)(zodValidation_2.AppointmentZodValidation.UpdateAppointmentSchema), controllers_1.AppointmentsController.updateAppointment);
exports.AppointmentsRoutes = router;
