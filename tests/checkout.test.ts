import { describe, expect, it } from "vitest";
import { validateCheckout } from "@/lib/checkout";
describe("server checkout validation", () => {
  it("rebuilds regular/member prices from the catalog, ignoring injected prices", () => {
    const items = [
      {
        sku: "FRM-001",
        quantity: 2,
        unitAmount: 1,
        regularPrice: 0,
        memberPrice: 0,
      },
    ];
    expect(
      validateCheckout({ items, isMember: false }).lines[0].unitAmount,
    ).toBe(2800);
    expect(
      validateCheckout({ items, isMember: true }).lines[0].unitAmount,
    ).toBe(2200);
  });
  it.each([0, -1, 1.5, "1", null, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "rejects invalid quantity %s",
    (quantity) => {
      expect(() =>
        validateCheckout({
          items: [{ sku: "FRM-001", quantity }],
          isMember: false,
        }),
      ).toThrow();
    },
  );
  it.each([
    null,
    {},
    { items: [], isMember: false },
    { items: [{ sku: "FRM-001", quantity: 1 }], isMember: "true" },
    { items: Array(11).fill({ sku: "FRM-001", quantity: 1 }), isMember: false },
  ])("rejects invalid cart shape", (value) => {
    expect(() => validateCheckout(value)).toThrow();
  });
  it("rejects unknown SKU, out-of-stock, excess quantities and duplicate SKU bypasses", () => {
    for (const [sku, quantity] of [
      ["missing", 1],
      ["FRM-005", 1],
      ["FRM-001", 9],
    ])
      expect(() =>
        validateCheckout({ items: [{ sku, quantity }], isMember: false }),
      ).toThrow();
    expect(() =>
      validateCheckout({
        items: [
          { sku: "FRM-001", quantity: 5 },
          { sku: "FRM-001", quantity: 5 },
        ],
        isMember: true,
      }),
    ).toThrow(/Duplicate/);
    expect(
      validateCheckout({
        items: [{ sku: "FRM-001", quantity: 8 }],
        isMember: false,
      }).lines[0].quantity,
    ).toBe(8);
  });
});
