/**
 * Accepts only same-site relative paths ("/dashboard", "/practice/two-sum?x=1").
 * Rejects absolute URLs, protocol-relative URLs ("//evil.com"), backslash tricks
 * and control characters, so "?next=" can't be used as an open redirect.
 */
export function safeNextPath(value, fallback = '/dashboard') {
  if (typeof value !== 'string' || value.length === 0 || value.length > 300) return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  if (value.includes('\\') || /[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}
