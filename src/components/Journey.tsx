"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { experience } from "@/lib/experience";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { setImmersive } from "@/lib/immersive";
import { layoutBox } from "@/lib/layout";
import { ArrowLink } from "./ArrowLink";
import styles from "./Journey.module.css";
import { RevealText } from "./RevealText";

/** Where the travelling dot waits on screen, as a share of its height. Matches --dot-y in the CSS. */
const DOT_Y = 0.505;

/** The rolling year: "20" stays, the last two digits are strips of every value they pass. */
const years = experience.map((job) => String(job.from));
const strips = [2, 3].map((place) =>
  years.map((y) => y[place]).filter((digit, i, all) => digit !== all[i - 1]),
);
/** Which digit of each strip belongs to each job. */
const stops = [2, 3].map((place, s) => {
  let at = 0;
  return years.map((y) => {
    if (y[place] !== strips[s][at]) at += 1;
    return at;
  });
});

function Job({ href, children }: { href?: string; children: ReactNode }) {
  return href ? (
    <Link href={href} className={styles.entry} data-job="">
      {children}
    </Link>
  ) : (
    <div className={styles.entry} data-job="">
      {children}
    </div>
  );
}

type Props = {
  /** Which halves to show: the timeline, the "Have a project?" screen, or both. */
  timeline?: boolean;
  invite?: boolean;
  /** Slides up over the last screen of the section before it. */
  over?: boolean;
  /** Nothing follows the black screen but the footer. */
  last?: boolean;
  /** Link the jobs to the Résumé page. */
  linked?: boolean;
};

export function Journey({ timeline = true, invite = true, over = false, last = false, linked = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const $ = (name: string) => root.querySelector<HTMLElement>(`[data-journey="${name}"]`)!;
      const all = (name: string) =>
        gsap.utils.toArray<HTMLElement>(`[data-journey="${name}"]`, root);
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const dot = root.querySelector<HTMLElement>('[data-journey="dot"]');
        const line = `top ${DOT_Y * 100}%`;

        /* 1. The dot rolls down the years ------------------------------------- */
        if (timeline) {
          gsap.fromTo(
            dot,
            { scale: 0 },
            {
              scale: 1,
              duration: 0.7,
              ease: "back.out(2.5)",
              scrollTrigger: { trigger: $("list"), start: line, toggleActions: "play none none reverse" },
            },
          );
          gsap.fromTo(
            $("trail"),
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: $("list"),
                start: line,
                end: `bottom ${DOT_Y * 100}%`,
                scrub: true,
              },
            },
          );

          const rollTo = (job: number) =>
            all("strip").forEach((strip, s) =>
              gsap.to(strip, {
                yPercent: (-100 * stops[s][Math.max(0, job)]) / strips[s].length,
                duration: 1.1,
                ease: "expo.out",
                overwrite: true,
              }),
            );
          all("job").forEach((row, i) => {
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: row,
                  start: line,
                  toggleActions: "play none none reverse",
                  onEnter: () => rollTo(i),
                  onLeaveBack: () => rollTo(i - 1),
                },
              })
              .fromTo(row.querySelector("i"), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.out" }, 0)
              .fromTo(row.querySelector("i"), { opacity: 1 }, { opacity: 0, duration: 0.9, ease: "none" }, 0.7)
              .fromTo(row.querySelector("[data-job]"), { opacity: 0.28 }, { opacity: 1, duration: 0.5, ease: "none" }, 0);
            // Rows swing up into the list like the flaps of a departure board.
            gsap.fromTo(
              row.querySelector("[data-flap]"),
              { rotationX: -82, y: 46 },
              {
                rotationX: 0,
                y: 0,
                transformPerspective: 900,
                transformOrigin: "50% 0%",
                ease: "power2.out",
                scrollTrigger: { trigger: row, start: "top 104%", end: "top 64%", scrub: 0.5 },
              },
            );
          });
        }
        if (!invite) return;

        // The panel comes up small and fills out to the edges as it arrives.
        gsap.fromTo(
          $("panel"),
          { scale: 0.74, rotationX: -24 },
          {
            scale: 1,
            rotationX: 0,
            transformPerspective: 1600,
            transformOrigin: "50% 0%",
            ease: "power1.out",
            scrollTrigger: { trigger: $("invite"), start: "top bottom", end: "top top", scrub: true },
          },
        );

        /* 2. It lands on the question mark and becomes the screen -------------- */
        const stage = $("stage");
        const dark = $("dark");
        const group = $("dark").querySelector<HTMLElement>("[data-copy]")!;
        /** Centre and size of the dot in "?", from Inter's own proportions. */
        const target = () => {
          const mark = $("mark");
          const box = layoutBox(mark, stage);
          const em = parseFloat(getComputedStyle(mark).fontSize);
          const baseline = box.y + (box.h - 1.21 * em) / 2 + 0.96875 * em;
          return { x: box.x + box.w * 0.48, y: baseline - 0.062 * em, r: 0.066 * em };
        };
        /** Without a timeline there is no dot to pick up, so it drops in from above. */
        const start = () =>
          dot
            ? {
                x: layoutBox(dot, root).x + dot.offsetWidth / 2,
                y: stage.offsetHeight * DOT_Y,
                r: dot.offsetWidth / 2,
              }
            : { x: target().x, y: -20, r: 8 };
        const cover = () => {
          const { x, y } = target();
          const w = stage.offsetWidth;
          const h = stage.offsetHeight;
          return Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 8;
        };
        const copyScale = () =>
          Math.min(
            1.6,
            (stage.offsetWidth * 0.93) / group.querySelector("[data-title]")!.clientWidth,
            (stage.offsetHeight * 0.86) / group.offsetHeight,
          );
        const px = (n: number) => `${n}px`;
        const peak = () => stage.offsetHeight * 0.16;

        const tl = gsap.timeline({
          defaults: { ease: "none", immediateRender: false },
          scrollTrigger: {
            trigger: $("invite"),
            start: "top top",
            // On Home the last screen of the track is covered by the blog section.
            end: last ? "bottom bottom" : "bottom bottom+=100%",
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: ({ progress }) => setImmersive(progress > 0.4),
            onToggle: ({ isActive, progress }) =>
              !isActive && setImmersive(last && progress === 1),
          },
        });
        // The timeline's dot hands over to a hole in the black layer, at the same spot.
        if (dot) tl.set(dot, { autoAlpha: 0 }, 0.05);
        tl.set(dark, { autoAlpha: 1 }, 0.05)
          .fromTo(
            dark,
            { "--x": () => px(start().x) },
            { "--x": () => px(target().x), duration: 0.85, ease: "sine.inOut" },
            0.05,
          )
          .fromTo(
            dark,
            { "--y": () => px(start().y) },
            { "--y": () => px(peak()), duration: 0.42, ease: dot ? "power2.out" : "power1.in" },
            0.05,
          )
          .fromTo(
            dark,
            { "--y": () => px(peak()) },
            { "--y": () => px(target().y), duration: 0.43, ease: "power2.in" },
            0.47,
          )
          .fromTo(
            dark,
            { "--r": () => px(start().r) },
            { "--r": () => px(target().r), duration: 0.85, ease: "power1.in" },
            0.05,
          )
          .fromTo(
            dark,
            { "--r": () => px(target().r) },
            { "--r": () => px(cover()), duration: 1.05, ease: "power3.inOut" },
            0.98,
          )
          // Held back so its own white dot never shows inside the landing one.
          .fromTo($("mark-dark"), { opacity: 0 }, { opacity: 1, duration: 0.12, immediateRender: true }, 1.36)
          .fromTo(
            group,
            { scale: 1 },
            { scale: copyScale, duration: 1, ease: "power2.inOut" },
            1.4,
          )
          .to({}, { duration: 0.45 }, 2.4);

        return () => setImmersive(false);
      });
    },
    { scope: ref, dependencies: [timeline, invite, last] },
  );

  const card = (dark: boolean) => {
    const Title = dark ? "p" : "h2";
    return (
      <div className={styles.card} data-journey={dark ? undefined : "panel"}>
        <div className={styles.copy} data-copy="">
          <p>(Available for freelance projects)</p>
          <Title className={styles.inviteTitle} data-title="">
            Have a brand project in{" "}
            <span className={styles.keep}>
              mind
              <span className={styles.mark} data-journey={dark ? "mark-dark" : "mark"}>
                ?
              </span>
            </span>
          </Title>
          <p className={styles.sub}>Tell me what you’re making and when you need it.</p>
          <ArrowLink href="/contact" className={styles.talk} tabIndex={dark ? -1 : undefined}>
            Let’s talk
          </ArrowLink>
        </div>
      </div>
    );
  };

  return (
    <div ref={ref} className={styles.root} data-over={over || undefined}>
      {timeline && (
        <>
          <div className={styles.rail} data-stop={!invite || undefined} aria-hidden="true">
            <span className={styles.dot} data-journey="dot" />
          </div>

          <section className={styles.experience}>
            <div className={styles.intro}>
              <RevealText className={styles.label}>Experiences</RevealText>
              <RevealText as="h2" className={styles.title}>
                Explore My Design Journey
              </RevealText>
              <p className={styles.year} aria-hidden="true">
                20
                {strips.map((digits, s) => (
                  <span key={s} className={styles.digit}>
                    <span className={styles.strip} data-journey="strip">
                      {digits.map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </span>
                  </span>
                ))}
              </p>
            </div>

            <div className={styles.list} data-journey="list">
              <span className={styles.trail} data-journey="trail" aria-hidden="true" />
              <ul>
                {experience.map((job) => (
                  <li key={job.company} className={styles.job} data-journey="job">
                    <i aria-hidden="true" />
                    <Job {...(linked ? { href: "/resume" } : {})}>
                      <div data-flap="">
                        <h3>{job.company}</h3>
                        <p>
                          {job.details.map((d) => (
                            <span key={d}>{d}</span>
                          ))}
                        </p>
                      </div>
                    </Job>
                  </li>
                ))}
              </ul>
            </div>
          </section>

        </>
      )}

      {invite && (
        <section className={styles.invite} data-journey="invite" data-last={last || undefined}>
          <div className={styles.stage} data-journey="stage">
            {card(false)}
            {/* The same words in white on black, seen only through the growing dot. */}
            <div className={styles.dark} data-journey="dark" aria-hidden="true">
              {card(true)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
