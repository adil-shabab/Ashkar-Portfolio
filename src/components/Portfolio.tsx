"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useRef, useState, ViewTransition } from "react";
import { flushSync } from "react-dom";
import { Flip, gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { leanWithScroll } from "@/lib/momentum";
import { groups, projectHref, projects } from "@/lib/projects";
import { opens, travels } from "@/lib/shared-photo";
import { PageIntro } from "./PageIntro";
import styles from "./Portfolio.module.css";

type Filter = (typeof groups)[number]["id"];

/** Centre of the active filter, measured from the start of the row. */
function dotX(root: HTMLElement) {
  const button = root.querySelector<HTMLElement>("[aria-pressed=true]")!;
  return button.offsetLeft + button.offsetWidth / 2;
}

export function Portfolio() {
  const ref = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const shown = projects.filter((p) => filter === "all" || p.groups.includes(filter));

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      const onResize = () => gsap.set("[data-filter-dot]", { x: dotX(root) });
      window.addEventListener("resize", onResize);

      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-card]", root).forEach((card, i) => {
          const tilt = card.querySelector("[data-tilt]");
          // Each pair opens like a book, hinged on the gap between the photos. One under the
          // other on phones, they swing in from alternate sides.
          const left = i % 2 === 0;
          gsap
            .timeline({
              defaults: { duration: 1, ease: "power2.out" },
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                // The right-hand page settles a moment later.
                end: left ? "top 44%" : "top 34%",
                scrub: 0.5,
              },
            })
            .fromTo(
              tilt,
              { rotationY: left ? -64 : 64, rotationX: -10, y: 70 },
              {
                rotationY: 0,
                rotationX: 0,
                y: 0,
                transformPerspective: 1500,
                transformOrigin: left ? "100% 60%" : "0% 60%",
              },
              0,
            )
            // Carried along by the photo, so it is never covered.
            .fromTo(card.querySelector("[data-label]"), { y: 90, opacity: 0 }, { y: 0, opacity: 1 }, 0);
          // At the top the photo falls back and the next pair takes its place.
          gsap.fromTo(
            card.querySelector("[data-lean]"),
            { rotationX: 0, scale: 1 },
            {
              rotationX: 34,
              scale: 0.9,
              transformPerspective: 1400,
              transformOrigin: "50% 100%",
              ease: "none",
              scrollTrigger: { trigger: card, start: "top top", end: "bottom top", scrub: 0.3 },
            },
          );
          gsap.fromTo(
            card.querySelector("[data-drift]"),
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });

      mm.add(MOTION_OK, () =>
        leanWithScroll(gsap.utils.toArray<HTMLElement>("[data-lean]", root), root),
      );

      // The logo's dot follows the mouse and opens into "View" over a photo.
      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        const cursor = root.querySelector<HTMLElement>("[data-cursor]")!;
        const grid = root.querySelector<HTMLElement>("[data-grid]")!;
        gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0 });
        const follow = { duration: 0.45, ease: "power3.out" };
        const toX = gsap.quickTo(cursor, "x", follow);
        const toY = gsap.quickTo(cursor, "y", follow);
        let scale = 0;
        const size = (to: number) => {
          if (to === scale) return;
          scale = to;
          gsap.to(cursor, { scale: to, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        };
        let at = { x: -1, y: -1 };
        const over = (el: Element | null) =>
          size(!el || !grid.contains(el) ? 0 : el.closest("[data-photo]") ? 1 : 0.17);
        const onMove = (e: PointerEvent) => {
          // Appear at the pointer instead of flying in from where it was last seen.
          if (scale === 0) {
            toX(e.clientX, e.clientX);
            toY(e.clientY, e.clientY);
          }
          toX(e.clientX);
          toY(e.clientY);
          at = { x: e.clientX, y: e.clientY };
          over(e.target as Element);
        };
        const onLeave = () => size(0);
        // Scrolling slides photos under a resting mouse.
        const onScroll = () => {
          if (scale > 0) over(document.elementFromPoint(at.x, at.y));
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        grid.addEventListener("pointermove", onMove);
        grid.addEventListener("pointerleave", onLeave);
        grid.addEventListener("click", onLeave);
        return () => {
          window.removeEventListener("scroll", onScroll);
          grid.removeEventListener("pointermove", onMove);
          grid.removeEventListener("pointerleave", onLeave);
          grid.removeEventListener("click", onLeave);
        };
      });

      return () => window.removeEventListener("resize", onResize);
    },
    { scope: ref },
  );

  // The dot under the active filter hops to the next one.
  const placed = useRef(false);
  useGSAP(
    () => {
      const root = ref.current;
      const dot = root?.querySelector<HTMLElement>("[data-filter-dot]");
      if (!root || !dot) return;
      const still = !placed.current || !window.matchMedia(MOTION_OK).matches;
      placed.current = true;
      if (still) gsap.set(dot, { x: dotX(root), autoAlpha: 1 });
      else {
        gsap.to(dot, { x: dotX(root), duration: 0.6, ease: "power2.inOut" });
        gsap
          .timeline()
          .to(dot, { y: -34, duration: 0.3, ease: "power2.out" })
          .to(dot, { y: 0, duration: 0.3, ease: "power2.in" });
      }
    },
    { scope: ref, dependencies: [filter] },
  );

  const choose = (next: Filter) => {
    if (next === filter) return;
    const grid = ref.current?.querySelector<HTMLElement>("[data-grid]");
    if (!grid || !window.matchMedia(MOTION_OK).matches) {
      setFilter(next);
      return;
    }
    Flip.killFlipsOf("[data-card]");
    const state = Flip.getState("[data-card]");
    const before = grid.offsetHeight;
    flushSync(() => setFilter(next));
    gsap.set(grid, { clearProps: "height" });
    const after = grid.offsetHeight;
    // Measure the new places now, so each card's tilt settles while it travels.
    ScrollTrigger.refresh();

    Flip.from(state, {
      duration: 0.95,
      ease: "power3.inOut",
      stagger: 0.025,
      absolute: true,
      onEnter: (cards) =>
        gsap.fromTo(
          cards,
          { opacity: 0, scale: 0.82 },
          { opacity: 1, scale: 1, duration: 0.7, delay: 0.25, stagger: 0.04, ease: "power3.out" },
        ),
      onLeave: (cards) => gsap.to(cards, { opacity: 0, scale: 0.82, duration: 0.4, ease: "power2.in" }),
    });
    // Cards float while they move, so the page height is carried by the grid itself.
    gsap.fromTo(
      grid,
      { height: before },
      {
        height: after,
        duration: 1,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => {
          gsap.set(grid, { clearProps: "height" });
          ScrollTrigger.refresh();
        },
      },
    );
  };

  return (
    <div ref={ref}>
      <PageIntro eyebrow="Portfolio" title="Exploring My Design Portfolio" compact>
        <div className={styles.filters} role="group" aria-label="Filter projects">
          {groups.map((g, i) => (
            <Fragment key={g.id}>
              {i > 0 && <span aria-hidden="true">/</span>}
              <button type="button" aria-pressed={filter === g.id} onClick={() => choose(g.id)}>
                {g.label}
              </button>
            </Fragment>
          ))}
          <span className={styles.dot} data-filter-dot="" aria-hidden="true" />
        </div>
        <p className="visually-hidden" aria-live="polite">
          {shown.length} projects shown
        </p>
      </PageIntro>

      <ul className={styles.grid} data-grid="">
        {projects.map((p, i) => (
          <li key={p.slug} className={styles.card} data-card="" hidden={!shown.includes(p)}>
            <Link href={projectHref(p)} transitionTypes={opens(`project-${p.slug}`)}>
              <div data-tilt="">
                <div data-lean="">
                  {/* Grows into the cover of the project page. */}
                  <ViewTransition {...travels(`project-${p.slug}`)}>
                    <div className={styles.photo} data-photo="">
                      <div className={styles.drift} data-drift="">
                        <Image
                          src={p.cover.src}
                          alt={p.cover.alt}
                          fill
                          // Same as the project cover, so the photo is already loaded when it grows.
                          sizes="100vw"
                          preload={i < 2}
                        />
                      </div>
                    </div>
                  </ViewTransition>
                </div>
              </div>
              <div data-label="">
                <h2 className={styles.name}>{p.name}</h2>
                <p className={styles.kind}>{p.kind}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.cursor} data-cursor="" aria-hidden="true">
        View
      </div>
    </div>
  );
}
