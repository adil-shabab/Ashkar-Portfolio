import { projectBySlug } from "./projects";

/** Blog articles, in the order they are shown. Each one is about a project and uses its photos. */
export const posts = [
  {
    slug: "one-mark-two-scales",
    title: "One mark, two scales",
    topic: "Identity",
    project: projectBySlug("amidst-nature"),
    observation:
      "The symbol on the Amidst Nature door hanger fits inside a small gold square. From a few steps away, the square is the first thing you see. Up close, the lines inside it look like rings in a tree.",
    practice:
      "The tote uses the same lines differently. Enlarging one part of the mark lets the curves run beyond the fabric. Try covering the wordmark on both pieces. The rhythm of the lines still connects them.",
  },
  {
    slug: "reading-a-shelf",
    title: "Reading a shelf",
    topic: "Packaging",
    project: projectBySlug("little-hearts"),
    observation:
      "Line up the Little Hearts cans and look at them from across the room. The green lettering repeats in the same position. Move closer and the fruit and colour start to separate the flavours.",
    practice:
      "A useful check is to print the fronts at actual size and wrap them around cylinders. A word that fits comfortably on a flat file can disappear around a curve. Check the first and last letters from the same viewing position.",
  },
  {
    slug: "designing-for-a-lobby",
    title: "Designing for a lobby",
    topic: "Campaigns",
    project: projectBySlug("pulse-of-life"),
    observation:
      "A hospital lobby is full of competing signs. For Pulse of Life, the heart outline and raised fist give visitors a shape to recognise before they reach the event.",
    practice:
      "The photo backdrop has a second audience. Someone looking at a cropped phone photo still needs to recognise the campaign. Place people in front of the layout and check which words remain visible.",
  },
];

export const postHref = (post: { slug: string }) => `/blog/${post.slug}`;
