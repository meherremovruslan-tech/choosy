export function EmptyState({ icon: Icon, heading, children, action, spin = false }) {
  return (
    <div className="border border-dashed border-rule-strong rounded-md p-[24px_20px] flex flex-col items-start gap-2.5">
      <span
        className={`h-10 w-10 rounded-pill border border-rule-strong flex items-center justify-center text-ink-3 ${spin ? 'animate-spin-slow' : ''}`}
      >
        <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h3 className="font-editorial text-title text-ink">{heading}</h3>
      <p className="font-editorial text-body text-ink-2 max-w-measure" style={{ textWrap: 'pretty' }}>
        {children}
      </p>
      {action}
    </div>
  );
}
