import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/CasePage";
import { services } from "@/lib/services";
import { shareProject } from "@/lib/share";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((x) => x.slug === slug);
  return service ? { title: service.title, description: service.direction, openGraph: shareProject(service.project) } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = services.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const service = services[index];
  return (
    <CasePage
      labels={["Services", String(index + 1).padStart(2, "0")]}
      title={service.title}
      cover={{ ...service.project.cover, name: `service-${slug}` }}
      detail={{ ...service.project.detail, shape: slug }}
      sections={[
        { heading: "Creative direction", text: service.direction },
        { heading: "Capabilities", text: service.capabilities },
      ]}
      link={{ label: "View work", project: service.project }}
    />
  );
}
