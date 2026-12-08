'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { StatusBadge } from './Badge';

function Block({ label, children, tone = 'text-ink' }) {
  return (
    <div className="mt-3">
      <p className="mb-1 text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <pre className={`max-h-40 overflow-auto whitespace-pre-wrap break-words rounded border border-line bg-surface px-3 py-2 font-mono text-[13px] leading-6 ${tone}`}>
        {children === '' ? ' ' : children}
      </pre>
    </div>
  );
}

function CaseTabs({ items, selected, onSelect, render }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <button
          key={`${item.id}-${i}`}
          type="button"
          onClick={() => onSelect(i)}
          className={`rounded border px-2.5 py-1 font-mono text-xs ${
            selected === i ? 'border-accent text-ink' : 'border-line text-muted hover:text-ink'
          }`}
        >
          {render(item, i)}
        </button>
      ))}
    </div>
  );
}

/**
 * Bottom-right drawer: "Testcases" tab (public cases) and "Result" tab (verdict,
 * per-case pass/fail, stdout/stderr). Hidden cases only ever show pass/fail.
 */
export default function OutputConsole({ publicCases, hiddenCount, result, running, error, needsLogin, loginHref }) {
  const [tab, setTab] = useState('cases');
  const [caseIdx, setCaseIdx] = useState(0);
  const [resultIdx, setResultIdx] = useState(0);

  useEffect(() => {
    if (running) setTab('result');
  }, [running]);

  useEffect(() => {
    if (result) {
      const firstFail = result.results.findIndex((r) => !r.passed);
      setResultIdx(firstFail === -1 ? 0 : firstFail);
    }
  }, [result]);

  const selectedCase = publicCases[caseIdx];
  const selectedResult = result?.results?.[resultIdx];

  return (
    <div className="flex h-full flex-col bg-bg">
      <div className="flex items-center gap-1 border-b border-line bg-surface px-2" role="tablist">
        {[
          ['cases', 'Testcases'],
          ['result', 'Result'],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-2 text-xs font-medium ${tab === id ? 'border-b-2 border-accent text-ink' : 'text-muted hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === 'cases' && (
          <>
            {publicCases.length === 0 ? (
              <p className="text-sm text-muted">This problem has no public test cases.</p>
            ) : (
              <>
                <CaseTabs items={publicCases} selected={caseIdx} onSelect={setCaseIdx} render={(c, i) => `Case ${i + 1}`} />
                <Block label="Input">{selectedCase.input}</Block>
                <Block label="Expected output">{selectedCase.expected}</Block>
              </>
            )}
            {hiddenCount > 0 && (
              <p className="mt-4 font-mono text-xs text-warn">
                + {hiddenCount} hidden test case{hiddenCount === 1 ? '' : 's'} run when you submit.
              </p>
            )}
          </>
        )}

        {tab === 'result' && (
          <>
            {running && <p className="animate-pulse font-mono text-sm text-muted">Running in sandbox…</p>}

            {!running && error && (
              <p className="text-sm text-danger">
                {error}{' '}
                {needsLogin && (
                  <Link href={loginHref} className="underline">
                    Log in
                  </Link>
                )}
              </p>
            )}

            {!running && !error && !result && <p className="text-sm text-muted">Run your code to see results here.</p>}

            {!running && result && (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={result.status} />
                  <span className="font-mono text-xs text-muted">
                    {result.passed}/{result.total} test cases passed
                  </span>
                  {result.mode === 'submit' && result.saved && (
                    <span className="font-mono text-xs text-accent">saved to your profile</span>
                  )}
                  {result.mode === 'submit' && !result.saved && (
                    <span className="font-mono text-xs text-warn">could not save this submission</span>
                  )}
                </div>

                {result.compileError ? (
                  <Block label="Compiler output" tone="text-warn">
                    {result.compileError}
                  </Block>
                ) : (
                  <>
                    <div className="mt-3">
                      <CaseTabs
                        items={result.results}
                        selected={resultIdx}
                        onSelect={setResultIdx}
                        render={(r, i) => (
                          <span className="inline-flex items-center gap-1.5">
                            <span className={r.passed ? 'text-accent' : 'text-danger'}>{r.passed ? '✓' : '✗'}</span>
                            {r.hidden ? `Hidden ${i + 1}` : `Case ${i + 1}`}
                          </span>
                        )}
                      />
                    </div>
                    {selectedResult &&
                      (selectedResult.hidden ? (
                        <p className="mt-3 font-mono text-xs text-muted">
                          Hidden test case: {selectedResult.passed ? 'passed' : 'failed'}. Details are not shown.
                        </p>
                      ) : (
                        <>
                          <Block label="Input">{selectedResult.input}</Block>
                          <Block label="Your output">{selectedResult.actual}</Block>
                          <Block label="Expected output">{selectedResult.expected}</Block>
                          {selectedResult.stderr && (
                            <Block label="stderr" tone="text-danger">
                              {selectedResult.stderr}
                            </Block>
                          )}
                        </>
                      ))}
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
