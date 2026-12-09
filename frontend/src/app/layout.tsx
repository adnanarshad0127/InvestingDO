import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AgentChatButton } from "@/components/agent-chat-button";
import { FxScroll } from "@/components/fx-scroll";
import { PopupAds } from "@/components/popup-ads";
import { DEFAULT_OG_IMAGE, INDEXABLE_ROBOTS } from "@/lib/seo";
import { BASE_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site-config";

// The two variable fonts the site already used (the @fontsource packages), now loaded the Next.js way: the latin file is
// preloaded, text shows at once in a size-matched fallback (display: swap) and the page does not jump when the font arrives.
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const manrope = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  applicationName: SITE_NAME,
  title: { default: `${SITE_NAME}: ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // Every page may be shown with large image previews and full text snippets. Pages that must stay out of results say
  // "noindex" themselves (pageMetadata({ noindex: true })).
  robots: INDEXABLE_ROBOTS,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE.path, width: DEFAULT_OG_IMAGE.width, height: DEFAULT_OG_IMAGE.height, alt: DEFAULT_OG_IMAGE.alt }],
  },
  twitter: { card: "summary_large_image", images: [{ url: DEFAULT_OG_IMAGE.path, alt: DEFAULT_OG_IMAGE.alt }] },
};

export const viewport: Viewport = {
  themeColor: "#132720",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-emerald focus:px-5 focus:py-3 focus:font-bold focus:text-forest"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <AgentChatButton />
        <FxScroll />
        {/* Advertising (config/banners.ts): the pop-up ads. The side ads live inside <SideAdZone> on a few pages (components/side-ads.tsx). */}
        <PopupAds />
      </body>
    </html>
  );
}
