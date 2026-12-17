"use client";

import Image from "next/image";
import { useRef } from "react";
import portrait from "../../public/images/askar-portrait.webp";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { onPageReveal } from "@/lib/intro";
import { openingDelay } from "@/lib/page-change";
import { layoutBox } from "@/lib/layout";
import { site } from "@/lib/site";
import styles from "./Hero.module.css";

const stats = [
  { value: 150, label: "Clients served" },
  { value: 12, label: "Years in design" },
];

/** Where Askar's head sits across the portrait file, so it can be centred on screen. */
const HEAD_X = 0.578;
/** How much of the portrait's width the head and hair take up. */
const HEAD_WIDTH = 0.52;
/** "He" goes left of the head, "llo" goes right. */
const SPLIT_AT = 2;

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const $ = <T extends HTMLElement>(name: string) =>
        root.querySelector<T>(`[data-hero="${name}"]`)!;
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-hero="${name}"]`, root);

      const stage = $("stage");
      const hello = $("hello");
      const person = $("person");
      const letters = all("letter");
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        /* 1. Entrance ------------------------------------------------------- */
        const enter = gsap
          .timeline({ paused: true, delay: openingDelay() })
          .set("[data-reveal]", { visibility: "visible" })
          .from(all("char"), { yPercent: 118, duration: 1.35, stagger: 0.06, ease: "expo.out" }, 0)
          .from($("photo"), { yPercent: 16, scale: 1.1, duration: 1.6, ease: "expo.out" }, 0.05)
          .from($("photo"), { opacity: 0, duration: 0.6, ease: "none" }, 0.05)
          .from($("line"), { scaleY: 0, duration: 1.4, ease: "expo.inOut" }, 0.2)
          .from(all("rail"), { opacity: 0, duration: 0.8 }, 0.7)
          .from(all("rise"), { y: 26, opacity: 0, duration: 1, stagger: 0.08 }, 0.45);

        all("count").forEach((el, i) => {
          const n = { v: 0 };
          enter.to(
            n,
            {
              v: stats[i].value,
              duration: 1.6,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = String(Math.round(n.v));
              },
            },
            0.45,
          );
        });
        const stopWaiting = onPageReveal(() => enter.play());

        /* 2. Scroll: Hello slides behind the head, then everything lets go --- */
        const mobile = () => window.innerWidth <= 900;
        const personScale = () => (mobile() ? 1.3 : 1.14);
        /**
         * On wide screens the word parts around the head ("He" / "llo") so every letter
         * stays readable. On phones it runs full width above the head instead.
         */
        const cover = () => {
          const w = stage.offsetWidth;
          const word = layoutBox(hello, stage);
          const margin = w * 0.03;
          const gap = mobile() ? 0 : person.offsetWidth * personScale() * HEAD_WIDTH * 0.84;
          const scale = (w - margin * 2 - gap) / word.w;
          const firstHalf = letters[SPLIT_AT].offsetLeft * scale;
          const headCentre = mobile() ? w / 2 : margin + firstHalf + gap / 2;
          const body = layoutBox(person, stage);
          // On phones, rest the word on the head so the hair just overlaps its feet.
          const headTop = body.y + body.h * (1 - personScale());
          const centreY = mobile()
            ? headTop - word.h * scale * 0.22
            : stage.offsetHeight * 0.46;
          return {
            scale,
            letterShift: gap / scale,
            x: margin - word.x,
            y: centreY - (word.y + word.h / 2),
            personX: headCentre - (body.x + body.w * HEAD_X),
          };
        };

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              // The last screen of the track is already covered by the next section.
              end: "bottom bottom",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          // Start values are explicit: the page is kept alive between visits, and
          // reading them from the DOM would pick up leftovers from the last one.
          // Part one (0 to 1): gather into a cover shot.
          .to(all("aside"), { yPercent: -60, autoAlpha: 0, duration: 0.35, stagger: 0.04 }, 0)
          .fromTo(
            hello,
            { x: 0, y: 0, scale: 1 },
            {
              x: () => cover().x,
              y: () => cover().y,
              scale: () => cover().scale,
              duration: 0.9,
              ease: "power2.inOut",
            },
            0.04,
          )
          .fromTo(
            all("part").slice(SPLIT_AT),
            { x: 0 },
            { x: () => cover().letterShift, duration: 0.9, ease: "power2.inOut" },
            0.04,
          )
          .fromTo(
            person,
            { x: 0, scale: 1 },
            {
              x: () => cover().personX,
              scale: personScale,
              duration: 0.9,
              ease: "power2.inOut",
            },
            0.04,
          )
          // Part two (1.1 to 2): letters lift off in turn while the next section arrives.
          .fromTo(
            letters,
            { yPercent: 0 },
            { yPercent: -135, duration: 0.62, stagger: { each: 0.07, from: "center" }, ease: "power2.in", immediateRender: false },
            1.08,
          )
          .to(person, { yPercent: 9, scale: () => (mobile() ? 1.2 : 1.05), duration: 0.9 }, 1.1)
          .to(stage, { backgroundColor: "#dedede", duration: 0.9 }, 1.1);

        return stopWaiting;
      });

      /* 3. A little depth under the cursor ---------------------------------- */
      mm.add(`${MOTION_OK} and (hover: hover) and (min-width: 901px)`, () => {
        const opts = { duration: 1.1, ease: "power3.out" };
        const move = [
          { to: gsap.quickTo($("photo-drift"), "x", opts), by: -22 },
          { to: gsap.quickTo($("hello-drift"), "x", opts), by: 14 },
        ];
        const onMove = (e: PointerEvent) => {
          const p = e.clientX / window.innerWidth - 0.5;
          move.forEach((m) => m.to(p * m.by));
        };
        stage.addEventListener("pointermove", onMove);
        return () => stage.removeEventListener("pointermove", onMove);
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={styles.track}>
      <div className={styles.stage} data-hero="stage">
        <div className={styles.rail} aria-hidden="true" data-hero="aside">
          <span data-hero="rail" data-reveal="">
            {site.role}
          </span>
          <i data-hero="line" data-reveal="" />
          <span data-hero="rail" data-reveal="">
            2026
          </span>
        </div>

        <dl className={styles.stats} data-hero="aside">
          {stats.map((s) => (
            <div key={s.label} data-hero="rise" data-reveal="">
              <dt>{s.label}</dt>
              <dd>
                <span data-hero="count">{s.value}</span>+
              </dd>
            </div>
          ))}
        </dl>

        <h1 className={styles.hello} data-hero="hello" aria-label="Hello">
          <span className={styles.word} data-hero="hello-drift" aria-hidden="true">
            {[..."Hello"].map((c, i) => (
              <span key={i} className={styles.letter} data-hero="letter">
                <span className={styles.mask} data-hero="part">
                  <span data-hero="char" data-reveal="">
                    {c}
                  </span>
                </span>
              </span>
            ))}
          </span>
        </h1>

        <div className={styles.person} data-hero="person">
          <div data-hero="photo-drift">
            <div data-hero="photo" data-reveal="">
              <Image
                src={portrait}
                alt={`Portrait of ${site.fullName}`}
                preload
                fetchPriority="high"
                sizes="(max-width: 900px) 92vw, 62vw"
              />
            </div>
          </div>
        </div>

        <p className={styles.lead} data-hero="aside">
          <span data-hero="rise" data-reveal="">
            — I’m {site.name}, a brand designer &amp; art director
          </span>
        </p>

        <a href="#about" className={styles.scroll} data-hero="aside">
          <span data-hero="rise" data-reveal="">
            Scroll down <b aria-hidden="true">↓</b>
          </span>
        </a>
      </div>
    </section>
  );
}
