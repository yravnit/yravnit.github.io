import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Instrument_Serif } from "next/font/google";
import "@ui-sdk/core/web.css";
import "./globals.css";
import content from "@/data/content.json";
import TabTitle from "@/components/TabTitle";

const figtree = localFont({
  src: "./fonts/Figtree-latin-wght.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  display: "swap",
});

const valley = localFont({
  src: [
    { path: "./fonts/ValleySans-500-latin.woff2", weight: "500" },
    { path: "./fonts/ValleySans-600-latin.woff2", weight: "600" },
  ],
  variable: "--font-valley",
  display: "swap",
});

const paper = localFont({
  src: "./fonts/PaperMono-Regular-ascii.woff2",
  weight: "400",
  variable: "--font-paper",
  display: "swap",
});

const ethnocentric = localFont({
  src: "./fonts/Ethnocentric-Italic-RVNT-subset.ttf",
  weight: "400",
  variable: "--font-ethnocentric",
  display: "block",
});

const instrument = Instrument_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  title: content.meta.title,
  description:
    "Computer Science undergrad and Software Engineer based in Mumbai, building developer tools, AI agents, and systems software.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const modeScript = `(function(){try{var m=localStorage.getItem("mode");var ok=m==="light"||m==="dark"||m==="mono";document.documentElement.dataset.mode=ok?m:"light"}catch(e){document.documentElement.dataset.mode="light"}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-mode="light"
      suppressHydrationWarning
      className={`${figtree.variable} ${valley.variable} ${paper.variable} ${ethnocentric.variable} ${instrument.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>
        <TabTitle />
        {children}
      </body>
    </html>
  );
}
