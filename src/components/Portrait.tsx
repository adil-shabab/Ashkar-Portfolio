"use client";

import Image from "next/image";
import { useRef } from "react";
import portrait from "../../public/images/askar-portrait.webp";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { openingDelay } from "@/lib/page-change";
import { layoutBox } from "@/lib/layout";
import { site } from "@/lib/site";
import styles from "./Portrait.module.css";
import { InkText } from "./InkText";
import { RevealText } from "./RevealText";

/** Opens the About page: the name grows until it fills the screen behind the portrait. */
export function Portrait() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const $ = (name: string) => root.querySelector<HTMLElement>(`[data-portrait="${name}"]`)!;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const stage = $("stage");
        const name = $("name");

        gsap.fromTo(
          $("photo"),
          { yPercent: 12, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out", delay: 0.15 + openingDelay() },
        );

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: () => `+=${$("track").offsetHeight - stage.offsetHeight}`,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          })
          .fromTo($("hello"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 0)
          .fromTo(
            name,
            { scale: 1, y: 0 },
            {
              scale: () => (stage.offsetWidth * 0.95) / name.offsetWidth,
              // Just above the eyes, where the letters show on both sides of the head.
              y: () => {
                const box = layoutBox(name, stage);
                const photo = layoutBox($("person"), stage);
                return photo.y + photo.h * 0.3 - (box.y + box.h / 2);
              },
              duration: 0.9,
              ease: "power1.inOut",
            },
            0,
          )
          .fromTo($("person"), { scale: 1 }, { scale: 1.1, duration: 0.9 }, 0)
          .to({}, { duration: 0.1 });

      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref}>
      <div className={styles.track} data-portrait="track">
        <div className={styles.stage} data-portrait="stage">
          <p className={styles.hello} data-portrait="hello">
            Hello there, I’m
          </p>
          <div className={styles.name} data-portrait="name">
            <RevealText as="h1" by="chars">
              {site.fullName}
            </RevealText>
          </div>
          <div className={styles.person} data-portrait="person">
            <div data-portrait="photo">
              <Image
                src={portrait}
                alt={`Portrait of ${site.fullName}`}
                sizes="(max-width: 900px) 92vw, 62vw"
                preload
              />
            </div>
          </div>
        </div>
      </div>
      <InkText className={styles.statement}>
        I’m a Bangalore-based brand designer and art director. I’ve spent 12 years working across
        India and the UAE, from print production in Abu Dhabi to creative direction in Bangalore.
      </InkText>
    </section>
  );
}
