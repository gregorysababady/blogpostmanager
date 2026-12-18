import { PrismaPg } from '@prisma/adapter-pg';
import { config } from 'dotenv';
import { PrismaClient } from '../../src/prisma/generated/prisma/client.js';

// Same env files as the API: ../.env.<NODE_ENV>, then ../.env (ignored if missing,
// e.g. inside the Docker container where variables come from docker-compose)
const nodeEnv = process.env.NODE_ENV ?? 'development';
config({ path: [`../.env.${nodeEnv}`, '../.env'], quiet: true });

/** Connects with DATABASE_URL, failing with a readable message. */
export async function connect(): Promise<PrismaClient> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Run this from backend/ with ../.env filled in, or inside the api container.',
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    await prisma.$disconnect();
    const url = new URL(databaseUrl);
    const reason =
      error instanceof Error
        ? error.message.split('\n').filter(Boolean).pop()
        : String(error);
    throw new Error(
      `Could not connect to the database on ${url.hostname}:${url.port || '5432'}: ${reason}`,
    );
  }
  return prisma;
}

/** Reads `--name value` from the command line. */
export function getArg(name: string): string | undefined {
  const args = process.argv.slice(2);
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
}

export function getIntArg(name: string, fallback: number): number {
  const raw = getArg(name);
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 1000) {
    throw new Error(`--${name} must be a whole number between 1 and 1000.`);
  }
  return value;
}
