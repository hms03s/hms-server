"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MembershipRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const zodValidation_1 = require("../../../middlewares/zodValidation");
const controllers_1 = require("./controllers");
const zodValidation_2 = require("./zodValidation");
const router = express_1.default.Router();
router.post('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('CLINIC'), (0, zodValidation_1.zodValidate)(zodValidation_2.ClinicMembershipZodValidation.createClinicMembershipSchema), controllers_1.MembershipController.createMembership);
router.get('/', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('CLINIC'), controllers_1.MembershipController.getClinicMemberships);
router.patch('/:membershipId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('CLINIC'), controllers_1.MembershipController.updateMemberships);
router.delete('/:membershipId', authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('CLINIC'), controllers_1.MembershipController.deleteMembership);
exports.MembershipRoutes = router;
