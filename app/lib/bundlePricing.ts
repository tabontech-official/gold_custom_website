import {promotionPricing} from './promotionPricing.ts';
import type {PromotionalCampaign} from './promotionalCampaign.ts';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

type BundlePriceItem = {
  id: string;
  price?: MoneyV2 | null;
  compareAtPrice?: MoneyV2 | null;
  collections?: {nodes: Array<{id: string}>} | null;
};

/** Price one of each selected variant, applying each product's own promotion. */
export function bundlePricing(
  items: BundlePriceItem[],
  campaigns?: PromotionalCampaign[],
) {
  const currencyCode = items[0]?.price?.currencyCode;
  if (
    !currencyCode ||
    items.some(
      (item) => !item.price || item.price.currencyCode !== currencyCode,
    )
  )
    return null;
  const priced = items.map((item) => {
    const pricing = promotionPricing(
      item,
      {price: item.price!, compareAtPrice: item.compareAtPrice},
      campaigns,
    )!;
    return {price: pricing.price, compareAtPrice: pricing.compareAtPrice};
  });
  // Sum minor units so mixed discounts don't introduce floating-point pennies.
  const total = priced.reduce(
    (sum, item) => sum + Math.round(Number(item.price.amount) * 100),
    0,
  );
  const original = priced.reduce(
    (sum, item) =>
      sum +
      Math.round(Number((item.compareAtPrice ?? item.price).amount) * 100),
    0,
  );
  const money = (amount: number): MoneyV2 => ({
    amount: (amount / 100).toFixed(2),
    currencyCode,
  });
  return {
    items: priced,
    total: money(total),
    originalTotal: original > total ? money(original) : null,
    savings: original > total ? money(original - total) : null,
  };
}
