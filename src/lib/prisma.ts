import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'node:path';

import { PrismaClient } from '../generated/prisma/client';

const rawDatabaseUrl = process.env.DATABASE_URL ?? 'file:./dev.db';
const databaseUrl = rawDatabaseUrl.startsWith('file:./')
  ? `file:${path.resolve(__dirname, '../../', rawDatabaseUrl.slice('file:./'.length))}`
  : rawDatabaseUrl;

const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
