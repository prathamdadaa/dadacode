# Contributing to DadaCode

Thanks for helping! Most contributions are just files in `/content`, no database or server knowledge needed.

## Ground rules

- Be kind and constructive. Harassment of any kind is not tolerated.
- Write original content, or content you have the right to license under MIT. No copied LeetCode/GeeksforGeeks/book text.
- Never commit secrets (`.env.local`, API keys, tokens).
- Keep PRs focused: one course, one lesson set, or one problem per PR.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Adding a course lesson

Folder: `content/courses/<language>/` where `<language>` is `cpp`, `python`, `java`, `javascript` (new languages welcome, lowercase, no spaces).

**`meta.json`**

```json
{
  "title": "Python",
  "description": "From first script to everyday tools.",
  "level": "beginner",
  "lessons": ["01-intro", "02-variables"]
}
```

`lessons` is the display order; each entry is a file name without `.mdx`.

**`NN-name.mdx`** (two-digit prefix, lowercase, hyphens)

````mdx
---
title: "Introduction"
summary: "Run your first program."
minutes: 10
---

## Hello, world

Explain the idea in plain language, then show code:

```python runnable
print("Hello, DadaCode")
```
````

Rules:

- Use standard Markdown plus GitHub tables/task lists. **JSX components, `import`/`export` and `{expressions}` are disabled** for security, and raw HTML is sanitized.
- Add the word `runnable` after the language on a fenced block to give it a Run button.
- Keep a lesson to one concept, ideally 5-15 minutes.
- Prefer small examples a learner can predict before running.

## Adding a DSA problem

Folder: `content/problems/<slug>/` (lowercase words joined by hyphens, e.g. `valid-parentheses`). The slug must match `^[a-z0-9]+(-[a-z0-9]+)*$`.

**`problem.md`**

```md
---
title: "Two Sum"
difficulty: "easy"        # easy | medium | hard
tags: ["array", "hash-map"]
---

Statement here.

## Examples
...

## Constraints
...
```

**`starter.json`**: boilerplate per language. Include at least `cpp`, `python`, `java`, `javascript`. Programs read from **stdin** and print to **stdout**.

```json
{
  "cpp": "#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  return 0;\n}\n",
  "python": "def main():\n    pass\n\nmain()\n",
  "java": "import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n  }\n}\n",
  "javascript": "const lines = require('fs').readFileSync(0, 'utf8').split('\\n');\n"
}
```

Java classes must be named `Main`.

**`testcases.json`**

```json
{
  "timeLimitMs": 2000,
  "cases": [
    { "id": 1, "input": "4\n2 7 11 15\n9\n", "expected": "0 1", "hidden": false },
    { "id": 2, "input": "3\n3 2 4\n6\n",     "expected": "1 2", "hidden": true }
  ]
}
```

- At least 2 public (`"hidden": false`) and 3 hidden cases, including edge cases (minimum size, duplicates, negatives, large values).
- Output is compared after trimming trailing whitespace on each line. Design problems with a single deterministic correct output (for example "indices in ascending order").
- Verify your own reference solution passes every case in all four starter languages' formats before opening the PR.

Note: everything in the repo is public, so hidden cases are hidden from the UI only.

## Code contributions

- Next.js App Router, plain JavaScript (`.js`/`.jsx`), Tailwind CSS.
- Match the existing theme: `#0A0A0A` / `#141414`, `1px solid #262626` borders, Inter for UI, JetBrains Mono for code.
- Do not add paid services or tracking.
- Any change touching `supabase/schema.sql`, `src/middleware.js`, `src/app/api/execute/route.js` or `next.config.mjs` needs extra care: describe the security impact in your PR.
- Run `npm run build` before pushing.

## Reporting security issues

Please do **not** open a public issue for vulnerabilities. Use GitHub's "Report a vulnerability" (Security tab -> Advisories) on this repository, and include steps to reproduce.

## Pull request flow

1. Fork and create a branch: `content/python-loops` or `fix/navbar-overflow`.
2. Commit with clear messages.
3. Open a PR and complete the checklist in the template.
4. A maintainer reviews; please respond to feedback within a couple of weeks.
