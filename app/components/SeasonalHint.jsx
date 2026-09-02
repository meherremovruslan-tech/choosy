import { Info } from 'lucide-react';

/**
 * Non-blocking heads-up shown right after trip creation, before intake.
 * Purely informational — never gates the flow, so silently renders nothing
 * when a city has no hint (Claude call skipped/failed/found nothing notable).
 */
export function SeasonalHint({ cities }) {
  const withHints = (cities ?? []).filter((c) => c.season_hint);
  if (!withHints.length) return null;

  return (
    <div className="bg-ochre-bg border border-ochre-border rounded-md p-4 flex flex-col gap-2">
      {withHints.map((c) => (
        <p key={c.id} className="font-ui text-ui text-ink inline-flex items-start gap-2">
          <Info size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ochre-fg" aria-hidden="true" />
          <span>
            {withHints.length > 1 && <strong>{c.name}: </strong>}
            {c.season_hint}
          </span>
        </p>
      ))}
    </div>
  );
}
