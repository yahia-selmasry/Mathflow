const { PrismaClient } = require('@prisma/client');

// Single shared Prisma client instance (avoids exhausting DB connections
// via repeated instantiation, especially under dev hot-reload).
const prisma = new PrismaClient();

module.exports = prisma;
