import type { Metadata } from "next";
import type { Project } from "./projects";
import { site } from "./site";

/** Shown when a link is shared on WhatsApp, LinkedIn and others. */
export const openGraph = {
  type: "website",
  siteName: site.fullName,
  locale: "en_IN",
  url: "./",
} satisfies Metadata["openGraph"];

/** Link preview with a project's photo. The files are JPG because not every app reads WebP. */
export function shareProject({ slug, cover }: Project): Metadata["openGraph"] {
  return {
    ...openGraph,
    images: [{ url: `/images/share/${slug}.jpg`, width: 1200, height: 630, alt: cover.alt }],
  };
}
