"use client";
import type { CheckoutQuote } from "@/lib/checkout";
import { DemoCheckout } from "./demo-checkout";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCart } from "./cart-provider";
import { cartTotals, formatMoney, unitPrice } from "@/lib/cart";
import { getProduct } from "@/lib/products";
export function CartPage({ demoMode = false }: { demoMode?: boolean }) {
  const { items, isMember, ready, storageWarning, updateQuantity, setMember } =
    useCart();
  const [demoQuote, setDemoQuote] = useState<CheckoutQuote | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const params = useSearchParams();
  const totals = cartTotals(items, isMember);
  async function checkout() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, isMember }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error ?? "Checkout could not be started. Please try again.",
        );
      if (data.mode === "demo" && demoMode) {
        setDemoQuote(data.quote);
        setPending(false);
        return;
      }
      const destination = new URL(data.url);
      if (
        destination.protocol !== "https:" ||
        destination.hostname !== "checkout.stripe.com"
      )
        throw new Error("An invalid checkout link was returned.");
      window.location.assign(destination.href);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to connect. Please try again.",
      );
      setPending(false);
    }
  }
  if (!ready) return <p role="status">Loading your bag…</p>;
  if (demoQuote) {
    return <DemoCheckout quote={demoQuote} onBack={() => setDemoQuote(null)} />;
  }
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR EVERYDAY ESSENTIALS</p>
          <h1>
            Your bag<span>.</span>
          </h1>
        </div>
        <Link className="text-link" href="/#collection">
          Continue exploring ↗
        </Link>
      </div>
      {params.get("checkout") === "cancelled" && (
        <p className="notice" role="status">
          Checkout cancelled. Your bag is still here whenever you’re ready.
        </p>
      )}
      {storageWarning && (
        <p className="notice" role="status">
          Browser storage is unavailable or could not be read. Your bag works in
          this tab but may not be saved.
        </p>
      )}
      {items.length === 0 ? (
        <section className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            ◇
          </span>
          <h2>A little room for something good.</h2>
          <p>
            Your bag is empty. Find an everyday favourite in the collection.
          </p>
          <Link className="button primary" href="/#collection">
            Explore the collection ↗
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section aria-label="Bag items" className="cart-items">
            {items.map((item) => {
              const product = getProduct(item.sku);
              if (!product) return null;
              return (
                <article key={item.sku} className="cart-row">
                  <Link
                    href={`/products/${product.slug}`}
                    className="cart-image"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={150}
                      height={150}
                    />
                  </Link>
                  <div className="cart-row-content">
                    <div className="cart-row-title">
                      <div>
                        <p className="eyebrow">{product.category}</p>
                        <h2>
                          <Link href={`/products/${product.slug}`}>
                            {product.name}
                          </Link>
                        </h2>
                        <p className="small-note">
                          {formatMoney(unitPrice(product, isMember))} each ·{" "}
                          {isMember ? "Member" : "Regular"}
                        </p>
                      </div>
                      <strong>
                        {formatMoney(
                          unitPrice(product, isMember) * item.quantity,
                        )}
                      </strong>
                    </div>
                    <div className="cart-row-controls">
                      <div className="quantity-control">
                        <button
                          disabled={pending || item.quantity <= 1}
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${product.name}`}
                        >
                          −
                        </button>
                        <output
                          aria-label={`Quantity of ${product.name}`}
                          aria-live="polite"
                        >
                          {item.quantity}
                        </output>
                        <button
                          disabled={pending || item.quantity >= product.stock}
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity + 1)
                          }
                          aria-label={`Increase quantity of ${product.name}`}
                        >
                          +
                        </button>
                      </div>
                      <span className="small-note">
                        {item.quantity === product.stock
                          ? "Stock limit reached"
                          : `${product.stock} available`}
                      </span>
                      <button
                        disabled={pending}
                        className="remove-button"
                        onClick={() => updateQuantity(item.sku, 0)}
                        aria-label={`Remove ${product.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            <p className="small-note mt-5">
              Stock is fictional and is checked again before checkout. Items are
              not reserved.
            </p>
          </section>
          <aside className="order-summary" aria-label="Order summary">
            <h2>A considered choice.</h2>
            <label
              className={`membership-choice ${isMember ? "selected" : ""}`}
            >
              <input
                type="checkbox"
                checked={isMember}
                disabled={pending}
                onChange={(event) => setMember(event.target.checked)}
              />
              <span>
                <strong>Make me a member</strong>
                <span>
                  Enjoy member prices today. Free to join.
                  <br />
                  No account or recurring payment.
                </span>
              </span>
            </label>
            <div
              className="summary-totals"
              aria-live="polite"
              aria-atomic="true"
            >
              <p>
                <span>Regular subtotal</span>
                <span>{formatMoney(totals.regular)}</span>
              </p>
              <p className="savings">
                <span>Member savings</span>
                <span>−{formatMoney(totals.regular - totals.total)}</span>
              </p>
              <p>
                <span>Delivery</span>
                <span>Free (demo)</span>
              </p>
              <p className="total">
                <strong>
                  Total <small>USD</small>
                </strong>
                <strong>{formatMoney(totals.total)}</strong>
              </p>
            </div>
            <button
              className="button primary checkout-button"
              disabled={pending}
              onClick={checkout}
            >
              {pending
                ? "Opening checkout…"
                : demoMode
                  ? "Continue to demo checkout"
                  : "Continue to test checkout"}
              <span aria-hidden="true">↗</span>
            </button>
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
            <p className="small-note checkout-note">
              {demoMode
                ? "Simulated checkout · No payment collected"
                : "Secure checkout with Stripe · Test mode only"}
              <br />
              No real payment, order or delivery. No tax is charged in this
              demo.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
