# Swiggy Cookspace

**Cook together in kitchens that sit idle after service.**

A standalone competition prototype for **Swiggy Food for Thought 2.0**. Student groups book a
hostel mess, canteen or café kitchen in the hours it sits idle, plan a real meal against a
budget, get a quantity-checked grocery basket, and split the cost. Kitchen owners get a
second side of the product at `/owners`.

> **Competition prototype.** Independent student concept. Not affiliated with, endorsed by,
> or operated by Swiggy. Venues, slots, bookings and payments are fictional demo data.
> Staple grocery prices are government all-India averages (see below); everything else is
> an estimate. Do not deploy this publicly — Swiggy's competition materials require
> prior approval before a submitted entry is shared publicly.

---

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Everything works with **no API key and no login**. The assistant falls back to a
deterministic planner, and the whole flow — planning, matching, basket, booking, Cook Lab —
is fully playable in that mode.

```bash
npm run build        # production build
npm start            # serve the production build
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm test             # vitest (pricing, matching, booking lifecycle)
```

### Start here

| Goal | URL |
| --- | --- |
| **Guided demo (the main scenario)** | `/planner?scenario=hero` |
| **Evaluator walkthrough** | `/evaluator` |

From the landing page, **Try the live demo** and **Try a dinner for six** both load the
guided scenario prefilled; **Plan my own meal** starts a blank session.

---

## Gemini setup (optional)

The assistant interprets a free-text meal description. It is optional: with no key, a
deterministic planner does the same job and the UI says **Demo planner** rather than
pretending otherwise.

1. Copy `.env.example` to `.env.local`.
2. Fill in:

   ```
   GEMINI_API_KEY=your-key
   GEMINI_MODEL=gemini-2.0-flash     # any model your key supports
   ```

3. Restart the dev server. The assistant badge switches to **Gemini connected**, and
   `/evaluator` reports the configured model.

How it is wired:

- The key is read **only** in `lib/integrations/gemini.ts`, called **only** from the server
  route `app/api/assistant/route.ts`. It is never in a `NEXT_PUBLIC_` variable, the client
  bundle, logs, or a committed env file.
- Output is requested as JSON and validated with Zod (`AiPlanSchema`). Anything that does
  not match the schema is rejected.
- A 9 s server-side timeout and a 12 s client-side timeout; input is capped at 600
  characters.
- A missing key, a bad response, a timeout or a 5xx all fall back to the deterministic
  planner, and **the current plan is preserved** — the UI says what happened and offers a
  retry.
- The model never supplies prices, stock, SKU IDs, venue availability or slots. It maps to
  catalogue items by name; anything unmatched is listed for manual selection or
  bring-your-own.

---

## What the thing actually does

Two entry paths converge on one planner:

- **Plan a meal first** — pick a dish, scale it, find a kitchen that can take it.
- **Find a kitchen first** — pick a venue or slot, see what the group can cook there.

A deterministic matcher (`lib/matching/engine.ts`) checks a plan against a venue and slot:
capacity, required vs available equipment, venue dish policy (e.g. vegetarian-only),
estimated cooking time plus the venue's cleanup buffer against slot length, slot
availability, and per-head budget. States are **Fits your plan**, **Fits with a change** and
**Unavailable** — and a budget mismatch is deliberately kept separate from an equipment or
policy blocker. A venue marked unavailable can never be carried into the booking screen.

Every displayed total comes from one function, `computeQuote` in `lib/pricing/quote.ts`.
Money is integer paise throughout.

### Routes

| Route | What it is |
| --- | --- |
| `/` | Landing page: hero carousel, problem, solution, scroll-linked how-it-works with live previews, regional recipe shelf, interactive mismatch demo, why-Swiggy, final CTA |
| `/explore` | Kitchen explorer — filters, venue cards scored against the current plan, schematic campus map |
| `/kitchen/[id]` | Venue detail — equipment checklist against your dish, rules, slot picker |
| `/planner` | The planner: plan header, kitchen match, assistant, timeline, basket, group, costs |
| `/book` | Booking review and simulated payment |
| `/booking/[id]` | Confirmation, receipt, check-in code, reschedule, cancel |
| `/cook-lab` | The playable cooking simulation |
| `/evaluator` | Evaluator View: scenarios, the five case headings, research and integration status, business model, walkthrough script, demo reset |
| `/api/assistant` | Server route for the assistant (Gemini or deterministic fallback) |

Deep links that work: `/planner?scenario=<id>`, `/planner?recipe=<id>`,
`/cook-lab?recipe=<id>`, `/cook-lab?booking=<id>`, `/booking/<id>`, `/kitchen/<id>`.

### Seeded scenarios

| id | What it demonstrates |
| --- | --- |
| `hero` | **The main demo.** Six friends, chicken curry and rice, ₹250 a head, rice and spices owned. The nearest kitchen has one burner and a one-hour slot and fails. Two working escapes: move venue, or keep the slot and change the dish. |
| `good-match` | The same dinner already pointed at a venue that fits — straight into booking. |
| `tight-budget` | Physically fine venue, ₹150 budget. Shows a real shortfall with applicable fixes. |
| `semi-rural` | Kesarpur campus: no grocery delivery, a vegetarian close venue, an 11 km venue with a cooker. Bring-your-own booking completes. |
| `kala-mutton` | The deepest Cook Lab rule set. |

### Cook Lab

Pick a recipe or load a booking, walk the stages, and make ingredient or technique choices.
Each one is calibrated **per recipe** (`lib/cooklab/rules.ts`), so the same idea is worth a
different amount in a different dish. Choices move simulated flavour, time, equipment and
basket cost; the panel compares **Original plan** and **Your version** side by side and
re-checks whether the booked slot still works. Applying changes to a *confirmed* booking
creates a **proposed revision** — the confirmed slot and price stay exactly as they were
until you confirm it.

Flavour readings are labelled as educational estimates on a 0–10 scale. A finished timer or
animation is never presented as evidence that food is cooked through.

---

## Architecture

```
app/                     routes (App Router) + api/assistant
components/              landing, kitchens, planner, group, checkout, cook-lab, evaluator, ui
lib/
  types.ts               the shared domain model
  money.ts               integer paise, Indian formatting, deterministic even splits
  clock.ts               demo clock — slots are (dayOffset, startMin) against a base day
  planner/               timeline estimation, quantities, the demo planner, the session reducer
  matching/              compatibility engine + alternatives and escape routes
  pricing/               computeQuote — the single source of every displayed total
  cooklab/               per-recipe calibrated interaction rules
  integrations/          gemini.ts (server-only), instamart.ts (discovery adapter)
data/                    catalogue, recipes, kitchens, campuses, scenarios
tests/                   vitest: pricing, matching, booking lifecycle
scripts/                 generate-images.mjs (the SVG illustrations)
```

Recipe data, kitchen data, pricing, compatibility, AI orchestration and presentation are
kept separate. The session reducer (`lib/planner/reducer.ts`) is framework-free and unit
tested directly; `lib/planner/store.tsx` is a thin React provider over it with
localStorage persistence.

---

## Visual direction

The look is taken from a student mess rather than a startup template: pale mint hostel-wall
paint (`wall`), white tile, bottle-green ink instead of black, steel, and Swiggy orange kept
for things you can book or press. Archivo is the only text face, set narrow for headings like
a printed hostel notice; Kalam (Indian Type Foundry) appears only as handwriting on the
mess menu board. The board in the hero is the one memorable element and the page's only
load animation; there are no scroll-in effects, eyebrow labels or decorative gradients.
Tokens live in `tailwind.config.ts` and `app/globals.css`.

## Production upgrade (Dec 2026)

- **Positioning.** Supply is reframed as off-hours mess, canteen, café and teaching
  kitchens. Each venue in `data/kitchens` carries an `operator` block: its own service
  hours, the idle window it rents, and why the operator rents it.
- **Real prices.** Ten staples in `data/catalogue.ts` carry a `govRef` and are priced from
  the Department of Consumer Affairs all-India average retail prices **as on 5 Dec 2026**
  (fcainfoweb.nic.in). The basket shows a *Govt avg* badge on those lines. The hero basket
  is now ₹388, about ₹186 a head all in.
- **Landing page.** A mess kitchen's weekly menu board as the hero (`data/messBoard.ts`),
  the matcher demo, the live four-step walkthrough, an ordering-in vs cooking comparison,
  an owners section, a short "why Swiggy" and an FAQ (with FAQPage JSON-LD). Every number
  comes from the pricing engine via `lib/heroFacts.ts`. Optional background video slot:
  `public/media/README.txt`.
- **Motion.** One load sequence on the board, plus a header toggle (`lib/motion.tsx`) that
  every GSAP timeline and CSS animation obeys, alongside the OS reduced-motion setting.
- **Owners.** `/owners`: earnings calculator (owner share matches the Evaluator View model;
  gas priced from the 1 Dec 2026 19-kg commercial LPG price), dashboard preview with sample
  data, owner controls, onboarding steps, and an interest form that stores nothing.
- **Production.** All pages are static (prerendered, CDN-cached); "today" is computed in the
  browser on hydrate. Privacy (DPDP Act 2023) and Terms pages, OG image, sitemap, manifest,
  robots, `noindex` + `X-Robots-Tag` until approval, security headers, error boundaries, and
  optional Vercel Analytics / Speed Insights. New env vars are listed in `.env.example`.

## Data sources and asset credits

- **Venues, campuses, slots and kitchen rates** — fictional fixtures in `data/kitchens`. No
  real address, venue or commercial arrangement is referenced anywhere.
- **Recipes** — curated fixtures in `data/recipes`. Regional associations are named as
  associations, with a note acknowledging variance; none is presented as the canonical
  version of a dish.
- **Grocery catalogue** — `data/catalogue.ts` with realistic retail pack sizes. Rice, toor
  dal, onion, tomato, potato, brinjal, sunflower oil, salt and sugar are priced from the
  Department of Consumer Affairs Price Monitoring Division all-India averages as on
  5 Dec 2026; the rest are estimates. None are live Instamart prices. One item (kokum) is deliberately
  **unpriced**, so the unpriced path is exercised rather than hidden.
- **Images** — venue illustrations are no longer shown (they read as clip art; real photos
  of a real mess should replace them). Dish illustrations remain. Every image is an original SVG illustration generated by
  `scripts/generate-images.mjs` (`npm run images` regenerates them). There are no
  photographs, no third-party assets and no licensing obligations. Nothing is labelled as a
  photograph of a particular dish or venue.
- **Demo clock** — slots are stored as a day offset from the day the evaluator opens the
  app, so the guided scenario is always bookable. Past slots on the current day show as
  *already started*, which is how the expired state is demonstrated.

## Instamart MCP

The relevant published capability for this challenge is **product discovery**. The
integration point is a single narrow adapter — `lib/integrations/instamart.ts` — with
`search` and `resolve`, plus a fixture-backed implementation that the prototype actually
runs on, so it works locally with no credentials.

**No live MCP call is made.** Live discovery is not faked: until a verified live client
exists, every caller gets the fixture adapter and the honest `Demo catalogue` label, and
`/evaluator` states the boundary. `INSTAMART_MCP_URL` / `INSTAMART_MCP_TOKEN` exist in
`.env.example` as the documented wiring point; setting them changes the status text to
*"MCP endpoint configured, not verified"* and nothing else.

- Swiggy brief: https://www.foodforthoughtchallenge.in/
- Builders Club docs: https://mcp.swiggy.com/builders/docs/

Three sources of truth are kept apart on purpose: **Gemini** interprets the meal,
**catalogue data** decides products and prices, **Cookspace demo data** decides what
kitchens can be booked.

---

## Two-minute walkthrough script

Also in the app at `/evaluator#walkthrough`.

| Time | Say | Click |
| --- | --- | --- |
| 0:00 | Six friends want chicken curry for ₹250 a head. The nearest kitchen has one burner. | `/evaluator` → **Dinner for six, one burner in the way** |
| 0:12 | The matcher rejects it and says exactly why — burners and slot length, not a vague error. | Point at the red reasons in **Kitchen match** |
| 0:25 | Two real ways out: keep the dish and move, or keep the slot and change the menu. | **Switch to Poha**, then **Undo**, then **Switch venue** |
| 0:45 | Rice and spices are already in the room, so they leave the bill but stay on the checklist. | In **Ingredients**, set Rice to **Have** |
| 1:00 | The split is part of the booking, not an afterthought. | Set one person to **Out**; watch per-head and the shares move |
| 1:15 | The booking carries the full lifecycle, including failure. | **Review and book** → **Hold this slot** → outcome **Failure** → **Pay** → retry with **Success** |
| 1:35 | The Cook Lab is where the food gets interesting. | **Open the Cook Lab for this booking** → apply two choices |
| 1:50 | Applying that to a confirmed booking is a proposal, not a silent change. | **Propose this to the booking** → open the booking |

---

## Checks actually run

Run on this build, on Node 22:

- `npm run typecheck` — clean.
- `npm run lint` — clean (ESLint flat config, `next/core-web-vitals`).
- `npm run build` — production build succeeds; all 11 routes compile.
- `npm test` — **47 unit tests pass**, covering: even splits always summing to the total and
  allocating the remainder deterministically; Indian number formatting; pack-size rounding
  (900 g of chicken buys two 500 g packs); the hero quote (₹388 basket at 5 Dec 2026 government prices, under ₹250 a head at
  the partner kitchen, over at the teaching kitchen); claimed ingredients leaving the
  basket; unpriced items being reported rather than priced; the no-grocery campus; zero
  participants; the matcher rejecting the nearest kitchen on burners *and* time; budget
  mismatch kept separate from a blocker; vegetarian-only policy; missing equipment;
  a venue becoming ineligible when the group grows, with an applicable fix; pre-booked,
  expired and confirmed slots; sub-linear time scaling; both escape routes; cheapest-first
  budget fixes; idempotent holds; failure then retry without duplication; refusing to charge
  a paid booking twice; cancellation releasing the slot; repricing a reschedule; a confirmed
  booking staying untouched until a Cook Lab revision is confirmed; undo; invalid
  quantities; serving clamps; and mandatory ingredients never being dropped for a budget.
- **128 end-to-end browser checks** (Playwright + Chrome) across the eight
  definition-of-done walkthroughs: the no-key guided demo through to a confirmed booking and
  the Cook Lab; recipe adaptation updating basket, timeline and eligible venues; the Kala
  Mutton Cook Lab path applied back to the plan; group and budget recomputation including
  outgrowing a venue; the semi-rural bring-your-own booking; payment failure → retry →
  reschedule → cancel with no duplicate booking; the Evaluator View; and responsiveness and
  accessibility — no horizontal overflow at 390 px on any screen, touch targets, reduced
  motion, keyboard operation, labelled controls, alt text, live regions, deep links, refresh
  and back/forward. Zero console errors and zero 5xx across all flows.
- Assistant states exercised directly: demo-planner fallback, 422 on invalid input, 400 on
  malformed JSON, a 500 from the server, and a client-side timeout — each reported in the UI
  with the plan preserved and a retry offered.

Three real defects were found by these checks and fixed: `formatDay` rounded instead of
floored, so an 8 pm slot today read "Tomorrow"; the invite link was built during render and
caused a hydration mismatch; and a `<select>`'s intrinsic width pushed the planner 110 px
sideways at 390 px.

## Known limitations

These are limitations of the prototype, not of the idea — and the Evaluator View says the
same things in the app.

- **No research has been done.** No survey, interview, partner conversation, traction number
  or user quote exists behind this. Every line of the validation checklist reads *campus
  validation pending*, and nothing has been invented to fill the gap.
- **Everything is local.** Bookings, holds, RSVPs and ingredient claims live in this
  browser's localStorage. There is no server-side group state, so the invite link restores a
  plan rather than delivering anything to anyone, and no message is ever sent.
- **Payment is simulated.** Demo UPI only. No payment details are requested and nothing is
  charged. Receipts, booking IDs and check-in codes are local and labelled simulated.
- **No live MCP integration**, as described above.
- **No map provider.** Campus and route views are schematic diagrams built from fictional
  distances.
- **Flavour is a model, not a measurement**, and timings are planning estimates, not
  food-safety guidance.
- **Business figures are assumptions** with the arithmetic shown — not revenue, not a
  forecast, and not based on any agreement with any venue or with Swiggy.
- Dietary handling surfaces known conflicts and unresolved substitutions; it makes no
  allergy-safety or nutrition guarantees.

## What still needs external access or real campus evidence

- A live Instamart MCP discovery call (needs credentials and supported access).
- A Gemini key, to exercise the model path rather than the deterministic planner.
- Everything on the validation checklist: student interviews, willingness to pay at a real
  slot price, venue conversations about slots and rules, observed group-cook frequency,
  whether a planned-cook basket is incremental or substitutive, and warden/mess policy on
  outside groups.
