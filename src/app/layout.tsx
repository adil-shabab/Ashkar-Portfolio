import "lenis/dist/lenis.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { SmoothScroll } from "@/components/SmoothScroll";
import { introScript } from "@/lib/intro";
import { openGraph } from "@/lib/share";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
});

/** Only the logo is italic, so its file must not hold up the photos. */
const logo = Inter({
  variable: "--font-logo",
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: site.url,
  alternates: { canonical: "./" },
  openGraph,
  title: {
    default: `${site.fullName} | Brand Designer & Art Director`,
    template: `%s | ${site.fullName}`,
  },
  description: site.description,
};

export const viewport: Viewport = { themeColor: "#f3f3f3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script may add data-intro before React hydrates.
    <html lang="en" className={`${inter.variable} ${logo.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <Intro />
        <a className="skip-link" href="#page">
          Skip to content
        </a>
        <SmoothScroll />
        <Header />
        <div id="page" tabIndex={-1}>{children}</div>
      </body>
    </html>
  );
}
