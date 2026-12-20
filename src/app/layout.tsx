import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/redesign/RevealObserver";
import "@/components/redesign/reveal.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://icube-emu.com"),
  title: {
    default: "iCube – GameCube & Wii Emulator for iOS & tvOS",
    template: "%s | iCube",
  },
  description:
    "Play classic Nintendo GameCube and Wii games on your iPhone, iPad, and Apple TV. Fast, accurate emulation based on Dolphin with controller support, save states, and more.",
  keywords: [
    "GameCube emulator",
    "Wii emulator",
    "iOS emulator",
    "tvOS emulator",
    "iCube",
    "Dolphin iOS",
    "Nintendo emulator",
    "Apple TV emulator",
    "iPhone emulator",
  ],
  authors: [{ name: "Joseph Mattiello" }],
  creator: "Joseph Mattiello",
  openGraph: {
    type: "website",
    siteName: "iCube",
    title: "iCube – GameCube & Wii Emulator for iOS & tvOS",
    description:
      "Play classic Nintendo GameCube and Wii games on your iPhone, iPad, and Apple TV. Fast, accurate emulation based on Dolphin with controller support and save states.",
    url: "https://icube-emu.com",
    images: [
      {
        url: "/icon-1024.png",
        width: 1024,
        height: 1024,
        alt: "iCube – GameCube & Wii Emulator for iOS & tvOS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@ProvenanceApp",
    creator: "@ProvenanceApp",
    title: "iCube – GameCube & Wii Emulator for iOS & tvOS",
    description:
      "Play classic Nintendo GameCube and Wii games on your iPhone, iPad, and Apple TV.",
    images: ["/icon-1024.png"],
  },
  icons: {
    icon: [
      { url: "/favicons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicons/favicon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicons/favicon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicons/favicon.ico", type: "image/x-icon" },
    ],
    apple: [
      { url: "/favicons/favicon-120-precomposed.png", sizes: "120x120" },
      { url: "/favicons/favicon-152-precomposed.png", sizes: "152x152" },
      { url: "/favicons/favicon-180-precomposed.png", sizes: "180x180" },
    ],
  },
  manifest: "/favicons/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "iCube",
  },
  other: {
    "theme-color": "#5b96fa",
  },
};

// CSP — sets the policy via <meta> since GitHub Pages doesn't support custom HTTP headers.
// HSTS and X-Frame-Options still require HTTP headers and must be set at the CDN layer
// (e.g. Cloudflare). See: https://observatory.mozilla.org/analyze/icube-emu.com
//
// Next emits inline Flight data on static routes. The Pages deploy step
// externalizes the homepage bootstrap and Flight data before the stricter
// Cloudflare homepage script policy applies. Other routes still need inline.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https: blob:",
  "frame-src 'none'",
  "connect-src 'self' https://cloudflareinsights.com",
  "font-src 'self'",
  "object-src 'none'",
  "worker-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "iCube",
  applicationCategory: "GameApplication",
  applicationSubCategory: "Emulator",
  operatingSystem: "iOS 17+, iPadOS 17+, tvOS 17+",
  description:
    "A GameCube and Wii emulator for iOS and tvOS based on Dolphin. Play classic Nintendo games on your iPhone, iPad, and Apple TV.",
  url: "https://icube-emu.com",
  image: "https://icube-emu.com/icon-1024.webp",
  author: {
    "@type": "Person",
    name: "Joseph Mattiello",
    url: "https://joemattiello.dev",
  },
  publisher: {
    "@type": "Organization",
    "@id": "https://provenance-emu.com/#organization",
    name: "Provenance",
    url: "https://provenance-emu.com/",
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className="antialiased">
        <Navigation />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
