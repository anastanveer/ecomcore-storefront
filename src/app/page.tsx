import Image from "next/image";
import { ProductCard } from "@/components/product-ui";
import { products } from "@/lib/products";
export default function HomePage() {
  return (
    <main id="main">
      <section className="hero shell">
        <div className="hero-copy">
          <p className="eyebrow">THE EVERYDAY COLLECTION / 01</p>
          <h1>
            Simple objects.
            <br />
            <em>Better everyday.</em>
          </h1>
          <p className="hero-description">
            Thoughtfully chosen essentials for the spaces you live in and the
            moments you make.
          </p>
          <a className="button primary" href="#collection">
            Explore the collection <span aria-hidden="true">↗</span>
          </a>
          <div className="hero-note">
            <span className="note-line" />
            <p>
              A little less noise.
              <br />A little more intention.
            </p>
          </div>
        </div>
        <div className="hero-art">
          <Image
            src="/products/arc-ceramic-mug.svg"
            alt="Sculptural terracotta mug from the everyday collection"
            width={500}
            height={500}
            priority
          />
          <div className="hero-art-caption">
            <span>THE ARC MUG</span>
            <span>Made for slow mornings.</span>
          </div>
          <span className="edition">
            FORME
            <br />
            OBJECTS
            <br />
            NO. 001
          </span>
        </div>
      </section>
      <div className="values-bar">
        <div className="shell grid gap-4 sm:grid-cols-3">
          <p>
            <span aria-hidden="true">◇</span> Considered everyday essentials
          </p>
          <p>
            <span aria-hidden="true">↗</span> A better price for members
          </p>
          <p>
            <span aria-hidden="true">○</span> Simple, honest design
          </p>
        </div>
      </div>
      <section id="collection" className="shell collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LESS, BUT BETTER</p>
            <h2>
              The everyday edit<span>.</span>
            </h2>
          </div>
          <p>10 objects. Endless little moments.</p>
        </div>
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductCard
              key={product.sku}
              product={product}
              priority={index < 2}
            />
          ))}
        </div>
      </section>
      <section className="membership-banner shell">
        <div>
          <p className="eyebrow">A LITTLE THANK YOU</p>
          <h2>Good taste. Better prices.</h2>
          <p>
            Choose membership in your bag to enjoy member prices.
            <br />
            Free to opt in. No account. No recurring charge.
          </p>
        </div>
        <a className="button primary" href="/cart">
          Discover your savings <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  );
}
