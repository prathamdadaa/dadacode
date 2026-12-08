const DIFFICULTY = {
  easy: 'border-accent/40 bg-accent/10 text-accent',
  medium: 'border-warn/40 bg-warn/10 text-warn',
  hard: 'border-danger/40 bg-danger/10 text-danger',
};

const STATUS = {
  solved: ['Solved', 'border-accent/40 bg-accent/10 text-accent'],
  attempted: ['Attempted', 'border-warn/40 bg-warn/10 text-warn'],
  todo: ['Todo', 'border-line bg-surface text-muted'],
  accepted: ['Accepted', 'border-accent/40 bg-accent/10 text-accent'],
  wrong_answer: ['Wrong Answer', 'border-danger/40 bg-danger/10 text-danger'],
  runtime_error: ['Runtime Error', 'border-danger/40 bg-danger/10 text-danger'],
  compile_error: ['Compile Error', 'border-warn/40 bg-warn/10 text-warn'],
  time_limit_exceeded: ['Time Limit Exceeded', 'border-warn/40 bg-warn/10 text-warn'],
};

const BASE = 'inline-flex items-center whitespace-nowrap rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide';

export function DifficultyBadge({ difficulty }) {
  return <span className={`${BASE} ${DIFFICULTY[difficulty] ?? DIFFICULTY.easy}`}>{difficulty}</span>;
}

export function StatusBadge({ status }) {
  const [label, cls] = STATUS[status] ?? [status, STATUS.todo[1]];
  return <span className={`${BASE} ${cls}`}>{label}</span>;
}
