import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Source_Serif_4 } from "next/font/google";
import { env } from "@/configs/env";
import { ApiProvider } from "@/components/api-provider";
import "./globals.css";

const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  variable: "--font-funnel-display",
});
const funnelSans = Funnel_Sans({
  subsets: ["latin"],
  variable: "--font-funnel-sans",
});
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.BETTER_AUTH_URL),
  title: {
    default: "Recall: ask your files, see the proof",
    template: "%s | Recall",
  },
  description:
    "Ask your PDFs, notes and YouTube videos a question. Every sentence of the answer shows the page or the second it comes from. Try it without an account.",
  // The main address of each page. The app is also reachable at onrender.com
  alternates: { canonical: "./" },
  openGraph: { siteName: "Recall", type: "website" },
  twitter: { card: "summary_large_image" },
};

/** Phones color the bar around the page like the table. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eceef2" },
    { media: "(prefers-color-scheme: dark)", color: "#17181d" },
  ],
};

/** Runs before the first paint, so that the page never flashes. */
const APPLY_SAVED_THEME =
  "document.documentElement.dataset.theme = localStorage.getItem('theme') ?? ''";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // The script below changes this element before React starts
      suppressHydrationWarning
      className={`${funnelDisplay.variable} ${funnelSans.variable} ${sourceSerif.variable}`}
    >
      <body className="bg-background font-sans text-[17px] text-ink">
        <script dangerouslySetInnerHTML={{ __html: APPLY_SAVED_THEME }} />
        <ApiProvider>{children}</ApiProvider>
      </body>
    </html>
  );
}
