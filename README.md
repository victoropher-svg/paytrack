# PayTrack

A marketing site for a money tracker that shows one honest number: what's safe to spend.

**PayTrack is a concept.** The company, the figures and the people are made up, and nothing here collects data. The site says so too, on `/concept`.

![The PayTrack home page: a woman holding a phone that shows ₦184,500 safe to spend](docs/home.webp)

## What to look at

| Part                                                         | Built with                     | Start reading at                                                                                               |
| ------------------------------------------------------------ | ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Pages, caching, metadata                                     | Next.js App Router, TypeScript | [`app/(site)`](<app/(site)>)                                                                                   |
| A pinned story that counts ₦310,000 down to ₦184,500         | GSAP ScrollTrigger             | [`scroll-story.tsx`](components/sections/scroll-story.tsx)                                                     |
| A brand mark you can spin, with a coin that changes currency | Three.js                       | [`brand-object.tsx`](components/brand-object/brand-object.tsx), [`scene.ts`](components/brand-object/scene.ts) |
| The curtain between pages                                    | Framer Motion                  | [`page-transition.tsx`](components/transitions/page-transition.tsx)                                            |
| Landing pages from reusable sections, and a blog             | Sanity                         | [`sanity/schema`](sanity/schema), [`queries.ts`](lib/content/queries.ts)                                       |

## Run it

You need Node 22 or newer. No accounts or keys: without Sanity, the site renders the content bundled in [`lib/content/fallback`](lib/content/fallback).

```bash
npm install
npm run dev
```

| Command                                         | What it does                             |
| ----------------------------------------------- | ---------------------------------------- |
| `npm run build`, `npm start`                    | Production build and server              |
| `npm run lint`, `npm run typecheck`, `npm test` | The checks CI runs, along with the build |
| `npm run seed`                                  | Copies the bundled content into Sanity   |

## Connect Sanity

1. Create a project at [sanity.io/manage](https://www.sanity.io/manage) with a public dataset called `production`.
2. Under **API → CORS origins**, add `http://localhost:3000` and the live address, with credentials allowed.
3. Copy `.env.example` to `.env.local` and fill in the project ID. Add an Editor token as `SANITY_WRITE_TOKEN` for the next step only.
4. Run `npm run seed`, then open `/studio`.
5. Under **API → Webhooks**, add a webhook so that publishing shows up without waiting:
   - URL: `https://<live address>/api/revalidate`
   - Trigger on create, update and delete
   - Filter: `_type in ["landingPage", "post"]`
   - Projection: `{_type}`
   - Secret: the same value as `SANITY_REVALIDATE_SECRET`

To publish a new landing page, create a **Landing page** in the Studio, give it a slug, add sections and press Publish. It's live at `/<slug>`, with no deploy.

### Add a section type

1. Add its type to [`lib/content/types.ts`](lib/content/types.ts).
2. Add the component and register it in [`components/sections/index.tsx`](components/sections/index.tsx). TypeScript fails until you do.
3. Add its schema in [`sanity/schema/sections.ts`](sanity/schema/sections.ts) and its fields in [`lib/content/queries.ts`](lib/content/queries.ts).

## Decisions

**The 3D is an upgrade, not a requirement.** Everyone gets a still image of the object first. Three.js downloads only when the object is near the screen, and only if the visitor hasn't asked for less motion or less data and has a working GPU. It draws a frame only when something moved, so it costs nothing at rest.

**The page transition is a cover, not an exit animation.** Animating the old page out of the App Router means reaching into Next's private context. It also puts a transform around the page, which breaks ScrollTrigger's pinning. A curtain that covers, navigates and lifts has neither problem.

**Tagged revalidation instead of Cache Components.** With Cache Components, Next sends the page shell before it knows whether a slug exists, so unknown pages answered 200. Content is tagged by type and refreshed by the webhook, or after 60 seconds without it, and missing pages answer 404.

**Reduced motion is a layout, not a switch.** The story becomes a plain list with the finished sum beside it. There's no pin, no curtain and no 3D.

**Small motion stays in CSS.** Reveals use `animation-timeline: view()` and the FAQ uses `<details>`, so neither needs JavaScript. Browsers without scroll timelines show the content straight away.

## Measured

Lighthouse against a local production build, with bundled content, December 2026:

|               | Performance | Accessibility | Best practices | SEO |
| ------------- | ----------- | ------------- | -------------- | --- |
| Home, mobile  | 87–98       | 100           | 100            | 100 |
| Home, desktop | 100         | 100           | 100            | 100 |
| Blog, mobile  | 99          | 100           | 100            | 100 |

The mobile home score moves with the machine's load. The first run after a build is the slowest, because the server is still resizing images; most later runs land at 93 or above.

Lighthouse never scrolls, so these scores include the still image and not Three.js.

## Deploy

The site needs a server for image resizing, revalidation and the webhook, so static hosting isn't enough.

**Vercel:** import this repository at [vercel.com/new](https://vercel.com/new) and press Deploy. It needs no settings or environment variables until you connect Sanity. Each push to `main` then deploys. The site reads its own address from Vercel; set `NEXT_PUBLIC_SITE_URL` only for a custom domain.

**Firebase App Hosting:** this also works, but requires the paid Blaze plan.

1. In the Firebase console, open **App Hosting** and choose **Get started**.
2. Pick the `europe-west4` region, connect this repository, and set the live branch to `main`.
3. Name the backend `paytrack`.

Each push to `main` then deploys. Settings are in [`apphosting.yaml`](apphosting.yaml); if you choose another name or region, update `NEXT_PUBLIC_SITE_URL` there.

App Hosting's CDN can hold a page for up to a minute after the webhook has cleared it.
