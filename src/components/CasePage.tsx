"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { focus, opening } from "@/lib/openings";
import { projectHref, type Project } from "@/lib/projects";
import { opens, travels } from "@/lib/shared-photo";
import { ArrowUpRight } from "./icons";
import styles from "./CasePage.module.css";
import { InkText } from "./InkText";
import { RevealText } from "./RevealText";

type Photo = { src: StaticImageData; alt: string };

type Props = {
  /** Small line above the title. */
  labels: readonly string[];
  title: string;
  /** `name` pairs the cover with the photo that was clicked to get here. */
  cover: Photo & { name: string };
  detail: Photo & { shape: string };
  /** Before and after the detail photo. */
  sections: readonly [Section, Section];
  /** The closing row, whose photo grows into the project it opens. */
  link: { label: string; project: Project };
};
type Section = { heading: string; text: string };

/** One template for projects, services and articles. */
export function CasePage({ labels, title, cover, detail, sections, link }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const $ = (name: string) => root.querySelector<HTMLElement>(`[data-case="${name}"]`)!;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // Title hangs back, so the cover slides up over it.
        gsap.fromTo(
          $("heading"),
          { y: 0, scale: 1 },
          {
            y: () => $("header").offsetHeight * 0.55,
            scale: 0.9,
            ease: "none",
            scrollTrigger: {
              trigger: $("cover"),
              start: () => `top ${$("header").offsetHeight}px`,
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
        gsap.fromTo(
          $("cover-photo"),
          { scale: 1.12 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "+=90%", scrub: true },
          },
        );
        // The cover holds still and sinks back while the page slides over it.
        gsap.fromTo(
          $("cover"),
          { scale: 1, rotationX: 0 },
          {
            scale: 0.88,
            rotationX: 16,
            transformPerspective: 1400,
            transformOrigin: "50% 100%",
            ease: "none",
            scrollTrigger: { trigger: $("sheet"), start: "clamp(top 75%)", end: "top top", scrub: true },
          },
        );

        // Both photos open through a shape from the brand they belong to.
        const openPhoto = (
          name: string,
          slug: string,
          scroll: ScrollTrigger.Vars,
          from = { scale: 1.35, origin: "50% 50%" },
        ) => {
          const frame = $(name);
          const state = { grow: 0, open: 0 };
          let clip = opening(slug, frame.offsetWidth, frame.offsetHeight);
          const draw = () => {
            frame.style.clipPath = clip(state.grow, state.open);
          };
          draw();
          gsap
            .timeline({
              defaults: { ease: "none" },
              onUpdate: draw,
              scrollTrigger: {
                scrub: 0.5,
                onRefresh: () => {
                  clip = opening(slug, frame.offsetWidth, frame.offsetHeight);
                  draw();
                },
                ...scroll,
              },
            })
            .fromTo(state, { grow: 0 }, { grow: 1, duration: 0.38, ease: "power2.out" }, 0)
            .fromTo(state, { open: 0 }, { open: 1, duration: 0.5, ease: "power1.inOut" }, 0.42)
            .fromTo(
              $(`${name}-photo`),
              { scale: from.scale, transformOrigin: from.origin },
              { scale: 1, duration: 0.92 },
              0,
            )
            .to({}, { duration: 0.08 });
          return () => {
            frame.style.clipPath = "";
          };
        };
        const closeDetail = openPhoto(
          "detail",
          detail.shape,
          {
            trigger: $("detail-track"),
            start: "top 75%",
            // The moment the held photo is let go again.
            end: () => `bottom center+=${$("detail").offsetHeight / 2}px`,
            invalidateOnRefresh: true,
          },
          focus[detail.shape],
        );
        // The footer is uncovered after this, so the photo is whole before the page lifts.
        const closeNext = openPhoto("next", link.project.slug, {
          trigger: $("next-track"),
          start: "top 70%",
          end: "bottom bottom",
        });

        return () => {
          closeDetail();
          closeNext();
        };
      });
    },
    { scope: ref },
  );

  return (
    <article ref={ref}>
      <header className={styles.header} data-case="header">
        <div data-case="heading">
          <p className={styles.labels}>
            {labels.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
          <RevealText as="h1" className={styles.title}>
            {title}
          </RevealText>
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.coverStage}>
          {/* Continues the photo that was clicked on the previous page. */}
          <ViewTransition {...travels(cover.name)}>
            <div className={styles.cover} data-case="cover">
              <div className={styles.photo} data-case="cover-photo">
                <Image src={cover.src} alt={cover.alt} fill sizes="100vw" preload />
              </div>
            </div>
          </ViewTransition>
        </div>

        <div className={styles.sheet} data-case="sheet">
          <section className={styles.text}>
            <RevealText as="h2">{sections[0].heading}</RevealText>
            <InkText>{sections[0].text}</InkText>
          </section>

          <div className={styles.detailTrack} data-case="detail-track">
            <div className={styles.detail} data-case="detail">
              <div className={styles.photo} data-case="detail-photo">
                <Image
                  src={detail.src}
                  alt={detail.alt}
                  fill
                  sizes="(max-width: 900px) 100vw, 65vw"
                />
              </div>
            </div>
          </div>

          <section className={styles.text}>
            <RevealText as="h2">{sections[1].heading}</RevealText>
            <InkText>{sections[1].text}</InkText>
          </section>
        </div>
      </div>

      <div className={styles.nextTrack} data-case="next-track">
        <Link href={projectHref(link.project)} transitionTypes={opens(`project-${link.project.slug}`)} className={styles.next}>
          <span className={styles.nextRow}>
            <span>
                {link.label} • {link.project.name}
              </span>
            <ArrowUpRight />
          </span>
          {/* Grows into the cover of that project. */}
          <ViewTransition {...travels(`project-${link.project.slug}`)}>
            <div className={styles.nextPhoto} data-case="next">
              <div className={styles.photo} data-case="next-photo">
                <Image src={link.project.cover.src} alt="" fill sizes="100vw" />
              </div>
            </div>
          </ViewTransition>
        </Link>
      </div>
    </article>
  );
}
