import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { AddToCart } from "./add-to-cart";
export function Prices({ product }: { product: Product }) {
  return (
    <div className="prices">
      <p>
        <span className="price-label">Regular</span>
        <span>{formatMoney(product.regularPrice)}</span>
      </p>
      <p className="member-price">
        <span className="price-label">Member</span>
        <strong>{formatMoney(product.memberPrice)}</strong>
      </p>
    </div>
  );
}
export function Stock({ stock }: { stock: number }) {
  return (
    <span className={`stock ${stock === 0 ? "sold-out" : ""}`}>
      <span aria-hidden="true" />
      {stock === 0
        ? "Out of stock"
        : stock <= 3
          ? `Only ${stock} left`
          : `${stock} in stock`}
    </span>
  );
}
export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
    <article className="product-card">
      <Link
        className="product-image"
        href={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
      >
        <Image
          src={product.image}
          alt={`Original illustration of ${product.name.toLowerCase()}`}
          width={500}
          height={500}
          priority={priority}
        />
        <span className="image-label">{product.category}</span>
        {product.stock === 0 && (
          <span className="unavailable-label">Back soon</span>
        )}
      </Link>
      <div className="product-meta">
        <h3>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <Stock stock={product.stock} />
      </div>
      <Prices product={product} />
      <AddToCart product={product} />
    </article>
  );
}
