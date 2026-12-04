import type {ReactNode, RefObject} from 'react';
import {Money} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

/**
 * Phone-only buy bar along the bottom of the product page, there from page
 * load. On a phone it is the ONLY Add to bag and heart on screen: the buy
 * box's own row is hidden below 48em (app.css), but stays in the DOM because
 * this bar clicks it.
 *
 * It owns no cart logic. Its button clicks the real Add to bag in the buy box,
 * so the ring size line attribute, the pendant photo, the optimistic cart, the
 * drawer opening and the add_to_cart event all stay in the one place that
 * already does them. When the real button cannot add (sold out, already in
 * the bag, a Picture Pendant still without its photo), it takes the shopper
 * to the control that needs them instead.
 *
 */
export function StickyAddToCart({
  buyBox,
  price,
  availableForSale,
  wishlist,
}: {
  /** The purchase card, which holds the real Add to bag. */
  buyBox: RefObject<HTMLElement>;
  price?: MoneyV2;
  availableForSale: boolean;
  /** The heart, beside the button. */
  wishlist?: ReactNode;
}) {
  const onClick = () => {
    const box = buyBox.current;
    if (!box) return;
    // The real Add to bag is the one inside the cart <form>. The Picture
    // Pendant's "Add your photo" button borrows .product-atc for its look but
    // sits in no form, and it is exactly the control to send the shopper to.
    const main = box.querySelector<HTMLButtonElement>('form .product-atc');
    if (main && !main.disabled) {
      main.click();
      return;
    }
    // Disabled (sold out, already in the bag): another option is the fix, so
    // the first selector. No Add to bag at all: the buy row's first button,
    // which is the photo upload. A single-variant sold-out piece has neither,
    // and lands on its own disabled "Sold out" button.
    const target =
      (main && box.querySelector<HTMLElement>('.variant-select-trigger')) ||
      box.querySelector<HTMLElement>('.product-buy-row button');
    if (!target) return;
    target.scrollIntoView({
      block: 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
    target.focus({preventScroll: true});
  };

  return (
    <div className="sticky-atc">
      {/* Never disabled, unlike the button it stands in for: a dead button at
          the bottom of the screen explains nothing, while this one scrolls to
          whatever is blocking the add. */}
      <button
        className="btn product-atc sticky-atc-btn"
        onClick={onClick}
        type="button"
      >
        {availableForSale ? (
          <>
            Add to bag
            {price && (
              <>
                {' — '}
                <Money as="span" data={price} />
              </>
            )}
          </>
        ) : (
          'Sold out'
        )}
      </button>
      {wishlist}
    </div>
  );
}
