import type { Metadata } from 'next';
import Link from 'next/link';
import { BLOG_POSTS, formatPostDate, SITE_URL } from '@/data/blog';
import { SHARE_IMAGE } from '@/components/blog/BlogArticle';

const DESCRIPTION = 'Development updates on iCube, the GameCube and Wii emulator for iPhone, iPad and Apple TV.';

export const metadata: Metadata = {
  title: 'Blog',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog/` },
  openGraph: { url: `${SITE_URL}/blog/`, title: 'iCube blog', description: DESCRIPTION, images: [SHARE_IMAGE] },
  twitter: { card: 'summary_large_image', title: 'iCube blog', description: DESCRIPTION, images: [SHARE_IMAGE.url] },
};

export default function BlogIndex() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="mb-3 text-center text-4xl font-bold text-gray-900 md:text-5xl dark:text-white">Blog</h1>
        <p className="mb-10 text-center text-gray-600 dark:text-gray-300">What changed in iCube, and what didn’t yet.</p>
        <ul className="space-y-6">
          {BLOG_POSTS.map((post) => (
            <li key={post.slug} className="rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              </p>
              <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                <Link href={`/blog/${post.slug}/`} className="hover:text-blue-600 dark:hover:text-blue-300">{post.title}</Link>
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-300">{post.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
