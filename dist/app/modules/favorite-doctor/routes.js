"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FavoriteDoctorRoutes = void 0;
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../../../middlewares/authMiddleware");
const controllers_1 = require("./controllers");
const router = express_1.default.Router();
router.use(authMiddleware_1.protect);
router.post('/create', controllers_1.FavoriteDoctorController.addFavoriteDoctor);
router.get('/', controllers_1.FavoriteDoctorController.getUserFavorites);
router.delete('/:doctorId', controllers_1.FavoriteDoctorController.removeFavoriteDoctor);
exports.FavoriteDoctorRoutes = router;
