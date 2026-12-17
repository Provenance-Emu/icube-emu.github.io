# Redesign handoff (iCube)

Branch `redesign/home-sidestore-style`. Built from the "Website redesign plan" doc
(Dec 2026). This first pass lands structure, layout and motion rules; the pieces
below are the design and interaction polish meant for GPT, run through a Claude
Code session on Joe's Mac. Draft PR only: nothing merges or deploys without Joe's yes.

## What this branch already does

- **Glass pill nav** (`src/components/redesign/GlassNav.tsx`): five items, a More menu, Discord and GitHub icons. Every old route is still reachable.
- **Bento proof grid** (`Bento.tsx`) replaces the four floating stat cards.
- **Scroll story** (`ScrollStory.tsx`): pinned device frame on the right from 1024px up, screens swap as the feature text scrolls; inline images on smaller screens. IntersectionObserver only, no scroll listeners.
- **Marquee** (`Marquee.tsx`) of featured homebrew captures, two rows, paused on hover/focus, static under reduced motion.
- **Open source section** (`OpenSource.tsx`) rendering `src/data/github-feed.json`, written at build time by `scripts/fetch-github-feed.mjs` (repo list in `src/data/github-feed.config.json`). Times are relative to the snapshot. The committed seed has no events or star counts; CI fills them in.
- **Scroll reveal** (`reveal.css` + `RevealObserver.tsx`): CSS `animation-timeline: view()` with an IntersectionObserver fallback; nothing is hidden without JS, nothing moves under `prefers-reduced-motion`.
- All kit files in `src/components/redesign/` are identical in the iFly and iCube repos, so they can move into `@provenance-emu/web-media` as one unit.
- **One dark surface.** `dark:` utilities now follow a `.dark` class on `<html>` (`@custom-variant` in `globals.css`), so every page renders dark whatever the OS setting. The light blue gradient bands are gone from the home page.
- **Hero** keeps the split media hero but drops the duplicate AltStore, SideStore and GitHub badges; it now has "Get iCube" (jumps to the download band) and "Setup guide". The badges appear once, in the download band.
- Story and marquee use the native in-app captures from `gallery-native.json` where a slot has one, homebrew only.
## For GPT: design and interaction polish

Give GPT this file plus `src/components/redesign/`. Keep routes, the TestFlight flow, analytics and the CSP as they are.

1. **Visual QA at 1440, 1024, 768 and 390px wide.** This pass was built without a browser, so spacing, the bento tile sizes, and the pinned frame height (70vh at `top: 15vh`) need a real look. Fix anything that overlaps or leaves big gaps.
2. **Scroll story feel.** Crossfade timing between screens, a subtle scale or parallax on the frame, and a progress indicator (dots or a thin bar) for the steps. Portrait and landscape captures share one frame today; consider a device-shaped frame that morphs between phone, tablet and TV.
3. **Gameplay video carousel.** `VideoShowcase` is still a stacked grid. Turn it into a horizontal snap carousel (`scroll-snap-type: x mandatory`) with prev/next buttons and keyboard support.
4. **Screenshot carousel.** `MediaGallery` lives in `@provenance-emu/web-media`; give it a snap-carousel layout under the existing device tabs, in the package, then rebuild the vendored tarball for both sites.
5. **Hero polish.** The two hero buttons are plain; give them the brand treatment and check other pages still read well on the forced dark surface (some may have light-only classes). Consider the background glow treatment from sidestore.io (radial accent glows on the dark surface).
6. **Download band.** Restyle `DownloadSection` into one compact band (badges, latest build, version, all in one row). The `.band` styles in `redesign.module.css` are a starting point.
7. **Live feed.** Once the Cloudflare feed Worker exists (plan: feed.provenance-emu.com, token as a Worker secret, 10-minute cache, per-site `?repos=` filter), add a small client swap from the snapshot to live data, and add the Worker's origin to `connect-src` in the CSP in `layout.tsx`.
8. **Checks before Joe reviews:** `npm run lint`, `npm run type-check`, `npm run build`, Lighthouse mobile on `/` (CI's `.lighthouserc.yml`), axe on `/`, and a pass with `prefers-reduced-motion: reduce`.

## Not done here, on purpose

- No changes to `@provenance-emu/web-media` itself (its source isn't in this repo).
- No Cloudflare Worker.
- No other pages restyled beyond the shared nav and the dark surface.
- No repo card for iCube's Dolphin fork: its repo name couldn't be checked from here. Add it to `src/data/github-feed.config.json`.
