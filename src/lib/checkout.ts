import { getProduct } from "./products";
import { unitPrice } from "./cart";
export class CheckoutValidationError extends Error {}
export function validateCheckout(value: unknown) {
  if (
    !value ||
    typeof value !== "object" ||
    !("isMember" in value) ||
    typeof value.isMember !== "boolean" ||
    !("items" in value) ||
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    value.items.length > 10
  ) {
    throw new CheckoutValidationError(
      "Send a non-empty cart and a membership choice.",
    );
  }
  const seen = new Set<string>();
  const isMember = value.isMember;
  const lines = value.items.map((row: unknown) => {
    if (
      !row ||
      typeof row !== "object" ||
      !("sku" in row) ||
      typeof row.sku !== "string" ||
      !("quantity" in row) ||
      typeof row.quantity !== "number" ||
      !Number.isSafeInteger(row.quantity) ||
      row.quantity <= 0
    ) {
      throw new CheckoutValidationError(
        "Each item needs a valid SKU and a positive whole quantity.",
      );
    }
    const product = getProduct(row.sku);
    if (!product)
      throw new CheckoutValidationError(
        "A product is no longer available. Please review your cart.",
      );
    if (seen.has(row.sku))
      throw new CheckoutValidationError("Duplicate SKUs are not allowed.");
    seen.add(row.sku);
    if (row.quantity > product.stock)
      throw new CheckoutValidationError(
        `${product.name}: only ${product.stock} available. Please update your cart.`,
      );
    return {
      sku: product.sku,
      name: product.name,
      quantity: row.quantity,
      unitAmount: unitPrice(product, isMember),
    };
  });
  return { isMember, lines };
}

export type CheckoutQuote = ReturnType<typeof validateCheckout>;
