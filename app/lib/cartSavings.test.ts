// Run with: node app/lib/cartSavings.test.ts
import assert from 'node:assert/strict';
import {cartSavings} from './cartSavings.ts';

const line = (
  id: string,
  quantity: number,
  price: string,
  compareAt: string | null,
  total = (Number(price) * quantity).toFixed(2),
) => ({
  id,
  quantity,
  cost: {
    totalAmount: {amount: total},
    amountPerQuantity: {amount: price},
    compareAtAmountPerQuantity: compareAt ? {amount: compareAt} : null,
  },
  merchandise: {
    price: {amount: price},
    compareAtPrice: compareAt ? {amount: compareAt} : null,
  },
});
const cart = (...nodes: any[]) => ({lines: {nodes}});

// Sale price, counted per unit.
assert.deepEqual(cartSavings(cart(line('a', 2, '100.00', '150.00'))), {
  saved: 100,
  listTotals: {a: '300.00'},
});
// Full price saves nothing.
assert.deepEqual(cartSavings(cart(line('a', 1, '100.00', null))), {
  saved: 0,
  listTotals: {},
});
// A compare-at 10,000x too big is bad data, not a saving.
assert.equal(cartSavings(cart(line('a', 1, '100.00', '1000000.00'))).saved, 0);
// A Shopify discount on the line counts, with or without a sale price.
assert.equal(cartSavings(cart(line('a', 1, '100.00', null, '90.00'))).saved, 10);
// Lines still being added have no cost yet.
assert.equal(cartSavings(cart({id: 'a', quantity: 1, merchandise: {}})).saved, 0);
assert.equal(cartSavings(null).saved, 0);

console.log('cartSavings ok');
