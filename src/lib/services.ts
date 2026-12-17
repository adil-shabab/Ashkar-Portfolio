import { projectBySlug } from "./projects";

/** Services, in the order they are shown and numbered. Each one is shown through a project. */
export const services = [
  {
    slug: "brand-identity",
    title: "Brand identity",
    project: projectBySlug("amidst-nature"),
    direction:
      "I start with where people will encounter the brand. A dental folder, a site sign and a business card each put different demands on a mark.",
    capabilities:
      "Concept sketches, primary and secondary marks, type and colour specifications, application mockups and a brand guide.",
  },
  {
    slug: "packaging",
    title: "Packaging",
    project: projectBySlug("little-hearts"),
    direction:
      "I map out the name, variant and essential product information on the actual pack shape. Then I check how the range reads together on a shelf.",
    capabilities:
      "Front and back panels, variant artwork, dieline layouts, product visualisations and production files.",
  },
  {
    slug: "art-direction",
    title: "Art direction",
    project: projectBySlug("pulse-of-life"),
    direction:
      "I build a campaign around one recognisable image and a short message. The first test is whether both survive the move from a poster to a bus.",
    capabilities:
      "Creative concepts, key visuals, layout direction, digital adaptations and large-format artwork.",
  },
];

export const serviceHref = (service: { slug: string }) => `/services/${service.slug}`;
