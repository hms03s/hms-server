"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/config/index.ts
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.join(process.cwd(), '.env') });
exports.default = {
    env: process.env.NODE_ENV || 'development',
    origin: 'http://localhost:3000',
    port: Number(process.env.PORT) || 4000,
    database_url: process.env.DATABASE_URL,
    jwt: {
        access_secret: process.env.JWT_ACCESS_SECRET,
        refresh_secret: process.env.JWT_REFRESH_SECRET,
        access_expires_in: process.env.ACCESS_TOKEN_EXPIRES_IN || '5m',
        refresh_expires_in: process.env.REFRESH_TOKEN_EXPIRES_IN || '365d',
    },
    bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
    client_url: process.env.CLIENT_URL || 'http://localhost:3000',
    email_user: process.env.EMAIL_USER,
    email_password: process.env.EMAIL_PASSWORD,
    cloudinary: {
        cloudinary_name: process.env.CLOUDINARY_CLOUD_NAME,
        cloudinary_api_key: process.env.CLOUDINARY_API_KEY,
        cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET,
    },
};
