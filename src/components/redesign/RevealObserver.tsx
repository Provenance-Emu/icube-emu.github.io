'use client';

import { useEffect } from 'react';

// Fallback for browsers without CSS scroll-driven animations (older Safari).
// globals.css hides .reveal only under html.reveal-js, which this sets, so
// with JavaScript off every block is simply visible.
export default function RevealObserver() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (CSS.supports('animation-timeline: view()')) return;
    const root = document.documentElement;
    root.classList.add('reveal-js');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
    return () => { observer.disconnect(); root.classList.remove('reveal-js'); };
  }, []);
  return null;
}
