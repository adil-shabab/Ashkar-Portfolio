import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { RevealText } from "@/components/RevealText";
import { RowList } from "@/components/RowList";
import { site } from "@/lib/site";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email or call Askar K about a brand identity, packaging or campaign project.",
};

export default function Page() {
  return (
    <PageIntro eyebrow="Contact" title="Let’s talk">
      <RevealText className={styles.lead} delay={0.15}>
        For project enquiries, send a brief, a timeline and the deliverables you have in mind.
      </RevealText>
      <RowList rows={[site.email, site.phone, ...site.social]} />
    </PageIntro>
  );
}
