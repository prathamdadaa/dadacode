const isDev = process.env.NODE_ENV !== 'production';

/**
 * Content Security Policy.
 *
 * - 'unsafe-inline' for scripts is required by Next.js inline bootstrap scripts when no nonce is used.
 *   A nonce-based CSP would need middleware to force every page to render dynamically, which defeats
 *   static generation of course/problem pages, so we use a static policy and compensate by sanitizing
 *   all user-contributed Markdown/MDX (rehype-sanitize) and forbidding objects, framing and base-URI tricks.
 * - cdn.jsdelivr.net is allowed only because @monaco-editor/react loads Monaco from it.
 * - Supabase endpoints are allowed for auth/data over HTTPS and WebSockets.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' " : ''}https://cdn.jsdelivr.net`,
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https://avatars.githubusercontent.com",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://cdn.jsdelivr.net${isDev ? ' ws://localhost:* http://localhost:*' : ''}`,
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // MDX lessons are compiled server-side with next-mdx-remote/rsc (JSX and JS expressions are
  // disabled and output is passed through rehype-sanitize). No @next/mdx loader is needed.
  // The /content folder is read from disk at runtime, so make sure Vercel bundles it
  // with the serverless functions that need it.
  outputFileTracingIncludes: {
    '/courses': ['./content/courses/**/*'],
    '/courses/\\[lang\\]/\\[slug\\]': ['./content/courses/**/*'],
    '/practice': ['./content/problems/**/*'],
    '/practice/\\[slug\\]': ['./content/problems/**/*'],
    '/api/execute': ['./content/problems/**/*'],
  },

  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;
