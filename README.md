# Askar K portfolio

Portfolio website for Askar K, brand designer and art director. Built with Next.js, GSAP and Lenis.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:3000. To try the final, faster version: `npm run build`, then `npm run start`.

## Where to change things

| What | File |
| --- | --- |
| Name, phone, email, Behance and Instagram links | `src/lib/site.ts` |
| Projects | `src/lib/projects.ts`, photos in `public/images/projects` |
| Services | `src/lib/services.ts` |
| Articles | `src/lib/posts.ts` |
| Jobs on the timeline | `src/lib/experience.ts` |
| Privacy text | `src/app/privacy/page.tsx` |
| Link preview pictures (1200 x 630) | `src/app/opengraph-image.jpg`, `public/images/share` |

The name also appears as a picture inside `src/app/opengraph-image.jpg`: replace it if the spelling changes.

## Put it online

1. Push this repository to GitHub.
2. On vercel.com choose "Add New Project" and pick the repository. No settings need changing.
3. Add the domain in the project's settings, then redeploy once so links and the sitemap use it.

On another host, set `NEXT_PUBLIC_SITE_URL` to the full address before building.

How every animation works, and why, is in `docs/PLAN.md`.
