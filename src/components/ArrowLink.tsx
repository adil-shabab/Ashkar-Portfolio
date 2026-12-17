"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import styles from "./ArrowLink.module.css";
import { ArrowUpRight } from "./icons";

type Props = {
  href: string;
  children: ReactNode;
  underline?: boolean;
  className?: string;
  tabIndex?: number;
};

/** Text link that leans towards the mouse; its arrow flies out and a second one takes its place. */
export function ArrowLink({ href, children, underline = true, className, tabIndex }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        const pull = { duration: 0.5, ease: "power3.out" };
        const toX = gsap.quickTo(el, "x", pull);
        const toY = gsap.quickTo(el, "y", pull);
        const onMove = (e: PointerEvent) => {
          const box = el.getBoundingClientRect();
          // Measured from where the link rests, not from where it has been pulled to.
          const x = box.left + box.width / 2 - Number(gsap.getProperty(el, "x"));
          const y = box.top + box.height / 2 - Number(gsap.getProperty(el, "y"));
          toX((e.clientX - x) * 0.22);
          toY((e.clientY - y) * 0.4);
        };
        const onLeave = () => {
          toX(0);
          toY(0);
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: ref },
  );

  const content = (
    <>
      <span>{children}</span>
      <span className={styles.arrows}>
        <ArrowUpRight />
        <ArrowUpRight />
      </span>
    </>
  );
  const cls = [styles.link, underline && styles.underline, className]
    .filter(Boolean)
    .join(" ");

  return href.startsWith("/") ? (
    <Link ref={ref} href={href} className={cls} tabIndex={tabIndex}>
      {content}
    </Link>
  ) : (
    <a ref={ref} href={href} className={cls} tabIndex={tabIndex}>
      {content}
    </a>
  );
}
