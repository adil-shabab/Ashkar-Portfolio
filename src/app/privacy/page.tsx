import type { Metadata } from "next";
import { Facts } from "@/components/Facts";
import { PageIntro } from "@/components/PageIntro";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Askar K uses the information you share.",
};

export default function Page() {
  return (
    <>
      {/* Ashkar still has to approve this text; change the label to "Privacy" once that is done. */}
      <PageIntro eyebrow={["Draft for review"]} title="Privacy" compact />
      <Facts
        items={[
          {
            title: "Contact details",
            text: "If you email me about a project, I use the information you share to respond to your enquiry.",
          },
          {
            title: "External links",
            text: "Behance and Instagram have their own privacy policies. Review them before sharing information on those sites.",
          },
          { title: "Questions", link: site.email },
        ]}
      />
    </>
  );
}
