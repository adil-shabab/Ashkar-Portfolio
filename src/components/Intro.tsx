"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { isIntroPlaying, revealPage } from "@/lib/intro";
import styles from "./Intro.module.css";
import { lockScroll } from "./SmoothScroll";

/** Opening animation: the logo assembles on black, then its dot grows into the page. */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || !isIntroPlaying()) return;

      lockScroll(true);
      const finish = () => {
        delete document.documentElement.dataset.intro;
        lockScroll(false);
      };

      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem("intro", "seen");
          } catch {}
          finish();
        },
      });

      tl.set("svg", { visibility: "visible" }, 0)
        .fromTo(root, { "--r": 0 }, { "--r": 1, duration: 0.7, ease: "back.out(2.2)" }, 0.15)
        .from("[data-leaf='top']", { scale: 0, rotation: -90, duration: 0.9, ease: "expo.out" }, 0.35)
        .from("[data-leaf='low']", { scale: 0, rotation: 90, duration: 0.9, ease: "expo.out" }, 0.47)
        .addLabel("open", 1.4)
        .to("[data-leaf='top']", { xPercent: 160, yPercent: -190, rotation: 70, duration: 0.8, ease: "power3.in" }, "open")
        .to("[data-leaf='low']", { xPercent: 260, yPercent: 160, rotation: -60, duration: 0.8, ease: "power3.in" }, "open+=0.04")
        .to(root, { "--shift": 0, duration: 0.75, ease: "power3.inOut" }, "open")
        .to(
          root,
          {
            // Far enough for the dot to reach past every corner of the screen.
            "--r": () => {
              const dot = parseFloat(getComputedStyle(root).getPropertyValue("--unit")) * 7.5;
              return (Math.hypot(innerWidth, innerHeight) / 2 / dot) * 1.05;
            },
            duration: 1.05,
            ease: "expo.inOut",
          },
          "open+=0.2",
        )
        .call(revealPage, undefined, "open+=0.85");

      // Anyone who tries to scroll, tap or type is ready to move on.
      const hurry = contextSafe(() => gsap.to(tl, { timeScale: 3, duration: 0.2 }));
      const events = ["wheel", "pointerdown", "keydown", "touchmove"] as const;
      events.forEach((e) => window.addEventListener(e, hurry, { once: true, passive: true }));

      return () => {
        events.forEach((e) => window.removeEventListener(e, hurry));
        if (tl.progress() < 1) lockScroll(false);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={styles.intro} aria-hidden="true">
      <svg className={styles.mark} viewBox="0 0 32 34" fill="currentColor">
        <path data-leaf="top" d="M11 0h7a14 14 0 0 1 14 14h-7A14 14 0 0 1 11 0Z" />
        <path data-leaf="low" d="M29 14h3v20h-3a10 10 0 0 1 0-20Z" />
      </svg>
      <div className={styles.dot} />
    </div>
  );
}
