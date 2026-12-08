'use client';

import { useCallback, useEffect, useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import ProblemPanel from './ProblemPanel';
import CodeEditor from './CodeEditor';
import OutputConsole from './OutputConsole';

const LANGS = ['cpp', 'python', 'java', 'javascript', 'go', 'rust'];
const COMMENT = { python: '#' };

function fallbackStarter(lang) {
  const c = COMMENT[lang] ?? '//';
  return `${c} Read from standard input, print the answer to standard output.\n`;
}

/** LeetCode-style split workspace. Left: problem. Right-top: editor. Right-bottom: console. */
export default function Workspace({ problem }) {
  const storageKey = `dadacode:v1:${problem.slug}`;
  const starterFor = useCallback((lang) => problem.starter[lang] ?? fallbackStarter(lang), [problem.starter]);

  const [isMobile, setIsMobile] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [language, setLanguage] = useState(() => LANGS.find((l) => problem.starter[l]) ?? 'python');
  const [codes, setCodes] = useState({});
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  const code = codes[language] ?? starterFor(language);

  // Layout: stack panes on narrow screens.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Restore saved drafts (per problem), tolerating missing or corrupt storage.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      if (saved && typeof saved === 'object') {
        const restored = {};
        if (saved.codes && typeof saved.codes === 'object') {
          for (const l of LANGS) if (typeof saved.codes[l] === 'string') restored[l] = saved.codes[l];
        }
        setCodes(restored);
        if (LANGS.includes(saved.language)) setLanguage(saved.language);
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ language, codes }));
    } catch {
      /* storage full or unavailable */
    }
  }, [loaded, language, codes, storageKey]);

  const execute = useCallback(
    async (mode) => {
      if (running) return;
      setRunning(true);
      setError(null);
      setNeedsLogin(false);
      try {
        const res = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ problemSlug: problem.slug, language, code, mode }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setResult(null);
          setError(data?.error ?? `Request failed (${res.status}).`);
          setNeedsLogin(res.status === 401);
          return;
        }
        setResult(data);
      } catch {
        setResult(null);
        setError('Network error. Check your connection and try again.');
      } finally {
        setRunning(false);
      }
    },
    [running, problem.slug, language, code]
  );

  const actions = (
    <>
      <button
        type="button"
        onClick={() => execute('run')}
        disabled={running}
        className="rounded border border-line px-3 py-1 text-xs font-medium hover:bg-bg disabled:opacity-60"
      >
        Run
      </button>
      <button
        type="button"
        onClick={() => execute('submit')}
        disabled={running}
        className="rounded bg-accent px-3 py-1 text-xs font-medium text-black hover:brightness-110 disabled:opacity-60"
      >
        Submit
      </button>
    </>
  );

  return (
    <div className="h-[calc(100dvh-3.5rem)] bg-bg">
      <PanelGroup key={isMobile ? 'stacked' : 'split'} direction={isMobile ? 'vertical' : 'horizontal'}>
        <Panel defaultSize={isMobile ? 30 : 42} minSize={15}>
          <ProblemPanel problem={problem} />
        </Panel>
        <PanelResizeHandle className="resize-handle" />
        <Panel defaultSize={isMobile ? 70 : 58} minSize={25}>
          <PanelGroup direction="vertical">
            <Panel defaultSize={62} minSize={25}>
              <CodeEditor
                language={language}
                onLanguageChange={setLanguage}
                languages={LANGS}
                value={code}
                onChange={(v) => setCodes((prev) => ({ ...prev, [language]: v }))}
                onReset={() => setCodes((prev) => ({ ...prev, [language]: starterFor(language) }))}
                actions={actions}
              />
            </Panel>
            <PanelResizeHandle className="resize-handle" />
            <Panel defaultSize={38} minSize={12}>
              <OutputConsole
                publicCases={problem.publicCases}
                hiddenCount={problem.hiddenCount}
                result={result}
                running={running}
                error={error}
                needsLogin={needsLogin}
                loginHref={`/login?next=${encodeURIComponent(`/practice/${problem.slug}`)}`}
              />
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
    </div>
  );
}
