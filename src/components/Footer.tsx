"use client";

import Link from "next/link";
import type { FocusEvent } from "react";
import { navLinks, site } from "@/lib/site";
import { ArrowLink } from "./ArrowLink";
import styles from "./Footer.module.css";
import { FooterName } from "./FooterName";

/** The footer waits under the page, so tabbing into it has to lift the page off first. */
function uncover(e: FocusEvent) {
  if (e.target.matches(":focus-visible")) window.scrollTo(0, document.body.scrollHeight);
}

export function Footer() {
  return (
    <>
      <div aria-hidden="true" />
      <footer className={styles.footer} onFocus={uncover}>
        <div className={styles.card}>
          <div className={styles.row}>
            <nav aria-label="Footer">
              {navLinks.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
            </nav>
            <ArrowLink href="/contact" underline={false} className={styles.cta}>
              Book A Call
            </ArrowLink>
          </div>
          <div className={styles.row}>
            <div className={styles.contact}>
              <a href={site.phone.href}>{site.phone.label}</a>
              <a href={site.email.href}>{site.email.label}</a>
            </div>
            <div className={styles.social}>
              {site.social.map((s) =>
                s.href ? (
                  <ArrowLink key={s.label} href={s.href} underline={false}>
                    {s.label}
                  </ArrowLink>
                ) : (
                  <span key={s.label}>{s.label}</span>
                ),
              )}
            </div>
          </div>
          <FooterName />
        </div>
      </footer>
    </>
  );
}
