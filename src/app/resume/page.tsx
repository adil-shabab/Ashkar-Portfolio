import type { Metadata } from "next";
import { Facts } from "@/components/Facts";
import { Journey } from "@/components/Journey";
import { PageIntro } from "@/components/PageIntro";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Experience, education, tools and languages of brand designer Askar K.",
};

export default function Page() {
  return (
    <>
      <PageIntro eyebrow="Résumé" title={site.fullName} compact />
      <Journey invite={false} linked={false} />
      <Facts
        items={[
          {
            title: "Education",
            text: [
              "Multimedia diploma, IICE Academy (2010)",
              "Multimedia & Animation diploma, Sree Sankaracharya Computer Centre (2007)",
            ],
          },
          {
            title: "Tools",
            text: "Illustrator, Photoshop, InDesign, After Effects, Figma, Firefly and Midjourney",
          },
          { title: "Languages", text: "Malayalam, English, Hindi and Arabic" },
        ]}
      />
    </>
  );
}
