/**
 * Prepares a ready-to-use test account:
 *   1. creates the test user (or resets its password if it already exists)
 *   2. gives it a few posts (only if it has none yet)
 *   3. prints the email and password to log in with
 *
 * Run from backend/:   npm run seed
 * Inside Docker:       docker compose exec api node dist-scripts/scripts/seed.js
 *
 * Optional environment variables: SEED_EMAIL, SEED_PASSWORD, SEED_POSTS, APP_URL.
 */
import { randomInt } from 'node:crypto';
import { hash } from 'bcryptjs';
import {
  normalizeEmail,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SALT_ROUNDS,
} from '../src/auth/password.js';
import { connect } from './lib/db.js';
import { generatePosts } from './lib/fake-posts.js';
import { DEFAULT_SEED_POSTS, DEFAULT_TEST_EMAIL } from './seed.config.js';

/** Easy-to-type password: no look-alike characters (0/O, 1/l/I). */
function generatePassword(length = 14): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join('');
}

async function main(): Promise<void> {
  const email = normalizeEmail(process.env.SEED_EMAIL || DEFAULT_TEST_EMAIL);
  const password = process.env.SEED_PASSWORD || generatePassword();
  const postCount = Number(process.env.SEED_POSTS) || DEFAULT_SEED_POSTS;

  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    throw new Error(
      `SEED_PASSWORD must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`,
    );
  }

  const prisma = await connect();
  try {
    const passwordHash = await hash(password, SALT_ROUNDS);
    const existing = await prisma.user.findUnique({ where: { email } });

    const user = existing
      ? await prisma.user.update({ where: { email }, data: { passwordHash } })
      : await prisma.user.create({ data: { email, passwordHash } });
    console.log(
      existing
        ? `✔ User ${email} already existed: password reset.`
        : `✔ User ${email} created.`,
    );

    const ownPosts = await prisma.post.count({ where: { authorId: user.id } });
    if (ownPosts === 0) {
      await prisma.post.createMany({
        data: generatePosts(postCount).map((post) => ({
          ...post,
          updatedAt: post.createdAt,
          authorId: user.id,
        })),
      });
      console.log(`✔ ${postCount} posts created.`);
    } else {
      console.log(`✔ User already has ${ownPosts} posts: none added.`);
    }

    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    console.log(`
┌──────────────────────────────────────────────┐
  Test account ready — log in at ${appUrl}

  Email     ${email}
  Password  ${password}
└──────────────────────────────────────────────┘
(Running this script again gives a new password.)`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
