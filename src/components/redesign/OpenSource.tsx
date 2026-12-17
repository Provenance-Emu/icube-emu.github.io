import styles from './redesign.module.css';

export type FeedEvent = {
  id: string;
  actor: string;
  avatar: string;
  repo: string;
  summary: string;
  url: string;
  at: string;
};
export type FeedRepo = { name: string; description: string; url: string; stars: number | null };
export type FeedSnapshot = { generatedAt: string | null; events: FeedEvent[]; repos: FeedRepo[] };

function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

// Renders from the build-time snapshot (scripts/fetch-github-feed.mjs). Times
// are relative to the snapshot, so a static page never claims "3m ago" days
// later. A live swap from the feed Worker is a follow-up (HANDOFF.md).
export default function OpenSource({ brand, feed }: { brand: 'fly' | 'cube'; feed: FeedSnapshot }) {
  const now = feed.generatedAt ? Date.parse(feed.generatedAt) : 0;
  const events = feed.events.slice(0, 9);
  return (
    <div className={`${styles.brand} ${styles.oss}`} data-brand={brand}>
      <section className={styles.panel} aria-labelledby="oss-activity">
        <h3 id="oss-activity" className={styles.panelTitle}>Recent activity</h3>
        {events.length === 0 ? (
          <p className={styles.empty}>Activity from GitHub shows up here after the next site build.</p>
        ) : (
          <ul className={styles.events}>
            {events.map(event => (
              <li key={event.id} className={styles.event}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={event.avatar} alt="" width={28} height={28} loading="lazy" decoding="async" />
                <span className={styles.eventText}>
                  <a href={`https://github.com/${event.actor}`}>{event.actor}</a> {event.summary}{' '}
                  {/* Activity changes every build, and GitHub adds comment anchors client-side,
                      so the link checker skips these. */}
                  <a href={event.url} data-proofer-ignore>{event.repo}</a>
                </span>
                <time className={styles.eventTime} dateTime={event.at}>{now ? ago(event.at, now) : ''}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="oss-repos">
        <h3 id="oss-repos" className={styles.panelTitle}>The code behind it</h3>
        <div className={styles.repos}>
          {feed.repos.map(repo => (
            <a key={repo.name} className={`${styles.repo} reveal`} href={repo.url}>
              <span className={styles.repoHead}>
                <span className={styles.repoName}>{repo.name}</span>
                {repo.stars != null && <span className={styles.stars} aria-label={`${repo.stars} stars`}>★ {compact(repo.stars)}</span>}
              </span>
              <p className={styles.repoDesc}>{repo.description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
