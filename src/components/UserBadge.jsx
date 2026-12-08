/** Displays the permanent, human-readable DadaCode ID (for example DC-1001). */
export default function UserBadge({ dcId, size = 'sm' }) {
  if (!dcId) return null;
  const sizes = size === 'lg' ? 'px-3 py-1 text-base' : 'px-2 py-0.5 text-xs';
  return (
    <span
      title="Your DadaCode ID"
      className={`inline-flex items-center rounded border border-accent/40 bg-accent/10 font-mono font-medium tracking-wide text-accent ${sizes}`}
    >
      {dcId}
    </span>
  );
}
