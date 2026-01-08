"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorReviewsRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
// User routes
router.post('/create', authMiddleware_1.protect, (0, zodValidation_1.zodValidate)(zodValidation_2.DoctorReviewZodValidation.createDoctorReviewSchema), controllers_1.DoctorReviewsController.createDoctorReviews);
// router.delete('/:id', protect, restrictTo('ADMIN'), DoctorReviewsController.deleteUser);
exports.DoctorReviewsRoutes = router;
