'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, History, MapPin, CircleUser } from 'lucide-react';

/** Shown only on signed-in owner pages (see app/(owner)/layout.js) — never
 * on guest participant links, which stay account-free by design. */
export function TabBar({ currentTripHref }) {
  const pathname = usePathname();

  const tabs = [
    { href: '/trips/new', label: 'Menu', icon: Compass },
    { href: '/trips', label: 'History', icon: History },
    { href: currentTripHref, label: 'Current', icon: MapPin },
    { href: '/profile', label: 'Profile', icon: CircleUser },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 bg-surface border-t border-rule">
      <div className="max-w-reading mx-auto px-gutter h-16 flex items-center justify-around">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={label}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`min-h-tap min-w-[64px] flex flex-col items-center justify-center gap-0.5 rounded-md font-ui text-[11px] font-medium no-underline transition-colors duration-fast ${
                active ? 'text-ink' : 'text-ink-3 hover:text-ink'
              }`}
            >
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
