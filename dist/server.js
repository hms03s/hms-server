"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/server.ts
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const config_1 = __importDefault(require("./config/config"));
const logger_1 = require("./shared/logger");
// Create HTTP server
const server = http_1.default.createServer(app_1.default);
// Start server
server.listen(config_1.default.port, () => {
    logger_1.infoLogger.info(`Server running on port ${config_1.default.port}`);
});
// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    logger_1.errorLogger.error(`Uncaught Exception: ${err.message}`);
    logger_1.errorLogger.error(err.stack || '');
    process.exit(1);
});
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger_1.errorLogger.error(`Unhandled Rejection at: ${promise} reason: ${reason}`);
    server.close(() => process.exit(1));
});
// Graceful shutdown on SIGINT / SIGTERM
const shutdownSignals = ['SIGINT', 'SIGTERM'];
shutdownSignals.forEach((signal) => {
    process.on(signal, () => {
        logger_1.infoLogger.info(`Received ${signal}. Shutting down gracefully...`);
        server.close(() => {
            logger_1.infoLogger.info('Server closed.');
            process.exit(0);
        });
        // Force exit after 10s
        setTimeout(() => {
            logger_1.errorLogger.error('Could not close connections in time, forcefully shutting down');
            process.exit(1);
        }, 10000);
    });
});
