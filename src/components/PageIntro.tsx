import type { ReactNode } from "react";
import styles from "./PageIntro.module.css";
import { RevealText } from "./RevealText";

/** Centred eyebrow and large title that opens every inner page. */
export function PageIntro({
  eyebrow,
  title,
  as = "h1",
  compact = false,
  children,
}: {
  /** A list is set in capitals with slashes between. */
  eyebrow: string | readonly string[];
  title: string;
  as?: "h1" | "h2";
  /** Hug the content instead of filling most of the first screen. */
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={styles.intro} data-compact={compact || undefined}>
      <p className={styles.eyebrow} data-caps={typeof eyebrow !== "string" || undefined}>
        {[eyebrow].flat().map((part) => (
          <span key={part}>{part}</span>
        ))}
      </p>
      <RevealText as={as} leaves className={styles.title}>
        {title}
      </RevealText>
      {children && <div className={styles.body}>{children}</div>}
    </section>
  );
}
