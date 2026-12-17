"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { menuLinks, moreLinks, navLinks, site } from "@/lib/site";
import { ArrowLink } from "./ArrowLink";
import styles from "./Header.module.css";
import { ArrowUpRight, LogoMark } from "./icons";
import { lockScroll } from "./SmoothScroll";

export function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  // Hide while scrolling down, return on the first scroll up.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      el.dataset.raised = String(y > 8);
      if (Math.abs(y - last) < 6) return;
      el.dataset.hidden = String(y > last && y > 120);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the full-screen menu is open, nothing behind it should scroll or take focus.
  useEffect(() => {
    if (!menuOpen) return;
    const page = document.getElementById("page");
    const desktop = window.matchMedia("(min-width: 901px)");
    const closeOnDesktop = () => desktop.matches && setMenuOpen(false);
    page?.setAttribute("inert", "");
    lockScroll(true);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      page?.removeAttribute("inert");
      lockScroll(false);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      headerRef.current
        ?.querySelector<HTMLElement>(`[aria-controls="${menuOpen ? "menu" : "more"}"]`)
        ?.focus();
      setMenuOpen(false);
      setMoreOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen, moreOpen]);

  const closeAll = () => {
    setMenuOpen(false);
    setMoreOpen(false);
  };
  const current = (href: string) => (pathname === href ? "page" : undefined);
  const [about, portfolio, ...rest] = navLinks;

  return (
    <header ref={headerRef} className={styles.header} data-menu={menuOpen}>
      <div className={styles.bar}>
        <Link
          href="/"
          className={styles.logo}
          aria-label={`${site.fullName}, home`}
          onClick={closeAll}
        >
          <LogoMark className={styles.mark} />
          <span>{site.name}</span>
        </Link>

        <nav className={styles.nav} aria-label="Main">
          {[about, portfolio].map((l) => (
            <Link key={l.href} href={l.href} className={styles.navLink} aria-current={current(l.href)}>
              {l.label}
            </Link>
          ))}
          <div
            ref={dropdownRef}
            className={styles.more}
            onPointerEnter={(e) => e.pointerType === "mouse" && setMoreOpen(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setMoreOpen(false)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMoreOpen(false);
            }}
          >
            <button
              type="button"
              className={styles.navLink}
              aria-expanded={moreOpen}
              aria-controls="more"
              // Mouse users open it by hovering; detail 0 means keyboard.
              onClick={(e) => setMoreOpen((v) => (e.detail === 0 ? !v : true))}
            >
              Pages
              <svg viewBox="0 0 8 6" width="7" height="6" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="m1 1 3 4 3-4" />
              </svg>
            </button>
            <div id="more" className={styles.dropdown} data-open={moreOpen} inert={!moreOpen}>
              <ul>
                {moreLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={current(l.href)} onClick={closeAll}>
                      {l.label}
                      <ArrowUpRight />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {rest.map((l) => (
            <Link key={l.href} href={l.href} className={styles.navLink} aria-current={current(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <ArrowLink href="/contact" className={styles.cta}>
          Book A Call
        </ArrowLink>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "Close" : "Menu"}
          <span className={styles.burger} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
      </div>

      <div id="menu" className={styles.menu} inert={!menuOpen} data-lenis-prevent="">
        <nav aria-label="Mobile">
          <ul>
            {menuLinks.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link href={l.href} aria-current={current(l.href)} onClick={closeAll}>
                  <span>{l.label}</span>
                  <ArrowUpRight />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.menuFoot}>
          <a href={site.phone.href}>{site.phone.label}</a>
          <a href={site.email.href}>{site.email.label}</a>
        </div>
      </div>
    </header>
  );
}
