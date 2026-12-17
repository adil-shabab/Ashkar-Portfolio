import { RevealText } from "./RevealText";
import styles from "./Facts.module.css";

type Fact = {
  title: string;
  /** A list is joined with slashes. */
  text?: string | readonly string[];
  link?: { label: string; href: string };
};

/** Short headed paragraphs, used on the Résumé and Privacy pages. */
export function Facts({ items }: { items: readonly Fact[] }) {
  return (
    <section className={styles.facts}>
      {items.map(({ title, text, link }) => (
        <div key={title}>
          <RevealText as="h2">{title}</RevealText>
          {text && <RevealText delay={0.08}>{[text].flat().join("\u00a0\u00a0 /\u00a0\u00a0 ")}</RevealText>}
          {link && (
            <a href={link.href} className={styles.link}>
              {link.label}
            </a>
          )}
        </div>
      ))}
    </section>
  );
}
