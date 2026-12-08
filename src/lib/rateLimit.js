/**
 * Sliding-window, in-memory rate limiter.
 *
 * Limitation: state lives in the memory of one server instance. On serverless
 * platforms several instances may run, so this slows abuse but is not a global
 * guarantee. Swap the store for a shared one (e.g. Upstash Redis) if you need that.
 */

function intFromEnv(name, fallback) {
  const n = Number.parseInt(process.env[name] ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const DEFAULT_MAX = intFromEnv('RATE_LIMIT_MAX_REQUESTS', 10);
const DEFAULT_WINDOW_SECONDS = intFromEnv('RATE_LIMIT_WINDOW_SECONDS', 60);
const SWEEP_THRESHOLD = 5000;

// Survive hot reloads in development.
const store = (globalThis.__dadacodeRateLimitStore ??= new Map());

function sweep(now) {
  if (store.size < SWEEP_THRESHOLD) return;
  for (const [key, entry] of store) {
    const last = entry.hits[entry.hits.length - 1] ?? 0;
    if (now - last > entry.windowMs) store.delete(key);
  }
}

/**
 * @param {string} key  Unique identifier, e.g. `exec:<userId>`.
 * @param {{max?: number, windowSeconds?: number}} [options]
 * @returns {{ok: boolean, remaining: number, retryAfter: number}} retryAfter is in seconds.
 */
export function rateLimit(key, options = {}) {
  const max = options.max ?? DEFAULT_MAX;
  const windowMs = (options.windowSeconds ?? DEFAULT_WINDOW_SECONDS) * 1000;
  const now = Date.now();

  sweep(now);

  const entry = store.get(key) ?? { hits: [], windowMs };
  entry.windowMs = windowMs;
  entry.hits = entry.hits.filter((t) => now - t < windowMs);

  if (entry.hits.length >= max) {
    store.set(key, entry);
    const retryAfter = Math.max(1, Math.ceil((entry.hits[0] + windowMs - now) / 1000));
    return { ok: false, remaining: 0, retryAfter };
  }

  entry.hits.push(now);
  store.set(key, entry);
  return { ok: true, remaining: max - entry.hits.length, retryAfter: 0 };
}

/** Best-effort client IP behind Vercel's proxy. */
export function getClientIp(request) {
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}
