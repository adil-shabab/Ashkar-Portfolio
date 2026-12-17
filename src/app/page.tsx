import { About } from "@/components/About";
import { Featured } from "@/components/Featured";
import { Hero } from "@/components/Hero";
import { Insights } from "@/components/Insights";
import { Journey } from "@/components/Journey";
import { site } from "@/lib/site";
import styles from "./home.module.css";

/** Tells search engines who the site is about. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.fullName,
  jobTitle: "Brand Designer & Art Director",
  description: site.description,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
  sameAs: site.social.map((s) => s.href as string).filter(Boolean),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />

      <div className={styles.sheet}>
        <About />
        <Featured />
        <Journey over />
        <Insights />
      </div>
    </>
  );
}
