import type Stripe from "stripe";
type SessionResult = Pick<
  Stripe.Checkout.Session,
  | "livemode"
  | "status"
  | "payment_status"
  | "currency"
  | "metadata"
  | "amount_total"
>;
// A return URL is not payment evidence. Only a retrieved, marked test session qualifies.
export function confirmedTestAmount(session: SessionResult): number | null {
  if (
    session.livemode ||
    session.status !== "complete" ||
    session.payment_status !== "paid" ||
    session.currency !== "usd" ||
    session.metadata?.assignment !== "ecomcore-demo" ||
    session.amount_total === null ||
    !Number.isSafeInteger(session.amount_total) ||
    session.amount_total < 0
  )
    return null;
  return session.amount_total;
}
