"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { site } from "@/lib/site";
import styles from "./Footer.module.css";

/** The giant name: letters rise as the page lifts off the footer, then lean towards the cursor. */
export function FooterName() {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const footer = el?.closest("footer");
      const edge = footer?.previousElementSibling;
      if (!el || !footer || !edge) return;
      const letters = gsap.utils.toArray<HTMLElement>("[data-letter]", el);
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // Hidden up front: staggered letters only get their start values in turn.
        // `y: 0` clears any offset left on the kept-alive page from the last visit.
        gsap.set(letters, { y: 0, yPercent: 105, rotation: 9 });
        // The card comes forward as the page lifts off it.
        gsap.fromTo(
          footer.firstElementChild,
          { scale: 0.88, transformOrigin: "50% 100%" },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: edge,
              start: "top bottom",
              end: () => `top bottom-=${footer.offsetHeight - 2}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
        // The footer is sticky, so its own position says nothing. `edge` marks where it begins.
        gsap.fromTo(
          letters,
          { yPercent: 105, rotation: 9 },
          {
            yPercent: 0,
            rotation: 0,
            ease: "power3.out",
            duration: 0.6,
            stagger: 0.09,
            scrollTrigger: {
              trigger: edge,
              start: () => `top bottom-=${footer.offsetHeight * 0.22}`,
              end: () => `top bottom-=${footer.offsetHeight - 2}`,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      mm.add(`${MOTION_OK} and (hover: hover) and (min-width: 901px)`, () => {
        const glyphs = letters.map((l) => l.firstElementChild as HTMLElement);
        const stretch = glyphs.map((g) =>
          gsap.quickTo(g, "scaleY", { duration: 0.7, ease: "power3.out" }),
        );
        const onMove = (e: PointerEvent) =>
          glyphs.forEach((g, i) => {
            const box = g.getBoundingClientRect();
            const far = Math.abs(e.clientX - (box.left + box.width / 2)) / (window.innerWidth * 0.22);
            stretch[i](1 + 0.16 * Math.max(0, 1 - far) ** 2);
          });
        const onLeave = () => stretch.forEach((to) => to(1));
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

  return (
    <p ref={ref} className={styles.name}>
      <span className="visually-hidden">{site.fullName}</span>
      <span aria-hidden="true">
        {[...site.fullName].map((c, i) =>
          c === " " ? (
            " "
          ) : (
            <span key={i} className={styles.letter} data-letter="">
              <span>{c}</span>
            </span>
          ),
        )}
      </span>
    </p>
  );
}
