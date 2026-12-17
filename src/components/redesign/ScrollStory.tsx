'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './redesign.module.css';

export type StoryStep = {
  id: string;
  title: string;
  body: string;
  href?: string;
  linkLabel?: string;
  image: { src: string; alt: string; width: number; height: number };
};

// Pinned device on the right, feature text scrolling on the left. The frame
// image follows whichever step is in the middle of the viewport. Below 1024px
// there is no pinned frame: each step shows its own image inline instead.
// Uses IntersectionObserver only (no scroll listeners), so scrolling stays native.
export default function ScrollStory({ brand, steps }: { brand: 'fly' | 'cube'; steps: StoryStep[] }) {
  const [active, setActive] = useState<string | undefined>(steps[0]?.id);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nodes = list.current?.querySelectorAll<HTMLElement>('[data-step]');
    if (!nodes?.length) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.getAttribute('data-step') ?? undefined);
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`${styles.brand} ${styles.story}`} data-brand={brand}>
      <div className={styles.steps} ref={list}>
        {steps.map(step => (
          <article key={step.id} className={styles.step} data-step={step.id} data-active={active === step.id}>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.stepBody}>{step.body}</p>
            {step.href && <a className={styles.stepLink} href={step.href}>{step.linkLabel ?? 'Learn more'} <span aria-hidden="true">→</span></a>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.stepInline} src={step.image.src} alt={step.image.alt} width={step.image.width} height={step.image.height} loading="lazy" decoding="async" />
          </article>
        ))}
      </div>
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.frame}>
          {steps.map(step => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={step.id} src={step.image.src} alt="" width={step.image.width} height={step.image.height} loading="lazy" decoding="async" data-active={active === step.id} />
          ))}
        </div>
      </div>
    </div>
  );
}
