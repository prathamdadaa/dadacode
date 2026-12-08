import Link from 'next/link';

const FEATURES = [
  ['Split-screen workspace', 'Problem on the left, Monaco editor top-right, test cases and console bottom-right. Drag the dividers.'],
  ['Sandboxed execution', 'Your code runs in a Piston sandbox, never on our server. Public cases for quick runs, hidden cases on submit.'],
  ['Tamper-proof progress', 'Solved counts are written by the server after judging, protected by Postgres row-level security.'],
  ['Courses in four languages', 'C++, Python, Java and JavaScript lessons with runnable snippets you can edit in place.'],
  ['Your own DC-ID', 'Every account gets a permanent, human-readable ID like DC-1001.'],
  ['Content is just files', 'Add a lesson or a DSA problem with a Pull Request. No CMS, no database access needed.'],
];

export default function LandingPage() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:py-24">
        <div className="flex flex-col justify-center">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Open source · MIT · by Pratham Dada Labs</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Learn the language.
            <br />
            Then prove it on real problems.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
            DadaCode is a free coding practice and learning platform. Read a lesson, run the snippets, then solve DSA problems in
            an editor that behaves like the tools you already use.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/practice" className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-black hover:brightness-110">
              Start practicing
            </Link>
            <Link href="/courses" className="rounded-md border border-line px-5 py-2.5 text-sm font-medium hover:bg-surface">
              Browse courses
            </Link>
          </div>
        </div>

        <div className="self-center overflow-hidden rounded-lg border border-line bg-surface font-mono text-[13px] leading-6">
          <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-xs text-muted">
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="ml-2">two_sum.py</span>
          </div>
          <pre className="overflow-x-auto p-4 text-ink">
{`def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i
`}
          </pre>
          <div className="border-t border-line p-4 text-xs">
            <p className="text-muted">$ run --public</p>
            <p className="mt-1">
              <span className="text-accent">✓</span> Case 1 <span className="text-accent">✓</span> Case 2{' '}
              <span className="text-warn">● 3 hidden on submit</span>
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-xl font-semibold">What you get</h2>
          <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([title, text]) => (
              <div key={title} className="bg-bg p-5">
                <h3 className="font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold">Contribute with a Pull Request</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
              Every course and problem lives in the repository as plain Markdown and JSON. Fork, add a folder, open a PR.
            </p>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-line bg-surface p-4 font-mono text-[13px] leading-6 text-ink">
{`content/
├── courses/
│   └── python/
│       ├── meta.json
│       └── 01-intro.mdx
└── problems/
    └── two-sum/
        ├── problem.md
        ├── starter.json
        └── testcases.json`}
          </pre>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted sm:px-6">
          <span>© 2026 Pratham Dada Labs</span>
          <span className="font-mono">MIT License</span>
        </div>
      </footer>
    </>
  );
}
