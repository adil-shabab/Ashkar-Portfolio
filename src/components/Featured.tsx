"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { setImmersive } from "@/lib/immersive";
import { layoutBox } from "@/lib/layout";
import { projectHref, projects as allProjects } from "@/lib/projects";
import { opens, travels } from "@/lib/shared-photo";
import { ArrowLink } from "./ArrowLink";
import styles from "./Featured.module.css";

/** The first two projects: Little Hearts, then Amidst Nature. */
const projects = allProjects.slice(0, 2);

const SIZES = "(max-width: 900px) 100vw, 54vw";

/** Each photo is cut into this many slices so it can bend. */
const SLICES = 32;
const slices = Array.from({ length: SLICES }, (_, i) => i);

const TAU = Math.PI * 2;
const DEG = 180 / Math.PI;

export function Featured() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-work="${name}"]`, root);
      const $ = (name: string) => all(name)[0];
      const mm = gsap.matchMedia();

      // Side by side the photos wrap around an upright roll; stacked on phones, around a lying one.
      mm.add(
        { wide: `${MOTION_OK} and (min-width: 901px)`, narrow: `${MOTION_OK} and (max-width: 900px)` },
        (context) => {
          const upright = !!context.conditions?.wide;
          const stage = $("stage");
          const roll = $("roll");
          const photos = all("photo");
          const pieces = all("slice").map((el) => ({
            el,
            front: el.children[0] as HTMLElement,
            back: el.children[1] as HTMLElement,
            picture: el.children[0].children[0] as HTMLElement,
            shades: [...el.querySelectorAll<HTMLElement>("[data-shade]")],
            /** Distance from the middle of the sheet, along the direction it rolls in. */
            at: 0,
          }));

          /** Length of the sheet that is rolled up, with one gap where its two ends meet. */
          let around = 1;
          /** How far the middle of the photos sits above the middle of the screen. */
          let above = 0;

          /** Lays every slice exactly over its part of the real photo. */
          const measure = () => {
            const boxes = photos.map((el) => layoutBox(el, stage));
            const [a, b] = boxes;
            const start = upright ? a.x : a.y;
            const end = upright ? b.x + b.w : b.y + b.h;
            const gap = upright ? b.x - a.x - a.w : b.y - a.y - a.h;
            const middle = (start + end) / 2;
            around = end - start + gap;
            above = stage.offsetHeight / 2 - (a.y + b.y + b.h) / 2;
            const depth = around / TAU;
            gsap.set(roll, {
              transformOrigin: upright
                ? `${middle}px ${a.y + a.h / 2}px ${-depth}px`
                : `${a.x + a.w / 2}px ${middle}px ${-depth}px`,
            });
            gsap.set($("view"), {
              perspective: Math.max(stage.offsetWidth, stage.offsetHeight) * 1.25,
              perspectiveOrigin: "50% 50%",
            });
            pieces.forEach((piece, n) => {
              const { x, y, w, h } = boxes[Math.floor(n / SLICES)];
              const i = n % SLICES;
              const size = (upright ? w : h) / SLICES;
              piece.at = (upright ? x : y) + (i + 0.5) * size - middle;
              // Each slice reaches a little over the next one, so no line shows between them.
              const long = size + (i < SLICES - 1 ? 2 : 0);
              Object.assign(piece.el.style, {
                left: `${upright ? x + i * size : x}px`,
                top: `${upright ? y : y + i * size}px`,
                width: `${upright ? long : w}px`,
                height: `${upright ? h : long}px`,
                transformOrigin: upright ? `${size / 2}px 50%` : `50% ${size / 2}px`,
              });
              Object.assign(piece.picture.style, {
                left: `${upright ? -i * size : 0}px`,
                top: `${upright ? 0 : -i * size}px`,
                width: `${w}px`,
                height: `${h}px`,
              });
              const [first, last] = [i === 0, i === SLICES - 1];
              const r = "var(--radius)";
              piece.front.style.borderRadius = upright
                ? `${first ? r : 0} ${last ? r : 0} ${last ? r : 0} ${first ? r : 0}`
                : `${first ? r : 0} ${first ? r : 0} ${last ? r : 0} ${last ? r : 0}`;
            });
          };

          /** `bend`: 1 is a closed roll, 0 is flat. `spin`: turns around its own axis. */
          const pose = { bend: 1, spin: -1.5, tip: 0, lean: 0, scale: 1, centred: 1 };
          let flat: boolean | null = null;

          const draw = () => {
            const nowFlat = Math.abs(pose.bend) < 0.0005;
            if (nowFlat !== flat) {
              // Once flat, the real cards take over: sharp, and ready to be clicked.
              flat = nowFlat;
              gsap.set(roll, { autoAlpha: flat ? 0 : 1 });
              gsap.set(photos, { opacity: flat ? 1 : 0 });
              gsap.set($("layout"), { pointerEvents: flat ? "auto" : "none" });
            }
            if (flat) return;

            const radius = around / (TAU * pose.bend);
            const shadow = Math.min(1, Math.abs(pose.bend) * 3);
            for (const { el, front, back, shades, at } of pieces) {
              const angle = at / radius + pose.spin * TAU;
              const across = radius * Math.sin(angle) - at;
              const depth = radius * (Math.cos(angle) - 1);
              el.style.transform = upright
                ? `translate3d(${across.toFixed(2)}px, 0, ${depth.toFixed(2)}px) rotateY(${(angle * DEG).toFixed(3)}deg)`
                : `translate3d(0, ${across.toFixed(2)}px, ${depth.toFixed(2)}px) rotateX(${(-angle * DEG).toFixed(3)}deg)`;
              // Only draw the side that can be seen; near the edge, both.
              const facing = Math.cos(angle);
              front.style.display = facing > -0.5 ? "" : "none";
              back.style.display = facing < 0.5 ? "" : "none";
              // Light falls from the upper left; the inside of the roll stays dimmer.
              const lit = Math.cos(angle + 0.45);
              shades[0].style.opacity = (Math.max(0, 1 - lit) * 0.4 * shadow).toFixed(2);
              shades[1].style.opacity = ((0.27 + 0.15 * lit) * shadow).toFixed(2);
            }
            gsap.set(
              roll,
              upright
                ? { rotationX: pose.tip, rotationZ: pose.lean, scale: pose.scale, y: above * pose.centred }
                : { rotationY: pose.tip, rotationZ: pose.lean, scale: pose.scale, y: above * pose.centred },
            );
          };

          // The explicit y clears what an earlier visit to the page may have left behind.
          gsap.set(all("after"), { yPercent: 150, y: 0 });
          measure();

          // One unit is one screen of scrolling: the first while the section arrives, the rest while it holds.
          const tl = gsap.timeline({
            defaults: { ease: "none", immediateRender: false },
            onUpdate: draw,
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              // The last screen of the track is covered by the next section.
              end: "bottom bottom+=100%",
              scrub: 0.8,
              onRefresh: () => {
                measure();
                flat = null;
                draw();
              },
            },
          });

          tl.fromTo(pose, { spin: -1.7 }, { spin: 0, duration: 2.35, ease: "sine.out" }, 0)
            // It comes up leaning, like a can in someone's hand, and straightens as it opens.
            .fromTo(pose, { lean: upright ? 24 : 14 }, { lean: upright ? -11 : -9, duration: 1.5, ease: "sine.inOut" }, 0)
            .fromTo(pose, { lean: upright ? -11 : -9 }, { lean: 0, duration: 1.05, ease: "sine.inOut" }, 1.5)
            .fromTo(pose, { tip: -30 }, { tip: 17, duration: 1.6, ease: "sine.inOut" }, 0)
            .fromTo(pose, { tip: 17 }, { tip: 0, duration: 1, ease: "sine.inOut" }, 1.6)
            .fromTo(pose, { scale: 0.66 }, { scale: 0.94, duration: 1.3, ease: "sine.out" }, 0)
            .fromTo(pose, { scale: 0.94 }, { scale: 1, duration: 0.9, ease: "sine.inOut" }, 1.7)
            .fromTo(pose, { centred: 1 }, { centred: 0, duration: 1, ease: "sine.inOut" }, 1.75)
            // The sheet unrolls, swings a touch past flat, and settles.
            .fromTo(pose, { bend: 1 }, { bend: -0.04, duration: 1.15, ease: "power2.inOut" }, 1.75)
            .fromTo(pose, { bend: -0.04 }, { bend: 0, duration: 0.3, ease: "sine.inOut" }, 2.9)
            .fromTo(
              all("after"),
              { yPercent: 150, y: 0 },
              { yPercent: 0, y: 0, duration: 0.4, stagger: 0.07, ease: "power3.out" },
              2.8,
            )
            .to({}, { duration: 0.2 }, 3.2);

          // The next section slides up over the photos, and they fall back flat behind it.
          gsap.fromTo(
            $("floor"),
            { rotationX: 0, scale: 1, yPercent: 0 },
            {
              rotationX: 27,
              scale: 0.84,
              yPercent: -27,
              transformPerspective: 1500,
              transformOrigin: "50% 100%",
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: root,
                start: "bottom bottom+=100%",
                end: "bottom bottom",
                scrub: 0.5,
              },
            },
          );

          // No menu over the photos while they move.
          const hold = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top 30%",
              end: "bottom bottom+=100%",
              onToggle: ({ isActive }) => setImmersive(isActive),
            },
          });

          // With the keyboard, go straight to where the cards are laid out.
          const layout = $("layout");
          const onFocus = (e: FocusEvent) => {
            const end = tl.scrollTrigger!.end;
            if ((e.target as HTMLElement).matches(":focus-visible") && window.scrollY < end) {
              window.scrollTo(0, end);
            }
          };
          layout.addEventListener("focusin", onFocus);

          draw();

          return () => {
            layout.removeEventListener("focusin", onFocus);
            hold.kill();
            setImmersive(false);
            gsap.set(photos, { clearProps: "opacity" });
            gsap.set([layout, roll], { clearProps: "all" });
          };
        },
      );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={styles.track} aria-label="Featured work">
      <div className={styles.stage} data-work="stage">
        <div className={styles.floor} data-work="floor">
          <div className={styles.layout} data-work="layout">
            <div className={styles.row}>
              {projects.map((p) => (
                <Link
                  key={p.slug}
                  href={projectHref(p)}
                  transitionTypes={opens(`project-${p.slug}`)}
                  className={styles.card}
                >
                  {/* Grows into the cover of the project page. */}
                  <ViewTransition {...travels(`project-${p.slug}`)}>
                    <div className={styles.photo} data-work="photo">
                      <Image src={p.cover.src} alt={p.cover.alt} fill sizes={SIZES} />
                    </div>
                  </ViewTransition>
                  <h3 className={styles.caption}>
                    <span data-work="after">
                      {p.name} — {p.kind}
                    </span>
                  </h3>
                </Link>
              ))}
            </div>
            <div className={styles.more}>
              <div data-work="after">
                <ArrowLink href="/portfolio">View portfolio</ArrowLink>
              </div>
            </div>
          </div>
        </div>

        {/* The same two photos in slices, only there while they are rolled up. */}
        <div className={styles.view} data-work="view" aria-hidden="true">
          <div className={styles.roll} data-work="roll">
            {projects.map((p) =>
              slices.map((i) => (
                <div key={`${p.slug}-${i}`} className={styles.slice} data-work="slice">
                  <div className={styles.front}>
                    <div className={styles.picture}>
                      <Image
                        src={p.cover.src}
                        alt=""
                        fill
                        sizes={SIZES}
                        loading="eager"
                        fetchPriority="low"
                      />
                    </div>
                    <div className={styles.shade} data-shade="" />
                  </div>
                  <div className={styles.back}>
                    <div className={styles.shade} data-shade="" />
                  </div>
                </div>
              )),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
