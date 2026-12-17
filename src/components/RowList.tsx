"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { opening } from "@/lib/openings";
import { openingDelay } from "@/lib/page-change";
import { ArrowUpRight } from "./icons";
import styles from "./RowList.module.css";

type Row = {
  label: string;
  href: string;
  note?: string;
  /** Photo that opens beside the mouse, through this shape. */
  preview?: { image: StaticImageData; shape: string };
};

/** Ruled list of links. Rows without an href show as text. */
export function RowList({ rows }: { rows: readonly Row[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const items = gsap.utils.toArray<HTMLElement>("li", root);
      const mm = gsap.matchMedia();

      // Each rule draws itself and its row rises from behind it.
      const wait = openingDelay();
      mm.add(MOTION_OK, () => {
        gsap.set(items, { visibility: "visible" });
        items.forEach((item, i) => {
          gsap
            .timeline({
              delay: wait + Math.min(i, 4) * 0.09,
              scrollTrigger: { trigger: item, start: "top 96%", once: true },
            })
            .fromTo(
              item.querySelector("i"),
              { scaleX: 0 },
              { scaleX: 1, duration: 1.3, ease: "expo.out" },
              0,
            )
            .fromTo(
              item.querySelector("[data-rise]"),
              { y: 0, yPercent: 105, rotationX: -80 },
              {
                yPercent: 0,
                rotationX: 0,
                transformPerspective: 800,
                transformOrigin: "50% 100%",
                duration: 1.2,
                ease: "expo.out",
              },
              0.1,
            );
        });
      });

      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        const float = root.querySelector<HTMLElement>("[data-float]");
        if (!float) return;
        const photos = gsap.utils.toArray<HTMLElement>("[data-preview]", float);
        const follow = { duration: 0.6, ease: "power3.out" };
        const toX = gsap.quickTo(float, "x", follow);
        const toY = gsap.quickTo(float, "y", follow);
        const states = photos.map(() => ({ grow: 0, open: 0 }));
        const draw = (i: number) => {
          const { grow, open } = states[i];
          const shape = rows[i].preview!.shape;
          photos[i].style.clipPath = opening(
            shape,
            photos[i].offsetWidth,
            photos[i].offsetHeight,
          )(grow, open);
        };
        photos.forEach((_, i) => draw(i));

        let current = -1;
        let above = 0;
        const show = (next: number) => {
          if (next === current) return;
          current = next;
          photos.forEach((photo, i) => {
            const on = i === next;
            if (on) photo.style.zIndex = String((above += 1));
            gsap.to(states[i], {
              grow: on ? 1 : 0,
              open: on ? 1 : 0,
              duration: on ? 0.9 : 0.45,
              ease: on ? "power2.inOut" : "power2.out",
              overwrite: true,
              onUpdate: draw,
              onUpdateParams: [i],
            });
          });
        };
        const onMove = (e: PointerEvent) => {
          const x = e.clientX + 24;
          const y = e.clientY - float.offsetHeight / 2;
          // Open at the pointer instead of flying in from where it was last seen.
          if (current < 0) {
            toX(x, x);
            toY(y, y);
          }
          toX(x);
          toY(y);
          show(items.findIndex((item) => item.contains(e.target as Node)));
        };
        const hide = () => show(-1);
        const list = root.querySelector("ul")!;
        list.addEventListener("pointermove", onMove);
        list.addEventListener("pointerleave", hide);
        window.addEventListener("scroll", hide, { passive: true });
        return () => {
          list.removeEventListener("pointermove", onMove);
          list.removeEventListener("pointerleave", hide);
          window.removeEventListener("scroll", hide);
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={styles.root}>
      <ul className={styles.list}>
        {rows.map((r) => {
          const content = (
            <span className={styles.rise} data-rise="">
              <span>
                {r.label}
                {r.note && <small>{r.note}</small>}
              </span>
              {r.href && <ArrowUpRight />}
            </span>
          );
          return (
            <li key={r.label} data-reveal="">
              <i aria-hidden="true" />
              {!r.href ? (
                <div className={styles.row}>{content}</div>
              ) : r.href.startsWith("/") ? (
                <Link className={styles.row} href={r.href}>
                  {content}
                </Link>
              ) : (
                <a className={styles.row} href={r.href}>
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {rows.some((r) => r.preview) && (
        <div className={styles.float} data-float="" aria-hidden="true">
          {rows.map(
            (r) =>
              r.preview && (
                <div key={r.label} className={styles.preview} data-preview="">
                  <Image src={r.preview.image} alt="" fill sizes="26vw" />
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
}
