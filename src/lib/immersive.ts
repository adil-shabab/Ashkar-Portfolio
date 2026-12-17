/** Keeps the site header out of the picture while a scene fills the screen (see Header.module.css). */
export function setImmersive(on: boolean) {
  document.documentElement.toggleAttribute("data-immersive", on);
}
