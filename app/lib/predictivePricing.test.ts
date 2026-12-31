import assert from 'node:assert/strict';
import {test} from 'node:test';
import {promotionPricing} from './promotionPricing.ts';
import type {PromotionalCampaign} from './promotionalCampaign.ts';

const campaign: PromotionalCampaign = {
  id: 'sale',
  active: true,
  start: '2026-12-01T00:00:00Z',
  end: '2027-01-01T00:00:00Z',
  discount: 10,
  minimumPrice: 450,
  collectionIds: ['sale-collection'],
  productIds: [],
  badge: 'Sale',
  desktopHero: null,
  mobileHero: null,
  announcement: null,
};

for (const [sku, original, discounted] of [
  ['UN-3931', '3499.00', '3149.10'],
  ['UN-4866', '975.00', '877.50'],
]) {
  const product = {
    id: sku,
    collections: {nodes: [{id: 'sale-collection'}]},
    selectedOrFirstAvailableVariant: {
      price: {amount: original, currencyCode: 'USD' as const},
      compareAtPrice: null,
    },
    // The chosen variant must win over a different minimum variant price.
    priceRange: {
      minVariantPrice: {amount: '100', currencyCode: 'USD' as const},
    },
  };
  void test(`${sku}: active sale uses the selected variant and comparison`, (t) => {
    t.mock.method(Date, 'now', () => Date.parse('2026-12-31T00:00:00Z'));
    const result = promotionPricing(
      product,
      product.selectedOrFirstAvailableVariant,
      [campaign],
    );
    assert.equal(result?.price.amount, discounted);
    assert.equal(result?.compareAtPrice?.amount, original);
  });
  void test(`${sku}: expired or absent sale has no crossed-out comparison`, (t) => {
    t.mock.method(Date, 'now', () => Date.parse('2027-01-02T00:00:00Z'));
    for (const campaigns of [[campaign], []]) {
      const result = promotionPricing(
        product,
        product.selectedOrFirstAvailableVariant,
        campaigns,
      );
      assert.equal(result?.price.amount, original);
      assert.equal(result?.compareAtPrice, null);
    }
  });
}
