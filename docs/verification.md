# Verification and final review

Local quality checks below were rerun on 10 December 2026. Stripe SDK mocks test our request construction, not Stripe's hosted payment service.

## Lint

`npm run lint` passed with zero warnings.

## TypeScript

`npm run typecheck` passed. Strict TypeScript remains enabled.

## Unit and API tests

`npm test`: **30 tests passed across 4 files**. Covers regular/member prices, empty cart, add/update/remove, stock limits, corrupt storage, invalid cart/SKU/quantity, duplicate SKUs, injected prices, Origin checks, malformed JSON, missing/live keys, gateway errors and confirmation rules. Stripe calls are mocked. Additional tests cover explicit demo mode, trusted demo prices, shared validation and prevention of client-controlled simulation.

## Production build

`npm run build` passed with Next.js 16.5.1 using Webpack/PostCSS. Ten product detail paths are prerendered; checkout and confirmation run on the server. Webpack/PostCSS is used as the supported build path because Turbopack's CSS worker could not run in the development environment.

## Desktop and mobile browsers

`npm run test:e2e`: **10 tests passed**, five per Chromium project at desktop and iPhone 13 mobile emulation. These cover catalog/detail navigation, unavailable products, membership toggling, stock boundaries, decrement/removal, reload persistence, empty bag, cancellation-return UI, recoverable checkout errors, corrupt storage, missing products, unverified success and direct invalid API requests. The automated cancellation-return check is simulated locally; the separate public Stripe cancellation round trip is recorded below. Mobile emulation is not a physical iPhone/Safari test.

Desktop and 390px mobile listing screenshots were captured and visually inspected. A further listing/detail/cart sweep at 320, 390, 768 and 1440px found no horizontal overflow or uncaught page errors. No horizontal overflow was found in the scripted viewport checks. No uncaught page error appeared during the listing captures. Cart and detail screens were also inspected during final review.

## Optional demo checkout browsers

`npm run test:e2e:demo`: **4 tests passed**, two per desktop/mobile Chromium project. The separate server uses `CHECKOUT_MODE=demo` on port 3001. Tests cover regular/member demo totals, explicit simulation labelling, keyboard focus, back navigation, no-payment confirmation, clearing the bag and invalid stock requests. The demo checkout and confirmation were also captured and visually inspected at 320, 390, 768 and 1440px, with no horizontal overflow or uncaught page errors. This does not exercise Stripe-hosted Checkout.

## Shopify document

The PDF is **one A4 page**. Its rendered page was inspected for clipping, overlap and readable source links. The editable HTML is included. Official Shopify documentation was checked on 10 December 2026, including current `changeFromQuantity` and inventory idempotency requirements. The proposal is not implemented against a merchant store.

## Dependency and repository checks

The earlier `npm audit` reported **zero vulnerabilities**; dependencies have not changed since that check. It was not rerun during the sandbox setup. Formatting and Git whitespace checks passed. Only `.env.example` is tracked. A fresh scan of tracked text files found no credential-like strings. The sandbox test secret was transferred directly into Vercel's server-only Production Secret field. Its test prefix was validated privately; the value was not printed, committed or saved in a local file. The copied value was cleared from the clipboard and the temporary variable was reset. `.env.local`, dependencies, build output and test artifacts are ignored. No employer submission has been sent.

## Public storefront and sandbox setup - 10 December 2026

- Public URL: [ecomcore-storefront-six.vercel.app](https://ecomcore-storefront-six.vercel.app). Chrome loaded all ten products, including the disabled out-of-stock lamp.
- Created an isolated Stripe sandbox named **EcomCore Assignment**, with **Copy live account to sandbox** switched off. Verified the dashboard's **[Test]** title, `/test/` URL and **Sandbox** banner.
- Stored its test secret in the existing `ars-developer/ecomcore-storefront` Vercel project as a server-only, non-revealable Production **Secret**. Saved Production `CHECKOUT_MODE=stripe` and `SITE_URL=https://ecomcore-storefront-six.vercel.app` as **Config**. No other project or shared variables were changed.
- After the user completed Vercel identity verification, the Production redeploy reached **Ready** at approximately **16:50 Dubai time**. Deployment `DA44mvGb2vjo5oev6jqqkL3JA2oC` uses source commit `0f21a8d` and is assigned to the public domain. The checkout button now reads **Continue to test checkout**.
- Vercel built successfully with non-blocking warnings about the open-ended Node engine range, its npm `cache-dir` configuration and ESLint 9's support status. ESLint 9 remains pinned for compatibility with the installed Next lint plugins; no dependencies were changed during payment verification.
- The implementation and Shopify PDF remain unchanged during sandbox setup and hosted verification.
- No live Stripe settings, real customers, payouts or payment data were modified. No employer email was sent.

## Stripe-hosted test checkout - verified 10 December 2026

These checks were performed manually against the public deployment in Chrome, using Stripe's hosted Checkout rather than the optional simulation:

1. Added two **Arc ceramic mugs**. The cart showed **$56.00 regular**, membership off. Stripe's page showed **Sandbox**, quantity **2**, **$28.00 each** and total **$56.00**; the session had a test prefix.
2. Used Stripe's **Back to EcomCore Assignment** control. It returned to `/cart?checkout=cancelled`, displayed the cancellation notice, and preserved both mugs, membership off and the **$56.00** total.
3. Selected membership. The cart immediately showed **$44.00** and **$12.00** savings. A new Stripe Sandbox Checkout showed quantity **2**, **$22.00 each** and total **$44.00**.
4. Completed that one-time sandbox payment using the official `4242 4242 4242 4242` test card, future expiry `12/34`, CVC `123` and fictional contact/cardholder details. Saving payment information was left unchecked. No real card or subscription was used.
5. Stripe returned to the public success route. The server-confirmed page displayed **A good test, complete.** and **Stripe confirmed a test payment of $44.00**, with the explicit message that no real payment was taken and no order will be fulfilled.
6. The bag still contained two items on the success page, as designed. **Clear my demo bag** changed the count to zero and became disabled (**Bag cleared**). Opening the bag showed the empty-cart state.

Missing/live-key rejection remains covered by unit/API tests; no live key was used. The hosted payment was checked on desktop Chrome. Responsive desktop/mobile application flows were tested separately as described above; the hosted Stripe form was not tested on a physical mobile device. Mock stock is not reserved or decremented, and successful test payment does not implement order fulfilment.

Official references: [Stripe test cards](https://docs.stripe.com/testing), [hosted Checkout](https://docs.stripe.com/checkout/quickstart), [session creation](https://docs.stripe.com/api/checkout/sessions/create).

## Final review before submission

- Review the design, assumptions, code and one-page Shopify proposal.
- Practise the walkthrough until you can explain it without notes.
- Confirm `.env.local`, `node_modules`, `.next` and test artifacts are not tracked.
- Review `git diff` and `git status`; ensure the hiring team can access the submitted repository link.
- Employer deadline: Monday, 21 December 2026. No submission has been sent.
