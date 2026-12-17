import { gsap, ScrollTrigger } from "./gsap";

/** Most a photo leans, in degrees, however fast the page is scrolled. */
const MOST = 3.2;

/**
 * Photos lean with the speed of the scroll, as if they had weight, and straighten when it
 * stops. Call inside gsap.matchMedia(); returns the clean-up.
 */
export function leanWithScroll(photos: HTMLElement[], trigger: Element) {
  const clamp = gsap.utils.clamp(-MOST, MOST);
  const lean = photos.map((el) => gsap.quickTo(el, "skewY", { duration: 0.55, ease: "power3.out" }));
  const all = (to: number) => lean.forEach((fn, i) => fn(i % 2 ? -to : to));
  const st = ScrollTrigger.create({
    trigger,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => all(clamp(self.getVelocity() / -700)),
    onLeave: () => all(0),
    onLeaveBack: () => all(0),
  });
  const rest = () => all(0);
  ScrollTrigger.addEventListener("scrollEnd", rest);
  return () => {
    ScrollTrigger.removeEventListener("scrollEnd", rest);
    st.kill();
    gsap.set(photos, { skewY: 0 });
  };
}
