"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { leanWithScroll } from "@/lib/momentum";
import { openingDelay } from "@/lib/page-change";
import { opens, travels } from "@/lib/shared-photo";
import styles from "./Cards.module.css";
import { ArrowUpRight } from "./icons";

type Props = {
  items: readonly {
    href: string;
    title: string;
    /** Pairs the photo with the cover of the page it opens. */
    name: string;
    photo: { src: StaticImageData; alt: string };
  }[];
  /** Services are dealt from a pile; articles unfold like leaflets. */
  enter: "deal" | "unfold";
  /** Heading level of the card titles. */
  as?: "h2" | "h3";
};

/** Three cards in a row, one under the other on phones. */
export function Cards({ items, enter, as: Title = "h3" }: Props) {
  const ref = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const cards = gsap.utils.toArray<HTMLElement>("li", root);
      const find = (card: HTMLElement, name: string) =>
        card.querySelector<HTMLElement>(`[data-card="${name}"]`)!;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        gsap.set(cards, { visibility: "visible" });
        cards.forEach((card) => {
          gsap.fromTo(
            find(card, "drift"),
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
        return leanWithScroll(cards.map((card) => find(card, "lean")), root);
      });

      if (enter === "unfold") {
        mm.add(MOTION_OK, () => {
          const wait = openingDelay();
          cards.forEach((card, i) => {
            const page = find(card, "page");
            const flap = find(card, "flap");
            gsap
              .timeline({
                delay: (i % 3) * 0.14 + wait,
                scrollTrigger: { trigger: card, start: "top 92%", once: true },
              })
              .set(flap, { autoAlpha: 1 }, 0)
              .fromTo(card, { y: 70 }, { y: 0, duration: 1.2, ease: "expo.out" }, 0)
              .fromTo(
                flap,
                { rotationY: -180 },
                { rotationY: 0, duration: 1.15, ease: "power3.inOut" },
                0.1,
              )
              // The flap has landed, so the whole photo underneath takes over.
              .set(page, { clipPath: "none" })
              .set(flap, { autoAlpha: 0 });
            gsap.set(page, { clipPath: "inset(0 50% 0 0 round 12px)" });
            gsap.set(flap, { autoAlpha: 1, rotationY: -180 });
          });
        });
        return;
      }

      mm.add(`${MOTION_OK} and (min-width: 901px)`, () => {
        const middle = (cards.length - 1) / 2;
        gsap.fromTo(
          cards,
          {
            x: (i: number) => cards[Math.round(middle)].offsetLeft - cards[i].offsetLeft,
            y: () => window.innerHeight * 0.55,
            rotation: (i: number) => (i - middle) * 9,
          },
          { x: 0, y: 0, rotation: 0, duration: 1.35, ease: "expo.inOut", stagger: 0.05, delay: openingDelay() / 2 },
        );
        // On the way out the hand opens: the outer cards swing away from the middle one.
        cards.forEach((card, i) => {
          gsap.fromTo(
            find(card, "swing"),
            { xPercent: 0, yPercent: 0, rotation: 0 },
            {
              xPercent: (i - middle) * 22,
              yPercent: i === middle ? -10 : 6,
              rotation: (i - middle) * 11,
              ease: "power1.in",
              scrollTrigger: { trigger: root, start: "top 35%", end: "bottom top", scrub: 0.5 },
            },
          );
        });
      });

      mm.add(`${MOTION_OK} and (max-width: 900px)`, () => {
        cards.forEach((card, i) => {
          gsap.fromTo(
            find(card, "swing"),
            { rotation: i % 2 ? 9 : -9, y: 90 },
            {
              rotation: 0,
              y: 0,
              ease: "power1.out",
              scrollTrigger: { trigger: card, start: "top bottom", end: "top 50%", scrub: 0.5 },
            },
          );
        });
      });
    },
    { scope: ref, dependencies: [enter] },
  );

  return (
    <ul ref={ref} className={styles.row} data-enter={enter}>
      {items.map(({ href, title, name, photo }, i) => (
        <li key={href} data-reveal="">
          <Link href={href} transitionTypes={opens(name)} className={styles.card}>
            <div className={styles.swing} data-card="swing">
              <div data-card="lean">
                <ViewTransition {...travels(name)}>
                  <div className={styles.photo}>
                    <div className={styles.page} data-card="page">
                      <div className={styles.drift} data-card="drift">
                        <Image src={photo.src} alt={photo.alt} fill sizes="100vw" preload={i === 0} />
                      </div>
                    </div>
                    {enter === "unfold" && (
                      <div className={styles.flap} data-card="flap" aria-hidden="true">
                        <div className={styles.front}>
                          <div className={styles.drift}>
                            <Image src={photo.src} alt="" fill sizes="100vw" />
                          </div>
                        </div>
                        <div className={styles.back} />
                      </div>
                    )}
                  </div>
                </ViewTransition>
              </div>
              <Title className={styles.title}>
                {title}
                {enter === "deal" && <ArrowUpRight />}
              </Title>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
