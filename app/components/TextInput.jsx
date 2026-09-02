import { AlertTriangle, Clock } from 'lucide-react';

/**
 * TextInput per the design spec: 48px min-height, radius-md, font-ui 400/15px.
 * Never the serif — form fields are UI, not editorial prose.
 */
export function TextInput({
  label,
  id,
  error,
  disabled = false,
  disabledReason,
  className = '',
  ...rest
}) {
  const fieldClasses = error
    ? 'bg-clay-bg border border-clay-fg text-ink'
    : disabled
      ? 'bg-surface-sunken border border-dashed border-rule text-ink-3 cursor-not-allowed'
      : 'bg-surface border border-rule text-ink focus:border-ink focus-visible:border-ink';

  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      {label && (
        <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">{label}</span>
      )}
      <input
        id={id}
        disabled={disabled}
        aria-invalid={!!error || undefined}
        className={`min-h-tap px-3.5 rounded-md font-ui text-ui font-normal outline-none ${fieldClasses} ${className}`}
        {...rest}
      />
      {error && (
        <span className="font-ui text-meta text-clay-fg inline-flex items-center gap-1">
          <AlertTriangle size={14} strokeWidth={1.5} aria-hidden="true" />
          {error}
        </span>
      )}
      {disabled && disabledReason && (
        <span className="font-ui text-meta text-ink-3 inline-flex items-center gap-1">
          <Clock size={14} strokeWidth={1.5} aria-hidden="true" />
          {disabledReason}
        </span>
      )}
    </label>
  );
}
