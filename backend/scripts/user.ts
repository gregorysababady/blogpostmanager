/**
 * User management CLI. Registration isn't exposed in the frontend,
 * so accounts are created here.
 *
 * Run from backend/:
 *   npm run user -- list
 *   npm run user -- find [email]
 *   npm run user -- create
 *
 * Every command first asks for the PostgreSQL password.
 */
import { createInterface } from 'node:readline/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { config } from 'dotenv';
import {
  normalizeEmail,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SALT_ROUNDS,
} from '../src/auth/password.js';
import { PrismaClient } from '../src/prisma/generated/prisma/client.js';

class CancelledError extends Error {}

const USAGE = `Usage:
  npm run user -- list            List all users
  npm run user -- find [email]    Show one user
  npm run user -- create          Create a user (interactive)`;

const COMMANDS = ['list', 'find', 'create'] as const;
type Command = (typeof COMMANDS)[number];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Same env files as the API: ../.env.<NODE_ENV>, then ../.env
const nodeEnv = process.env.NODE_ENV ?? 'development';
config({ path: [`../.env.${nodeEnv}`, '../.env'], quiet: true });

// Never select passwordHash
const userSelect = {
  id: true,
  email: true,
  createdAt: true,
  _count: { select: { posts: true } },
} as const;

type UserRow = {
  id: string;
  email: string;
  createdAt: Date;
  _count: { posts: number };
};

function printUsers(users: UserRow[]): void {
  console.table(
    users.map((user) => ({
      id: user.id,
      email: user.email,
      posts: user._count.posts,
      createdAt: user.createdAt.toISOString(),
    })),
  );
}

// ─── Prompts ───

/** Asks a question and returns the trimmed answer. */
async function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

/** Asks for a secret: what the user types is shown as '*'. */
function promptHidden(question: string): Promise<string> {
  const { stdin, stdout } = process;

  if (!stdin.isTTY) {
    return Promise.reject(
      new Error('This command needs an interactive terminal.'),
    );
  }

  return new Promise((resolve, reject) => {
    let input = '';
    stdout.write(question);

    const cleanup = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          cleanup();
          stdout.write('\n');
          resolve(input);
          return;
        }
        if (char === '\u0003') {
          // Ctrl+C
          cleanup();
          stdout.write('\n');
          reject(new CancelledError('Cancelled.'));
          return;
        }
        if (char === '\u007f' || char === '\b') {
          // Backspace
          if (input.length > 0) {
            input = input.slice(0, -1);
            stdout.write('\b \b');
          }
        } else if (char >= ' ') {
          input += char;
          stdout.write('*');
        }
      }
    };

    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    stdin.resume();
    stdin.on('data', onData);
  });
}

async function askEmail(): Promise<string> {
  for (;;) {
    const email = normalizeEmail(await prompt('Email: '));
    if (EMAIL_PATTERN.test(email)) return email;
    console.log('  Please enter a valid email.');
  }
}

async function askNewPassword(): Promise<string> {
  for (;;) {
    const password = await promptHidden(
      `Password (${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} characters): `,
    );
    if (
      password.length < PASSWORD_MIN_LENGTH ||
      password.length > PASSWORD_MAX_LENGTH
    ) {
      console.log(
        `  The password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`,
      );
      continue;
    }

    const confirmation = await promptHidden('Confirm password: ');
    if (confirmation === password) return password;
    console.log("  The passwords don't match. Please try again.");
  }
}

// ─── Database connection ───

/**
 * Asks for the PostgreSQL password, then connects with it.
 * Host, port, user and database come from DATABASE_URL; its password is ignored.
 */
async function connect(): Promise<PrismaClient> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Run this script from backend/, with ../.env filled in.',
    );
  }

  const url = new URL(databaseUrl);
  console.log(
    `Database: ${url.pathname.slice(1)} on ${url.hostname}:${url.port || '5432'} (user ${url.username})`,
  );

  url.password = await promptHidden('PostgreSQL password: ');

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url.toString() }),
  });

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    await prisma.$disconnect();
    const reason = error instanceof Error ? error.message.split('\n').filter(Boolean).pop() : String(error);
    throw new CancelledError(
      `Could not connect to the database: ${reason}\nCheck the password, and that Postgres is running and exposed on this port (npm run db:dev).`,
    );
  }

  console.log('Connected.\n');
  return prisma;
}

// ─── Commands ───

async function listUsers(prisma: PrismaClient): Promise<void> {
  const users = await prisma.user.findMany({
    select: userSelect,
    orderBy: { createdAt: 'asc' },
  });

  if (users.length === 0) {
    console.log('No users yet.');
    return;
  }
  printUsers(users);
}

async function findUser(
  prisma: PrismaClient,
  emailArg?: string,
): Promise<void> {
  const email = emailArg ? normalizeEmail(emailArg) : await askEmail();
  const user = await prisma.user.findUnique({
    where: { email },
    select: userSelect,
  });

  if (!user) {
    console.log(`No user with email ${email}.`);
    process.exitCode = 1;
    return;
  }
  printUsers([user]);
}

async function createUser(prisma: PrismaClient): Promise<void> {
  const email = await askEmail();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.error(`A user with email ${email} already exists.`);
    process.exitCode = 1;
    return;
  }

  const password = await askNewPassword();

  const user = await prisma.user.create({
    data: { email, passwordHash: await hash(password, SALT_ROUNDS) },
    select: userSelect,
  });

  console.log('\nUser created:');
  printUsers([user]);
}

// ─── Entry point ───

function isCommand(value: string | undefined): value is Command {
  return COMMANDS.includes(value as Command);
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);

  // Show the usage without asking for anything if the command is missing or unknown
  if (!isCommand(command)) {
    console.log(USAGE);
    if (command) process.exitCode = 1;
    return;
  }

  const prisma = await connect();
  try {
    switch (command) {
      case 'list':
        await listUsers(prisma);
        break;
      case 'find':
        await findUser(prisma, args[0]);
        break;
      case 'create':
        await createUser(prisma);
        break;
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  if (error instanceof CancelledError) {
    console.error(error.message);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
