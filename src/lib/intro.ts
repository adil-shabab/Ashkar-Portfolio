/** Shared between the opening animation, the inline script in the layout and the hero. */
const REVEAL = "intro:reveal";

/**
 * Runs before first paint. Marks the document so CSS can show the opening
 * animation: only on the home page, once per tab, and never with reduced motion.
 */
export const introScript = `try{if(location.pathname==="/"&&!sessionStorage.getItem("intro")&&matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.dataset.intro=""}catch(e){}`;

export const isIntroPlaying = () => "intro" in document.documentElement.dataset;

export function revealPage() {
  window.dispatchEvent(new Event(REVEAL));
}

/** Calls back when the page starts to show: right away if no opening animation is playing. */
export function onPageReveal(callback: () => void) {
  if (!isIntroPlaying()) {
    callback();
    return () => {};
  }
  window.addEventListener(REVEAL, callback, { once: true });
  return () => window.removeEventListener(REVEAL, callback);
}
