"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/** A paragraph that is written by scrolling: each word rises and goes from a whisper to full ink. */
export function InkText({
  className,
  start = "top 85%",
  end = "bottom 48%",
  children,
}: {
  className?: string;
  start?: string;
  end?: string;
  children: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.12, y: "0.34em", rotation: 2.5, transformOrigin: "0 100%" },
          {
            opacity: 1,
            y: 0,
            rotation: 0,
            ease: "power1.out",
            duration: 1.4,
            stagger: 0.4,
            scrollTrigger: { trigger: el, start, end, scrub: 0.5 },
          },
        );
        return () => split.revert();
      });
    },
    { scope: ref, dependencies: [start, end] },
  );

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
