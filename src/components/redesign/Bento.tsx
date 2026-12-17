import type { ReactNode } from 'react';
import styles from './redesign.module.css';

export type BentoTile = {
  value?: string;
  label: string;
  body?: ReactNode;
  size?: 'wide' | 'tall' | 'wide-tall';
};

export default function Bento({ brand, tiles, label }: { brand: 'fly' | 'cube'; tiles: BentoTile[]; label: string }) {
  return (
    <ul className={`${styles.brand} ${styles.bento}`} data-brand={brand} aria-label={label} role="list" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {tiles.map(tile => (
        <li
          key={tile.label}
          className={[
            styles.tile,
            tile.size?.includes('wide') ? styles.tileWide : '',
            tile.size?.includes('tall') ? styles.tileTall : '',
            'reveal',
          ].join(' ')}
        >
          {tile.value && <span className={styles.tileValue}>{tile.value}</span>}
          <span className={styles.tileLabel}>{tile.label}</span>
          {tile.body && <p className={styles.tileBody}>{tile.body}</p>}
        </li>
      ))}
    </ul>
  );
}
