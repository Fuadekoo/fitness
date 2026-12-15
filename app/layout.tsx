import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist, Geist_Mono, Noto_Sans_Ethiopic } from "next/font/google";
import { AppProviders } from "@/components/app/app-providers";
import { LANG_SCRIPT } from "@/lib/i18n/config";
import { EARLY_PWA_SCRIPT } from "@/lib/pwa";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
});

/** Amharic (Ge'ez script). Only downloaded when Ethiopic text is on screen. */
const ethiopic = Noto_Sans_Ethiopic({
  variable: "--font-ethiopic",
  subsets: ["ethiopic"],
  weight: "variable",
  axes: ["wdth"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Landmark Fitness Center – Train, Track, Transform", template: "%s · Landmark Fitness Center" },
  description: "Personalized workouts, guided sessions and progress tracking for every sport. Install it on your phone.",
  applicationName: "Landmark Fitness Center",
  appleWebApp: { capable: true, title: "Landmark", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${body.variable} ${mono.variable} ${display.variable} ${ethiopic.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_PWA_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
