# SplitCart

Get matched with UMass students ordering from the same store, hit the free shipping minimum together, and split the cost.

## Running it

```bash
npm install
npm run dev
```

Open http://localhost:3000 and sign in with any `.edu` email. Nothing is sent yet, it's all local.
To get the demo carts back, open the account menu (top right) and hit "Reset demo carts".

## How it works

1. Sign up with a `.edu` email, Venmo handle, area, optional phone number, and the campus safety pledge.
2. Tell us what you're ordering: the store, your total, when you want to order, and a public campus pickup spot.
3. We match you with open carts from the same store. Same area and similar timing rank higher (blocked users are filtered out).
4. No match? Open your own cart and the next person ordering from that store gets matched to you.
5. Coordinate handoff in the built-in cart chat — phone numbers stay private unless you explicitly opt in per cart.
6. Once the cart hits free shipping, the host checks out and posts the order ref. Only then is the host's Venmo handle shown to cart members, and both sides confirm payment before the cart settles.

## Safety & privacy (PIT)

See `/safety` in the app for the full student-facing breakdown and honest MVP vs. production comparison:

- **Optional phone sharing**: Off by default (`sharePhoneByDefault: false`), per-cart opt-in/out, built-in cart chat alternative, and hidden automatically once a cart settles.
- **Safer Venmo handoffs**: Host Venmo handles are hidden from non-members, open carts, and settled carts. Hosts attach an order ref at checkout, joiners see a Venmo Purchase Protection reminder, and payments use two-sided confirmation (`unpaid` → `sent` → `confirmed`).
- **Public campus handoffs**: Every cart chooses from curated public UMass lobbies, dining commons, or service desks.
- **Report & block**: Available on every member row; blocking immediately hides phone/chat and excludes them from matches and open carts. Hosts can also remove members while a cart is open.

## Early-user feedback (Google Form)

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_FEEDBACK_FORM_URL` to your Google Form URL. When set, every "Share feedback" link (footer, account menu, `/carts`, `/safety`, and settled carts) opens your Google Form directly. When unset, SplitCart opens a short 4-question local demo feedback sheet with the same questions:

1. How easy was it to find or join a cart? (1–5 linear scale)
2. How safe did you feel coordinating pickup and Venmo? (1–5 linear scale)
3. How would you prefer to coordinate handoffs? (Built-in chat only / Optional phone sharing / Both)
4. Anything confusing, broken, or missing? (Paragraph)

## Project layout

```
src/app/            pages (landing, /carts, /match, /carts/[id], /safety, /support)
src/components/     UI pieces, comparison/pricing/about sections, feedback/report sheets, useApp
src/lib/match.ts    matching and ranking (with block filtering)
src/lib/safety.ts   pickup spots, visibility rules, payment-state helpers
src/lib/site.ts     business plan pricing, comparison matrix, team, FAQs, optional socials
src/lib/feedback.ts Google Form config & early-user question schema
src/lib/split.ts    who owes what
src/lib/repo.ts     data layer (localStorage for now)
src/lib/stores.ts   stores and their free shipping minimums
supabase/           draft database schema with isolated profile_contacts & RLS plan
```

## Stack

Next.js, Tailwind, Motion. Data lives in localStorage until we hook up Supabase.

## Not done yet

- Real `.edu` sign-in, server-enforced RLS, and moderation queue (Supabase)
- Receipt upload / escrow payments / SMS relay messaging
- Notifications
