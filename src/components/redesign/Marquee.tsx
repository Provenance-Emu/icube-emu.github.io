import styles from './redesign.module.css';

export type MarqueeItem = { src: string; alt: string; caption: string; width: number; height: number };

// Two rows scrolling forever in opposite directions. Each row's list is drawn
// twice so the loop is seamless; the copy is aria-hidden so screen readers and
// keyboard users meet each item once. Paused on hover and focus; static and
// scrollable under prefers-reduced-motion.
export default function Marquee({ brand, items, label }: { brand: 'fly' | 'cube'; items: MarqueeItem[]; label: string }) {
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)].filter(row => row.length > 0);
  return (
    <div className={`${styles.brand} ${styles.marquee}`} data-brand={brand} role="region" aria-label={label}>
      {rows.map((row, index) => (
        <div key={index} className={`${styles.track} ${index % 2 ? styles.trackReverse : ''}`}>
          {[...row, ...row].map((item, i) => (
            <figure key={`${item.src}-${i}`} className={styles.card} aria-hidden={i >= row.length ? true : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={i >= row.length ? '' : item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}
