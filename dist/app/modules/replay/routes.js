"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
router.post('/', authMiddleware_1.protect, (0, zodValidation_1.zodValidate)(zodValidation_2.ReviewZodValidation.createReviewSchema), controllers_1.ReviewsController.createReviews);
router.get('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.ReviewsController.getAllReviews);
router.get('/:targetId', controllers_1.ReviewsController.getSingleTargetReviews);
router.patch('/:reviewId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN', 'PATIENT'), (0, zodValidation_1.zodValidate)(zodValidation_2.ReviewZodValidation.updateReviewSchema), controllers_1.ReviewsController.updateReview);
router.delete('/:reviewId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN', 'PATIENT'), controllers_1.ReviewsController.deleteReview);
exports.ReviewsRoutes = router;
