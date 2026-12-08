import Markdown from './Markdown';
import { DifficultyBadge } from './Badge';

/** Left pane of the workspace: title, difficulty, tags and the sanitized problem statement. */
export default function ProblemPanel({ problem }) {
  return (
    <article className="h-full overflow-y-auto bg-bg px-5 py-5">
      <h1 className="text-xl font-semibold tracking-tight">{problem.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={problem.difficulty} />
        {problem.tags.map((tag) => (
          <span key={tag} className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
            {tag}
          </span>
        ))}
        <span className="ml-auto font-mono text-[11px] text-muted">{problem.timeLimitMs} ms / case</span>
      </div>
      <div className="mt-5">
        <Markdown>{problem.body}</Markdown>
      </div>
    </article>
  );
}
