# Personal walkthrough — practise, then close this file

Use your own words. Read the files while learning, then explain the flow without this guide.

## The one-minute explanation

“I built a small Next.js shop with ten fictional products in JSON. Product pages render on the server. React context manages the cart and saves it in browser storage. Prices are integer cents. Membership chooses a different unit price and updates totals immediately. Checkout sends SKUs, quantities and membership choice to the server. The server validates them, looks up trusted prices and creates a Stripe test Checkout Session. The Shopify part is a written design proposal.”

## Main files and data flow

| File                                | What I should explain                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| `src/data/products.json`            | Ten products, including both prices and mock stock. `2800` means $28.00.          |
| `src/lib/products.ts`               | SKU lookup for cart/checkout; slug lookup for readable product URLs.              |
| `src/app/page.tsx`                  | Server-rendered listing of reusable product cards.                                |
| `src/app/products/[slug]/page.tsx`  | Product details; unknown slug calls `notFound()`. Known products are prerendered. |
| `src/components/cart-provider.tsx`  | Shared `{ items: [{ sku, quantity }], isMember }` state and local persistence.    |
| `src/lib/cart.ts`                   | Pure quantity, money, totals and storage recovery functions.                      |
| `src/components/cart-page.tsx`      | Bag controls, membership checkbox, summary and checkout request.                  |
| `src/lib/checkout.ts`               | Validation of untrusted request data.                                             |
| `src/app/api/checkout/route.ts`     | Server creates Stripe line items and fixed return URLs.                           |
| `src/lib/stripe.ts`                 | Server-only environment configuration; rejects live keys.                         |
| `src/lib/checkout-result.ts`        | Rules for recognizing a confirmed test session.                                   |
| `src/app/checkout/success/page.tsx` | Retrieves the session before showing confirmation.                                |

Server Components suit catalog content. Client Components are needed for clicks, state and browser storage. Context is enough for this small app; a database or state library would add unnecessary scope.

## Cart and pricing

The cart stores SKU and quantity, not saved prices. Two Arc mugs cost `2 × 2800 = 5600` cents, displayed as $56.00. Membership changes this to `2 × 2200 = 4400`, or $44.00. Savings are $12.00. All arithmetic stays in cents; formatting happens at the end.

Membership is intentionally a free opt-in, not a paid plan or authenticated entitlement. Delivery and tax are simplified and labelled in the UI.

The provider reads local storage after mounting, sanitizes it, then marks the cart ready. Saving waits for that flag so an empty initial render cannot erase the stored bag. This also avoids server/client hydration differences. The documented lint exception covers these deliberate storage effects. Bad rows are removed and excess quantities are clamped. Storage failure leaves a working in-memory cart and a warning. Tabs do not sync live.

## Stock and the trust boundary

The UI disables the unavailable lamp and stops increasing a mug above eight. `setQuantity` also enforces the limit. Removal deletes the row; decrementing below one is disabled.

A browser can be edited. The server checks known SKUs, positive safe integer quantities, stock, duplicate rows and a boolean membership choice. Duplicate SKUs cannot split nine mugs across two rows to bypass stock eight. Injected client prices are ignored: the server rebuilds every line from JSON.

Be honest: fixed JSON stock cannot protect the last item from two different buyers. Production needs atomic reservations and real inventory updates.

## Checkout, errors and success

The cart posts only the meaningful SKU/quantity and membership inputs. Controls disable while waiting. Errors leave the bag intact and allow retry. The route checks Origin, parses the request, validates the cart and calls Stripe. `SITE_URL` supplies return URLs. Only `sk_test_` secrets are accepted, stored in ignored `.env.local`; the browser never gets the secret.

Stripe hosts payment collection. Cancellation returns to the bag. Success retrieves the session server-side and requires a complete, paid, non-live USD session with this demo's metadata. A fake success URL does not confirm payment. Clearing the demo bag is explicit so a return cannot erase later additions.

The redirect is not fulfilment. Production needs signed Stripe webhooks, durable orders and idempotent fulfilment. No real order or inventory decrement is claimed. A real hosted test payment remains unverified until a test key is configured.

## Optional checkout simulation

`CHECKOUT_MODE=demo` is a separate, server-controlled review mode. The checkout API validates the same cart inputs, then returns a quote instead of calling Stripe. `demo-checkout.tsx` shows those prices, a simulated confirmation and a clear no-payment notice. It collects no card details, creates no real order and keeps confirmation only in component state. Switching the environment back to `stripe` restores the actual hosted test checkout. A missing Stripe key never silently activates simulation. Explain both modes accurately; the simulation does not verify the Stripe integration.

## Shopify design decisions

The app queues central changes and uses the GraphQL Admin API. Stable central IDs map to Shopify product/variant/inventory IDs. Inventory is per item and location, so warehouse mapping is explicit. Regular prices use variant prices; a member-price metafield stores data but does not enforce a checkout discount.

Merchant descriptions, SEO and images are omitted from updates. For central-owned fields, compare last synced, current Shopify and incoming values; hold unexpected changes for human review. Inventory uses `changeFromQuantity` and `@idempotent` in API 2026-10. Ordinary product updates retain a race window, requiring verification and reconciliation.

Verify webhook HMAC against raw bytes before parsing. Persist a deduplicated inbox, acknowledge quickly, process asynchronously and refetch current state for late events. Reuse job identity and supported idempotency keys on retries. Pace requests using Shopify's returned cost budget; retry transient errors with backoff and jitter.

## Practise without notes

Demonstrate: listing → details → add → membership → stock limit → remove → refresh → empty bag. Explain a rejected API request and a fake success URL. Complete real Stripe test checkout after configuration.

Answer aloud: Why cents? Why context? What can the client be trusted with? Where is the secret? What happens with two buyers and one item? Which fields belong to the merchant? What if a webhook repeats?

AI assisted implementation. A useful understanding check is changing one price and one stock value, predicting the effect, then checking the UI and tests yourself.
