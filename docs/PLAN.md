# Askar K portfolio: build plan

Design: Figma "Askar K — Brand Design Portfolio", page "02 / Finox edition" (desktop 1348, mobile 390, 16px margins).
Stack: Next.js, GSAP (ScrollTrigger, SplitText), Lenis.

1. **Setup (done):** tokens, type, logo, header, mobile menu, footer, smooth scroll, page transitions.
2. **Intro and hero (done):** logo opens into the page; "Hello" parts around the portrait on scroll, then lifts away as About Me slides over.
3. **About Me (done):** words light up with scroll; photo opens from the logo leaf shape; arrow draws itself; 150+ rolls like a counter.
4. **Featured work (done, third version):** the two photos arrive wrapped around a turning cylinder, like a can label, then unroll flat into the two cards. Nothing is added to the Figma design.
5. **Experience and "Have a project?" (done):** the logo dot rolls down the timeline while the year counts back; it jumps onto the dot of the "?" and grows into a full black screen. Jobs live in `src/lib/experience.ts` (reuse on Résumé).
6. **Blog and footer (done):** article cards land in a pile, then deal out into the row; the page lifts off the footer like a curtain while "Askar K" rises letter by letter. Articles live in `src/lib/posts.ts`.
7. **Portfolio page (done):** photos swing up to face you; filters make the cards travel to new places; the logo dot follows the mouse and opens into "View"; a clicked photo grows into its project. All projects live in `src/lib/projects.ts`.
8. **10 project pages (done):** the cover slides over the title and holds while the page covers it; the second photo opens through a shape from that brand (`src/lib/openings.ts`: heart, tree ring, heartbeat, water ring, E strokes, smile, diagonal, leaf, roll-on, arch); the next project opens through its own shape and, when clicked, grows into its page.
9. **Remaining pages (done):** services and articles share `CasePage` with the projects (data in `src/lib/services.ts` and `src/lib/posts.ts`, shapes in `openings.ts`); About opens with the name growing behind the portrait; Services cards are dealt from a pile; Blog cards unfold; project rows show a photo at the mouse. `Journey` is reused on About, Services and Résumé.
10. **Mobile, speed, testing (done); launch waits for hosting and Ashkar's answers.** AVIF images, smaller portrait on phones, first card photos load early, logo font no longer blocks photos. Link previews (`src/lib/share.ts`, `public/images/share`), sitemap, robots, Apple icon, search data on Home. All pages run in Safari at phone and desktop size. Not yet tried on a real phone.

Not building: Style guide, Changelog, Credits, 401. The Figma "Pages" screen is the mobile menu.

## Second pass: motion (2026-12-16)
1. **Page changes**: the next page opens out of the logo's dot where the link was clicked (`lib/page-change.ts`, `globals.css`). Entrances wait for it with `openingDelay()`. Only the clicked photo grows into the next page (`lib/shared-photo.ts`: `opens` on the link, `travels` on the photo).
2. **Text**: `RevealText` stands up out of its mask; with `leaves`, letters lift away at the top. `InkText` is the paragraph written by scrolling.
3. **Home joins**: Featured has one more screen of track, covered by Journey (`over`), while its photos lie back. Job rows flip in; the invitation panel grows to the edges.
4. **Inner pages**: Portfolio pairs open like a book and fall back at the top; project covers lean back under the text; list rows flip up.
5. **Feel**: photos lean with scroll speed (`lib/momentum.ts`), arrow links follow the mouse, the footer card comes forward.

## Conventions
- Name, links and contact details live in `src/lib/site.ts`.
- Import GSAP only from `src/lib/gsap.ts`; put every animation inside `gsap.matchMedia()` with `MOTION_OK`.
- Figma versions of the images are in `design/originals`.
- Photos come from Ashkar's `Archive.zip` (3x originals, kept out of Git), cut to the same crop as in Figma, 2.155 times larger. Covers are 2513px wide. `askar-portrait.webp` is still the Figma file: the zips have no version of it. "Asset 250" in that zip is empty (a desk flyer, not used). Crop boxes (asset number: left, top, right, bottom in the original):
  - `little-hearts-cover`: 278: 799, 79, 3313, 2073
  - `little-hearts-detail`: 277: 54, 55, 2494, 1667
  - `amidst-nature-cover`: 285: 992, 252, 3504, 2246
  - `amidst-nature-detail`: 283: 1483, 164, 2635, 2144
  - `pulse-of-life-cover`: 255: 270, 113, 2784, 2106
  - `pulse-of-life-detail`: 251: 275, 38, 1750, 1281
  - `orlyn-cover`: 261: 1349, 425, 3861, 2417
  - `orlyn-cover (plant layer)`: 258: -1897, -879, 617, 1115
  - `orlyn-detail`: 259: 283, 32, 2726, 1668
  - `entrust-designs-cover`: 262: 1016, 474, 3528, 2469
  - `entrust-designs-detail`: 265: 413, 170, 1887, 1413
  - `isaf-dental-studio-cover`: 287: 1596, 1054, 4108, 3047
  - `isaf-dental-studio-detail`: 286: 122, 127, 2660, 2107
  - `intech-cover`: 269: 2737, 568, 5250, 2562
  - `intech-detail`: 268: 348, 68, 1700, 1427
  - `emami-naturally-lovely-cover`: 273: 266, 164, 1913, 1362
  - `emami-naturally-lovely-detail`: 275: 618, 189, 1592, 1271
  - `fair-and-handsome-cover`: 270: 409, 54, 2088, 2034
  - `fair-and-handsome-detail`: 272: 692, 41, 1642, 1123
  - `vsh-hospital-cover`: 254: 1511, 223, 4024, 2216
  - `vsh-hospital-detail`: 289: 45, 63, 2585, 1331
  - `askar-at-desk`: 288: 389, 252, 2150, 2393
- Figma file: ask Adil for the link (kept out of this public repository). Desktop screens are nodes 13:3 (Home) to 13:32.
- Scroll scenes use a tall track with a `position: sticky` stage (see `Hero`), not GSAP pinning. Use `fromTo` with explicit start values in scrubbed timelines: Next keeps visited pages alive, so DOM values can be stale.
- The opening animation plays once per browser tab. To see it again, open a new tab.
- The first version of Featured work (fruit, splash, leaves) was dropped. Its AI images are no longer used: originals in `design/originals/extras`, web copies in `public/images/extras`.
- Featured work: each photo is 32 slices placed on a circle by `draw()`; `bend` goes from 1 (closed roll) to 0 (flat), then the real cards take over. Wide screens roll sideways, phones roll top to bottom.
- The Figma UI is fixed: scroll scenes may only move what is in the design, and must end on its exact layout.
- With `stagger` plus `invalidateOnRefresh`, set the start state first with `gsap.set`, or later items flash in early.
- Figma MCP allows about 20 reads a month on the Starter plan (used up 2026-12-16). All screens are captured in `design/screens` (89 MB, kept out of Git, on Adil's computer).
- Browser Back does not play the growing photo (React skips it); links do.
- Unknown project, service and article addresses show the 404 page with status 200, because pages are streamed. Next adds `noindex`, so search engines skip them; that is enough here.
- Twice in testing a page was seen already scrolled on first load (Portfolio on desktop, Services on phone). Not reproduced in 96 more loads with slowed processors; cause unknown.
- The public address comes from `site.url`: Vercel's production domain, or `NEXT_PUBLIC_SITE_URL` elsewhere.
- Before launch, settle with Ashkar: the Privacy page is labelled "Draft for review" as in the design; Behance and Instagram links; spelling of the name (also drawn in `src/app/opengraph-image.jpg`); job dates.
