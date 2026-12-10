"use client";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { useCart } from "./cart-provider";
export function AddToCart({ product }: { product: Product }) {
  const { items, updateQuantity, ready } = useCart();
  const [message, setMessage] = useState("");
  const quantity =
    items.find((item) => item.sku === product.sku)?.quantity ?? 0;
  const full = quantity >= product.stock;
  return (
    <div>
      <button
        className="button add-button"
        disabled={!ready || full}
        onClick={() => {
          updateQuantity(product.sku, quantity + 1);
          setMessage(`${product.name} added to your bag.`);
        }}
        aria-label={`Add ${product.name} to bag`}
      >
        {product.stock === 0
          ? "Out of stock"
          : full
            ? "All available stock in bag"
            : "Add to bag"}
        <span aria-hidden="true">{full ? "—" : "+"}</span>
      </button>
      <p className="sr-only" role="status">
        {message}
      </p>
    </div>
  );
}
