import type { PrismaClient } from '@prisma/client';
export type Context = { db: PrismaClient };
export interface Input {
  query: Record<string, unknown>;
  body: unknown;
}
export class AppError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export const success = (body: object, status = 200) => ({ body, status });
export type Action = (ctx: Context, input: Input) => Promise<{ body: object; status: number }>;
