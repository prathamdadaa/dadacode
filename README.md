# DadaCode

Open-source coding practice and multi-language learning platform, built by **Pratham Dada Labs**.

- **Learn** C++, Python, Java and JavaScript from Markdown/MDX lessons stored in this repo.
- **Practice** DSA problems in a LeetCode-style split workspace (Monaco editor, test cases, console).
- **Track progress** with a unique, human-readable ID (`DC-1001`, `DC-1002`, ...) and a tamper-proof solved count.
- **Contribute** by opening a Pull Request. Courses and problems are plain files in `/content`.

Stack: Next.js (App Router) · Tailwind CSS · Supabase (Auth + Postgres + RLS) · Piston (sandboxed execution) · Monaco Editor.

---

## Free-tier reality check (read this first)

| Piece | Free option | Caveat |
|---|---|---|
| Hosting | Vercel Hobby (`*.vercel.app`, no domain needed) | Hobby plan is for non-commercial use. |
| Auth + DB | Supabase Free | Free projects pause after about a week of inactivity; resume from the dashboard. |
| Code execution | **Self-hosted Piston** (free, open source) | See below. |

**GitHub Pages cannot host this app.** `.github.io` serves static files only, and DadaCode needs a server runtime for `/api/execute`, middleware and session refresh. Deploy to Vercel and keep the code on GitHub.

**The public Piston API is no longer open.** As of 2026-02-15 the `emkc.org` instance requires an authorization token issued by its maintainer. You have two options:

1. Use a token if you were issued one: set `PISTON_API_URL` and `PISTON_API_KEY`.
2. Self-host Piston (MIT, Docker). It needs a Linux host that can run a privileged container, so it will not run on Vercel. An always-free cloud VM or a spare machine works:

   ```bash
   docker run --privileged -dit -p 2000:2000 \
     -v "$PWD/piston-data":/piston --name piston_api ghcr.io/engineer-man/piston
   # install runtimes (needs Node >= 15 and the Piston CLI from the engineer-man/piston repo)
   cli/index.js -u http://YOUR_HOST:2000 ppman install gcc python java node go rust
   ```

   Put it behind HTTPS and a firewall or auth proxy, then set `PISTON_API_URL=https://your-piston-host/api/v2`. The API route never runs user code on the Next.js server either way.

---

## Quick start (local)

```bash
git clone https://github.com/<your-user>/dadacode.git
cd dadacode
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

Requires Node.js 18.18 or newer.

## 1. Supabase setup

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor -> New query**, paste all of `supabase/schema.sql`, run it.
3. **Project Settings -> API**: copy the project URL, the anon (or publishable) key, and the `service_role` key into `.env.local`.
   - `SUPABASE_SERVICE_ROLE_KEY` is **server-only**. Never prefix it with `NEXT_PUBLIC_`, never commit it.
4. **Authentication -> Providers -> Email**: enabled by default. Decide whether to require email confirmation.
5. **Authentication -> URL Configuration**:
   - Site URL: `http://localhost:3000` (change to your `.vercel.app` URL after deploying).
   - Redirect URLs: add `http://localhost:3000/**` and `https://<your-project>.vercel.app/**`.

### GitHub OAuth

1. GitHub -> Settings -> Developer settings -> OAuth Apps -> **New OAuth App**.
2. Homepage URL: your site URL. Authorization callback URL: `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. Copy the Client ID and generate a Client Secret.
4. Supabase -> Authentication -> Providers -> GitHub: enable, paste both values, save.

## 2. Deploy to Vercel from GitHub

1. Push this repo to GitHub.
2. [vercel.com/new](https://vercel.com/new) -> import the repo (framework preset: Next.js, no build changes).
3. Add every variable from `.env.example` under **Environment Variables**. Set `NEXT_PUBLIC_SITE_URL` to `https://<your-project>.vercel.app`.
4. Deploy. Then update the Supabase Site URL / Redirect URLs (step 5 above) to the real `.vercel.app` URL.

Every push to `main` redeploys; every PR gets a preview URL. Remember to add the preview domain pattern to Supabase redirect URLs if you want to test login on previews.

## Security design

- **Row-Level Security** on every table. Browsers can read only their own `profiles`, `submissions` and `solved_problems`, and can update only `username` and `avatar_url` (column-level grants plus a guard trigger).
- **Verified progress only.** Submissions and solved problems have no browser write policy. `/api/execute` judges code against hidden test cases, then records the result with the service-role key. `solved_count` is changed by a database trigger, never by the client.
- **No untrusted code on our server.** Execution is proxied to Piston with input validation (language allow-list, size limits) and rate limiting.
- **XSS defence.** All Markdown/MDX is sanitized with `rehype-sanitize`; JSX and JS expressions in MDX are disabled; strict CSP and security headers are set in `next.config.mjs`.
- **Secrets** live only in `.env.local` / Vercel environment variables.

Known limitations, stated plainly:

- The in-memory rate limiter works per serverless instance, so it slows abuse but is not a global guarantee. For stronger limits, add an external store later (for example Upstash Redis free tier).
- The CSP allows inline scripts because Next.js needs them without a nonce, and allows `cdn.jsdelivr.net` for Monaco. Sanitization is the main XSS barrier.
- Hidden test cases are in the repo, so they are public to anyone reading GitHub. They stop casual cheating in the UI, not a determined reader. Keep truly secret test data out of a public repo.

## Project structure

```text
content/courses/<lang>/    meta.json + NN-lesson.mdx
content/problems/<slug>/   problem.md, starter.json, testcases.json
src/app/                   pages and /api/execute
src/components/            Navbar, CodeEditor, OutputConsole, ProblemPanel, UserBadge
src/lib/                   Supabase clients, content loader, rate limiter
supabase/schema.sql        tables, DC-XXXX trigger, RLS
```

## Contributing

Adding a lesson or a DSA problem is just a Pull Request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Pratham Dada Labs
