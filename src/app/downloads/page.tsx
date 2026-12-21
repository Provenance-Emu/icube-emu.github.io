import type { Metadata } from 'next';
import path from 'path';
import Link from 'next/link';
import { parseBuilds, readNightlies } from '@/lib/buildParser';
import { readReleases } from '@/lib/releases';
import ReleaseList from '@/components/ReleaseList';

export const metadata: Metadata = {
  title: 'Downloads',
  description: 'Download the latest iCube IPA for iOS and tvOS. Add the AltStore or SideStore source for easy installation and automatic updates.',
  alternates: { canonical: 'https://icube-emu.com/downloads/' },
};

export const dynamic = 'force-static';
export const revalidate = 3600;

export default function DownloadsPage() {
  const baseURL = process.env.NEXT_PUBLIC_BASE_URL || 'https://icube-emu.com';
  const buildsDir = path.join(process.cwd(), 'public', 'builds');
  const versions = parseBuilds(buildsDir, baseURL);
  const releases = readReleases();

  // Group versions by platform
  const iosVersions = [...readNightlies(), ...versions.filter(v => v.platform === 'iOS')];
  const tvosVersions = versions.filter(v => v.platform === 'tvOS');

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <header className="mb-10 grid items-center gap-6 border-b pb-9 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:gap-12 border-indigo-950/15 dark:border-white/15">
            <div>
              <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl text-slate-950 dark:text-white">Download iCube</h1>
              <p className="mt-4 max-w-md leading-relaxed text-slate-700 dark:text-gray-300">Add the sideload source for automatic updates, or choose a build for your device.</p>
            </div>
            <nav aria-label="Download options" className="rounded-xl border p-3 border-indigo-950/15 bg-white/60 dark:border-white/10 dark:bg-white/5">
              <a href="#sources" className="flex min-h-14 items-center justify-between gap-3 border-b px-2 last:border-b-0 border-indigo-950/15 dark:border-white/15 hover:bg-indigo-600/5 dark:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                <span><span className="block font-semibold text-slate-950 dark:text-white">AltStore and SideStore</span><span className="block text-sm text-slate-700 dark:text-gray-300">Add a source for updates</span></span>
                <span aria-hidden="true" className="text-indigo-700 dark:text-indigo-300">↓</span>
              </a>
              <a href="#ios-builds" className="flex min-h-14 items-center justify-between gap-3 border-b px-2 last:border-b-0 border-indigo-950/15 dark:border-white/15 hover:bg-indigo-600/5 dark:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                <span><span className="block font-semibold text-slate-950 dark:text-white">iPhone and iPad</span><span className="block text-sm text-slate-700 dark:text-gray-300">Latest nightly and previous builds</span></span>
                <span aria-hidden="true" className="text-indigo-700 dark:text-indigo-300">↓</span>
              </a>
              <a href="#tvos-builds" className="flex min-h-14 items-center justify-between gap-3 border-b px-2 last:border-b-0 border-indigo-950/15 dark:border-white/15 hover:bg-indigo-600/5 dark:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                <span><span className="block font-semibold text-slate-950 dark:text-white">Apple TV</span><span className="block text-sm text-slate-700 dark:text-gray-300">Get a tvOS IPA</span></span>
                <span aria-hidden="true" className="text-indigo-700 dark:text-indigo-300">↓</span>
              </a>
              <a href="#instructions" className="flex min-h-14 items-center justify-between gap-3 border-b px-2 last:border-b-0 border-indigo-950/15 dark:border-white/15 hover:bg-indigo-600/5 dark:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                <span><span className="block font-semibold text-slate-950 dark:text-white">Installation help</span><span className="block text-sm text-slate-700 dark:text-gray-300">Follow the setup steps</span></span>
                <span aria-hidden="true" className="text-indigo-700 dark:text-indigo-300">↓</span>
              </a>
            </nav>
          </header>

          {/* AltStore/SideStore Source */}
          <div id="sources" className="scroll-mt-24 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              AltStore and SideStore
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Add our source to AltStore or SideStore for easy installation and automatic updates:
            </p>
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-4">
              <code className="text-sm text-blue-600 dark:text-blue-400 break-all">
                {baseURL}/api/altstore
              </code>
            </div>
            <div className="flex flex-wrap gap-4">
              <a
                href={`altstore://source?url=${encodeURIComponent(`${baseURL}/api/altstore`)}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Add to AltStore
              </a>
              <a
                href={`sidestore://source?url=${encodeURIComponent(`${baseURL}/api/sidestore`)}`}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Add to SideStore
              </a>
              <Link
                href="/api/altstore"
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                View JSON Feed
              </Link>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Prefer one feed for every Provenance app?{' '}
              <Link href="/sources/" className="text-blue-600 dark:text-blue-400 hover:underline">See all sideload sources.</Link>
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Sideloaded and self-built copies include every Plus feature at no cost. The App Store build offers optional iCube Plus Lifetime for a one-time payment of $119.99 in the U.S.
            </p>
          </div>

          {/* External Download Sources */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Other download sources
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              You can also download iCube from these platforms. These may have different versions or additional release notes:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <a
                href="https://github.com/Provenance-Emu/iCube/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="text-3xl">📦</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                    Latest stable
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Tagged GitHub release with notes. Use this for daily play.
                  </p>
                  <span className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                    View latest release →
                  </span>
                </div>
              </a>
              <a
                href="https://github.com/Provenance-Emu/iCube/releases/tag/alpha"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="text-3xl">🧪</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                    Alpha (rolling CI)
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Unsigned IPA/deb from the latest successful default-branch or develop build. Replaced on every green CI run.
                  </p>
                  <span className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                    Download alpha →
                  </span>
                </div>
              </a>
            </div>
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>💡 Tip:</strong> Release notes for recent builds are listed below. The full history is on GitHub Releases.
              </p>
            </div>
          </div>

          {/* iOS Downloads */}
          <div id="ios-builds" className="scroll-mt-24 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span>📱</span> iOS nightlies
            </h2>
            {iosVersions.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">
                The older iOS betas are no longer offered. Get the current build from the sideload source above, or download the{' '}
                <a href="https://github.com/Provenance-Emu/iCube/releases/tag/alpha" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">latest alpha IPA</a>{' '}
                from GitHub Releases.
              </p>
            ) : (
              <div className="space-y-4 max-h-[36rem] overflow-y-auto p-1">
                {iosVersions.map((version, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {version.version}
                          {version.isBeta && (
                            <span className="ml-2 text-sm bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                              {version.betaNumber ? `Beta ${version.betaNumber}` : idx === 0 ? 'Latest nightly' : 'Nightly'}
                            </span>
                          )}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Build {version.buildVersion} • {formatDate(version.date)}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                          Size: {formatFileSize(version.size)} • Min iOS: {version.minOSVersion}
                        </p>
                      </div>
                      <a
                        href={version.downloadURL}
                        download
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors text-center whitespace-nowrap"
                      >
                        Download IPA
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* GitHub releases with expandable changelogs */}
          <ReleaseList releases={releases} />

          {/* tvOS Downloads */}
          <div id="tvos-builds" className="scroll-mt-24 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span>📺</span> tvOS Builds
            </h2>
            {tvosVersions.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No tvOS builds available yet.</p>
            ) : (
              <div className="space-y-4">
                {tvosVersions.map((version, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {version.version}
                          {version.isBeta && (
                            <span className="ml-2 text-sm bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                              Beta {version.betaNumber}
                            </span>
                          )}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Build {version.buildVersion} • {formatDate(version.date)}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                          Size: {formatFileSize(version.size)} • Min tvOS: {version.minOSVersion}
                        </p>
                      </div>
                      <a
                        href={version.downloadURL}
                        download
                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors text-center whitespace-nowrap"
                      >
                        Download IPA
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Installation Instructions */}
          <div id="instructions" className="scroll-mt-24 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              📖 Installation Instructions
            </h2>
            <div className="space-y-4 text-gray-600 dark:text-gray-300">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Using AltStore / SideStore (Recommended)
                </h3>
                <ol className="list-decimal list-inside space-y-2 ml-4">
                  <li>Install <a href="https://altstore.io" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">AltStore</a> or <a href="https://sidestore.io" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">SideStore</a> on your device</li>
                  <li>Tap the &quot;Add to AltStore&quot; or &quot;Add to SideStore&quot; button above</li>
                  <li>Browse to iCube in the app and tap &quot;Install&quot;</li>
                  <li>Enjoy automatic updates!</li>
                </ol>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Manual Installation
                </h3>
                <ol className="list-decimal list-inside space-y-2 ml-4">
                  <li>Download the IPA file for your platform</li>
                  <li>Use a sideloading tool like AltStore, SideStore, or Sideloadly</li>
                  <li>Sign and install the IPA on your device</li>
                  <li>Trust the certificate in Settings → General → VPN & Device Management</li>
                </ol>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Legacy source: itch.io
                </h3>
                <p>
                  Older iCube builds remain on{' '}
                  <a href="https://provenance-emu.itch.io/icube" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">itch.io</a>.
                  It is no longer updated. Use the sources above for current builds, or visit the{' '}
                  <Link href="/donate/" className="text-blue-600 dark:text-blue-400 hover:underline">donate page</Link> if you want to chip in.
                </p>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Note:</strong> Beta builds may contain bugs and are intended for testing purposes. 
                  For the most stable experience, use the latest non-beta release.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
