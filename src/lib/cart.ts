import { getProduct } from "./products";
export type CartItem = { sku: string; quantity: number };
export type CartState = { items: CartItem[]; isMember: boolean };
export const emptyCart: CartState = { items: [], isMember: false };
export const CART_KEY = "forme-cart-v1";
export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
export function unitPrice(
  product: { regularPrice: number; memberPrice: number },
  isMember: boolean,
) {
  return isMember ? product.memberPrice : product.regularPrice;
}
export function cartTotals(items: CartItem[], isMember: boolean) {
  return items.reduce(
    (totals, item) => {
      const product = getProduct(item.sku);
      if (!product) return totals;
      totals.regular += product.regularPrice * item.quantity;
      totals.total += unitPrice(product, isMember) * item.quantity;
      return totals;
    },
    { regular: 0, total: 0 },
  );
}
export function setQuantity(
  items: CartItem[],
  sku: string,
  quantity: number,
): CartItem[] {
  const product = getProduct(sku);
  if (!product || !Number.isSafeInteger(quantity) || quantity < 0) return items;
  const next = Math.min(quantity, product.stock);
  if (next === 0) return items.filter((item) => item.sku !== sku);
  return items.some((item) => item.sku === sku)
    ? items.map((item) => (item.sku === sku ? { sku, quantity: next } : item))
    : [...items, { sku, quantity: next }];
}
// Local storage is untrusted. Discard invalid rows, combine duplicates and clamp to mock stock.
export function restoreCart(value: unknown): CartState {
  if (
    !value ||
    typeof value !== "object" ||
    !("items" in value) ||
    !Array.isArray(value.items)
  )
    return emptyCart;
  let items: CartItem[] = [];
  for (const row of value.items.slice(0, 100)) {
    if (
      !row ||
      typeof row !== "object" ||
      typeof row.sku !== "string" ||
      !Number.isSafeInteger(row.quantity) ||
      row.quantity <= 0
    )
      continue;
    const existing = items.find((item) => item.sku === row.sku)?.quantity ?? 0;
    items = setQuantity(items, row.sku, existing + row.quantity);
  }
  return { items, isMember: "isMember" in value && value.isMember === true };
}
