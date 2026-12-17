import SharedMediaHero from '@provenance-emu/web-media/hero';
import MediaGallery from '@provenance-emu/web-media/gallery';
import type { Metadata } from 'next';
import Link from 'next/link';
import { galleryGroups } from '@/data/gallery';
import native from '@/data/gallery-native.json';
import { screenshots, type Device } from '@/data/screenshots';
import feed from '@/data/github-feed.json';
import DownloadSection from '@/components/DownloadSection';
import SocialButton, { DiscordIcon, XIcon, BmcIcon, PatreonIcon } from '@/components/SocialButton';
import VideoShowcase from '@/components/VideoShowcase';
import Bento from '@/components/redesign/Bento';
import ScrollStory from '@/components/redesign/ScrollStory';
import Marquee from '@/components/redesign/Marquee';
import OpenSource, { type FeedSnapshot } from '@/components/redesign/OpenSource';
import SectionHead from '@/components/redesign/SectionHead';

export const metadata: Metadata = {
  title: { absolute: 'iCube – GameCube & Wii Emulator for iOS & tvOS' },
  description: 'Download iCube and play classic Nintendo GameCube and Wii games on your iPhone, iPad, and Apple TV. Fast, accurate emulation based on Dolphin.',
  alternates: { canonical: 'https://icube-emu.com/' },
};

type Image = { src: string; alt: string; width: number; height: number; caption?: string };

// Homebrew captures only, same rule as the gallery: no commercial game art.
// Prefer the native in-app capture for a slot; fall back to the featured screenshot.
const nativeBySlot: Record<string, Image> = native;
const capture = (id: `${Device}/${string}`): Image => {
  if (nativeBySlot[id]) return nativeBySlot[id];
  const [device, slug] = id.split('/') as [Device, string];
  const item = screenshots(device, { featured: true }).find(s => s.slug === slug);
  if (!item) throw new Error(`Missing featured screenshot ${id}`);
  return { src: item.webp, alt: item.alt, width: item.width, height: item.height, caption: item.caption };
};
const storyImage = (id: `${Device}/${string}`) => {
  const { src, alt, width, height } = capture(id);
  return { src, alt, width, height };
};

const marqueeItems = galleryGroups
  .flatMap(group => group.images)
  .map(image => ({
    src: image.src,
    alt: image.alt,
    caption: image.caption ?? image.alt,
    width: Math.min(image.width, 640),
    height: Math.round(image.height * Math.min(image.width, 640) / image.width),
  }));

const heroButton = 'inline-flex min-h-11 items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b7bff]';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0912]">
      <SharedMediaHero
        brand="cube"
        title="GameCube and Wii. Anywhere."
        description="Play on iPhone, iPad, and Apple TV with native touch controls, controller skins, and Dolphin emulation."
        primary={{ src: '/video/hero/supertux-wii.mp4', poster: '/video/hero/supertux-wii.webp', label: 'SuperTux Wii · Wii', width: 768, height: 576 }}
        companion={{ src: '/video/hero/neverball-purple.mp4', poster: '/video/hero/neverball-purple.webp', label: 'Neverball · Purple GameCube skin', width: 432, height: 938 }}
        actions={<>
          {/* Store badges live once, in the download band below (redesign plan: no duplicates in the hero). */}
          <a href="#download" className={`${heroButton} bg-[#8b7bff] text-[#0a0912] hover:bg-[#a99cff]`}>Get iCube</a>
          <Link href="/guide/" prefetch={false} className={`${heroButton} border border-white/20 text-white hover:bg-white/5`}>Setup guide</Link>
        </>}
      />

      <section aria-label="Why iCube" className="mx-auto max-w-[80rem] px-[clamp(1.25rem,4vw,3rem)] pt-10 md:pt-14">
        <Bento
          brand="cube"
          label="iCube at a glance"
          tiles={[
            { value: 'No JIT', label: 'Required', body: 'An ARM64-optimized interpreter runs GameCube and Wii without JIT. On iOS 26, sideloaded builds with StikDebug attached can use the PowerPC JIT again, several times faster.', size: 'wide-tall' },
            { value: '1K+', label: 'Metal shaders', body: 'A native shader library on a Metal renderer built for Apple GPUs.', size: 'wide' },
            { value: '3', label: 'Platforms', body: 'iPhone, iPad and Apple TV.' },
            { value: 'Free', label: 'Open source', body: 'Built on Dolphin, with a native SwiftUI interface.' },
            { label: 'Touchscreen Wii IR', body: 'A tuned on-screen cursor for Wii pointer input.' },
            { label: 'Quick toggles', body: 'Performance and rendering switches right in the game, including Auto VBI Skip.' },
            { label: 'Controllers', body: 'DualShock and DualSense touchpad as Wii IR, DSU controllers, and turbo on the paddles.', size: 'wide' },
          ]}
        />
      </section>

      <VideoShowcase />

      <section aria-labelledby="story-title" className="mx-auto max-w-[80rem] px-[clamp(1.25rem,4vw,3rem)] py-16 md:py-24">
        <SectionHead brand="cube" id="story-title" eyebrow="Features" title="Built for the way you play." />
        <ScrollStory
          brand="cube"
          steps={[
            { id: 'library', title: 'Your collection, together.', body: 'Keep GameCube and Wii games in one library, revisit what you played last, and get back to your saves.', href: '/features/', linkLabel: 'Explore features', image: storyImage('iphone/library') },
            { id: 'controls', title: 'Native touch controls.', body: 'Controller skins sized for your phone, including the purple GameCube look.', image: storyImage('iphone/play') },
            { id: 'crt', title: 'A Trinitron look, rendered in the app.', body: 'Choose from more than a thousand native Metal shaders, including CRT looks.', image: storyImage('iphone/trinitron') },
            { id: 'ipad', title: 'Landscape play on iPad.', body: 'Landscape controls and a landscape library on the big screen.', image: storyImage('ipad/play') },
            { id: 'tv', title: 'On your TV, with a controller.', body: 'Play on Apple TV with a game controller.', image: storyImage('appletv/01-coin-run') },
          ]}
        />
      </section>

      <section aria-label="Captured in iCube" className="py-8 md:py-12">
        <Marquee brand="cube" label="Screens captured in iCube" items={marqueeItems} />
      </section>

      <section id="screenshots" aria-labelledby="screenshots-title" className="mx-auto max-w-[80rem] scroll-mt-24 px-[clamp(1.25rem,4vw,3rem)] py-16 md:py-24">
        <SectionHead brand="cube" id="screenshots-title" eyebrow="Screenshots" title="See it in action" lede="Actual app captures with homebrew games. Game files are imported separately." />
        <MediaGallery brand="cube" groups={galleryGroups} />
      </section>

      <div id="download" className="scroll-mt-24">
        <DownloadSection className="py-16 md:py-24" />
      </div>

      <section aria-labelledby="oss-title" className="mx-auto max-w-[80rem] px-[clamp(1.25rem,4vw,3rem)] py-16 md:py-24">
        <SectionHead brand="cube" id="oss-title" eyebrow="Open source" title="Free, and built in the open." lede="iCube is built on Dolphin, as part of the Provenance family. Here’s what’s been happening." />
        <OpenSource brand="cube" feed={feed as FeedSnapshot} />
      </section>

      <section aria-label="Community and support" className="border-t border-white/10">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="reveal border-t border-white/15 pt-5">
            <h2 className="mb-1.5 text-xl font-semibold text-white">Community</h2>
            <p className="mb-6 text-sm leading-relaxed text-gray-400">Ask for help or follow development.</p>
            <div className="flex flex-wrap items-center gap-3">
              <SocialButton href="https://discord.com/invite/4TK7PU5" label="Join our Discord" leftIcon={<DiscordIcon className="w-5 h-5" />} variant="discord" />
              <SocialButton href="https://x.com/ProvenanceApp" label="Follow on X/Twitter" leftIcon={<XIcon className="w-5 h-5" />} variant="x" />
            </div>
          </div>
          <div className="reveal border-t border-white/15 pt-5">
            <h2 className="mb-1.5 text-xl font-semibold text-white">Support development</h2>
            <p className="mb-6 text-sm leading-relaxed text-gray-400">If you find iCube helpful, consider supporting the project.</p>
            <div className="flex flex-wrap items-center gap-3">
              <SocialButton href="https://buymeacoffee.com/joemattiello" label="Buy Me a Coffee" leftIcon={<BmcIcon className="w-5 h-5" />} variant="bmc" />
              <SocialButton href="https://www.patreon.com/provenance" label="Support on Patreon" leftIcon={<PatreonIcon className="w-5 h-5" />} variant="patreon" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
