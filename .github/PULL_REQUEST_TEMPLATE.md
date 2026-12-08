## Summary

What does this PR add or change, and why?

## Type of change

- [ ] New or updated course lesson (`content/courses/...`)
- [ ] New or updated DSA problem (`content/problems/...`)
- [ ] Bug fix
- [ ] New feature or improvement
- [ ] Documentation only

## Checklist for everyone

- [ ] `npm run build` passes locally
- [ ] I did not commit secrets (`.env.local`, API keys, tokens)
- [ ] My content is original, or I have the right to license it under MIT
- [ ] I followed the guidelines in `CONTRIBUTING.md`

## Checklist for lessons

- [ ] Folder name is lowercase with no spaces; file name is like `03-loops.mdx`
- [ ] Lesson is listed in the course's `meta.json` in the intended order
- [ ] Frontmatter has `title`, `summary` and `minutes`
- [ ] Every ```` ```lang runnable ```` snippet runs and prints what the text says
- [ ] No JSX, `import`/`export` or raw HTML (they are not rendered)

## Checklist for problems

- [ ] Slug matches `^[a-z0-9]+(-[a-z0-9]+)*$` and the folder name
- [ ] `problem.md` has `title`, `difficulty` (easy/medium/hard) and `tags`
- [ ] `starter.json` has at least `cpp`, `python`, `java`, `javascript`; Java class is `Main`
- [ ] `testcases.json` has at least 2 public and 3 hidden cases, including edge cases
- [ ] Each input has exactly one correct output (no "any valid answer" problems)
- [ ] My reference solution passes every case in at least two languages

## Checklist for code changes

- [ ] Matches the existing theme and structure
- [ ] No paid services, tracking, or new heavy dependencies
- [ ] If I touched `supabase/schema.sql`, `src/middleware.js`, `src/app/api/execute/route.js` or `next.config.mjs`, I described the security impact below

## Security impact (if any)

N/A, or explain.

## Screenshots (for UI changes)
