import type { MetadataRoute } from "next";
import { postHref, posts } from "@/lib/posts";
import { projectHref, projects } from "@/lib/projects";
import { serviceHref, services } from "@/lib/services";
import { menuLinks, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...menuLinks.map((l) => l.href),
    ...projects.map((p) => projectHref(p)),
    ...services.map((s) => serviceHref(s)),
    ...posts.map((p) => postHref(p)),
  ].map((path) => ({ url: new URL(path, site.url).href }));
}
