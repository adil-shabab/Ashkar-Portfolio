import type { Metadata } from "next";
import { Cards } from "@/components/Cards";
import { PageIntro } from "@/components/PageIntro";
import { RevealText } from "@/components/RevealText";
import { RowList } from "@/components/RowList";
import { postHref, posts } from "@/lib/posts";
import { projectHref, projects } from "@/lib/projects";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Blog",
  description: "Short design notes by Askar K on identity, packaging and campaigns.",
};

export default function Page() {
  return (
    <>
      <PageIntro eyebrow="Blog" title="Latest Insights & Trends" compact />
      <section>
        <div className={styles.heading}>
          <p>Blogs</p>
          <RevealText as="h2">Design Insights &amp; Trends</RevealText>
        </div>
        <Cards
          enter="unfold"
          items={posts.map((p) => ({
            href: postHref(p),
            title: p.title,
            name: `post-${p.slug}`,
            photo: p.project.cover,
          }))}
        />
      </section>
      <PageIntro as="h2" eyebrow="Selected work" title="Case Studies & Project Highlights" compact>
        <RowList
          rows={projects.slice(0, 3).map((p) => ({
            label: p.name,
            href: projectHref(p),
            preview: { image: p.cover.src, shape: p.slug },
          }))}
        />
      </PageIntro>
    </>
  );
}
