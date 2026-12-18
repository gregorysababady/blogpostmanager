/**
 * Generates realistic-looking blog posts for tests and demos.
 * No external dependency: titles and paragraphs are assembled from word lists.
 */

const TOPICS = [
  'remote work',
  'plain text',
  'gardening',
  'TypeScript',
  'coffee',
  'minimalism',
  'side projects',
  'cycling',
  'good documentation',
  'urban sketching',
  'home cooking',
  'open source',
  'slow travel',
  'note taking',
  'deep work',
];

const TITLE_TEMPLATES = [
  'Why {topic} still matters',
  'A beginner’s guide to {topic}',
  '{n} lessons I learned from {topic}',
  'What nobody tells you about {topic}',
  'How {topic} changed my routine',
  'The quiet joy of {topic}',
  '{topic}: a practical checklist',
  'Getting started with {topic}',
];

const SENTENCES = [
  'It started as a small experiment, and it quickly became a habit.',
  'The first week was harder than expected, but the results were worth it.',
  'Most advice on the subject is either too vague or far too detailed.',
  'Here is what actually worked for me, in plain words.',
  'Consistency beats intensity: a little every day goes a long way.',
  'I kept notes along the way, and a few patterns stood out.',
  'The tools matter less than the routine you build around them.',
  'Start small, measure what changes, then adjust.',
  'A good default saves more time than a clever trick.',
  'If you only remember one thing, remember to keep it simple.',
  'Friends asked me to write this down, so here it is.',
  'There is no perfect setup, only one that fits your week.',
  'Looking back, the biggest gains came from removing things.',
  'Next month I will try a different approach and report back.',
];

/** Small seeded PRNG so runs are reproducible when a seed is given. */
function createRandom(seed = Date.now()): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type FakePost = {
  title: string;
  content: string;
  createdAt: Date;
};

/**
 * Builds `count` posts, spread over the last `days` days (oldest first).
 */
export function generatePosts(count: number, days = 60, seed?: number): FakePost[] {
  const random = createRandom(seed);
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
  const between = (min: number, max: number) =>
    min + Math.floor(random() * (max - min + 1));

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  return Array.from({ length: count }, () => {
    const topic = pick(TOPICS);
    const title = pick(TITLE_TEMPLATES)
      .replace('{topic}', topic)
      .replace('{n}', String(between(3, 9)));

    const paragraphs = Array.from({ length: between(2, 5) }, () =>
      Array.from({ length: between(2, 4) }, () => pick(SENTENCES)).join(' '),
    );

    return {
      title: title.charAt(0).toUpperCase() + title.slice(1),
      content: paragraphs.join('\n\n'),
      createdAt: new Date(now - random() * days * dayMs),
    };
  }).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}
