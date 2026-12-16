// Blog post index. Newest first. Each post's body lives in
// src/app/blog/<slug>/page.tsx; this list feeds /blog/, the sitemap and
// each post's metadata, so a new post needs an entry here too.
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  author: string;
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'december-2026-update',
    title: 'December update: your iPhone as an Apple TV controller, and a way out of a hung boot',
    description:
      'iCube links an iPhone remote to the Apple TV it controls, always lets you quit a game whose boot hung, and shares nearby libraries with Provenance and iFly over ContinuityKit 2.0.',
    date: '2026-12-16',
    author: 'Joe Mattiello',
  },
];

export const SITE_URL = 'https://icube-emu.com';

export function postBySlug(slug: string): BlogPost {
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) throw new Error(`Unknown blog post: ${slug}`);
  return post;
}

export function postUrl(slug: string): string {
  return `${SITE_URL}/blog/${slug}/`;
}

export function formatPostDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
