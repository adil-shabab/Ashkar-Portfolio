"use client";

import Image from "next/image";
import { useRef } from "react";
import desk from "../../public/images/askar-at-desk.webp";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { site } from "@/lib/site";
import styles from "./About.module.css";
import { Star } from "./icons";
import { InkText } from "./InkText";
import { RevealText } from "./RevealText";

const notes = [
  "I started in Abu Dhabi in 2014, working on print and signage. Today I’m a freelance brand designer in Bangalore.",
  "From a small label to a city bus, I design for the places where people see a brand.",
];

/** Digits each column rolls through before landing on the last one. The "1" starts blank. */
const counter = ["\u00a01", "012345", "01234567890"];

export function About() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const $ = (name: string) => root.querySelector<HTMLElement>(`[data-about="${name}"]`)!;
      const all = (name: string) =>
        gsap.utils.toArray<HTMLElement | SVGElement>(`[data-about="${name}"]`, root);
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // Photo: opens from the logo's leaf shape while the picture inside settles back.
        const frame = $("frame");
        const radius = () => `${Math.round(frame.offsetWidth * 0.42)}px`;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: $("figure"),
              start: "top 78%",
              end: "top 14%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            frame,
            { clipPath: () => `inset(34% 30% 30% 30% round 0px ${radius()} 0px ${radius()})` },
            { clipPath: "inset(0% 0% 0% 0% round 12px 12px 12px 12px)", ease: "power2.inOut" },
            0,
          )
          .fromTo(frame, { rotation: -7 }, { rotation: 0, ease: "power2.out" }, 0)
          .fromTo($("zoom"), { scale: 1.45 }, { scale: 1, ease: "power2.out" }, 0);
        gsap.fromTo(
          $("drift"),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: $("figure"), start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        // Notes: stars turn with the scroll, text rises line by line.
        all("star").forEach((star, i) => {
          gsap.fromTo(
            star,
            { rotation: 0 },
            {
              rotation: i % 2 ? -270 : 270,
              ease: "none",
              scrollTrigger: { trigger: star, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
          gsap.fromTo(
            star,
            { scale: 0 },
            {
              scale: 1,
              duration: 0.9,
              ease: "back.out(2)",
              scrollTrigger: { trigger: star, start: "top 88%", once: true },
            },
          );
        });

      });

      // The arrow and counter are only in the wide layout.
      mm.add(`${MOTION_OK} and (min-width: 901px)`, () => {
        const strokes = all("stroke") as SVGPathElement[];
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: $("arrow"), start: "top 88%", end: "top 45%", scrub: 0.6 },
          })
          .fromTo($("arrow"), { x: -70, y: -70 }, { x: 0, y: 0, duration: 1, ease: "power2.out" }, 0)
          .fromTo(strokes[0], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.65 }, 0)
          .fromTo(strokes[1], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4 }, 0.6);

        gsap.fromTo(
          all("strip"),
          { yPercent: (i: number) => (counter[i].length - 1) * 100 },
          {
            yPercent: 0,
            duration: 2,
            ease: "expo.inOut",
            stagger: 0.12,
            scrollTrigger: { trigger: $("total"), start: "top 90%", once: true },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="about" className={styles.about}>
      <RevealText as="h2" className={styles.title}>
        About Me
      </RevealText>
      <InkText className={styles.statement} end="bottom 42%">
        I design brand identities, packaging and campaigns for businesses across India and the UAE.
      </InkText>

      <div className={styles.side}>
        <svg
          className={styles.arrow}
          data-about="arrow"
          viewBox="0 0 104 108"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          aria-hidden="true"
        >
          <path data-about="stroke" pathLength={1} d="M4 4 96 100" />
          <path data-about="stroke" pathLength={1} d="M97 18v84H14" />
        </svg>
        <p className={styles.total} data-about="total">
          <span className="visually-hidden">150+</span>
          <span className={styles.digits} aria-hidden="true">
            {counter.map((run) => (
              <span key={run} className={styles.digit}>
                <span className={styles.strip} data-about="strip">
                  <span className={styles.before}>
                    {[...run.slice(0, -1)].map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                  </span>
                  {run.at(-1)}
                </span>
              </span>
            ))}
            +
          </span>
        </p>
        <p className={styles.totalLabel}>Clients across India and the UAE</p>
      </div>

      <div className={styles.figure} data-about="figure">
        <div className={styles.frame} data-about="frame">
          <div className={styles.fill} data-about="zoom">
            <div className={styles.drift} data-about="drift">
              <Image
                src={desk}
                alt={`${site.fullName} working at a laptop`}
                fill
                sizes="(max-width: 900px) 100vw, 45vw"
              />
            </div>
          </div>
        </div>
      </div>

      <ul className={styles.notes}>
        {notes.map((note) => (
          <li key={note}>
            <Star className={styles.star} data-about="star" />
            <RevealText>{note}</RevealText>
          </li>
        ))}
      </ul>
    </section>
  );
}
