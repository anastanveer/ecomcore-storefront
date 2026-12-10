# Forme — EcomCore storefront assignment

A small fictional home-goods shop built with Next.js App Router, strict TypeScript and Tailwind CSS. Ten products, product details, a persistent bag, immediate member pricing and Stripe-hosted **test** checkout. No accounts, database or real inventory.

![Forme storefront desktop preview](docs/storefront-preview.png)

## Run locally

Node.js **20.19+** (or a current supported LTS), npm and a Stripe test account for payments.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). The shop and bag work without a Stripe key; checkout shows a clear configuration error until one is added.

| Environment variable | Purpose                                                                                |
| -------------------- | -------------------------------------------------------------------------------------- |
| `STRIPE_SECRET_KEY`  | Server-only `sk_test_…` secret. Live keys and the example placeholder are rejected.    |
| `SITE_URL`           | Exact storefront origin, default `http://localhost:3000`. Use HTTPS for a hosted demo. |

Never commit `.env.local` or paste a real secret into source code. No publishable key is required because the browser redirects to the server-created Checkout Session URL.

## Commands and checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium  # first time only
npm run test:e2e                 # runs against the production build on port 3000
npm run format:check
npm start                       # serve the production build
```

Vitest covers money, cart updates, stock, untrusted storage, request validation and the checkout route with a mocked Stripe SDK. Playwright covers desktop and mobile browser flows, persistence, empty/cancelled/error states and unavailable products. Mocked tests do not prove a real Stripe payment. See [verification](docs/verification.md) for actual results and remaining checks.

## Architecture

- `src/data/products.json`: fictional catalog; prices are integer USD cents.
- `src/app`: server-rendered catalog and details, cart route, checkout API and verified result page.
- `src/components`: small display components and client interactions. `cart-provider.tsx` owns `{ items: [{ sku, quantity }], isMember }` and persists it to `localStorage` after hydration. Storage is sanitized and clamped to current mock stock.
- `src/lib/cart.ts`: pure cart and pricing functions shared by UI and validation. `checkout.ts` validates unknown request data. `stripe.ts` reads server-only configuration.
- `POST /api/checkout` accepts only SKU/quantity rows and a membership boolean as meaningful inputs. It rejects invalid stock, duplicates and malformed carts, then looks up names and prices itself. Client-submitted prices have no effect. It checks the browser Origin against `SITE_URL`, uses fixed return URLs, and returns a hosted Stripe URL.
- `/checkout/success` retrieves the session on the server. It shows confirmation only for a paid, complete, non-live USD session marked for this demo. It does not fulfil orders. Clearing the demo bag is explicit so a returning checkout cannot silently erase later additions.

Next.js uses the supported Webpack/PostCSS build path. Tailwind provides utilities and the theme; named rules in `globals.css` handle the editorial product layout. There is no UI framework or state management dependency. ESLint 9 is pinned for compatibility with the Next config's React/import plugins; the lockfile fixes all resolved versions.

## Assumptions and limits

- USD, free demo delivery and no taxes. Membership is a free cart opt-in, not authentication, a subscription or paid membership.
- JSON stock is a fixed snapshot. There is no reservation, decrement, concurrent buyer protection, real order, payment webhook or fulfilment. A production shop needs durable orders, signed Stripe webhook processing, idempotent fulfilment, atomic inventory reservations and abuse controls. The success redirect is **not** a fulfilment trigger.
- Cart persistence is local to the browser. Tabs do not sync live; simultaneous tabs can overwrite saved state. Invalid storage is recovered without crashing. An unavailable storage warning is shown in the bag.
- The request size guard and Origin check are small demo safeguards, not production traffic limits or authentication. Repeated checkout attempts can create multiple test sessions.
- All product SVGs are original illustrations created for this assignment; no external photos, fonts or image services are required. See [asset notes](docs/assets.md).
- Shopify is a written proposal only: [one-page PDF](docs/shopify-design.pdf) ([editable HTML](docs/shopify-design.html)). No live store changes.

## Design decisions

- Server-rendered catalog pages keep most of the shop static. Small client components handle cart interactions.
- React context is enough for one shared cart; local storage preserves it without introducing accounts or a database.
- Integer cents keep the UI and checkout totals consistent. The server rebuilds Stripe line items from the catalog because browser data can be changed.
- The Shopify proposal is separate from the storefront: it describes a merchant integration without pretending to implement a real sync service.

See [the walkthrough](docs/walkthrough.md) for the file map and [verification](docs/verification.md) for results and the remaining hosted Stripe check. AI tools assisted implementation and testing.
