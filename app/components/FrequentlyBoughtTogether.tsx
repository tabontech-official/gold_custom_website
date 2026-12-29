import {Suspense} from 'react';
import {Await, Link, useFetchers, useRouteLoaderData} from 'react-router';
import {Image, Money, useAnalytics} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';
import {cdnLoader} from '~/lib/cdnImage';
import {linesNotInCart} from '~/lib/cartLines';
import {bundlePricing} from '~/lib/bundlePricing';
import type {RootLoader} from '~/root';

type OptimisticVariant = {
  id: string;
  availableForSale: boolean;
  title: string;
  price: MoneyV2;
  image?: {
    id?: string | null;
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  product: {title: string; handle: string};
  selectedOptions: Array<{name: string; value: string}>;
};

export type BundleItem = {
  id: string;
  title: string;
  to?: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  price?: MoneyV2 | null;
  compareAtPrice?: MoneyV2 | null;
  collections?: {nodes: Array<{id: string}>} | null;
  variantId?: string | null;
  selectedVariant?: OptimisticVariant | null;
  /** Line item properties for this line (ring size, photo). */
  attributes?: Array<{key: string; value: string}>;
};

/**
 * "Frequently Bought Together" — the matching pair, bought in one click.
 *
 * Sits under the gallery in a .pdp-card — heading included — on the same
 * grey surface, and to the same edges, as the trust badges above it. The
 * heading itself is the page's plain h2, the one "You May Also Like" uses, so
 * the two suggestion sections read as one idea rather than two designs.
 *
 * It shows the two PIECES: photo + photo, each with its price under it, the
 * total, one button. No product titles, no checkboxes: what the pair looks
 * like and what each half costs is the entire offer.
 *
 * The partner arrives deferred (see pairing.ts + the product loader), so the
 * block simply isn't there until it resolves: `fallback={null}`, because the
 * partner may well be nothing at all — a piece with no real match is offered
 * none, and reserving space for a suggestion that never comes would push the
 * trust badges down on every product that has one.
 */
export function FrequentlyBoughtTogether({
  current,
  partner,
}: {
  current: BundleItem;
  partner: Promise<BundleItem | null>;
}) {
  return (
    <Suspense fallback={null}>
      <Await resolve={partner} errorElement={null}>
        {(resolved) =>
          resolved ? <Bundle items={[current, resolved]} /> : null
        }
      </Await>
    </Suspense>
  );
}

function Bundle({items}: {items: BundleItem[]}) {
  const {open} = useAside();
  const {cart} = useAnalytics();
  const root = useRouteLoaderData<RootLoader>('root');
  const cartActionPending = useFetchers().some(
    (fetcher) =>
      fetcher.state !== 'idle' &&
      fetcher.formMethod?.toLowerCase() !== 'get' &&
      fetcher.formAction?.split('?')[0] === '/cart',
  );
  const lines = items.filter((item) => item.variantId);
  const linesToAdd = linesNotInCart(
    cart,
    lines.map((item) => ({
      merchandiseId: item.variantId!,
      quantity: 1,
      ...(item.selectedVariant && {selectedVariant: item.selectedVariant}),
      ...(item.attributes?.length && {attributes: item.attributes}),
    })),
  );
  // Both halves or nothing: with no checkboxes there is no way to say "just
  // one", and one of the two is what the buy panel above already sells.
  if (lines.length < 2) return null;

  const pricing = bundlePricing(items, root?.promotionalCampaigns);
  if (!pricing) return null;

  return (
    <section className="fbt pdp-card">
      <h2 className="fbt-title">Frequently Bought Together</h2>
      <div className="fbt-body">
        <div className="fbt-thumbs">
          {items.map((item, index) => (
            <div className="fbt-thumb-cell" key={item.id}>
              {index > 0 && (
                <span className="fbt-plus" aria-hidden="true">
                  +
                </span>
              )}
              <div className="fbt-thumb-item">
                <Thumb item={item} />
                <div className="fbt-thumb-prices">
                  {pricing.items[index].compareAtPrice && (
                    <Money
                      as="s"
                      className="fbt-was"
                      data={pricing.items[index].compareAtPrice!}
                      withoutTrailingZeros
                    />
                  )}
                  <Money
                    as="span"
                    className="fbt-thumb-price"
                    data={pricing.items[index].price}
                    withoutTrailingZeros
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="fbt-buy">
          <p className="fbt-total">
            <span>Total price</span>
            {pricing.originalTotal && (
              <Money as="s" className="fbt-was" data={pricing.originalTotal} />
            )}
            <strong>
              <Money as="span" data={pricing.total} />
            </strong>
          </p>
          <AddToCartButton
            className="btn fbt-add"
            onClick={() => open('cart')}
            disabled={cartActionPending || linesToAdd.length === 0}
            lines={linesToAdd}
          >
            {cartActionPending
              ? 'Updating bag…'
              : linesToAdd.length === 0
                ? 'Already in bag'
                : linesToAdd.length < lines.length
                  ? 'Add remaining item to bag'
                  : 'Add both to bag'}
          </AddToCartButton>
        </div>
      </div>
    </section>
  );
}

/**
 * The image is the only description of the piece here, so it keeps the title
 * as its alt text and its link — a shopper who wants to know what the second
 * one is taps it.
 */
function Thumb({item}: {item: BundleItem}) {
  const image = item.imageUrl ? (
    <Image
      loader={cdnLoader}
      src={item.imageUrl}
      alt={item.imageAlt || item.title}
      aspectRatio="1/1"
      sizes="130px"
      loading="lazy"
    />
  ) : null;
  return item.to ? (
    <Link
      className="fbt-thumb"
      to={item.to}
      prefetch="intent"
      title={item.title}
    >
      {image}
    </Link>
  ) : (
    <div className="fbt-thumb">{image}</div>
  );
}
