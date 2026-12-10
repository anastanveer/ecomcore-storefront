import type { Metadata } from "next";
import Link from "next/link";
import { CartProvider } from "@/components/cart-provider";
import { Header } from "@/components/header";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Forme — Objects for everyday living",
    template: "%s | Forme",
  },
  description:
    "A fictional collection of considered home essentials. EcomCore technical assignment with test checkout.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <CartProvider>
          <Header />
          {children}
          <footer className="site-footer">
            <div className="shell flex flex-col justify-between gap-6 sm:flex-row">
              <div>
                <Link href="/" className="wordmark">
                  forme.
                </Link>
                <p>Good things, for everyday.</p>
              </div>
              <p className="footer-note">
                A fictional storefront · EcomCore assignment
                <br />
                Mock stock. Stripe test payments only.
                <br />
                No real orders or deliveries.
              </p>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
