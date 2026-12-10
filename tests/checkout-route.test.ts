import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/checkout/route";
import { getStripe } from "@/lib/stripe";
const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("stripe", () => ({
  default: class {
    checkout = { sessions: { create } };
  },
}));
function request(body: unknown, origin = "http://localhost:3000") {
  return new Request("http://localhost:3000/api/checkout", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
const cart = { items: [{ sku: "FRM-001", quantity: 2 }], isMember: true };
beforeEach(() => {
  vi.stubEnv("CHECKOUT_MODE", "stripe");
  vi.stubEnv("SITE_URL", "http://localhost:3000");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake_unit_test");
  create.mockReset();
});
afterEach(() => vi.unstubAllEnvs());
describe("checkout HTTP boundary", () => {
  it("passes trusted member line items and fixed return URLs to Stripe", async () => {
    create.mockResolvedValue({
      livemode: false,
      url: "https://checkout.stripe.com/test-session",
    });
    expect((await POST(request(cart))).status).toBe(200);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "payment",
        line_items: [
          expect.objectContaining({
            quantity: 2,
            price_data: expect.objectContaining({
              currency: "usd",
              unit_amount: 2200,
            }),
          }),
        ],
        success_url:
          "http://localhost:3000/checkout/success?session_id={CHECKOUT_SESSION_ID}",
        cancel_url: "http://localhost:3000/cart?checkout=cancelled",
      }),
    );
  });
  it("rejects bad stock before calling Stripe", async () => {
    expect(
      (
        await POST(
          request({
            items: [{ sku: "FRM-001", quantity: 9 }],
            isMember: false,
          }),
        )
      ).status,
    ).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
  it("rejects cross-origin requests", async () => {
    expect((await POST(request(cart, "https://evil.example"))).status).toBe(
      403,
    );
    expect(create).not.toHaveBeenCalled();
  });
  it("rejects invalid JSON and oversized requests", async () => {
    const malformed = new Request("http://localhost:3000/api/checkout", {
      method: "POST",
      headers: { origin: "http://localhost:3000" },
      body: "{",
    });
    expect((await POST(malformed)).status).toBe(400);
    expect((await POST(request({ filler: "x".repeat(10001) }))).status).toBe(
      413,
    );
  });
  it("rejects missing and live secrets", async () => {
    for (const secret of ["", "sk_live_never_allowed", "sk_test_replace_me"]) {
      vi.stubEnv("STRIPE_SECRET_KEY", secret);
      expect(() => getStripe()).toThrow(/Test checkout/);
      expect((await POST(request(cart))).status).toBe(503);
    }
    expect(create).not.toHaveBeenCalled();
  });
  it("rejects unsafe site URLs", async () => {
    vi.stubEnv("SITE_URL", "http://example.com");
    expect((await POST(request(cart))).status).toBe(503);
  });
  it("does not leak Stripe errors or accept a live session", async () => {
    create.mockRejectedValueOnce(new Error("private gateway detail"));
    const response = await POST(request(cart));
    expect(response.status).toBe(502);
    expect(JSON.stringify(await response.json())).not.toContain("private");
    create.mockResolvedValueOnce({
      livemode: true,
      url: "https://checkout.stripe.com/live",
    });
    expect((await POST(request(cart))).status).toBe(502);
  });
});

describe("explicit demo mode", () => {
  it("returns a server-priced quote without contacting Stripe", async () => {
    vi.stubEnv("CHECKOUT_MODE", "demo");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    const response = await POST(
      request({
        ...cart,
        items: [{ sku: "FRM-001", quantity: 2, unitAmount: 1 }],
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      mode: "demo",
      quote: {
        isMember: true,
        lines: [
          {
            sku: "FRM-001",
            name: "Arc ceramic mug",
            quantity: 2,
            unitAmount: 2200,
          },
        ],
      },
    });
    expect(create).not.toHaveBeenCalled();
  });
  it("keeps stock and request validation in simulation", async () => {
    vi.stubEnv("CHECKOUT_MODE", "demo");
    expect(
      (
        await POST(
          request({
            items: [{ sku: "FRM-005", quantity: 1 }],
            isMember: false,
          }),
        )
      ).status,
    ).toBe(400);
    expect((await POST(request(cart, "https://evil.example"))).status).toBe(
      403,
    );
    expect(create).not.toHaveBeenCalled();
  });
  it("cannot be enabled by client input or by a missing Stripe key", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    expect(
      (await POST(request({ ...cart, mode: "demo", demo: true }))).status,
    ).toBe(503);
    expect(create).not.toHaveBeenCalled();
  });
});
