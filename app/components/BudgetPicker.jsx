'use client';

import { Check } from 'lucide-react';

export const BUDGET_RANGES = ['$100–500', '$500–1,000', '$1,000–1,500', '$1,500+'];

/**
 * 2x2 grid of mutually-exclusive USD range cards — a friendlier fit for
 * 4 options than SegmentedControl (built for 2-3). Selected state pairs
 * colour with a Check glyph, per Chip's accessibility contract.
 */
export function BudgetPicker({ value, onChange, disabled = false, disabledReason }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-2">
        {BUDGET_RANGES.map((range) => {
          const active = range === value;
          const classes = disabled
            ? 'border border-dashed border-rule bg-surface-sunken text-ink-3 cursor-not-allowed'
            : active
              ? 'bg-action text-action-fg border-action'
              : 'bg-surface border-rule text-ink active:bg-surface-sunken active:border-rule-strong';
          return (
            <button
              key={range}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={disabled ? undefined : () => onChange(range)}
              className={`min-h-tap rounded-md border px-3 font-ui text-ui font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-fast ${classes}`}
            >
              {active && <Check size={15} strokeWidth={1.5} aria-hidden="true" />}
              {range}
            </button>
          );
        })}
      </div>
      {disabled && disabledReason && (
        <span className="font-ui text-meta text-ink-3">{disabledReason}</span>
      )}
    </div>
  );
}
