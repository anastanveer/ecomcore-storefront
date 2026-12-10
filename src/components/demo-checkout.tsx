"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CheckoutQuote } from "@/lib/checkout";
import { getProduct } from "@/lib/products";
import { formatMoney } from "@/lib/cart";
import { useCart } from "./cart-provider";

export function DemoCheckout({
  quote,
  onBack,
}: {
  quote: CheckoutQuote;
  onBack: () => void;
}) {
  const [complete, setComplete] = useState(false);
  const [cleared, setCleared] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const { clear } = useCart();
  const total = quote.lines.reduce(
    (sum, line) => sum + line.unitAmount * line.quantity,
    0,
  );

  useEffect(() => {
    heading.current?.focus();
  }, [complete]);

  if (complete)
    return (
      <section className="demo-receipt">
        <span className="demo-badge">SIMULATED CHECKOUT</span>
        <div className="demo-check" aria-hidden="true">
          ✓
        </div>
        <h1 tabIndex={-1} ref={heading}>
          Demo complete.
        </h1>
        <p>You’ve reached the end of the checkout preview.</p>
        <p className="notice" role="status">
          No payment was processed and no real order was created.
        </p>
        <dl className="demo-receipt-details">
          <div>
            <dt>Demo total</dt>
            <dd>{formatMoney(total)} USD</dd>
          </div>
          <div>
            <dt>Pricing</dt>
            <dd>{quote.isMember ? "Member" : "Regular"}</dd>
          </div>
          <div>
            <dt>Payment collected</dt>
            <dd>{formatMoney(0)}</dd>
          </div>
        </dl>
        <Link className="button primary" href="/#collection">
          Continue browsing <span aria-hidden="true">↗</span>
        </Link>
        <div className="success-actions">
          <button
            className="text-link"
            disabled={cleared}
            onClick={() => {
              clear();
              setCleared(true);
            }}
          >
            {cleared ? "Demo bag cleared" : "Clear my demo bag"}
          </button>
          <button className="text-link" onClick={onBack}>
            Return to bag
          </button>
        </div>
      </section>
    );

  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">ONE LAST LOOK</p>
          <h1 ref={heading} tabIndex={-1}>
            Checkout demo<span>.</span>
          </h1>
        </div>
        <button className="text-link" onClick={onBack}>
          Back to bag
        </button>
      </div>
      <div className="cart-layout">
        <section aria-label="Checkout preview" className="demo-introduction">
          <span className="demo-badge">SIMULATED CHECKOUT</span>
          <h2>
            Your everyday essentials,
            <br />
            ready for a final look.
          </h2>
          <p>
            This preview lets you try the checkout experience. No card details
            are needed and no money will be charged.
          </p>
          <ol className="demo-steps">
            <li>
              <span aria-hidden="true">✓</span>
              <div>
                <strong>Your bag</strong>
                <p>Products, quantities and stock checked.</p>
              </div>
            </li>
            <li>
              <span aria-hidden="true">✓</span>
              <div>
                <strong>Your prices</strong>
                <p>
                  {quote.isMember
                    ? "Member prices applied to your items."
                    : "Regular prices applied to your items."}
                </p>
              </div>
            </li>
            <li>
              <span aria-hidden="true">○</span>
              <div>
                <strong>Finish the preview</strong>
                <p>See a simulated confirmation.</p>
              </div>
            </li>
          </ol>
          <div className="demo-disclosure">
            <strong>About this preview</strong>
            <p>
              This is a storefront demonstration. Finishing it creates no
              payment, order or reservation. Stripe test checkout is a separate
              mode.
            </p>
          </div>
        </section>
        <aside className="order-summary" aria-label="Demo order summary">
          <h2>Order preview</h2>
          <ul className="demo-line-items">
            {quote.lines.map((line) => {
              const product = getProduct(line.sku);
              return (
                <li key={line.sku}>
                  {product && (
                    <Image src={product.image} alt="" width={64} height={64} />
                  )}
                  <div>
                    <strong>{line.name}</strong>
                    <p>
                      {line.quantity} × {formatMoney(line.unitAmount)}
                    </p>
                  </div>
                  <span>{formatMoney(line.unitAmount * line.quantity)}</span>
                </li>
              );
            })}
          </ul>
          <div className="summary-totals">
            <p>
              <span>Pricing</span>
              <span>{quote.isMember ? "Member" : "Regular"}</span>
            </p>
            <p>
              <span>Delivery</span>
              <span>Free (demo)</span>
            </p>
            <p className="total">
              <strong>
                Demo total <small>USD</small>
              </strong>
              <strong>{formatMoney(total)}</strong>
            </p>
          </div>
          <button
            className="button primary checkout-button"
            onClick={() => setComplete(true)}
          >
            Finish demo checkout <span aria-hidden="true">↗</span>
          </button>
          <p className="small-note checkout-note">
            Simulation only. No card or payment required.
          </p>
        </aside>
      </div>
    </>
  );
}
