/** Single source for the name, links and contact details used across the site. */
export const site = {
  /**
   * The public address. On Vercel it follows the project's own domain; anywhere else set
   * NEXT_PUBLIC_SITE_URL, for example https://example.com
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  name: "Askar",
  fullName: "Askar K",
  role: "Brand Designer",
  description:
    "Askar K is a brand designer and art director in Bangalore, designing brand identities, packaging and campaigns for businesses across India and the UAE.",
  phone: { label: "+91 98473 49358", href: "tel:+919847349358" },
  email: {
    label: "ashkarthalappuzha@gmail.com",
    href: "mailto:ashkarthalappuzha@gmail.com",
  },
  /** Leave `href` empty until the real profile URL is known: it then shows as plain text. */
  social: [
    { label: "Behance", href: "" },
    { label: "Instagram", href: "" },
  ],
} as const;

export const navLinks = [
  { label: "About Me", href: "/about" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
] as const;

/** Items inside the desktop "Pages" dropdown. */
export const moreLinks = [
  { label: "Résumé", href: "/resume" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
] as const;

export const menuLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
  { label: "Résumé", href: "/resume" },
  { label: "Privacy", href: "/privacy" },
] as const;
