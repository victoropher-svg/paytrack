# PayTrack

A money tracker that shows one honest number, what's safe to spend, and the marketing site for it.

**PayTrack is a concept.** The company and the people on the site are made up. The app behind the login works: accounts, transactions, bills, budgets and goals, saved privately for each person. It doesn't connect to banks: people type in what they earn and spend, in naira, dollars, pounds or euros. The site says so too, on `/concept`.

![The PayTrack home page: a woman holding a phone that shows ₦184,500 safe to spend](docs/home.webp)

## What to look at

| Part                                                         | Built with                              | Start reading at                                                                                               |
| ------------------------------------------------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Pages, caching, metadata                                     | Next.js App Router, TypeScript          | [`app/(web)/(site)`](<app/(web)/(site)>)                                                                       |
| A pinned story that counts ₦310,000 down to ₦184,500         | GSAP ScrollTrigger                      | [`scroll-story.tsx`](components/sections/scroll-story.tsx)                                                     |
| A brand mark you can spin, with a coin that changes currency | Three.js                                | [`brand-object.tsx`](components/brand-object/brand-object.tsx), [`scene.ts`](components/brand-object/scene.ts) |
| The curtain between pages                                    | Framer Motion                           | [`page-transition.tsx`](components/transitions/page-transition.tsx)                                            |
| Landing pages from reusable sections, and a blog             | Sanity                                  | [`sanity/schema`](sanity/schema), [`queries.ts`](lib/content/queries.ts)                                       |
| Sign-up and login                                            | Firebase Authentication, server actions | [`lib/auth`](lib/auth)                                                                                         |
| The money tracker                                            | Cloud Firestore, server actions         | [`lib/money`](lib/money), [`firestore.rules`](firestore.rules), [`dashboard`](<app/(web)/dashboard>)           |

## Run it

You need Node 22 or newer. No keys: without Sanity, the site renders the content bundled in [`lib/content/fallback`](lib/content/fallback).

```bash
npm install
npm run dev
```

| Command                                         | What it does                             |
| ----------------------------------------------- | ---------------------------------------- |
| `npm run build`, `npm start`                    | Production build and server              |
| `npm run lint`, `npm run typecheck`, `npm test` | The checks CI runs, along with the build |
| `npm run seed`                                  | Copies the bundled content into Sanity   |

## Switch on accounts

1. In the [Firebase console](https://console.firebase.google.com), open **Authentication**, choose **Get started**, and enable **Email/Password**. The free Spark plan is enough.
2. Copy the **Web API key** from **Project settings → General** into `FIREBASE_API_KEY`. If there isn't one, add a web app to the project first.
3. Run `openssl rand -base64 32` and put the result in `SESSION_SECRET`.

4. Open **Firestore Database**, choose **Create database**, and pick **Standard edition**, the ID `(default)`, a location, and **production mode**. The location can't be changed later. `europe-west2` (London) sits next to the Vercel region in [`vercel.json`](vercel.json).
5. On its **Rules** tab, replace everything with [`firestore.rules`](firestore.rules) and press **Publish**. Until then, nobody can save anything.

Set the two variables in `.env.local` for local work and in the host's environment variables for the live site. To work without a Firebase project, run `npx firebase-tools emulators:start --only auth,firestore --project demo-paytrack` (it needs Java 25), and set `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` and `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` with any text as the API key.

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

**GSAP waits for the visitor.** Setting up the pinned story took about 170 ms of a slow phone's page load, for a section nobody could see yet. It now starts on the first touch, scroll or key press. CSS reserves the scroll distance up front, so the page is the same height before and after.

**The page transition is a cover, not an exit animation.** Animating the old page out of the App Router means reaching into Next's private context. It also puts a transform around the page, which breaks ScrollTrigger's pinning. A curtain that covers, navigates and lifts has neither problem.

**Tagged revalidation instead of Cache Components.** With Cache Components, Next sends the page shell before it knows whether a slug exists, so unknown pages answered 200. Content is tagged by type and refreshed by the webhook, or after 60 seconds without it, and missing pages answer 404.

**Reduced motion is a layout, not a switch.** The story becomes a plain list with the finished sum beside it. There's no pin, no curtain and no 3D.

**Login runs on the server.** Forms post to server actions, which call Firebase's REST API and set an encrypted, http-only cookie. The browser downloads no Firebase SDK, and the forms work without JavaScript.

**The database decides who can read what.** Every Firestore request carries the visitor's own Firebase token, so [`firestore.rules`](firestore.rules) guards each one. There's no admin key, so a bug in a page can't show someone else's money.

**Totals change in the same write as the transaction.** Balances, monthly totals and the tax pot are stored, not added up on every visit. Adding, editing and deleting all go through [`effects.ts`](lib/money/effects.ts), in one atomic commit, so a total can't drift from the list. Amounts are whole kobo, so they never pick up rounding errors.

**A foreign payment keeps its own rate.** Last month's income shouldn't change because the naira moved, so each payment stores the rate it arrived at. What's still in the account is counted at a separate rate that its owner updates. Converting is a transfer with two amounts, so the bank's real rate is always the one recorded.

**Motion never hides content by default.** Sections fade in as you scroll, but only a script ever hides them, and only the ones still below the screen. If the script doesn't run, the page is simply there. The FAQ is a real `<details>` that slides when it can, and GSAP drives the parallax from the first scroll on. All of it is off for reduced motion.

**Installing adds an icon, not an offline copy.** PayTrack can be installed from the browser. It opens on a [welcome screen](app/%28web%29/welcome/page.tsx), or on the dashboard for anyone still logged in. Its [service worker](public/sw.js) stores one page, which says you're offline. It never stores a balance, because an old one would look like a current one.

## Measured

Lighthouse, mobile, against a local production build with bundled content, December 2026:

|      | Performance | Accessibility | Best practices | SEO |
| ---- | ----------- | ------------- | -------------- | --- |
| Home | 99–100      | 100           | 100            | 100 |
| Blog | 100         | 100           | 100            | 100 |

Lighthouse never touches or scrolls the page, so these scores leave out GSAP and Three.js, which both wait for the visitor. Live scores depend on the host and on where the test runs from.

## Deploy

The site needs a server for image resizing, revalidation and the webhook, so static hosting isn't enough.

**Vercel:** import this repository at [vercel.com/new](https://vercel.com/new) and press Deploy. It needs no settings to show the site; the app and Sanity each need the environment variables above. Each push to `main` then deploys. The site reads its own address from Vercel; set `NEXT_PUBLIC_SITE_URL` only for a custom domain.

**Firebase App Hosting:** this also works, but requires the paid Blaze plan.

1. In the Firebase console, open **App Hosting** and choose **Get started**.
2. Pick the `europe-west4` region, connect this repository, and set the live branch to `main`.
3. Name the backend `paytrack`.

Each push to `main` then deploys. Settings are in [`apphosting.yaml`](apphosting.yaml); if you choose another name or region, update `NEXT_PUBLIC_SITE_URL` there.

App Hosting's CDN can hold a page for up to a minute after the webhook has cleared it.
