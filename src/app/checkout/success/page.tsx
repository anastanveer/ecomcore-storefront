import Link from "next/link";
import { confirmedTestAmount } from "@/lib/checkout-result";
import { formatMoney } from "@/lib/cart";
import { getStripe } from "@/lib/stripe";
import { SuccessActions } from "@/components/success-actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Test checkout result" };
export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: id } = await searchParams;
  let amount: number | null = null;
  if (typeof id === "string" && /^cs_test_[A-Za-z0-9_]+$/.test(id)) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(id);
      amount = confirmedTestAmount(session);
    } catch {
      /* A missing, expired or unavailable session must never imply payment success. */
    }
  }
  return (
    <main id="main" className="shell page-space">
      <section className="empty-state">
        <p className="eyebrow">STRIPE TEST MODE</p>
        <h1>
          {amount !== null
            ? "A good test, complete."
            : "We couldn’t verify this checkout."}
        </h1>
        <p>
          {amount !== null
            ? `Stripe confirmed a test payment of ${formatMoney(amount)}. No real payment was taken and no order will be fulfilled.`
            : "No payment confirmation is shown. You can return to your bag and try again."}
        </p>
        {amount !== null ? (
          <SuccessActions />
        ) : (
          <Link href="/cart" className="button primary">
            Return to your bag ↗
          </Link>
        )}
      </section>
    </main>
  );
}
