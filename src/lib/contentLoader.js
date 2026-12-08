import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';

/**
 * Reads courses and problems from /content. Server-side only.
 *
 * Safety:
 *  - every path segment is validated against a strict slug pattern,
 *  - resolved paths must stay inside /content (no traversal),
 *  - every file is validated with zod, and invalid content throws with a clear
 *    message so contributors see the problem in `npm run build`.
 */

export const LANGUAGES = ['cpp', 'python', 'java', 'javascript', 'go', 'rust'];

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const COURSES_DIR = path.join(CONTENT_ROOT, 'courses');
const PROBLEMS_DIR = path.join(CONTENT_ROOT, 'problems');

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ---------- schemas ----------------------------------------------------------

const slugSchema = z.string().regex(SLUG).max(80);

const courseMetaSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(400).default(''),
  level: z.string().max(30).default('beginner'),
  lessons: z.array(slugSchema).min(1).max(100),
});

const lessonFrontmatterSchema = z.object({
  title: z.string().min(1).max(150),
  summary: z.string().max(300).default(''),
  minutes: z.number().int().min(1).max(240).default(10),
});

const problemFrontmatterSchema = z.object({
  title: z.string().min(1).max(150),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.string().max(30)).max(10).default([]),
});

const starterSchema = z.record(z.string().max(20000));

const testcasesSchema = z.object({
  timeLimitMs: z.number().int().min(100).max(10000).default(2000),
  cases: z
    .array(
      z.object({
        id: z.number().int().min(1),
        input: z.string().max(100000),
        expected: z.string().max(100000),
        hidden: z.boolean().default(false),
      })
    )
    .min(1)
    .max(50),
});

// ---------- helpers ----------------------------------------------------------

function safeJoin(base, ...segments) {
  for (const segment of segments) {
    if (typeof segment !== 'string' || !SLUG.test(segment)) return null;
  }
  const full = path.resolve(base, ...segments);
  if (!full.startsWith(base + path.sep)) return null;
  return full;
}

async function readTextIfExists(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT' || err.code === 'ENOTDIR') return null;
    throw err;
  }
}

async function listDirs(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory() && SLUG.test(e.name))
      .map((e) => e.name)
      .sort();
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function parseWith(schema, data, label) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid content in ${label}: ${details}`);
  }
  return result.data;
}

function parseJson(text, label) {
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON in ${label}: ${err.message}`);
  }
}

// ---------- courses ----------------------------------------------------------

/** Metadata for one lesson (reads frontmatter only). */
async function readLessonMeta(lang, slug) {
  const dir = safeJoin(COURSES_DIR, lang);
  if (!dir) return null;
  const file = path.resolve(dir, `${slug}.mdx`);
  if (!SLUG.test(slug) || !file.startsWith(dir + path.sep)) return null;

  const raw = await readTextIfExists(file);
  if (raw === null) return null;

  const { data, content } = matter(raw);
  const meta = parseWith(lessonFrontmatterSchema, data, `courses/${lang}/${slug}.mdx`);
  return { slug, ...meta, content };
}

/** One course with its ordered lesson list, or null if it does not exist. */
export async function getCourse(lang) {
  const dir = safeJoin(COURSES_DIR, lang);
  if (!dir) return null;

  const raw = await readTextIfExists(path.join(dir, 'meta.json'));
  if (raw === null) return null;

  const meta = parseWith(courseMetaSchema, parseJson(raw, `courses/${lang}/meta.json`), `courses/${lang}/meta.json`);

  const lessons = [];
  for (const slug of meta.lessons) {
    const lesson = await readLessonMeta(lang, slug);
    if (!lesson) {
      throw new Error(`courses/${lang}/meta.json lists "${slug}" but ${slug}.mdx does not exist.`);
    }
    const { content: _content, ...summary } = lesson;
    lessons.push(summary);
  }

  return { lang, title: meta.title, description: meta.description, level: meta.level, lessons };
}

/** All courses, sorted by folder name. */
export async function getCourses() {
  const langs = await listDirs(COURSES_DIR);
  const courses = [];
  for (const lang of langs) {
    const course = await getCourse(lang);
    if (course) courses.push(course);
  }
  return courses;
}

/**
 * One lesson with its Markdown body, previous/next links, and course info.
 * Only lessons listed in meta.json are readable (unlisted files are drafts).
 */
export async function getLesson(lang, slug) {
  const course = await getCourse(lang);
  if (!course) return null;

  const index = course.lessons.findIndex((l) => l.slug === slug);
  if (index === -1) return null;

  const lesson = await readLessonMeta(lang, slug);
  if (!lesson) return null;

  return {
    lang,
    courseTitle: course.title,
    slug,
    title: lesson.title,
    summary: lesson.summary,
    minutes: lesson.minutes,
    content: lesson.content,
    prev: index > 0 ? course.lessons[index - 1] : null,
    next: index < course.lessons.length - 1 ? course.lessons[index + 1] : null,
  };
}

/** Every { lang, slug } pair, for generateStaticParams. */
export async function getAllLessonParams() {
  const courses = await getCourses();
  return courses.flatMap((c) => c.lessons.map((l) => ({ lang: c.lang, slug: l.slug })));
}

// ---------- problems ---------------------------------------------------------

const DIFFICULTY_ORDER = { easy: 0, medium: 1, hard: 2 };

async function readProblemFiles(slug) {
  const dir = safeJoin(PROBLEMS_DIR, slug);
  if (!dir) return null;

  const [problemRaw, starterRaw, testsRaw] = await Promise.all([
    readTextIfExists(path.join(dir, 'problem.md')),
    readTextIfExists(path.join(dir, 'starter.json')),
    readTextIfExists(path.join(dir, 'testcases.json')),
  ]);
  if (problemRaw === null) return null;

  const { data, content } = matter(problemRaw);
  const meta = parseWith(problemFrontmatterSchema, data, `problems/${slug}/problem.md`);

  let starter = {};
  if (starterRaw !== null) {
    const parsed = parseWith(starterSchema, parseJson(starterRaw, `problems/${slug}/starter.json`), `problems/${slug}/starter.json`);
    for (const lang of LANGUAGES) {
      if (typeof parsed[lang] === 'string') starter[lang] = parsed[lang];
    }
  }

  let tests = null;
  if (testsRaw !== null) {
    tests = parseWith(testcasesSchema, parseJson(testsRaw, `problems/${slug}/testcases.json`), `problems/${slug}/testcases.json`);
  }

  return { slug, meta, body: content, starter, tests };
}

/** Problem list for /practice, sorted by difficulty then title. */
export async function getProblems() {
  const slugs = await listDirs(PROBLEMS_DIR);
  const problems = [];
  for (const slug of slugs) {
    const files = await readProblemFiles(slug);
    if (!files) continue;
    problems.push({
      slug,
      title: files.meta.title,
      difficulty: files.meta.difficulty,
      tags: files.meta.tags,
    });
  }
  return problems.sort(
    (a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty] || a.title.localeCompare(b.title)
  );
}

/**
 * Problem data that is safe to send to the browser.
 * Hidden test cases are NOT included, only how many there are.
 */
export async function getProblem(slug) {
  const files = await readProblemFiles(slug);
  if (!files) return null;

  const cases = files.tests?.cases ?? [];
  return {
    slug,
    title: files.meta.title,
    difficulty: files.meta.difficulty,
    tags: files.meta.tags,
    body: files.body,
    starter: files.starter,
    timeLimitMs: files.tests?.timeLimitMs ?? 2000,
    publicCases: cases.filter((c) => !c.hidden).map(({ id, input, expected }) => ({ id, input, expected })),
    hiddenCount: cases.filter((c) => c.hidden).length,
  };
}

/** Full test set including hidden cases. SERVER ONLY (used by /api/execute). */
export async function getProblemTests(slug) {
  const files = await readProblemFiles(slug);
  return files?.tests ?? null;
}

/** Every problem slug, for generateStaticParams. */
export async function getAllProblemSlugs() {
  return (await getProblems()).map((p) => p.slug);
}
