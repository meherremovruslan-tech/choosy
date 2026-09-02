'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export function Select({ label, options, value, onChange, placeholder = 'Select…' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className="flex flex-col gap-1.5" ref={ref}>
      {label && (
        <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">{label}</span>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`w-full min-h-tap px-3.5 bg-surface border font-ui text-ui font-normal text-left flex items-center justify-between gap-2 ${
            open ? 'border-ink rounded-t-md' : 'border-rule rounded-md'
          }`}
        >
          <span className={selected ? 'text-ink' : 'text-ink-3'}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            size={20}
            strokeWidth={1.5}
            className={`text-ink-3 transition-transform duration-fast ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {open && (
          <ul className="absolute z-10 w-full bg-surface border border-t-0 border-ink rounded-b-md shadow-pop overflow-hidden">
            {options.map((opt) => (
              <li key={opt.value} className="border-b border-rule last:border-b-0">
                <button
                  type="button"
                  disabled={opt.unavailable}
                  onClick={() => {
                    if (opt.unavailable) return;
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full min-h-tap px-3.5 flex items-center justify-between gap-2 text-left font-ui text-ui ${
                    opt.unavailable
                      ? 'text-ink-3 cursor-not-allowed'
                      : opt.value === value
                        ? 'bg-surface-sunken text-ink'
                        : 'text-ink'
                  }`}
                >
                  <span className="flex flex-col">
                    <span>{opt.label}</span>
                    {opt.unavailable && opt.reason && (
                      <span className="font-ui text-meta text-ink-3">{opt.reason}</span>
                    )}
                  </span>
                  {opt.value === value && !opt.unavailable && (
                    <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
