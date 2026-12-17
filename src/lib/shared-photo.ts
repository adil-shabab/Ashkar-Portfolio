/**
 * A clicked photo grows into the cover of the page it opens. Both photos carry the same
 * name, and the link says which name is travelling, so its neighbours stay where they are
 * even when they appear on both pages.
 */
export const opens = (name: string) => ["project", name];

/** Props for the <ViewTransition> around either photo. */
export const travels = (name: string) => ({
  name,
  share: { [name]: "project-photo", default: "none" },
  default: "none",
});
