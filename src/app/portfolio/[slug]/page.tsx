import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/CasePage";
import { projects } from "@/lib/projects";
import { shareProject } from "@/lib/share";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((x) => x.slug === slug);
  return project ? { title: project.name, description: project.overview, openGraph: shareProject(project) } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  return (
    <CasePage
      labels={project.labels}
      title={project.name}
      cover={{ ...project.cover, name: `project-${slug}` }}
      detail={{ ...project.detail, shape: slug }}
      sections={[
        { heading: "Project overview", text: project.overview },
        { heading: "Application", text: project.application },
      ]}
      link={{ label: "Next project", project: projects[(index + 1) % projects.length] }}
    />
  );
}
