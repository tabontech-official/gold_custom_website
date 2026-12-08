import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {CartForm, Money, type OptimisticCart} from '@shopify/hydrogen';
import {Fragment, useEffect, useRef, useState} from 'react';
import {Link, useFetcher} from 'react-router';
import {useAside} from './Aside';
import {FinancingLink} from './FinancingLink';
import {formatUsd} from '~/lib/discount';
import {FINANCE_LINKS} from '~/lib/finance';

/** True for any finite amount, zero included; false for missing, blank or
 *  non-numeric values. */
function isValidAmount(amount: string | number | null | undefined) {
  if (amount === null || amount === undefined) return false;
  if (String(amount).trim() === '') return false;
  return Number.isFinite(Number(amount));
}

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
  /** Dollars off the pieces' regular prices — see cartSavings. */
  saved: number;
};

export function CartSummary({cart, layout, saved}: CartSummaryProps) {
  const className =
    layout === 'page' ? 'cart-summary-page' : 'cart-summary-aside';
  const subtotal = cart?.cost?.subtotalAmount;

  return (
    <div className={className}>
      {layout === 'page' && <h4>Order summary</h4>}
      {/* Both layouts: drawer-only, a note added there looked lost on /cart.
          Checkout doesn't show it either way — it lands on the order (admin →
          order → Notes). */}
      <CartNote note={cart?.note} />
      <dl className="cart-totals">
        <div>
          <dt>Standard U.S. shipping</dt>
          <dd>Free</dd>
        </div>
        {saved >= 1 && (
          <div className="cart-totals-saved">
            <dt>You save</dt>
            <dd>{formatUsd(saved)}</dd>
          </div>
        )}
        <div className="cart-totals-main">
          <dt>
            Subtotal <small>Taxes calculated at checkout</small>
          </dt>
          <dd>
            {/* A numeric check, not truthiness: a subtotal of 0 is real and
                shows as $0.00. Only a missing or non-numeric amount shows "-". */}
            {subtotal && isValidAmount(subtotal.amount) ? (
              <Money data={subtotal} />
            ) : (
              '-'
            )}
          </dd>
        </div>
      </dl>

      {layout === 'page' && (
        <div className="cart-codes">
          <CartDiscounts discountCodes={cart?.discountCodes} />
          <CartGiftCard giftCardCodes={cart?.appliedGiftCards} />
        </div>
      )}

      <div className="cart-actions">
        {layout === 'aside' && <ViewCartLink />}
        <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} />
      </div>
      {/* /cart only: the drawer keeps to the pieces, the price and the way out. */}
      {layout === 'page' && (
        <div className="cart-extras">
          <CartFinancing />
          <CartTrust />
        </div>
      )}
    </div>
  );
}

const LENDERS = [
  {label: 'Acima', name: 'Acima Leasing', href: FINANCE_LINKS.acima},
  {
    label: 'American First',
    name: 'American First Finance',
    href: FINANCE_LINKS.americanFirst,
  },
  {
    label: 'Progressive',
    name: 'Progressive Leasing',
    href: FINANCE_LINKS.progressive,
  },
];

/**
 * No monthly amount on purpose: quoting one is lending advertising, with
 * disclosures attached. Shop Pay states its own at checkout.
 */
function CartFinancing() {
  return (
    <p className="cart-financing">
      <strong>Pay over time</strong>
      Shop Pay at checkout, or apply with{' '}
      {LENDERS.map(({label, ...partner}, index) => (
        <Fragment key={label}>
          {index > 0 && (index === LENDERS.length - 1 ? ' or ' : ', ')}
          <FinancingLink partner={partner} location="cart_page">
            {label}
          </FinancingLink>
        </Fragment>
      ))}
      . Subject to approval.
    </p>
  );
}

/**
 * Same rule as trustClaims.ts: only what a policy backs. Not "solid gold" (the
 * store sells hollow and semi-solid pieces too), and returns and warranty are
 * for manufacturing defects only.
 */
function CartTrust() {
  return (
    <ul className="cart-trust">
      <li>10K &amp; 14K gold</li>
      <li>Secure checkout</li>
      <li>Defect warranty</li>
      <li>
        <Link to="/policies/refund-policy">14-day defect exchange</Link>
      </li>
    </ul>
  );
}

function ViewCartLink() {
  const {close} = useAside();
  return (
    <Link className="cart-btn" to="/cart" onClick={close}>
      View bag
    </Link>
  );
}

/** Toggleable order note saved to the cart. */
function CartNote({note}: {note?: string | null}) {
  const fetcher = useFetcher();
  const [open, setOpen] = useState(Boolean(note));
  // Optimistic value from an in-flight save, falls back to the server note.
  const pending = fetcher.formData?.get('note');
  const value = typeof pending === 'string' ? pending : (note ?? '');

  return (
    <div className={`cart-note ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="cart-note-toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <NoteIcon />
        <span>{note ? 'Edit order note' : 'Add a note to your order'}</span>
      </button>
      {open && (
        <fetcher.Form method="post" action="/cart" className="cart-note-form">
          <input
            type="hidden"
            name="cartFormInput"
            value={JSON.stringify({action: CartForm.ACTIONS.NoteUpdate})}
          />
          <textarea
            name="note"
            rows={3}
            defaultValue={value}
            placeholder="Add gift message or special instructions…"
          />
          <button
            type="submit"
            className="cart-pill"
            disabled={fetcher.state !== 'idle'}
          >
            {fetcher.state !== 'idle' ? 'Saving…' : 'Save note'}
          </button>
        </fetcher.Form>
      )}
    </div>
  );
}

function NoteIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  );
}

function CartCheckoutActions({checkoutUrl}: {checkoutUrl?: string}) {
  if (!checkoutUrl) return null;

  return (
    <a
      className="cart-btn cart-btn--dark"
      href={checkoutUrl}
      target="_self"
    >
      Check out
    </a>
  );
}

function CartDiscounts({
  discountCodes,
}: {
  discountCodes?: CartApiQueryFragment['discountCodes'];
}) {
  const codes: string[] =
    discountCodes
      ?.filter((discount) => discount.applicable)
      ?.map(({code}) => code) || [];

  return (
    <div>
      {/* Have existing discount, display it with a remove option */}
      <dl hidden={!codes.length}>
        <div>
          <dt>Discount(s)</dt>
          <UpdateDiscountForm>
            <div className="cart-discount">
              <code>{codes?.join(', ')}</code>
              <button
                type="submit"
                className="cart-pill"
                aria-label="Remove discount"
              >
                Remove
              </button>
            </div>
          </UpdateDiscountForm>
        </div>
      </dl>

      {/* Show an input to apply a discount */}
      <UpdateDiscountForm discountCodes={codes}>
        <div>
          <label htmlFor="discount-code-input" className="sr-only">
            Discount code
          </label>
          <input
            id="discount-code-input"
            type="text"
            name="discountCode"
            placeholder="Discount code"
          />
          <button
            type="submit"
            className="cart-pill"
            aria-label="Apply discount code"
          >
            Apply
          </button>
        </div>
      </UpdateDiscountForm>
    </div>
  );
}

function UpdateDiscountForm({
  discountCodes,
  children,
}: {
  discountCodes?: string[];
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{
        discountCodes: discountCodes || [],
      }}
    >
      {children}
    </CartForm>
  );
}

function CartGiftCard({
  giftCardCodes,
}: {
  giftCardCodes: CartApiQueryFragment['appliedGiftCards'] | undefined;
}) {
  const giftCardCodeInput = useRef<HTMLInputElement>(null);
  const giftCardAddFetcher = useFetcher({key: 'gift-card-add'});

  useEffect(() => {
    if (giftCardAddFetcher.data) {
      giftCardCodeInput.current!.value = '';
    }
  }, [giftCardAddFetcher.data]);

  return (
    <div>
      {giftCardCodes && giftCardCodes.length > 0 && (
        <dl>
          <dt>Applied Gift Card(s)</dt>
          {giftCardCodes.map((giftCard) => (
            <RemoveGiftCardForm key={giftCard.id} giftCardId={giftCard.id}>
              <div className="cart-discount">
                <code>***{giftCard.lastCharacters}</code>
                <Money data={giftCard.amountUsed} />
                <button type="submit" className="cart-pill">
                  Remove
                </button>
              </div>
            </RemoveGiftCardForm>
          ))}
        </dl>
      )}

      <AddGiftCardForm fetcherKey="gift-card-add">
        <div>
          <input
            type="text"
            name="giftCardCode"
            placeholder="Gift card code"
            ref={giftCardCodeInput}
          />
          <button
            type="submit"
            className="cart-pill"
            disabled={giftCardAddFetcher.state !== 'idle'}
          >
            Apply
          </button>
        </div>
      </AddGiftCardForm>
    </div>
  );
}

function AddGiftCardForm({
  fetcherKey,
  children,
}: {
  fetcherKey?: string;
  children: React.ReactNode;
}) {
  return (
    <CartForm
      fetcherKey={fetcherKey}
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesAdd}
    >
      {children}
    </CartForm>
  );
}

function RemoveGiftCardForm({
  giftCardId,
  children,
}: {
  giftCardId: string;
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesRemove}
      inputs={{
        giftCardCodes: [giftCardId],
      }}
    >
      {children}
    </CartForm>
  );
}
