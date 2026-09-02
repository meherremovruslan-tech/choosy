'use client';

/** 2–3 options, one question per control. */
export function SegmentedControl({ options, value, onChange, disabled = false, disabledReason }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div
        className={`flex gap-[3px] p-[3px] rounded-md bg-surface-sunken ${
          disabled ? 'border border-dashed border-rule' : 'border border-rule'
        }`}
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={disabled ? undefined : () => onChange(opt.value)}
              className={`flex-1 min-h-[38px] rounded-sm font-ui text-ui font-medium transition-colors duration-fast ${
                disabled
                  ? 'text-ink-3 cursor-not-allowed'
                  : active
                    ? 'bg-action text-action-fg'
                    : 'text-ink-3 bg-transparent'
              }`}
            >
              {opt.label}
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
