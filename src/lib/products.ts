import catalog from "@/data/products.json";
export type Product = (typeof catalog)[number];
export const products: readonly Product[] = catalog;
export function getProduct(sku: string) {
  return products.find((product) => product.sku === sku);
}
export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
