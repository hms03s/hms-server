"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMultiple = exports.uploadSingle = void 0;
const cloudinary_1 = require("cloudinary");
const multer_1 = __importDefault(require("multer"));
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const config_1 = __importDefault(require("../config/config"));
const apiError_1 = __importDefault(require("../utils/apiError"));
const allowedMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
cloudinary_1.v2.config({
    cloud_name: config_1.default.cloudinary.cloudinary_name,
    api_key: config_1.default.cloudinary.cloudinary_api_key,
    api_secret: config_1.default.cloudinary.cloudinary_api_secret,
});
// Sanitize filename
const sanitize = (name) => name
    .replace(/[^a-z0-9_\-]/gi, '')
    .replace(/\s+/g, '-')
    .toLowerCase();
// Cloudinary storage
const storage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary_1.v2,
    params: async (req, file) => ({
        folder: `uploads/${req.user?.id || 'guest'}`,
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        public_id: `${Date.now()}-${sanitize(file.originalname.split('.')[0])}`,
        resource_type: 'image',
        overwrite: false,
    }),
});
const uploader = (0, multer_1.default)({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!allowedMime.includes(file.mimetype)) {
            return cb(new apiError_1.default(400, 'Only JPG, PNG, WEBP allowed'));
        }
        if (file.originalname.toLowerCase().endsWith('.svg')) {
            return cb(new apiError_1.default(400, 'SVG not allowed'));
        }
        cb(null, true);
    },
});
exports.uploadSingle = uploader.single('file');
exports.uploadMultiple = uploader.array('files', 10);
