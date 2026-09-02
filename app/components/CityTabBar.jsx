'use client';

/** A rule, not a pill — dates ride under the name because the trip is already booked. */
export function CityTabBar({ cities, activeId, onChange }) {
  return (
    <div className="flex gap-1 border-b border-rule overflow-x-auto">
      {cities.map((city) => {
        const active = city.id === activeId;
        return (
          <button
            key={city.id}
            type="button"
            onClick={() => onChange(city.id)}
            className={`min-h-[52px] px-3.5 flex flex-col justify-center items-start flex-shrink-0 ${
              active ? 'text-ink shadow-[inset_0_-2px_0_var(--ink)]' : 'text-ink-3 shadow-[inset_0_0_0_transparent]'
            }`}
          >
            <span className="font-ui text-ui font-medium">{city.name}</span>
            <span className="font-ui text-[12px] leading-[1.3] font-normal text-ink-3">
              {city.dateLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
