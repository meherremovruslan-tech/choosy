'use client';

import { Check } from 'lucide-react';

/**
 * Selectable chip. Selected state is never colour-alone — always paired
 * with a Check glyph, per the accessibility contract.
 */
export function Chip({ label, selected = false, disabled = false, disabledReason, onClick }) {
  const classes = disabled
    ? 'border border-dashed border-rule bg-surface-sunken text-ink-3 cursor-not-allowed'
    : selected
      ? 'bg-action text-action-fg border border-action'
      : 'bg-surface border border-rule text-ink-3 active:bg-surface-sunken active:border-rule-strong active:text-ink';

  return (
    <span className="inline-flex flex-col gap-1.5">
      <button
        type="button"
        onClick={disabled ? undefined : onClick}
        aria-pressed={selected}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        className={`min-h-tap px-3.5 rounded-pill font-ui text-ui font-medium inline-flex items-center gap-1.5 transition-colors duration-fast ${classes}`}
      >
        {selected && <Check size={15} strokeWidth={1.5} aria-hidden="true" />}
        {label}
      </button>
      {disabled && disabledReason && (
        <span className="font-ui text-meta text-ink-3">{disabledReason}</span>
      )}
    </span>
  );
}
