import { Check, Clock, Plus } from 'lucide-react';

/** Avatars are initials, never a photo. */
export function ParticipantRow({ participant, invite = false, onInvite }) {
  if (invite) {
    return (
      <button
        type="button"
        onClick={onInvite}
        className="w-full min-h-tap py-3 flex items-center gap-3 border-b border-rule text-left"
      >
        <span className="h-10 w-10 rounded-pill border border-dashed border-rule-strong text-ink-3 flex items-center justify-center flex-shrink-0">
          <Plus size={18} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <span className="flex flex-col">
          <span className="font-editorial text-rec text-ink">Invite a fifth</span>
          <span className="font-ui text-meta text-ink-3">Up to six travellers</span>
        </span>
      </button>
    );
  }

  const waiting = participant.status !== 'answered';

  return (
    <div className="w-full min-h-tap py-3 flex items-center gap-3 border-b border-rule">
      <span
        className={`h-10 w-10 rounded-pill flex items-center justify-center flex-shrink-0 font-ui text-ui font-medium ${
          waiting
            ? 'border border-dashed border-rule-strong text-ink-3'
            : 'bg-surface-inverse text-ink-inverse'
        }`}
      >
        {waiting ? participant.initials?.[0] : participant.initials}
      </span>
      <span className="flex flex-col flex-1 min-w-0">
        <span className={`font-editorial text-rec ${waiting ? 'text-ink-3' : 'text-ink'}`}>
          {participant.name}
        </span>
        {participant.subline && (
          <span className="font-ui text-meta text-ink-3">{participant.subline}</span>
        )}
      </span>
      {waiting ? (
        <span className="inline-flex items-center gap-1 font-ui text-label uppercase tracking-[0.09em] text-ink-3">
          <Clock size={14} strokeWidth={1.5} aria-hidden="true" />
          Waiting
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 font-ui text-label uppercase tracking-[0.09em] text-moss-fg">
          <Check size={14} strokeWidth={1.5} aria-hidden="true" />
          Done
        </span>
      )}
    </div>
  );
}
