"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const zodValidation_2 = require("../user/zodValidation");
const controllers_1 = require("./controllers");
const router = express_1.default.Router();
// User routes
router.get('/me', authMiddleware_1.protect, controllers_1.UserController.getCurrentUser);
// Admin routes
router.get('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.UserController.getUsers);
router.get('/:id', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.UserController.getUserById);
router.patch('/:id/role', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), (0, zodValidation_1.zodValidate)(zodValidation_2.UserZodValidation.updateUserRoleSchema), controllers_1.UserController.updateUserRole);
router.delete('/:id', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), controllers_1.UserController.deleteUser);
exports.UserRoutes = router;
