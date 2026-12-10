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

`npm run test:e2e`: **10 tests passed**, five per Chromium project at desktop and iPhone 13 mobile emulation. These cover catalog/detail navigation, unavailable products, membership toggling, stock boundaries, decrement/removal, reload persistence, empty bag, cancellation-return UI, recoverable checkout errors, corrupt storage, missing products, unverified success and direct invalid API requests. The cancelled return is simulated locally; no real Stripe cancellation round trip was tested. Mobile emulation is not a physical iPhone/Safari test.

Desktop and 390px mobile listing screenshots were captured and visually inspected. A further listing/detail/cart sweep at 320, 390, 768 and 1440px found no horizontal overflow or uncaught page errors. No horizontal overflow was found in the scripted viewport checks. No uncaught page error appeared during the listing captures. Cart and detail screens were also inspected during final review.

## Optional demo checkout browsers

`npm run test:e2e:demo`: **4 tests passed**, two per desktop/mobile Chromium project. The separate server uses `CHECKOUT_MODE=demo` on port 3001. Tests cover regular/member demo totals, explicit simulation labelling, keyboard focus, back navigation, no-payment confirmation, clearing the bag and invalid stock requests. The demo checkout and confirmation were also captured and visually inspected at 320, 390, 768 and 1440px, with no horizontal overflow or uncaught page errors. This does not exercise Stripe-hosted Checkout.

## Shopify document

The PDF is **one A4 page**. Its rendered page was inspected for clipping, overlap and readable source links. The editable HTML is included. Official Shopify documentation was checked on 10 December 2026, including current `changeFromQuantity` and inventory idempotency requirements. The proposal is not implemented against a merchant store.

## Dependency and repository checks

The earlier `npm audit` reported **zero vulnerabilities**; dependencies have not changed since that check. It was not rerun during the sandbox setup. Formatting and Git whitespace checks passed. Only `.env.example` is tracked. A fresh scan of tracked text files found no credential-like strings. No Stripe secret value was revealed, copied or saved during the sandbox setup. `.env.local`, dependencies, build output and test artifacts are ignored. No employer submission has been sent.

## Public storefront and sandbox setup - 10 December 2026

- Public URL: [ecomcore-storefront-six.vercel.app](https://ecomcore-storefront-six.vercel.app). It loaded successfully in Chrome, showing all ten products and a disabled out-of-stock lamp.
- Public cart: two Arc mugs showed **$56.00 regular**. Selecting membership changed the total immediately to **$44.00**, with **$12.00** savings.
- The public checkout button currently says **Continue to demo checkout**. This is the optional simulation, not Stripe-hosted Checkout.
- Created an isolated Stripe sandbox named **EcomCore Assignment**, with **Copy live account to sandbox** switched off. Verified the dashboard's **[Test]** title, `/test/` URL and **Sandbox** banner. The sandbox API-key page is available; no secret value has been revealed or copied.
- Vercel is not signed in in the selected browser profile. Its GitHub sign-in page requires user authentication before server environment variables or deployment can be changed. No Vercel environment variables have been modified in this run.
- The implementation and Shopify PDF remain unchanged. The PDF's working-tree Git hash matches the committed file.
- No live Stripe settings, real customers, payouts or payment data were modified. No employer email was sent.

## Stripe-hosted test checkout - still unverified

The test secret has not yet been configured in Vercel. Hosted redirect, test-card payment, server-confirmed success and the Stripe cancellation round trip have **not** been verified. Local tests and the demo flow do not substitute for these checks.

Remaining steps: sign in to the existing Vercel project, securely configure the sandbox secret, set `CHECKOUT_MODE=stripe` and `SITE_URL=https://ecomcore-storefront-six.vercel.app`, redeploy, and perform the following checks using only the sandbox and official test card.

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
