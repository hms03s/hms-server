"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const fileMiddleware_1 = require("../../../middlewares/fileMiddleware");
const controller_1 = require("./controller");
const router = express_1.default.Router();
router.post('/single', fileMiddleware_1.uploadSingle, controller_1.FileController.uploadSingleFile);
router.post('/multiple', authMiddleware_1.protect, fileMiddleware_1.uploadMultiple, controller_1.FileController.uploadMultipleFiles);
exports.UploadRoutes = router;
