import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/CasePage";
import { posts } from "@/lib/posts";
import { shareProject } from "@/lib/share";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((x) => x.slug === slug);
  return post ? { title: post.title, description: post.observation, openGraph: shareProject(post.project) } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = posts.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const post = posts[index];
  return (
    <CasePage
      labels={["Design notes", post.topic]}
      title={post.title}
      cover={{ ...post.project.cover, name: `post-${slug}` }}
      detail={{ ...post.project.detail, shape: slug }}
      sections={[
        { heading: "Observation", text: post.observation },
        { heading: "In practice", text: post.practice },
      ]}
      link={{ label: "View work", project: post.project }}
    />
  );
}
