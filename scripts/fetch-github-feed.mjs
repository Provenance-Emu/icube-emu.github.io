#!/usr/bin/env node
// Writes src/data/github-feed.json: recent public activity and a repo grid for
// the home page "Open source" section. Runs before the build. Uses GITHUB_TOKEN
// when set (5,000 calls an hour), otherwise unauthenticated (60 an hour).
// On any failure it keeps the committed snapshot, so the build never breaks
// and the section never renders empty.
import { readFile, writeFile } from 'node:fs/promises';

const configPath = new URL('../src/data/github-feed.config.json', import.meta.url);
const outPath = new URL('../src/data/github-feed.json', import.meta.url);

const config = JSON.parse(await readFile(configPath, 'utf8'));
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'provenance-emu-site-build',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function get(path) {
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

const short = repo => repo.split('/')[1] ?? repo;

function summarize(event) {
  const p = event.payload ?? {};
  switch (event.type) {
    case 'PushEvent': {
      const n = p.size ?? p.commits?.length ?? 1;
      return { summary: `pushed ${n} commit${n === 1 ? '' : 's'} to`, url: `https://github.com/${event.repo.name}/commits` };
    }
    case 'PullRequestEvent':
      if (!['opened', 'closed', 'reopened'].includes(p.action)) return null;
      return { summary: `${p.pull_request?.merged ? 'merged' : p.action} a pull request in`, url: p.pull_request?.html_url };
    case 'PullRequestReviewCommentEvent':
      return { summary: 'reviewed a pull request in', url: p.comment?.html_url };
    case 'IssueCommentEvent':
      return { summary: 'commented on an issue in', url: p.comment?.html_url };
    case 'ReleaseEvent':
      if (p.action !== 'published') return null;
      return { summary: `released ${p.release?.tag_name ?? 'a new version'} of`, url: p.release?.html_url };
    default:
      return null;
  }
}

try {
  const wanted = new Set((config.eventRepos ?? []).map(r => r.toLowerCase()));
  const raw = await get(`orgs/${config.org}/events?per_page=100`);
  const events = [];
  for (const event of raw) {
    if (event.actor?.login?.endsWith('[bot]')) continue;
    if (wanted.size && !wanted.has(short(event.repo.name).toLowerCase())) continue;
    const shaped = summarize(event);
    if (!shaped?.url) continue;
    const prev = events.at(-1);
    // Merge back-to-back pushes by the same person to the same repo.
    if (event.type === 'PushEvent' && prev?.type === 'PushEvent' && prev.actor === event.actor.login && prev.repo === short(event.repo.name)) {
      prev.commits += event.payload?.size ?? 1;
      prev.summary = `pushed ${prev.commits} commits to`;
      continue;
    }
    events.push({
      id: event.id,
      type: event.type,
      actor: event.actor.login,
      avatar: `${event.actor.avatar_url}${event.actor.avatar_url.includes('?') ? '&' : '?'}s=56`,
      repo: short(event.repo.name),
      summary: shaped.summary,
      url: shaped.url,
      at: event.created_at,
      commits: event.payload?.size ?? 1,
    });
    if (events.length >= 9) break;
  }

  const repos = [];
  for (const entry of config.repos) {
    try {
      const r = await get(`repos/${entry.name}`);
      repos.push({ name: r.name, description: entry.description ?? r.description ?? '', url: r.html_url, stars: r.stargazers_count });
    } catch {
      repos.push({ name: short(entry.name), description: entry.description ?? '', url: `https://github.com/${entry.name}`, stars: null });
    }
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    events: events.map(({ type: _t, commits: _c, ...rest }) => rest),
    repos,
  };
  await writeFile(outPath, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`github-feed: ${snapshot.events.length} events, ${repos.length} repos`);
} catch (error) {
  console.warn(`github-feed: kept the committed snapshot (${error.message})`);
}
