import { Clock } from 'lucide-react';

const VARIANT_CLASSES = {
  primary: 'bg-action text-action-fg border border-action hover:bg-action-hover active:translate-y-px',
  secondary:
    'bg-transparent text-ink border border-rule-strong hover:bg-action-quiet active:bg-action-quiet',
  quiet: 'bg-transparent text-ink border-0 underline underline-offset-[3px]',
};

const DISABLED_CLASSES = {
  primary: 'bg-surface-sunken text-ink-3 border border-dashed border-rule-strong cursor-not-allowed',
  secondary: 'bg-transparent text-ink-3 border border-dashed border-rule cursor-not-allowed',
  quiet: 'bg-transparent text-ink-3 border-0 no-underline cursor-not-allowed',
};

/**
 * Buttons per the design spec: 48px min-height, radius-md, ui/500 text.
 * `disabledReason` renders the required "disabled must explain itself" meta line.
 */
export function Button({
  variant = 'primary',
  loading = false,
  loadingLabel,
  disabled = false,
  disabledReason,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || loading;

  return (
    <span className="inline-flex flex-col gap-2">
      <button
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        className={`min-h-tap rounded-md px-5 font-ui text-ui font-medium inline-flex items-center justify-center gap-2 transition-colors duration-fast ${
          isDisabled ? DISABLED_CLASSES[variant] : VARIANT_CLASSES[variant]
        } ${loading ? 'opacity-90' : ''} ${className}`}
        {...rest}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="h-[18px] w-[18px] rounded-full border-2 border-current border-t-transparent animate-spin-slow"
          />
        )}
        {loading && loadingLabel ? loadingLabel : children}
      </button>
      {disabled && disabledReason && (
        <span className="font-ui text-meta text-ink-3 inline-flex items-center gap-1">
          <Clock size={14} strokeWidth={1.5} aria-hidden="true" />
          {disabledReason}
        </span>
      )}
    </span>
  );
}
