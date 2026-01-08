"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtTokenHelper = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../config/config"));
const accessToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, config_1.default.jwt.access_secret, {
        expiresIn: '5d',
    });
};
const refreshToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, config_1.default.jwt.refresh_secret, {
        expiresIn: '365d',
    });
};
const verifyToken = (token, secret) => jsonwebtoken_1.default.verify(token, secret);
exports.jwtTokenHelper = {
    accessToken,
    refreshToken,
    verifyToken,
};
