'use client';

export function Textarea({ label, id, maxLength = 240, value, onChange, className = '', ...rest }) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      {label && (
        <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">{label}</span>
      )}
      <textarea
        id={id}
        rows={3}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        className={`resize-y p-[12px_14px] rounded-md bg-surface border border-rule text-ink font-ui text-ui font-normal outline-none focus:border-ink focus-visible:border-ink ${className}`}
        {...rest}
      />
      <span className="font-ui text-meta text-ink-3 text-right">
        {(value?.length ?? 0)} / {maxLength}
      </span>
    </label>
  );
}
