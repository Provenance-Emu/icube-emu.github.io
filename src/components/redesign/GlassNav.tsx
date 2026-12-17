'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type NavItem = { href: string; label: string };
export type NavSocial = { href: string; label: string; icon: ReactNode };

type Props = {
  name: string;
  accent: string; // brand accent, e.g. #ff8a38
  primary: NavItem[];
  more: NavItem[];
  social: NavSocial[];
};

// Floating glass pill nav (sidestore.io style): about five items, a More menu
// for the rest, social icons on the right. prefetch={false} everywhere, for the
// same Lighthouse/TBT reason documented in the old Navigation.tsx.
export default function GlassNav({ name, accent, primary, more, social }: Props) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const moreList = useRef<HTMLDivElement>(null);

  const path = pathname === '/' ? '/' : pathname.endsWith('/') ? pathname : `${pathname}/`;
  const isActive = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));
  const moreActive = more.some(item => isActive(item.href));

  useEffect(() => {
    if (!moreOpen) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!moreList.current?.contains(target) && !moreButton.current?.contains(target)) setMoreOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [moreOpen]);

  const link = (item: NavItem, extra = '') => (
    <Link
      key={item.href}
      href={item.href}
      prefetch={false}
      aria-current={isActive(item.href) ? 'page' : undefined}
      onClick={() => { setMenuOpen(false); setMoreOpen(false); }}
      className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nav-accent)] ${
        isActive(item.href) ? 'bg-white/10 text-white' : 'text-stone-300 hover:bg-white/5 hover:text-white'
      } ${extra}`}
    >
      {item.label}
    </Link>
  );

  return (
    <nav
      aria-label="Main navigation"
      style={{ '--nav-accent': accent } as CSSProperties}
      className="sticky top-0 z-50 px-3 pt-3 text-white"
      onKeyDown={event => {
        if (event.key !== 'Escape') return;
        if (moreOpen) { setMoreOpen(false); moreButton.current?.focus(); event.stopPropagation(); }
        else if (menuOpen && menuButton.current?.getClientRects().length) { setMenuOpen(false); menuButton.current.focus(); event.stopPropagation(); }
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border border-white/10 bg-[rgb(20_18_17/0.72)] pl-5 pr-2 shadow-[0_8px_30px_rgb(0_0_0/0.35)] backdrop-blur-xl">
        <Link href="/" prefetch={false} className="shrink-0 rounded-full text-xl font-bold tracking-tight text-[var(--nav-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--nav-accent)]">
          {name}
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {primary.map(item => link(item))}
          <div className="relative">
            <button
              ref={moreButton}
              type="button"
              aria-expanded={moreOpen}
              aria-controls="nav-more"
              onClick={() => setMoreOpen(open => !open)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nav-accent)] ${
                moreActive ? 'bg-white/10 text-white' : 'text-stone-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              More
              <svg className={`h-4 w-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.2 7.7a.75.75 0 0 1 1.06.02L10 11.6l3.74-3.88a.75.75 0 1 1 1.08 1.04l-4.28 4.44a.75.75 0 0 1-1.08 0L5.18 8.76a.75.75 0 0 1 .02-1.06Z" /></svg>
            </button>
            {moreOpen && (
              <div id="nav-more" ref={moreList} className="absolute right-0 top-full mt-3 grid min-w-48 gap-0.5 rounded-2xl border border-white/10 bg-[rgb(20_18_17/0.95)] p-1.5 shadow-2xl backdrop-blur-xl">
                {more.map(item => link(item, 'block rounded-xl'))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {social.map(item => (
            <a key={item.href} href={item.href} aria-label={item.label} title={item.label} target="_blank" rel="noopener noreferrer" className="hidden rounded-full p-2.5 text-stone-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--nav-accent)] sm:inline-flex">
              {item.icon}
            </a>
          ))}
          <button
            ref={menuButton}
            type="button"
            className="rounded-full p-2.5 text-stone-300 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--nav-accent)] lg:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-controls={menuOpen ? 'mobile-navigation-links' : undefined}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(open => !open)}
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-navigation-links" className="mx-auto mt-2 grid max-h-[calc(100dvh-5.5rem)] max-w-6xl gap-0.5 overflow-y-auto rounded-3xl border border-white/10 bg-[rgb(20_18_17/0.95)] p-2 backdrop-blur-xl lg:hidden">
          {[{ href: '/', label: 'Home' }, ...primary, ...more].map(item => link(item, 'block rounded-2xl'))}
          <div className="mt-1 flex gap-1 border-t border-white/10 px-1 pt-2 sm:hidden">
            {social.map(item => (
              <a key={item.href} href={item.href} aria-label={item.label} target="_blank" rel="noopener noreferrer" className="rounded-full p-2.5 text-stone-300 hover:bg-white/5 hover:text-white">{item.icon}</a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
