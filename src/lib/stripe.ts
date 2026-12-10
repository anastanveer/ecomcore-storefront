import Stripe from "stripe";
export class CheckoutConfigurationError extends Error {}
export function getStripe() {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret?.startsWith("sk_test_") || secret === "sk_test_replace_me") {
    throw new CheckoutConfigurationError(
      "Test checkout is not configured. Please add a Stripe test secret on the server.",
    );
  }
  return new Stripe(secret, { maxNetworkRetries: 1, timeout: 15000 });
}
export function getSiteUrl() {
  const url = new URL(process.env.SITE_URL ?? "http://localhost:3000");
  if (
    url.protocol !== "https:" &&
    !(
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname)
    )
  ) {
    throw new CheckoutConfigurationError(
      "SITE_URL must use HTTPS, or localhost for development.",
    );
  }
  return url.origin;
}
