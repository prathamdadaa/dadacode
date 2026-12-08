import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import RunnableSnippet from './RunnableSnippet';

/**
 * Safe Markdown renderer for lessons and problem statements.
 *
 * Security: raw HTML is NOT parsed (no rehype-raw), JSX / `{expressions}` / imports are never
 * evaluated, and the resulting tree is passed through rehype-sanitize (GitHub-style allow-list).
 */

const RUNNABLE_LANGS = {
  cpp: 'cpp',
  'c++': 'cpp',
  python: 'python',
  py: 'python',
  java: 'java',
  javascript: 'javascript',
  js: 'javascript',
  go: 'go',
  rust: 'rust',
};

/**
 * Marks ```lang runnable fences. The marker is carried as a `language-runnable` class
 * because the sanitizer only keeps class names that start with `language-`.
 */
function remarkRunnable() {
  function walk(node) {
    if (node.type === 'code' && typeof node.meta === 'string' && /(^|\s)runnable(\s|$)/.test(node.meta)) {
      const raw = (node.lang || 'text').toLowerCase();
      const lang = /^[a-z0-9+#-]{1,20}$/.test(raw) ? raw : 'text';
      node.data = { ...node.data, hProperties: { className: [`language-${lang}`, 'language-runnable'] } };
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  }
  return walk;
}

function Anchor({ href, children }) {
  const external = typeof href === 'string' && /^https?:\/\//i.test(href);
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}

function makeCode(allowRunnable) {
  return function Code({ className, children }) {
    const text = String(children ?? '');
    const classes = (className || '').split(/\s+/).filter(Boolean);
    const isBlock = classes.some((c) => c.startsWith('language-')) || text.includes('\n');

    if (!isBlock) return <code className="md-inline-code">{children}</code>;

    const source = text.replace(/\n$/, '');
    const langClass = classes.find((c) => c.startsWith('language-') && c !== 'language-runnable');
    const lang = RUNNABLE_LANGS[(langClass ?? '').slice('language-'.length)];

    if (allowRunnable && classes.includes('language-runnable') && lang) {
      return <RunnableSnippet language={lang} code={source} />;
    }
    return (
      <pre className="md-pre">
        <code>{source}</code>
      </pre>
    );
  };
}

export default function Markdown({ children, runnable = false }) {
  const components = {
    a: Anchor,
    pre: ({ children: c }) => <>{c}</>,
    code: makeCode(runnable),
  };

  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={runnable ? [remarkGfm, remarkRunnable] : [remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
