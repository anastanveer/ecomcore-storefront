# Verification and final review

Results are recorded honestly below after running the checks. Stripe SDK mocks test our request construction, not Stripe's hosted payment service.

## Lint

`npm run lint` passed with zero warnings.

## TypeScript

`npm run typecheck` passed. Strict TypeScript remains enabled.

## Unit and API tests

`npm test`: **30 tests passed across 4 files**. Covers regular/member prices, empty cart, add/update/remove, stock limits, corrupt storage, invalid cart/SKU/quantity, duplicate SKUs, injected prices, Origin checks, malformed JSON, missing/live keys, gateway errors and confirmation rules. Stripe calls are mocked. Additional tests cover explicit demo mode, trusted demo prices, shared validation and prevention of client-controlled simulation.

## Production build

`npm run build` passed with Next.js 16.5.1 using Webpack/PostCSS. Ten product detail paths are prerendered; checkout and confirmation run on the server. Webpack/PostCSS is used as the supported build path because Turbopack's CSS worker could not run in the development environment.

## Desktop and mobile browsers

`npm run test:e2e`: **10 tests passed**, five per Chromium project at desktop and iPhone 13 mobile emulation. These cover catalog/detail navigation, unavailable products, membership toggling, stock boundaries, decrement/removal, reload persistence, empty bag, cancellation-return UI, recoverable checkout errors, corrupt storage, missing products, unverified success and direct invalid API requests. The cancelled return is simulated locally; no real Stripe cancellation round trip was tested. Mobile emulation is not a physical iPhone/Safari test.

Desktop and 390px mobile listing screenshots were captured and visually inspected. A further listing/detail/cart sweep at 320, 390, 768 and 1440px found no horizontal overflow or uncaught page errors. No horizontal overflow was found in the scripted viewport checks. No uncaught page error appeared during the listing captures. Cart and detail screens were also inspected during final review.

## Optional demo checkout browsers

`npm run test:e2e:demo`: **4 tests passed**, two per desktop/mobile Chromium project. The separate server uses `CHECKOUT_MODE=demo` on port 3001. Tests cover regular/member demo totals, explicit simulation labelling, keyboard focus, back navigation, no-payment confirmation, clearing the bag and invalid stock requests. The demo checkout and confirmation were also captured and visually inspected at 320, 390, 768 and 1440px, with no horizontal overflow or uncaught page errors. This does not exercise Stripe-hosted Checkout.

## Shopify document

The PDF is **one A4 page**. Its rendered page was inspected for clipping, overlap and readable source links. The editable HTML is included. Official Shopify documentation was checked on 10 December 2026, including current `changeFromQuantity` and inventory idempotency requirements. The proposal is not implemented against a merchant store.

## Dependency and repository checks

`npm audit` reported **zero vulnerabilities** at verification time. Formatting and Git whitespace checks passed. `.env.example` is included; no real Stripe secret was supplied or saved. `.env.local`, dependencies, build output and test artifacts are ignored. No employer submission has been sent.

## Stripe test checkout — manual check still required

No Stripe test secret was supplied to this task. The real hosted redirect, card payment, confirmed success result and Stripe cancellation round trip have not been verified.

1. Copy `.env.example` to `.env.local`, set a real **test** secret and the correct `SITE_URL`, then restart the app. Never use a live key.
2. Add two Arc mugs. Confirm regular total $56.00; choose membership and confirm $44.00.
3. Start checkout. Confirm Stripe displays test mode, two mugs and $44.00. Use Stripe's documented test card `4242 4242 4242 4242`, a future expiry, any three-digit CVC and valid requested test details. No real card details.
4. Confirm return to the verified test-success page and compare the displayed amount with Stripe. No real order is created. Clear the bag explicitly if desired.
5. Repeat without membership. Cancel using Stripe's back control and confirm the bag and quantities remain. Try a documented declined test card to confirm the hosted error flow.
6. Change the configured key temporarily to a dummy `sk_live_…` value. Confirm checkout is rejected locally, then restore the test key. Never enter an actual live secret.

Official references: [Stripe test cards](https://docs.stripe.com/testing), [hosted Checkout](https://docs.stripe.com/checkout/quickstart), [session creation](https://docs.stripe.com/api/checkout/sessions/create).

## Final review before submission

- Review the design, assumptions, code and one-page Shopify proposal.
- Complete the real test Checkout steps above and record the result.
- Practise the walkthrough until you can explain it without notes.
- Confirm `.env.local`, `node_modules`, `.next` and test artifacts are not tracked.
- Review `git diff` and `git status`; ensure the hiring team can access the submitted repository link.
- Employer deadline: Monday, 21 December 2026. No submission has been sent.
