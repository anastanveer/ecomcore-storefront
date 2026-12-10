"use client";
import Link from "next/link";
import { useCart } from "./cart-provider";
export function Header() {
  const { items, ready } = useCart();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <>
      <div className="announcement">
        Everyday objects. A little more considered.
      </div>
      <header className="site-header shell">
        <Link href="/" className="wordmark" aria-label="Forme home">
          forme<span>.</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-6 sm:gap-10"
        >
          <Link className="nav-link" href="/#collection">
            The collection
          </Link>
          <Link className="cart-link" href="/cart">
            <svg
              width="19"
              height="21"
              viewBox="0 0 20 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 7h14l1 13H2L3 7Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M6 8V5a4 4 0 0 1 8 0v3"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            Bag{" "}
            <span className="bag-count" aria-live="polite">
              {ready ? count : 0}
            </span>
          </Link>
        </nav>
      </header>
    </>
  );
}
