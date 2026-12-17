"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { openingDelay } from "@/lib/page-change";

type Props = {
  as?: "h1" | "h2" | "h3" | "p";
  /** What slides up from behind its mask. */
  by?: "lines" | "chars";
  /** Letters lift away in turn as the text scrolls off the top. */
  leaves?: boolean;
  delay?: number;
  className?: string;
  children: ReactNode;
};

/** Text that stands up out of a mask the first time it scrolls into view. */
export function RevealText({
  as: Tag = "p",
  by = "lines",
  leaves = false,
  delay = 0,
  className,
  children,
}: Props) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const wait = delay + openingDelay();
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const chars = by === "chars";
        let leaving: gsap.core.Tween | undefined;
        const split = SplitText.create(el, {
          type: chars || leaves ? "lines,words,chars" : "lines",
          mask: "lines",
          linesClass: "reveal-line",
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(el, { visibility: "visible" });
            leaving?.scrollTrigger?.kill();
            leaving?.kill();
            if (leaves) {
              // Moves with `y`, so it never fights the entrance, which uses `yPercent`.
              leaving = gsap.fromTo(
                self.chars,
                { y: 0 },
                {
                  y: () => -1.3 * parseFloat(getComputedStyle(el).fontSize),
                  ease: "power2.in",
                  duration: 0.5,
                  stagger: { amount: 0.5, from: "random" },
                  immediateRender: false,
                  scrollTrigger: {
                    trigger: el,
                    start: "clamp(top 20%)",
                    end: "bottom 3%",
                    scrub: 0.4,
                    invalidateOnRefresh: true,
                  },
                },
              );
            }
            return gsap.from(chars ? self.chars : self.lines, {
              yPercent: 115,
              // Lying back at first, then standing up.
              rotationX: -75,
              transformPerspective: 700,
              transformOrigin: "50% 100%",
              duration: chars ? 1.2 : 1.15,
              ease: "expo.out",
              stagger: chars ? 0.045 : 0.1,
              delay: wait,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          },
        });
        return () => split.revert();
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
