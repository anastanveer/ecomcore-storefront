import { Suspense } from "react";
import { CartPage } from "@/components/cart-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Your bag" };
export default function Page() {
  return (
    <main id="main" className="shell page-space">
      <Suspense fallback={<p role="status">Loading your bag…</p>}>
        <CartPage demoMode={process.env.CHECKOUT_MODE === "demo"} />
      </Suspense>
    </main>
  );
}
