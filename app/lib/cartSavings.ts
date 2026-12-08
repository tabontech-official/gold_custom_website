import {savingsFor} from './discount.ts';

type Amount = {amount: string} | null | undefined;

type SavingsLine = {
  id: string;
  quantity: number;
  cost?: {
    totalAmount?: Amount;
    amountPerQuantity?: Amount;
    compareAtAmountPerQuantity?: Amount;
  } | null;
  merchandise?: {price?: Amount; compareAtPrice?: Amount} | null;
};

/**
 * What the shopper saves on the cart as Shopify priced it: the gap between
 * each line's "was" price and what it is actually charged. `listTotals` holds
 * the "was" total of the lines that have a saving, keyed by line id.
 *
 * Give it the server's cart, not the optimistic one. A pending quantity change
 * moves `quantity` before `cost`, and the two together would show a saving
 * that does not exist.
 */
export function cartSavings(
  cart: {lines?: {nodes?: SavingsLine[]} | null} | null | undefined,
) {
  const listTotals: Record<string, string> = {};
  let cents = 0;

  for (const {id, quantity, cost, merchandise} of cart?.lines?.nodes ?? []) {
    const paid = Number(cost?.totalAmount?.amount);
    const unit = Number(
      merchandise?.price?.amount ?? cost?.amountPerQuantity?.amount,
    );
    if (!Number.isFinite(paid) || !Number.isFinite(unit)) continue;

    const compareAt =
      cost?.compareAtAmountPerQuantity?.amount ??
      merchandise?.compareAtPrice?.amount;
    // savingsFor drops compare-at prices that are bad data, as the product
    // page does, so the two never disagree about whether a piece is on sale.
    const was = savingsFor(unit, compareAt) ? Number(compareAt) : unit;
    const saved = Math.round((was * quantity - paid) * 100);
    if (saved <= 0) continue;

    cents += saved;
    listTotals[id] = (was * quantity).toFixed(2);
  }

  return {saved: cents / 100, listTotals};
}
