export function formatDateRange(start, end) {
  if (!start) return '';
  const opts = { day: 'numeric', month: 'short' };
  const s = new Date(start + 'T00:00:00');
  const startLabel = s.toLocaleDateString('en-GB', { day: 'numeric' });
  if (!end) return s.toLocaleDateString('en-GB', opts);
  const e = new Date(end + 'T00:00:00');
  const sameMonth = s.getMonth() === e.getMonth();
  const endLabel = e.toLocaleDateString('en-GB', opts);
  return sameMonth ? `${startLabel}–${endLabel}` : `${s.toLocaleDateString('en-GB', opts)}–${endLabel}`;
}
