'use client';

import { useState } from 'react';
import Link from 'next/link';

const LABELS = { cpp: 'C++', python: 'Python', java: 'Java', javascript: 'JavaScript', go: 'Go', rust: 'Rust' };

/** Editable, runnable code block used inside lessons (```lang runnable). */
export default function RunnableSnippet({ language, code: initialCode }) {
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const [state, setState] = useState({ running: false, result: null, error: null, needsLogin: false });

  async function run() {
    if (state.running) return;
    setState({ running: true, result: null, error: null, needsLogin: false });
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code, mode: 'snippet', stdin }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setState({ running: false, result: null, error: data?.error ?? `Request failed (${res.status}).`, needsLogin: res.status === 401 });
        return;
      }
      setState({ running: false, result: data, error: null, needsLogin: false });
    } catch {
      setState({ running: false, result: null, error: 'Network error. Check your connection and try again.', needsLogin: false });
    }
  }

  const rows = Math.min(Math.max(code.split('\n').length + 1, 3), 22);
  const { result } = state;

  return (
    <div className="not-prose overflow-hidden rounded-md border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <span className="font-mono text-xs text-muted">{LABELS[language] ?? language}</span>
        <div className="flex items-center gap-2 text-xs">
          <button type="button" onClick={() => setShowStdin((v) => !v)} className="rounded px-2 py-1 text-muted hover:text-ink">
            stdin
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(initialCode);
              setState({ running: false, result: null, error: null, needsLogin: false });
            }}
            className="rounded px-2 py-1 text-muted hover:text-ink"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={run}
            disabled={state.running}
            className="rounded bg-accent px-3 py-1 font-medium text-black hover:brightness-110 disabled:opacity-60"
          >
            {state.running ? 'Running…' : 'Run ▶'}
          </button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={rows}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label={`${LABELS[language] ?? language} code, editable`}
        className="block w-full resize-y bg-transparent px-3 py-2 font-mono text-[13px] leading-6 text-ink outline-none"
      />

      {showStdin && (
        <textarea
          value={stdin}
          onChange={(e) => setStdin(e.target.value)}
          rows={2}
          spellCheck={false}
          placeholder="Standard input (optional)"
          aria-label="Standard input"
          className="block w-full resize-y border-t border-line bg-transparent px-3 py-2 font-mono text-[13px] leading-6 text-ink outline-none placeholder:text-muted"
        />
      )}

      {(state.error || result) && (
        <div className="border-t border-line bg-bg px-3 py-2 font-mono text-[13px] leading-6">
          {state.error && (
            <p className="text-danger">
              {state.error}{' '}
              {state.needsLogin && (
                <Link href="/login" className="underline">
                  Log in
                </Link>
              )}
            </p>
          )}
          {result && (
            <>
              {result.status !== 'ok' && (
                <p className="text-warn">
                  {{ compile_error: 'Compile error', runtime_error: 'Runtime error', time_limit_exceeded: 'Time limit exceeded' }[result.status] ?? result.status}
                </p>
              )}
              {result.stdout && <pre className="whitespace-pre-wrap break-words text-ink">{result.stdout}</pre>}
              {result.stderr && <pre className="whitespace-pre-wrap break-words text-danger">{result.stderr}</pre>}
              {!result.stdout && !result.stderr && result.status === 'ok' && <p className="text-muted">(no output)</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
