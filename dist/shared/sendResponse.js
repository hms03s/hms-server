"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendResponse = void 0;
const sendResponse = (res, data) => {
    const responseData = {
        success: data.success,
        statusCode: data.statusCode,
        message: data.message || '',
        meta: data.meta,
        data: data.data || null,
        stats: data.stats,
    };
    return res.status(data.statusCode).json(responseData);
};
exports.sendResponse = sendResponse;
