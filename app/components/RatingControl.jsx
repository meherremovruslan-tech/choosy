'use client';

import { ThumbsUp, ThumbsDown, X } from 'lucide-react';

const OPTIONS = [
  { verdict: 'up', label: 'Yes', Icon: ThumbsUp, colors: 'bg-moss-bg border-moss-border text-moss-fg' },
  { verdict: 'down', label: 'No', Icon: ThumbsDown, colors: 'bg-clay-bg border-clay-border text-clay-fg' },
  { verdict: 'skip', label: "Didn't go", Icon: X, colors: 'bg-surface-sunken border-rule-strong text-ink' },
];

/** Skip is a first-class answer, sized identically — not a dismissal. */
export function RatingControl({ name, prompt, value, onChange }) {
  return (
    <div className="border border-rule rounded-md p-4 flex flex-col gap-2.5">
      <div>
        <h3 className="font-editorial text-rec text-ink">{name}</h3>
        {prompt && <p className="font-ui text-meta text-ink-3 mt-1">{prompt}</p>}
      </div>
      <div className="flex gap-2">
        {OPTIONS.map(({ verdict, label, Icon, colors }) => {
          const chosen = value === verdict;
          return (
            <button
              key={verdict}
              type="button"
              onClick={() => onChange(verdict)}
              aria-pressed={chosen}
              className={`flex-1 min-h-14 rounded-md border flex flex-col items-center justify-center gap-1 font-ui text-[13px] font-medium transition-colors duration-fast ${
                chosen ? colors : 'bg-surface border-rule text-ink-2'
              }`}
            >
              <Icon
                size={22}
                strokeWidth={1.5}
                fill={chosen ? 'currentColor' : 'none'}
                fillOpacity={chosen ? 0.16 : undefined}
                aria-hidden="true"
              />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
