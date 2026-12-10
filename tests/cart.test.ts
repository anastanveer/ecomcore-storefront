import { describe, expect, it } from "vitest";
import { cartTotals, formatMoney, restoreCart, setQuantity } from "@/lib/cart";
import { products } from "@/lib/products";
describe("catalog and cart", () => {
  it("has ten unique products with valid integer prices and stock", () => {
    expect(products).toHaveLength(10);
    expect(new Set(products.map((p) => p.sku)).size).toBe(10);
    for (const product of products) {
      expect(Number.isSafeInteger(product.regularPrice)).toBe(true);
      expect(Number.isSafeInteger(product.memberPrice)).toBe(true);
      expect(product.memberPrice).toBeLessThan(product.regularPrice);
      expect(product.memberPrice).toBeGreaterThan(0);
      expect(Number.isSafeInteger(product.stock)).toBe(true);
      expect(product.stock).toBeGreaterThanOrEqual(0);
    }
  });
  it("calculates regular/member totals in cents without mutating quantities", () => {
    const items = [
      { sku: "FRM-001", quantity: 2 },
      { sku: "FRM-002", quantity: 1 },
    ];
    expect(cartTotals(items, false)).toEqual({ regular: 10400, total: 10400 });
    expect(cartTotals(items, true)).toEqual({ regular: 10400, total: 8300 });
    expect(items[0].quantity).toBe(2);
    expect(cartTotals([], true)).toEqual({ regular: 0, total: 0 });
    expect(formatMoney(2200)).toBe("$22.00");
  });
  it("adds, updates, clamps stock and removes lines", () => {
    let items = setQuantity([], "FRM-001", 1);
    items = setQuantity(items, "FRM-001", 2);
    expect(items).toEqual([{ sku: "FRM-001", quantity: 2 }]);
    expect(setQuantity(items, "FRM-001", 999)[0].quantity).toBe(8);
    expect(setQuantity(items, "FRM-001", 0)).toEqual([]);
    expect(setQuantity([], "FRM-005", 1)).toEqual([]);
    expect(setQuantity(items, "unknown", 1)).toEqual(items);
    for (const quantity of [-1, 1.5, NaN, Infinity])
      expect(setQuantity(items, "FRM-001", quantity)).toEqual(items);
  });
  it("sanitizes persisted storage, combines duplicates and drops unavailable rows", () => {
    expect(restoreCart(null)).toEqual({ items: [], isMember: false });
    expect(
      restoreCart({
        items: [
          { sku: "FRM-001", quantity: 6 },
          { sku: "FRM-001", quantity: 6 },
          { sku: "FRM-005", quantity: 1 },
          { sku: "invalid", quantity: 1 },
          { sku: "FRM-002", quantity: "2" },
          null,
        ],
        isMember: "true",
      }),
    ).toEqual({ items: [{ sku: "FRM-001", quantity: 8 }], isMember: false });
    expect(restoreCart({ items: [], isMember: true }).isMember).toBe(true);
  });
});
