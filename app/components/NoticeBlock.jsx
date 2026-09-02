import { ThumbsUp, AlertTriangle, Ban, ChevronRight } from 'lucide-react';

const VARIANTS = {
  agreed: {
    icon: ThumbsUp,
    wrap: 'bg-moss-bg border border-moss-border',
    fg: 'text-moss-fg',
  },
  clash: {
    icon: AlertTriangle,
    wrap: 'bg-ochre-bg border border-dashed border-ochre-border',
    fg: 'text-ochre-fg',
  },
  'ruled-out': {
    icon: Ban,
    wrap: "bg-clay-bg border border-clay-border [border-left:5px_double_var(--clay-fg)]",
    fg: 'text-clay-fg',
  },
};

/**
 * Same skeleton, three treatments — agreed / clash / ruled-out. Meaning is
 * never colour-only: icon + caps label + border style all differ too.
 */
export function NoticeBlock({ variant, label, children, actions, onSeeList }) {
  const v = VARIANTS[variant];
  const Icon = v.icon;

  return (
    <div className={`p-[14px_16px] rounded-sm ${v.wrap}`}>
      <div className={`flex items-center gap-1.5 ${v.fg}`}>
        <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
        <span className="font-ui text-label uppercase tracking-[0.09em]">{label}</span>
      </div>
      <div className="mt-2 font-editorial text-body text-ink" style={{ textWrap: 'pretty' }}>
        {children}
      </div>
      {actions && <div className="mt-[11px] flex gap-2">{actions}</div>}
      {variant === 'ruled-out' && onSeeList && (
        <button
          type="button"
          onClick={onSeeList}
          className={`mt-[11px] inline-flex items-center gap-1 font-ui text-ui font-medium underline underline-offset-[3px] ${v.fg}`}
        >
          See the list
          <ChevronRight size={15} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
