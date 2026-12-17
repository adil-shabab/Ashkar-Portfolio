import type { StaticImageData } from "next/image";
import littleHeartsCover from "../../public/images/projects/little-hearts-cover.webp";
import littleHeartsDetail from "../../public/images/projects/little-hearts-detail.webp";
import amidstNatureCover from "../../public/images/projects/amidst-nature-cover.webp";
import amidstNatureDetail from "../../public/images/projects/amidst-nature-detail.webp";
import pulseOfLifeCover from "../../public/images/projects/pulse-of-life-cover.webp";
import pulseOfLifeDetail from "../../public/images/projects/pulse-of-life-detail.webp";
import orlynCover from "../../public/images/projects/orlyn-cover.webp";
import orlynDetail from "../../public/images/projects/orlyn-detail.webp";
import entrustDesignsCover from "../../public/images/projects/entrust-designs-cover.webp";
import entrustDesignsDetail from "../../public/images/projects/entrust-designs-detail.webp";
import isafDentalStudioCover from "../../public/images/projects/isaf-dental-studio-cover.webp";
import isafDentalStudioDetail from "../../public/images/projects/isaf-dental-studio-detail.webp";
import intechCover from "../../public/images/projects/intech-cover.webp";
import intechDetail from "../../public/images/projects/intech-detail.webp";
import emamiNaturallyLovelyCover from "../../public/images/projects/emami-naturally-lovely-cover.webp";
import emamiNaturallyLovelyDetail from "../../public/images/projects/emami-naturally-lovely-detail.webp";
import fairAndHandsomeCover from "../../public/images/projects/fair-and-handsome-cover.webp";
import fairAndHandsomeDetail from "../../public/images/projects/fair-and-handsome-detail.webp";
import vshHospitalCover from "../../public/images/projects/vsh-hospital-cover.webp";
import vshHospitalDetail from "../../public/images/projects/vsh-hospital-detail.webp";

export type Group = "identity" | "packaging" | "campaigns";

/** Filters on the Portfolio page. */
export const groups: readonly { id: Group | "all"; label: string }[] = [
  { id: "all", label: "All work" },
  { id: "identity", label: "Identity" },
  { id: "packaging", label: "Packaging" },
  { id: "campaigns", label: "Campaigns" },
];

export type Project = {
  slug: string;
  name: string;
  kind: string;
  groups: readonly Group[];
  /** Small line above the title: sector, then type of work. */
  labels: readonly [string, string];
  overview: string;
  application: string;
  cover: { src: StaticImageData; alt: string };
  detail: { src: StaticImageData; alt: string };
};

/** All work, in the order it is shown. "Next project" follows the same order. */
export const projects: readonly Project[] = [
  {
    slug: "little-hearts",
    name: "Little Hearts",
    kind: "Packaging",
    groups: ["packaging"],
    labels: ["Fruit drinks", "Packaging"],
    overview: "A green wordmark holds the range together. Fruit illustrations and a different colour for each flavour help shoppers tell the cans apart.",
    application: "I kept the name high on the can so it stays visible when a shelf rail covers the bottom. The fruit pattern carries around the curved surface.",
    cover: { src: littleHeartsCover, alt: "Two Little Hearts fruit drink cans, orange and strawberry" },
    detail: { src: littleHeartsDetail, alt: "Rows of Little Hearts cans in four flavours on a green background" },
  },
  {
    slug: "amidst-nature",
    name: "Amidst Nature",
    kind: "Brand identity",
    groups: ["identity"],
    labels: ["Real estate", "Brand identity"],
    overview: "A square mark borrows its uneven lines from tree rings. Forest green and warm gold carry the idea from the entrance to the smallest guest items.",
    application: "A door hanger gives the symbol a small, vertical canvas. On the tote, the same curves expand past the edges to become a pattern.",
    cover: { src: amidstNatureCover, alt: "Green Amidst Nature door hanger on a wooden door" },
    detail: { src: amidstNatureDetail, alt: "Person carrying a canvas tote printed with the Amidst Nature mark" },
  },
  {
    slug: "pulse-of-life",
    name: "Pulse of Life",
    kind: "Art direction",
    groups: ["campaigns"],
    labels: ["VSH Hospital", "Art direction"],
    overview: "For World Heart Day, I paired a raised fist with the outline of a heart. The red lettering makes the campaign easy to spot across a hospital lobby.",
    application: "The symbol moves between a freestanding sign, a photo backdrop and printed material. A short, stacked title keeps the words together at each scale.",
    cover: { src: pulseOfLifeCover, alt: "Pulse of Life photo standee in a hospital lobby" },
    detail: { src: pulseOfLifeDetail, alt: "Hospital team beside an illuminated Pulse of Life sign" },
  },
  {
    slug: "orlyn",
    name: "Orlyn",
    kind: "Identity & packaging",
    groups: ["identity", "packaging"],
    labels: ["Oral rehydration", "Identity & packaging"],
    overview: "The opening letter becomes a ring of water. A turquoise palette connects the product packs, the pharmacy display and the team uniform.",
    application: "A large O works on a shirt, while the full wordmark spans the retail display. Lemon illustrations give the shelf a second point of recognition.",
    cover: { src: orlynCover, alt: "Orlyn team uniform: white polo shirt and turquoise cap with the O mark" },
    detail: { src: orlynDetail, alt: "Orlyn ORS packs in a branded pharmacy counter display" },
  },
  {
    slug: "entrust-designs",
    name: "Entrust Designs",
    kind: "Brand identity",
    groups: ["identity"],
    labels: ["Interior design", "Brand identity"],
    overview: "A gold monogram sits against deep navy. Its horizontal strokes suggest the layers of a floor plan and echo the initial of the studio name.",
    application: "The navy face of the business card gives the mark room. The reverse uses a lighter ground and a simple grid for the contact details.",
    cover: { src: entrustDesignsCover, alt: "Navy and cream Entrust Designs business cards" },
    detail: { src: entrustDesignsDetail, alt: "Entrust Designs letterhead, envelope and folder" },
  },
  {
    slug: "isaf-dental-studio",
    name: "Isaf Dental Studio",
    kind: "Brand identity",
    groups: ["identity"],
    labels: ["Healthcare", "Brand identity"],
    overview: "A pink smile interrupts the blue lettering. The curve gives a clinical identity a friendly expression without relying on a tooth illustration.",
    application: "On a folder the blue fills the whole surface. On a letterhead it recedes to the margin, leaving space for patient information.",
    cover: { src: isafDentalStudioCover, alt: "Hand holding a blue Isaf Dental Studio card with a pink smile" },
    detail: { src: isafDentalStudioDetail, alt: "Isaf Dental Studio letterhead, folder and pen" },
  },
  {
    slug: "intech",
    name: "Intech",
    kind: "Brand identity",
    groups: ["identity"],
    labels: ["Interior design", "Brand identity"],
    overview: "Angular cuts connect the letters of the wordmark. Orange gives the identity a clear point of recognition on white stationery and charcoal fabric.",
    application: "The diagonal in the lettering extends into a graphic strip. It gives a folder or envelope a recognisable edge even when the logo is small.",
    cover: { src: intechCover, alt: "Orange Intech logo embroidered on a charcoal suit" },
    detail: { src: intechDetail, alt: "Intech letterhead and orange envelope" },
  },
  {
    slug: "emami-naturally-lovely",
    name: "Emami Naturally Lovely",
    kind: "Packaging concept",
    groups: ["packaging"],
    labels: ["Personal care", "Packaging concept"],
    overview: "Soft green and botanical illustrations connect a family of skin care products. The dark lettering sits on the lightest part of each pack.",
    application: "The pump bottle has room for a tall composition. On a tube, the illustration shifts towards the base to preserve the space around the name.",
    cover: { src: emamiNaturallyLovelyCover, alt: "Emami Naturally Lovely shampoo, conditioner and hair mask in green packs" },
    detail: { src: emamiNaturallyLovelyDetail, alt: "Emami Naturally Lovely green tube leaning on a stone" },
  },
  {
    slug: "fair-and-handsome",
    name: "Fair & Handsome",
    kind: "Packaging concept",
    groups: ["packaging"],
    labels: ["Personal care", "Packaging concept"],
    overview: "A dark backdrop and a narrow band of light bring out the curved cap of the roll-on. Red and blue distinguish the variants.",
    application: "The product sits against textured stone and fabric. A restricted palette keeps attention on the silhouette and the lettering.",
    cover: { src: fairAndHandsomeCover, alt: "Silver and red Fair and Handsome roll-ons against a dark backdrop" },
    detail: { src: fairAndHandsomeDetail, alt: "Blue Fair and Handsome roll-on standing on a stone block" },
  },
  {
    slug: "vsh-hospital",
    name: "VSH Hospital",
    kind: "Art direction",
    groups: ["campaigns"],
    labels: ["Dr. Shiva Rajkumar campaign", "Art direction"],
    overview: "A recognisable portrait, a red sweep and the hospital mark connect the campaign across the entrance, vehicles and printed materials.",
    application: "The entrance arch frames the route into the hospital. On a moving bus, the same elements stretch along the side so the name reads from the road.",
    cover: { src: vshHospitalCover, alt: "VSH Hospital campaign arch at the entrance" },
    detail: { src: vshHospitalDetail, alt: "City bus wrapped in the VSH Hospital campaign" },
  },
];

export const projectHref = (p: Project) => `/portfolio/${p.slug}`;

export function projectBySlug(slug: string): Project {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
}
