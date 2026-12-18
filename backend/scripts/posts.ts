/**
 * Generates test posts for an existing user.
 *
 * Run from backend/:
 *   npm run posts                                   20 posts for the test user
 *   npm run posts -- --email someone@example.com --count 50
 *
 * Inside Docker:
 *   docker compose exec api node dist-scripts/scripts/posts.js --count 50
 */
import { normalizeEmail } from '../src/auth/password.js';
import { connect, getArg, getIntArg } from './lib/db.js';
import { generatePosts } from './lib/fake-posts.js';
import { DEFAULT_TEST_EMAIL } from './seed.config.js';

async function main(): Promise<void> {
  const email = normalizeEmail(getArg('email') ?? DEFAULT_TEST_EMAIL);
  const count = getIntArg('count', 20);

  const prisma = await connect();
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error(
        `No user with email ${email}. Create it first (npm run seed, or npm run user -- create).`,
      );
    }

    const { count: created } = await prisma.post.createMany({
      data: generatePosts(count).map((post) => ({
        ...post,
        updatedAt: post.createdAt,
        authorId: user.id,
      })),
    });

    console.log(`✔ ${created} posts created for ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
