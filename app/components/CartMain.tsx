import {useOptimisticCart, type OptimisticCartLine} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem, type CartLine} from '~/components/CartLineItem';
import {AppointmentModal} from './AppointmentModal';
import {CartBestSellers} from './CartBestSellers';
import {CartSummary} from './CartSummary';
import {cartSavings} from '~/lib/cartSavings';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

export type LineItemChildrenMap = {[parentId: string]: CartLine[]};
/** Returns a map of all line items and their children. */
function getLineItemChildrenMap(lines: CartLine[]): LineItemChildrenMap {
  const children: LineItemChildrenMap = {};
  for (const line of lines) {
    if ('parentRelationship' in line && line.parentRelationship?.parent) {
      const parentId = line.parentRelationship.parent.id;
      if (!children[parentId]) children[parentId] = [];
      children[parentId].push(line);
    }
    if ('lineComponents' in line) {
      const nested = getLineItemChildrenMap(line.lineComponents);
      for (const [parentId, childLines] of Object.entries(nested)) {
        if (!children[parentId]) children[parentId] = [];
        children[parentId].push(...childLines);
      }
    }
  }
  return children;
}
/**
 * The main cart component that displays the cart items and summary.
 * It is used by both the /cart route and the cart aside dialog.
 */
export function CartMain({layout, cart: originalCart}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const withDiscount =
    cart &&
    Boolean(cart?.discountCodes?.filter((code) => code.applicable)?.length);
  const className = `cart-main cart-main--${layout} ${withDiscount ? 'with-discount' : ''}`;
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);
  const {saved, listTotals} = cartSavings(originalCart);

  return (
    <div className={className}>
      <CartEmpty hidden={linesCount} layout={layout} />
      <div className={`cart-details cart-details--${layout}`} hidden={!linesCount}>
        <p id="cart-lines" className="sr-only">
          Line items
        </p>
        <div className="cart-lines-list">
          <ul aria-labelledby="cart-lines">
            {(cart?.lines?.nodes ?? []).map((line) => {
              // we do not render non-parent lines at the root of the cart
              if (
                'parentRelationship' in line &&
                line.parentRelationship?.parent
              ) {
                return null;
              }
              return (
                <CartLineItem
                  key={line.id}
                  line={line}
                  listTotal={listTotals[line.id]}
                  layout={layout}
                  childrenMap={childrenMap}
                />
              );
            })}
          </ul>
        </div>
        {cartHasItems && (
          <CartSummary cart={cart} layout={layout} saved={saved} />
        )}
      </div>
    </div>
  );
}

function CartEmpty({
  hidden,
  layout,
}: {
  hidden: boolean;
  layout: CartLayout;
}) {
  const {close} = useAside();
  return (
    <div hidden={hidden} className="cart-empty">
      <span className="cart-empty-icon" aria-hidden="true">
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 8h14l1 12.5H4L5 8z" />
          <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" />
        </svg>
      </span>
      <p className="cart-empty-title">Your bag is empty</p>
      <p className="cart-empty-text">Pieces you add will show up here.</p>
      <div className="cart-empty-actions">
        <Link
          className="cart-btn cart-btn--dark"
          to="/collections"
          onClick={close}
          prefetch="viewport"
        >
          Continue shopping
        </Link>
        <AppointmentModal
          triggerLabel="Book appointment"
          triggerClassName="cart-btn"
          onOpen={close}
        />
      </div>
      <CartBestSellers empty={!hidden} layout={layout} />
    </div>
  );
}
