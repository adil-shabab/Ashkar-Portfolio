"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { layoutBox } from "@/lib/layout";
import { postHref, posts } from "@/lib/posts";
import { opens, travels } from "@/lib/shared-photo";
import styles from "./Insights.module.css";

/** How each card rests in the pile: turn in degrees, offset as a share of the screen. */
const pile = [
  { turn: -7, x: -0.03, y: 0.01 },
  { turn: 5, x: 0.035, y: -0.015 },
  { turn: -2, x: 0, y: 0.02 },
];

export function Insights() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const $ = (name: string) => root.querySelector<HTMLElement>(`[data-blog="${name}"]`)!;
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-blog="${name}"]`, root);
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const stage = $("stage");
        const title = $("title");
        const photos = all("photo");
        const W = () => stage.offsetWidth;
        const H = () => stage.offsetHeight;

        /** Title at its largest, centred on the screen. On phones it wraps, so it grows less. */
        const big = () => {
          const box = layoutBox(title, stage);
          const scale = Math.min((W() * 0.93) / box.w, (H() * 0.5) / box.h);
          return {
            scale,
            x: (W() - box.w * scale) / 2 - box.x,
            y: (H() - box.h * scale) / 2 - box.y,
          };
        };
        const inPile = (i: number) => {
          const box = layoutBox(photos[i], stage);
          return {
            scale: Math.min((W() * (W() > 900 ? 0.56 : 0.82)) / box.w, (H() * 0.62) / box.h),
            x: W() * (0.5 + pile[i].x) - (box.x + box.w / 2),
            y: H() * (0.5 + pile[i].y) - (box.y + box.h / 2),
          };
        };

        // The title's letters rise while its sheet is still sliding over the black screen.
        const split = SplitText.create(title, { type: "words,chars", mask: "words" });
        gsap.fromTo(
          split.chars,
          { yPercent: 115 },
          {
            yPercent: 0,
            ease: "power3.out",
            stagger: 0.04,
            duration: 0.6,
            scrollTrigger: { trigger: root, start: "top 62%", end: "top top", scrub: 0.5 },
          },
        );

        // Staggered items only get their start values in turn, so hide them all up front.
        // `y: 0` clears any offset left on the kept-alive page from the last visit.
        gsap.set(all("name"), { y: 0, yPercent: 110 });

        const tl = gsap.timeline({
          defaults: { ease: "none", immediateRender: false },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        // 1. Cards land on the pile one by one, over the title.
        photos.forEach((photo, i) => {
          const at = 0.1 + i * 0.62;
          tl.fromTo(
            photo,
            {
              x: () => inPile(i).x,
              y: () => inPile(i).y + H() * 1.15,
              scale: () => inPile(i).scale * 1.12,
              rotation: pile[i].turn * -3,
            },
            {
              y: () => inPile(i).y,
              scale: () => inPile(i).scale,
              rotation: pile[i].turn,
              duration: 0.75,
              ease: "power2.out",
              immediateRender: true,
            },
            at,
          );
          // Inside its frame each picture settles back as the card lands.
          tl.fromTo(
            photo.querySelector("img"),
            { scale: 1.3 },
            { scale: 1, duration: 1.1, ease: "power2.out", immediateRender: true },
            at,
          );
        });

        // 2. The pile is dealt out into the row, and the title takes its place above.
        const deal = { duration: 0.95, ease: "power3.inOut" };
        photos.forEach((photo, i) => {
          tl.fromTo(
            photo,
            {
              x: () => inPile(i).x,
              y: () => inPile(i).y,
              scale: () => inPile(i).scale,
              rotation: pile[i].turn,
            },
            { x: 0, y: 0, scale: 1, rotation: 0, ...deal },
            2.2 + (posts.length - 1 - i) * 0.07,
          );
        });
        tl.fromTo(
          title,
          { x: () => big().x, y: () => big().y, scale: () => big().scale },
          { x: 0, y: 0, scale: 1, ...deal, immediateRender: true },
          2.2,
        )
          .fromTo($("label"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: true }, 2.95)
          .fromTo(
            all("name"),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.4, stagger: 0.08, ease: "power3.out", immediateRender: true },
            2.9,
          )
          .to({}, { duration: 0.25 }, 3.5);

        return () => split.revert();
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={styles.track}>
      <div className={styles.stage} data-blog="stage">
        <p className={styles.label} data-blog="label">
          Blogs
        </p>
        <h2 className={styles.title} data-blog="title">
          Design Insights &amp; Trends
        </h2>
        <ul className={styles.row}>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={postHref(post)} transitionTypes={opens(`post-${post.slug}`)} className={styles.card}>
                <ViewTransition {...travels(`post-${post.slug}`)}>
                  <div className={styles.photo} data-blog="photo">
                    <Image
                      src={post.project.cover.src}
                      alt=""
                      fill
                      sizes="(max-width: 900px) 84vw, 60vw"
                    />
                  </div>
                </ViewTransition>
                <h3 className={styles.name}>
                  <span data-blog="name">{post.title}</span>
                </h3>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
