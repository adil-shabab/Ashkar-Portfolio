import type { Metadata } from "next";
import { Cards } from "@/components/Cards";
import { Journey } from "@/components/Journey";
import { PageIntro } from "@/components/PageIntro";
import { serviceHref, services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Brand identity, packaging and art direction by Askar K, a brand designer in Bangalore.",
};

export default function Page() {
  return (
    <>
      <PageIntro eyebrow="Services" title="What I do best" compact />
      <Cards
        as="h2"
        enter="deal"
        items={services.map((s) => ({
          href: serviceHref(s),
          title: s.title,
          name: `service-${s.slug}`,
          photo: s.project.cover,
        }))}
      />
      <Journey timeline={false} last />
    </>
  );
}
