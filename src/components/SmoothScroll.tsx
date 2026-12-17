"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { trackClicks } from "@/lib/page-change";

let lenis: Lenis | null = null;

/** Freeze or release page scrolling, e.g. while the mobile menu is open. */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle("is-locked", locked);
}

/** Runs Lenis on GSAP's clock so scroll position and scrubbed animations never drift apart. */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const instance = new Lenis({
        lerp: 0.1,
        anchors: true,
        stopInertiaOnNavigate: true,
      });
      lenis = instance;

      const tick = (time: number) => instance.raf(time * 1000);
      instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        instance.destroy();
        lenis = null;
      };
    });
    return () => mm.revert();
  }, []);

  useEffect(trackClicks, []);

  // Pages differ in height, so trigger positions must be re-measured after navigation.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
