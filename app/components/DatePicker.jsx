'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toDateStr(d) {
  return d.toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
}

function parseDateStr(s) {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function monthGrid(viewMonth) {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = Array(startOffset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

/**
 * Calendar-grid date picker — replaces the raw browser `<input type="date">`,
 * whose free-typed year segment can end up showing nonsense like "123123"
 * with no correction. Picking from a grid can't produce an invalid date.
 */
export function DatePicker({ label, value, onChange, min, placeholder = 'Select date', className = '' }) {
  const [open, setOpen] = useState(false);
  const selected = parseDateStr(value);
  const minDate = parseDateStr(min);
  const [viewMonth, setViewMonth] = useState(() => selected ?? minDate ?? new Date());
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function changeMonth(delta) {
    setViewMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  const monthLabel = viewMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const prevMonthDisabled =
    !!min && new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 0) < new Date(minDate.getFullYear(), minDate.getMonth(), 1);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`} ref={ref}>
      {label && (
        <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">{label}</span>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setViewMonth(selected ?? minDate ?? new Date());
            setOpen((o) => !o);
          }}
          aria-expanded={open}
          className={`w-full min-h-tap px-3.5 bg-surface border font-ui text-ui font-normal text-left flex items-center justify-between gap-2 ${
            open ? 'border-ink rounded-t-md' : 'border-rule rounded-md'
          }`}
        >
          <span className={selected ? 'text-ink' : 'text-ink-3'}>
            {selected
              ? selected.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
              : placeholder}
          </span>
          <Calendar size={18} strokeWidth={1.5} className="text-ink-3" aria-hidden="true" />
        </button>

        {open && (
          <div className="absolute z-10 w-full min-w-[240px] bg-surface border border-t-0 border-ink rounded-b-md shadow-pop p-3">
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                disabled={prevMonthDisabled}
                aria-label="Previous month"
                className={`h-8 w-8 rounded-sm flex items-center justify-center ${
                  prevMonthDisabled ? 'text-ink-3 cursor-not-allowed' : 'text-ink hover:bg-surface-sunken'
                }`}
              >
                <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <span className="font-ui text-ui font-medium text-ink">{monthLabel}</span>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="h-8 w-8 rounded-sm flex items-center justify-center text-ink hover:bg-surface-sunken"
              >
                <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-y-1 place-items-center">
              {WEEKDAY_LABELS.map((w) => (
                <span key={w} className="font-ui text-meta text-ink-3 h-8 flex items-center justify-center">
                  {w}
                </span>
              ))}
              {monthGrid(viewMonth).map((day, i) => {
                if (!day) return <span key={`blank-${i}`} />;
                const dateStr = toDateStr(day);
                const isSelected = dateStr === value;
                const isDisabled = !!min && dateStr < min;
                return (
                  <button
                    key={dateStr}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      onChange(dateStr);
                      setOpen(false);
                    }}
                    aria-pressed={isSelected}
                    className={`h-8 w-8 rounded-sm font-ui text-meta transition-colors duration-fast ${
                      isDisabled
                        ? 'text-ink-3 cursor-not-allowed'
                        : isSelected
                          ? 'bg-action text-action-fg'
                          : 'text-ink hover:bg-surface-sunken'
                    }`}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
