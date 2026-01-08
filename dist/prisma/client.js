"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/prisma/client.ts
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient({
    log: ['error'],
});
if (process.env.NODE_ENV !== 'production') {
    global.prisma = prisma;
}
exports.default = prisma;
