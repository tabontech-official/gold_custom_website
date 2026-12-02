import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

type Money = Pick<MoneyV2, 'amount' | 'currencyCode'>;
type Product = {
  title?: string | null;
  handle?: string | null;
  productType?: string | null;
  category?: {name?: string | null} | null;
  collections?: {nodes?: {handle?: string | null}[]} | null;
  selectedOrFirstAvailableVariant?: Variant | null;
  priceRange?: {minVariantPrice: Money};
};
type Variant = {price: Money; compareAtPrice?: Money | null};

/** Display only prices and compare-at prices supplied by Shopify. */
export function promotionPricing(product: Product, variant?: Variant | null) {
  const selected = variant ?? product.selectedOrFirstAvailableVariant;
  const price = selected?.price ?? product.priceRange?.minVariantPrice;
  if (!price) return null;
  const value = Number(price.amount);
  const compareAt = selected?.compareAtPrice;
  // Genuine Shopify markdowns include the existing engagement ring sales.
  if (
    compareAt &&
    Number.isFinite(Number(compareAt.amount)) &&
    Number(compareAt.amount) > value
  ) {
    return {price, compareAtPrice: compareAt, promotional: false};
  }
  return {price, compareAtPrice: null, promotional: false};
}
