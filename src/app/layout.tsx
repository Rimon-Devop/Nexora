import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { TIER_SCRIPT } from "@/lib/tier";
import "./globals.css";

/*
 * Fonts (spec §1): Latin subset, woff2, self-hosted. Space Grotesk is the
 * variable file (one 22 KB request covers 400/500/600) and is the only one
 * preloaded. Inter ships 400 and 500 as static files.
 */
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-space-grotesk",
  adjustFontFallback: "Arial",
});

const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  preload: false,
  variable: "--font-inter",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  title: "NEXORA — Creative digital agency",
  description:
    "Strategy, design and technology engineered to make an impact. Web development, UI/UX design, 3D & motion and AI solutions.",
};

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets html[data-tier] and .js before first paint (see src/lib/tier.ts) */}
        <script dangerouslySetInnerHTML={{ __html: TIER_SCRIPT }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-nx-surface focus:px-5 focus:py-3 focus:text-[15px] focus:text-nx-text"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
