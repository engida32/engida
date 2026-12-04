import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/site/ThemeProvider";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BackToTop } from "@/components/site/BackToTop";
import { HashScroll } from "@/components/site/HashScroll";
import { absoluteUrl, allowIndexing, siteUrl } from "@/lib/site";
import "./globals.css";

const inter = localFont({
  src: "../public/fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = localFont({
  src: [
    { path: "../public/fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../public/fonts/jetbrains-mono-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Engida Lishan | Full-stack engineer",
    template: "%s | Engida Lishan",
  },
  description:
    "Full-stack engineer in Addis Ababa building commerce, fintech, and AI products with Next.js, Python, and Postgres/pgvector.",
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "profile",
    url: absoluteUrl("/"),
    siteName: "Engida Lishan",
    locale: "en",
    title: "Engida Lishan | Full-stack engineer",
    description:
      "Full-stack engineer in Addis Ababa building commerce, fintech, and AI products with Next.js, Python, and Postgres/pgvector.",
    images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 630, alt: "Engida Lishan, full-stack engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@morganfreak32",
    title: "Engida Lishan | Full-stack engineer",
    description:
      "Full-stack engineer in Addis Ababa building commerce, fintech, and AI products with Next.js, Python, and Postgres/pgvector.",
    images: [absoluteUrl("/og.png")],
  },
  robots: allowIndexing() ? undefined : { index: false, follow: false },
  icons: {
    icon: [
      { url: absoluteUrl("/favicon.ico"), type: "image/x-icon" },
      { url: absoluteUrl("/favicon.png"), type: "image/png", sizes: "512x512" },
    ],
    shortcut: absoluteUrl("/favicon.ico"),
    apple: absoluteUrl("/favicon.png"),
  },
  verification: {
    ...(googleVerification ? { google: googleVerification } : {}),
    ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrains.variable}`}>
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-site-bg focus:p-3 focus:text-site-accent"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <BackToTop />
          <HashScroll />
        </ThemeProvider>
      </body>
    </html>
  );
}
