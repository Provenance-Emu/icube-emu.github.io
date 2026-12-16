import type { Metadata } from 'next';
import Link from 'next/link';
import { postBySlug, postUrl, formatPostDate, SITE_URL } from '@/data/blog';

/** Social preview image; nested openGraph/twitter objects replace the root ones, images included. */
export const SHARE_IMAGE = { url: '/icon-1024.png', width: 1024, height: 1024, alt: 'iCube' };

/** Page metadata for a post, from its entry in src/data/blog.ts. */
export function blogPostMetadata(slug: string): Metadata {
  const post = postBySlug(slug);
  const url = postUrl(slug);
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [post.author],
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [SHARE_IMAGE.url],
    },
  };
}

/** Layout for one post: header, Article JSON-LD, and prose styles for the body. */
export default function BlogArticle({ slug, children }: { slug: string; children: React.ReactNode }) {
  const post = postBySlug(slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Person', name: post.author, url: 'https://joemattiello.dev' },
    publisher: { '@type': 'Organization', name: 'iCube', url: SITE_URL },
    mainEntityOfPage: postUrl(slug),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="container mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          <Link href="/blog/" className="underline underline-offset-2 hover:text-blue-600 dark:hover:text-blue-300">Blog</Link>
          {' · '}
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          {' · '}
          {post.author}
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-900 dark:text-white md:text-4xl">{post.title}</h1>
        <div
          className="mt-8 text-gray-700 dark:text-gray-300 leading-relaxed
            [&_p]:mb-5
            [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-gray-900 dark:[&_h2]:text-white
            [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
            [&_code]:rounded [&_code]:bg-black/5 dark:[&_code]:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-sm [&_code]:text-blue-800 dark:[&_code]:text-blue-200
            [&_a]:text-blue-700 dark:[&_a]:text-blue-300 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-blue-500"
        >
          {children}
        </div>
      </article>
    </div>
  );
}
