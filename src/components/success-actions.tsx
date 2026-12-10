"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-provider";
export function SuccessActions() {
  const { clear } = useCart();
  const [cleared, setCleared] = useState(false);
  return (
    <div className="success-actions">
      <Link href="/" className="button primary">
        Back to the collection ↗
      </Link>
      <button
        className="text-link"
        disabled={cleared}
        onClick={() => {
          clear();
          setCleared(true);
        }}
      >
        {cleared ? "Bag cleared" : "Clear my demo bag"}
      </button>
    </div>
  );
}
