import type { ReactNode } from 'react';
import styles from './redesign.module.css';

export default function SectionHead({ brand, id, eyebrow, title, lede }: { brand: 'fly' | 'cube'; id?: string; eyebrow?: string; title: string; lede?: ReactNode }) {
  return (
    <header className={`${styles.brand} reveal`} data-brand={brand} style={{ marginBottom: 'clamp(2rem, 4vw, 3rem)' }}>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h2 id={id} className={styles.title}>{title}</h2>
      {lede && <p className={styles.lede}>{lede}</p>}
    </header>
  );
}
