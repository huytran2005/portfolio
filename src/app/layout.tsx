import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Silkscreen } from "next/font/google";
import { ViewTransitions } from "next-view-transitions";
import { MotionProvider } from "@/hooks/useMotionPreference";
import { LanguageProvider } from "@/hooks/useLanguage";
import { SmoothScrollProvider } from "@/components/primitives/SmoothScrollProvider";
import { PixelTransitionProvider } from "@/components/transitions/PixelTransitionProvider";
import { PixelNightSky } from "@/components/primitives/PixelNightSky";
import { RoamingPixelBots } from "@/components/primitives/RoamingPixelBots";
import { SITE_META } from "@/data/portfolio";
import { withBasePath } from "@/lib/assets";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-silkscreen",
  display: "swap",
});

const ogImageUrl = withBasePath("images/profile.jpg");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_META.siteUrl),
  title: SITE_META.title,
  description: SITE_META.description,
  alternates: {
    canonical: SITE_META.siteUrl,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: SITE_META.siteUrl,
    siteName: SITE_META.brand,
    title: SITE_META.title,
    description: SITE_META.description,
    images: [
      {
        // TODO(asset): swap with dedicated 1200x630 nocturnal pixel OG card (public/images/og-cover.png)
        url: ogImageUrl,
        width: 1024,
        height: 1024,
        alt: `${SITE_META.fullName} (${SITE_META.handle}) portfolio preview`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META.title,
    description: SITE_META.description,
    images: [ogImageUrl],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ViewTransitions>
      <html
        lang="en"
        className={`${inter.variable} ${jetbrainsMono.variable} ${silkscreen.variable}`}
      >
        <body className="antialiased selection:bg-[#38BDF8] selection:text-[#090C14]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:border-2 focus:border-[#38BDF8] focus:bg-[#090C14] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#E6EDF7]"
          >
            Skip to main content
          </a>
          <LanguageProvider>
            <MotionProvider>
              <SmoothScrollProvider>
                <PixelTransitionProvider>
                  <PixelNightSky />
                  <RoamingPixelBots />
                  <div className="relative z-10">{children}</div>
                </PixelTransitionProvider>
              </SmoothScrollProvider>
            </MotionProvider>
          </LanguageProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
