import { PrismaClient } from '@prisma/client';

export function openDatabase(url = process.env.DATABASE_URL) {
  if (!url) throw new Error('Set DATABASE_URL before starting BaePose');
  return new PrismaClient({ datasourceUrl: url });
}
