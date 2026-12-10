import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Prices, Stock } from "@/components/product-ui";
import { getProductBySlug, products } from "@/lib/products";
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const product = getProductBySlug((await params).slug);
  return { title: product?.name ?? "Product not found" };
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const product = getProductBySlug((await params).slug);
  if (!product) notFound();
  return (
    <main id="main" className="shell page-space">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/#collection">Collection</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>
      <div className="detail-grid">
        <div className="detail-image">
          <Image
            src={product.image}
            width={700}
            height={700}
            alt={`Original illustration of ${product.name.toLowerCase()}`}
            priority
          />
        </div>
        <section className="detail-copy">
          <p className="eyebrow">
            {product.category} / {product.sku}
          </p>
          <h1>{product.name}</h1>
          <Stock stock={product.stock} />
          <p className="detail-description">{product.description}</p>
          <p className="detail-spec">{product.details}</p>
          <Prices product={product} />
          <AddToCart product={product} />
          <p className="small-note">
            Member prices are available when you opt in in your bag. Membership
            is free for this demo.
          </p>
          <div className="detail-footnote">
            Original product illustration. Fictional product and stock.
            <br />
            Test checkout only; no real order will be placed.
          </div>
        </section>
      </div>
    </main>
  );
}
