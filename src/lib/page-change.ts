/** When the last link to another page was clicked, in milliseconds since the page loaded. */
let clickedAt = -Infinity;

/**
 * Remembers where each link was clicked, so the next page can open out of that spot.
 * The numbers are read by the page transition in globals.css.
 */
export function trackClicks() {
  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element).closest?.("a");
    if (!link || link.origin !== location.origin || link.pathname === location.pathname) return;
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let { clientX: x, clientY: y } = e;
    // Pressed with the keyboard: start from the middle of the link.
    if (e.detail === 0) {
      const box = link.getBoundingClientRect();
      x = box.left + box.width / 2;
      y = box.top + box.height / 2;
    }
    const { innerWidth: w, innerHeight: h } = window;
    const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    const { style } = document.documentElement;
    style.setProperty("--open-x", `${Math.round(x)}px`);
    style.setProperty("--open-y", `${Math.round(y)}px`);
    style.setProperty("--open-r", `${Math.ceil(reach) + 8}px`);
    style.setProperty("--left-at", `${Math.round(window.scrollY + h / 2)}px`);
    clickedAt = performance.now();
  };
  // Capture: before the router takes the click.
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/** Seconds an entrance should wait so it is not missed behind the opening page. */
export function openingDelay() {
  return performance.now() - clickedAt < 1500 ? 0.42 : 0;
}
