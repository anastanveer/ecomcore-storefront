import { NextResponse } from "next/server";
import { CheckoutValidationError, validateCheckout } from "@/lib/checkout";
import {
  CheckoutConfigurationError,
  getSiteUrl,
  getStripe,
} from "@/lib/stripe";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const siteUrl = getSiteUrl();
    if (request.headers.get("origin") !== siteUrl)
      return NextResponse.json(
        { error: "Checkout must start from this storefront." },
        { status: 403 },
      );
    const text = await request.text();
    if (text.length > 10000)
      return NextResponse.json(
        { error: "Cart request is too large." },
        { status: 413 },
      );
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request." },
        { status: 400 },
      );
    }
    const { lines, isMember } = validateCheckout(body);
    // Simulation is opt-in server configuration, never a client-controlled fallback.
    if (process.env.CHECKOUT_MODE === "demo") {
      return NextResponse.json({ mode: "demo", quote: { lines, isMember } });
    }
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      line_items: lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "usd",
          unit_amount: line.unitAmount,
          product_data: { name: line.name, metadata: { sku: line.sku } },
        },
      })),
      metadata: { membership: String(isMember), assignment: "ecomcore-demo" },
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart?checkout=cancelled`,
    });
    if (session.livemode || !session.url)
      throw new Error("Expected a test checkout session.");
    return NextResponse.json({ mode: "stripe", url: session.url });
  } catch (error) {
    if (error instanceof CheckoutValidationError)
      return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof CheckoutConfigurationError)
      return NextResponse.json({ error: error.message }, { status: 503 });
    return NextResponse.json(
      { error: "Checkout is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }
}
