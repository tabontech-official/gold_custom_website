import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  useLoaderData,
  Await,
  useFetcher,
  useRouteLoaderData,
  Link,
} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useAnalytics,
} from '@shopify/hydrogen';
import type {
  ProductRecommendationsQuery,
  RecommendedItemFragment,
} from 'storefrontapi.generated';
import {CachePrice, CacheCatalog, CacheStatic} from '~/lib/cache';
import {groupProducts, productGroupKey} from '~/lib/productGroups';
import {
  merchantProductSpecRows,
  productFacts,
  stripDuplicatedSpecLines,
  variantWeightLabel,
  type SpecCell,
} from '~/lib/productSpecs';
import {ProductPrice} from '~/components/ProductPrice';
import {promotionPricing} from '~/lib/promotionPricing';
import {ProductGallery, type GalleryMedia} from '~/components/ProductGallery';
import {ProductForm} from '~/components/ProductForm';
import {StickyAddToCart} from '~/components/StickyAddToCart';
import {HorizontalCarousel} from '~/components/HorizontalCarousel';
import {GoogleReviewsSection} from '~/components/GoogleReviewsSection';
import {ProductItem} from '~/components/ProductItem';
import {Breadcrumb} from '~/components/Breadcrumb';
import {ShareButtons} from '~/components/ShareButtons';
import {getMegaMenuParentCrumb} from '~/lib/megaMenu';
import {useWishlistToggle} from '~/hooks/useWishlistToggle';
import {
  collectionLabel,
  getProductCategoryMatch,
  productCanonicalPath,
  productIndexPath,
} from '~/lib/categories';
import {
  DEFAULT_RING_SIZE,
  RING_SIZE_ATTRIBUTE_KEY,
  isRingProduct,
} from '~/lib/ringSizes';
import {
  isPicturePendantProduct,
  PENDANT_PHOTO_ATTRIBUTE_KEY,
} from '~/lib/pendantPhoto';
import {pieceKind, PAIRS, bestMatch} from '~/lib/pairing';
import {
  FrequentlyBoughtTogether,
  type BundleItem,
} from '~/components/FrequentlyBoughtTogether';
import {galleryLeadImage, mediaForSelectedOptions} from '~/lib/variantMedia';
import {cdnLoader} from '~/lib/cdnImage';
import {cartLineAttribute} from '~/lib/cartLines';
import {FINANCE_LINKS} from '~/lib/finance';
import {FinancingLink, type FinancingProduct} from '~/components/FinancingLink';
import {
  buildShopPayMeta,
  variantIdNumber,
  stripSplitPayCopy,
  FALLBACK_PRICING,
  SHOP_PAY_INSTALLMENTS_QUERY,
  type InstallmentsPricing,
} from '~/lib/shopPayInstallments';
import {buildFaqJsonLd, parseFaqMetafield, type Faq} from '~/lib/faqs';
import {TRUST_CLAIMS} from '~/lib/trustClaims';
import {policySeoDescription, type SitePolicies} from '~/lib/sitePolicies';
import {buildVideoJsonLd} from '~/lib/videoSchema';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {DescriptionAccordions} from '~/components/DescriptionAccordions';
import {
  MERCHANT_RETURN_POLICY,
  SITE,
  absoluteUrl,
  breadcrumbJsonLd,
  cleanSku,
  metaDescription,
  offerShippingDetails,
  offerValidFromDate,
  PHONE,
  pageSeo,
  priceValidUntilDate,
  rootDataFrom,
  siteOrigin,
} from '~/lib/seo';

export const meta: Route.MetaFunction = ({data, matches}) => {
  const product = data?.product;
  if (!product) return pageSeo({title: SITE.name});

  const origin = siteOrigin(rootDataFrom(matches));
  const policies = (rootDataFrom(matches) as any)?.sitePolicies as
    | SitePolicies
    | undefined;
  const canonical = absoluteUrl(origin, productIndexPath(product.handle));
  const variant = product.selectedOrFirstAvailableVariant;
  const image = variant?.image;

  const category = getProductCategoryMatch(product);
  const crumbs = [
    {name: 'Home', path: '/'},
    ...(category
      ? [{name: category.label, path: `/collections/${category.handle}`}]
      : []),
    {name: product.title, path: productIndexPath(product.handle)},
  ];

  // Base SEO tags
  const tags = pageSeo({
    ogType: 'product',
    title: product.seo?.title || product.title,
    description: metaDescription(
      policies
        ? `${product.seo?.description || product.description || ''} ${policySeoDescription(policies)}`
        : product.seo?.description || product.description,
    ),
    url: canonical,
    // width/height come along so pageSeo can publish og:image:width/height —
    // the Liquid storefront did, and a card that knows its own aspect ratio
    // lays out before the image lands.
    media: image?.url
      ? {
          type: 'image' as const,
          url: image.url,
          width: image.width,
          height: image.height,
        }
      : undefined,
    // og:price:*, as the Liquid storefront published it. The API's `amount` is
    // a bare decimal, so this does not repeat the old site's "2,250.00".
    price: variant?.price,
    // Product schema is emitted at render time (buildProductJsonLd) where the
    // resolved variant and gallery are available — don't duplicate it here.
    jsonLd: breadcrumbJsonLd(origin, crumbs),
  });

  const preload = galleryLeadPreload(product);
  return preload ? [...tags, preload] : tags;
};

/**
 * `sizes` on the gallery's featured photo — GalleryTile in ProductGallery.tsx.
 * Copied because that component does not export it. The two must change
 * together, or the preload below fetches a resize the <img> never uses.
 */
const GALLERY_FEATURE_SIZES = '(min-width: 48em) 52vw, 100vw';

/**
 * Preload for the photo the gallery leads with — the product page's LCP.
 *
 * This used to be `{rel: 'preload', as: 'image', href}` with no `tagName`,
 * which React Router renders as `<meta rel="preload">` — a tag no browser
 * acts on. Its href was also the untransformed original, while the <img> asks
 * for a CDN resize out of a srcset, so as a real link it would have been a
 * second download of a file nothing displays.
 *
 * So this reproduces what the gallery's first <img> requests, attribute for
 * attribute. The same lead photo: the variant's image when it is in this
 * variant's media group, else the group's first item (see galleryLeadImage).
 * The same URLs: Hydrogen's <Image> with GalleryTile's props builds them with
 * FluidImage's default srcSetOptions — widths 200 to 3000 in steps of 200,
 * none wider or taller than the source, `1x/2x/3x` descriptors in the one case
 * where exactly three survive — through cdnLoader. Hydrogen keeps those
 * helpers internal, hence the copy; the arithmetic is kept verbatim so every
 * rounded width and height lands on the same pixel.
 *
 * Nothing when the lead is a video — its poster is not this <img>.
 *
 * ponytail: a copy, so a Hydrogen upgrade that changes FluidImage's defaults
 * breaks the match silently. After one, compare this tag's imagesrcset with
 * the gallery <img>'s srcset in the page source.
 */
function galleryLeadPreload(product: any): Record<string, string> | null {
  const variant = product.selectedOrFirstAvailableVariant;
  const media = mediaForSelectedOptions(
    normalizeMedia(product.media?.nodes ?? [], product.title),
    product.options ?? [],
    variant?.selectedOptions ?? [],
  );
  const leadUrl = galleryLeadImage(media, variant?.image?.url);
  const lead =
    (leadUrl && media.find((item) => item.image?.url === leadUrl)) || media[0];
  if (lead?.kind !== 'image' || !lead.image) return null;

  const {url} = lead.image;
  // GalleryTile's fallbacks for a source with no recorded dimensions.
  const width = lead.image.width ?? 1200;
  const height = lead.image.height ?? 1200;
  const ratio = 1 / (width / height);
  const steps = Array.from({length: 15}, (_, i) => 200 + i * 200)
    .map((step) => ({width: step, height: step * ratio}))
    .filter((size) => size.width <= width && size.height <= height);
  const srcSet = steps.length
    ? steps
        .map(
          (size, i) =>
            `${cdnLoader({src: url, ...size, crop: 'center'})} ${
              steps.length === 3 ? `${i + 1}x` : `${size.width}w`
            }`,
        )
        .join(', ')
    : url;

  return {
    tagName: 'link',
    rel: 'preload',
    as: 'image',
    // The <img>'s own `src`, Hydrogen's 100px placeholder. Only a browser
    // without imagesrcset support reads it, and there the cost is one tiny
    // image rather than a full-size guess at the wrong width.
    href: cdnLoader({
      src: url,
      width: 100,
      height: 100 * ratio,
      crop: 'center',
    }),
    // camelCase for these two, lowercase for `fetchpriority` — which names
    // React 18 knows; see heroPreloadTags in _index.tsx.
    imageSrcSet: srcSet,
    imageSizes: GALLERY_FEATURE_SIZES,
    fetchpriority: 'high',
  };
}

/**
 * Which param holds the product handle depends on which route is rendering.
 *
 * Two routes share this loader. On `/collections/<c>/products/<h>` the router
 * binds the COLLECTION to `handle` and the product to `productHandle`; on the
 * bare `/products/<h>` there is no collection and `handle` IS the product.
 *
 * This lives in one function because reading `params.handle` directly is right
 * on one route and silently wrong on the other — `loadDeferredData` did exactly
 * that and asked the API for recommendations for a product called "chains",
 * which returned nothing, so "You May Also Like" rendered empty on every
 * product page. Nothing threw: the collection URL is the canonical one, so
 * every real visit took the broken path and just showed a bare heading.
 */
function productHandleFromParams(
  params: Route.LoaderArgs['params'],
): string | undefined {
  const routeParams = params as Route.LoaderArgs['params'] & {
    productHandle?: string;
  };
  return routeParams.productHandle ?? params.handle;
}

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {
    ...deferredData,
    ...criticalData,
    // Still deferred: Shopify's recommendations started above, in parallel with
    // the product; this only waits on them to finish the rail.
    recommendedProducts: recommendationCards(
      args.context,
      criticalData.product,
      deferredData.recommendedProducts,
    ),
    // Deferred like the rail above, but it can only be STARTED once the
    // product is known — which side of the pair it is on decides which
    // collection to ask for. Not awaited, so it still never blocks the page.
    bundlePartner: loadBundlePartner(args.context, criticalData.product),
  };
}

type VariantGroupOption = {
  handle: string;
  name: string;
  available: boolean;
  selected: boolean;
};

type VariantGroup = {
  label: string;
  options: VariantGroupOption[];
};

/**
 * Variant siblings are linked by metafields (not Shopify combined listings):
 * `custom.varianthandle` is a product_reference list of every product in the
 * group, `custom.variant_name` is each product's option value (e.g. 26"),
 * and `custom.variant_label` names the selector (e.g. "Length"). Build the
 * dropdown from those so selecting a value opens that product.
 *
 * `parseLen` only decides sort order — the labels come straight from the
 * metafield, so a non-numeric variant_name still renders, just unsorted.
 */
function parseLen(value: string) {
  const match = value.match(/\d+(?:\.\d+)?/);
  return match ? parseFloat(match[0]) : Number.POSITIVE_INFINITY;
}

/**
 * A Length value with its gold weight: `22"` → `22 inches – 18.7 grams`.
 *
 * Weight is per sibling AND per karat (an 8" Cuban is 15.6 g in 10K, 17.6 g
 * in 14K), so it comes from the sibling's variant matching the options the
 * shopper has selected here — the same options the dropdown carries across.
 * No matching variant or no real weight: the length alone, never a guess.
 */
function lengthWithWeight(
  name: string,
  node: any,
  selectedOptions: {name: string; value: string}[],
) {
  const inches = name.match(
    /^(\d+(?:\.\d+)?)\s*(?:"|”|in(?:ch(?:es)?)?\.?)$/i,
  );
  const length = inches ? `${inches[1]} inches` : name;
  const variants: any[] = node?.variants?.nodes ?? [];
  const variant = variants.find((v) =>
    (v.selectedOptions ?? []).every((option: any) => {
      const picked = selectedOptions.find((s) => s.name === option.name);
      return !picked || picked.value === option.value;
    }),
  );
  // ponytail: grams only — every chain and bracelet in the store is in grams.
  if (variant?.weightUnit !== 'GRAMS' || !(variant.weight > 0)) return length;
  return `${length} – ${variant.weight} grams`;
}

function buildVariantGroup(
  product: any,
  selectedOptions: {name: string; value: string}[] = [],
): VariantGroup | null {
  const nodes: any[] = product?.variantGroup?.references?.nodes ?? [];
  const label = product?.variantLabel?.value?.trim();
  if (!label || nodes.length < 2) return null;
  const isLength = label.toLowerCase() === 'length';

  const options: VariantGroupOption[] = nodes
    .map((node) => {
      const name = node?.variantName?.value?.trim();
      if (!node?.handle || !name) return null;
      return {
        handle: node.handle,
        name: isLength ? lengthWithWeight(name, node, selectedOptions) : name,
        available: node.availableForSale !== false,
        selected: node.handle === product.handle,
      };
    })
    .filter((o): o is VariantGroupOption => o !== null)
    .sort((a, b) => parseLen(a.name) - parseLen(b.name));

  return options.length > 1 ? {label, options} : null;
}

/**
 * The options the product query should select, read from the URL.
 *
 * Google Shopping links every offer as `?variant=<numeric id>`, the Liquid
 * storefront's address shape, not as option params. Ignored, that param
 * rendered the DEFAULT variant: the 14K Miami Cuban offer landed on a page
 * whose price, og:price and Offer all said the 10K price — a landing-page
 * price mismatch, which is what Merchant Center disapproves offers for.
 *
 * So a numeric `variant` is resolved to that variant's own options, but only
 * when it belongs to this product; an id from any other product selects
 * nothing here. Option params already in the URL win, so an explicit pick is
 * never overridden by an id still riding along in the address. No redirect —
 * the URL Google crawled is the one it gets an answer on.
 *
 * Only a `?variant=` request pays for the lookup, and it has to land before
 * the product query can start, since its answer is that query's input. Every
 * other product view resolves without a query.
 */
async function selectedOptionsFor(
  storefront: Route.LoaderArgs['context']['storefront'],
  request: Request,
  handle: string,
) {
  const fromUrl = getSelectedProductOptions(request);
  const id = new URL(request.url).searchParams.get('variant');
  if (!id || !/^\d+$/.test(id)) return fromUrl;

  const variant = await storefront
    .query(VARIANT_OPTIONS_QUERY, {
      variables: {id: `gid://shopify/ProductVariant/${id}`},
      // Which options an id stands for changes only when the merchant
      // restructures the product, so the catalog tier, not the price one.
      cache: CacheCatalog(),
    })
    .then((data) => data?.node)
    // A failed lookup costs the selection, never the page.
    .catch(() => null);
  if (variant?.product?.handle !== handle) return fromUrl;

  const named = new Set(fromUrl.map((option) => option.name.toLowerCase()));
  return [
    ...fromUrl,
    ...variant.selectedOptions.filter(
      (option) => !named.has(option.name.toLowerCase()),
    ),
  ];
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {storefront} = context;
  // Shared by priceValidUntil and validFrom below — see the comment on that
  // return value for why they must come from one instant.
  const now = new Date();
  const routeParams = params as Route.LoaderArgs['params'] & {
    productHandle?: string;
  };

  const handle = productHandleFromParams(params);
  const collectionHandle = routeParams.productHandle
    ? normalizeCollectionHandle(params.handle ?? null)
    : null;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}, installments] = await Promise.all([
    selectedOptionsFor(storefront, request, handle).then((selectedOptions) =>
      storefront.query(PRODUCT_QUERY, {
        variables: {handle, selectedOptions},
        // This query carries price and availableForSale — the two fields a
        // customer actually acts on. Omitting `cache` does NOT keep them fresh:
        // Hydrogen's default is maxAge 1 + SWR 86399, so the price on this page
        // could be a full day old. CachePrice is the 3-minute tier.
        cache: CachePrice(),
      }),
    ),
    // Shop config, so cache it hard. Errors when the storefront token is
    // missing the `unauthenticated_read_shop_pay_installments_pricing` scope —
    // the banner falls back to FALLBACK_PRICING rather than taking the page down.
    storefront
      .query(SHOP_PAY_INSTALLMENTS_QUERY, {cache: CacheStatic()})
      .catch(() => null),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  // No redirect here. Both the flat and the collection-nested addresses render
  // the product; each one's canonical tag names /products/<handle>.

  return {
    product,
    breadcrumbContext: collectionHandle
      ? {handle: collectionHandle, label: collectionLabel(collectionHandle)}
      : null,
    installmentsPricing:
      installments?.shop?.shopPayInstallmentsPricing ?? FALLBACK_PRICING,
    /**
     * Computed here, not at render time, from one shared `now`. `buildProductJsonLd`
     * runs during hydration too, and a `new Date()` evaluated separately on
     * server and client can straddle a UTC midnight — that produces two
     * different strings for the same markup and React reports a hydration
     * mismatch. Both dates come from the same instant so they can't drift
     * relative to each other either.
     */
    priceValidUntil: priceValidUntilDate(now),
    validFrom: offerValidFromDate(now),
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context, params}: Route.LoaderArgs) {
  // Related products — fetched after first paint so they never block the page.
  const recommendedProducts = context.storefront
    .query(PRODUCT_RECOMMENDATIONS_QUERY, {
      // NOT `params.handle` — see productHandleFromParams. On the
      // `/collections/<c>/products/<h>` URL that is the collection.
      variables: {productHandle: productHandleFromParams(params)},
      // A browsing rail below the fold, not the buy box: the catalog tier.
      cache: CacheCatalog(),
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {recommendedProducts};
}

/** Cards the "You May Also Like" rail shows. */
const RECOMMENDATION_LIMIT = 8;

/**
 * The "You May Also Like" cards: Shopify's recommendations first, in Shopify's
 * order, topped up from the product's own category collection when there are
 * not enough.
 *
 * Shopify returns at most ten, and many of those are other lengths of the
 * piece being viewed. Once the current product's group and repeated groups are
 * removed (see groupProducts), a Miami Cuban chain page was left with four
 * cards and a bracelet page with one. The category collection is the same one
 * the page's own "similar" link points at, so the top-up is the most closely
 * related stock the store has; it is only fetched when the rail is short.
 *
 * Grouping runs over recommendations and top-up together, so a top-up product
 * can never repeat a group already in the rail or bring back the current
 * product's group. Blank group names stay independent, and ids are deduped
 * because a blank-group product can be in both lists.
 */
async function recommendationCards(
  context: Route.LoaderArgs['context'],
  product: Parameters<typeof getProductCategoryMatch>[0] & {
    id: string;
    groupName?: {value?: string | null} | null;
  },
  recommendations: Promise<ProductRecommendationsQuery | null>,
): Promise<RecommendedItemFragment[]> {
  const pick = (candidates: RecommendedItemFragment[]) =>
    groupProducts(
      candidates.filter(
        (candidate, index) =>
          candidate.id !== product.id &&
          candidates.findIndex((other) => other.id === candidate.id) === index,
      ),
      [product],
    ).slice(0, RECOMMENDATION_LIMIT);

  const recommended = (await recommendations)?.productRecommendations ?? [];
  const cards = pick(recommended);
  if (cards.length >= RECOMMENDATION_LIMIT) return cards;

  try {
    const data = await context.storefront.query(RECOMMENDATION_TOP_UP_QUERY, {
      variables: {handle: getProductCategoryMatch(product)?.handle ?? 'all'},
      cache: CacheCatalog(),
    });
    return pick([...recommended, ...(data?.collection?.products.nodes ?? [])]);
  } catch (error) {
    // A failed top-up still leaves the rail Shopify's own recommendations.
    console.error(error);
    return cards;
  }
}

/**
 * The other half of the pair — a pendant for a chain, a chain for a pendant.
 *
 * Best-selling first, first one that can actually be bought wins: an
 * out-of-stock suggestion with a dead Add button is worse than no suggestion,
 * and the shopper cannot tell the difference between "nothing to suggest" and
 * "we chose badly" anyway.
 */
async function loadBundlePartner(
  context: Route.LoaderArgs['context'],
  product: {
    handle?: string;
    title?: string | null;
    productType?: string | null;
    category?: {name?: string | null} | null;
    selectedOrFirstAvailableVariant?: {price?: {amount: string}} | null;
    groupName?: {value?: string | null} | null;
  },
): Promise<BundleItem | null> {
  const kind = pieceKind(product);
  if (!kind) return null;
  const pair = PAIRS[kind];
  const price = product.selectedOrFirstAvailableVariant?.price;

  try {
    const data = await context.storefront.query(BUNDLE_PARTNER_QUERY, {
      variables: {handle: pair.collection},
      // Merchandising, not the buy box — same tier as the related rail.
      cache: CacheCatalog(),
    });
    // `pieceKind` again on the candidate, not just trust of the collection:
    // merchants file pieces where they sell, not where they belong (the
    // best-selling product in `pendants` is a RING), and offering a ring as
    // the pendant for a chain is worse than offering nothing.
    const candidates = (data?.collection?.products?.nodes ?? [])
      .filter(
        (candidate: any) =>
          candidate?.selectedOrFirstAvailableVariant?.availableForSale &&
          pieceKind(candidate) === pair.kind &&
          // Never another version of the piece being viewed. Only the current
          // group is excluded — candidates are not collapsed among themselves,
          // because this picks ONE partner by price match (bestMatch), and
          // limiting it to each group's first member would pick worse matches
          // for a section that can never show two cards of one group anyway.
          !(
            productGroupKey(product) &&
            productGroupKey(candidate) === productGroupKey(product)
          ),
      )
      .map((candidate: any) => ({
        ...candidate,
        // Price is part of the match, not just the label: a $4,000 chain is
        // not what a $200 pendant is bought with.
        price: Number(candidate.selectedOrFirstAvailableVariant?.price?.amount),
      }));
    // Best real match, and NO match is a valid answer — a piece in another
    // karat or another gold is not something to wear with this one, and a
    // filler suggestion is worth less than an empty space.
    const node: any = bestMatch(
      // The handle is what spreads the tie — see bestMatch. Without it every
      // chain in the catalog is handed the same best-selling pendant.
      {
        handle: product.handle,
        title: product.title,
        price: Number(price?.amount),
      },
      candidates,
    );
    if (!node) return null;
    const selectedVariant = node.selectedOrFirstAvailableVariant;
    return {
      id: node.id,
      title: node.title,
      to: productCanonicalPath(node),
      imageUrl: node.featuredImage?.url,
      imageAlt: node.featuredImage?.altText,
      price: selectedVariant?.price,
      variantId: selectedVariant?.id,
      selectedVariant: selectedVariant
        ? {
            ...selectedVariant,
            product: {title: node.title, handle: node.handle},
          }
        : null,
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}

export default function Product() {
  const {
    product,
    recommendedProducts,
    bundlePartner,
    breadcrumbContext,
    priceValidUntil,
    validFrom,
    installmentsPricing,
  } = useLoaderData<typeof loader>();
  const root = useRouteLoaderData<any>('root');

  // Rings are sized at add-to-cart, not by variant, so the size lives here and
  // is passed down to ProductForm's add-to-bag line.
  const isRing = isRingProduct(product);
  const [ringSize, setRingSize] = useState(DEFAULT_RING_SIZE);

  // A Picture Pendant is made from the shopper's own photo, so it cannot be
  // added to the bag without one. The uploaded photo's URL lives here for the
  // same reason the ring size does: it belongs to the line about to be built,
  // not to the cart, the session or the customer — which is what keeps two
  // pendants bought with two different photos from sharing a slot.
  //
  // ponytail: deliberately NOT restored from the cart the way ring size is. An
  // already-bagged pendant reloading with its photo pre-filled would show a
  // preview the shopper did not just upload; starting empty also leaves them
  // free to buy the same pendant again with a different picture.
  const needsPhoto = isPicturePendantProduct(product);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>();

  // The purchase card, for the phone sticky bar: it watches the buy row inside
  // and clicks the real Add to bag rather than keeping a second one.
  const buyBoxRef = useRef<HTMLDivElement>(null);

  /**
   * Optimistically selects a variant from the available variant information.
   *
   * Do NOT pair this with a `shouldRevalidate` that skips same-pathname
   * navigations. `useOptimisticVariant` returns its optimistic match only
   * while `navigation.state === 'loading'`; the moment the navigation settles
   * it returns `product.selectedOrFirstAvailableVariant` — the loader's value.
   * Skip the loader and that value never changes, so after the transition the
   * page silently reverts to the previous variant: the selector reads "14K
   * White Gold" (it is derived from the URL) while the price, SKU and the line
   * added to the cart are still Yellow Gold. Measured, not theorised.
   *
   * The refetch is what makes the selection true. It is not what the shopper
   * waits for — the optimistic value paints immediately and the loader only
   * confirms it.
   */
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  const campaignPricing = promotionPricing(product, selectedVariant, root?.promotionalCampaign);
  const displayedProductPrice =
    selectedVariant?.price && campaignPricing
      ? {...selectedVariant.price, amount: campaignPricing.price.amount}
      : selectedVariant?.price;

  // No useSelectedOptionInUrlParam: it stamped ?Metal=… onto the URL after
  // every first load (re-rendering the buy box mid-load). ProductForm's option
  // links carry the params themselves, so the URL changes only on a pick.

  // This ring already in the bag? Show the size that's in there rather than the
  // default, so the picker matches the cart line and the button reads "Added to
  // bag". Picking another size afterwards leaves this alone — that's a
  // different line, and it should be addable.
  const bagRingSize = cartLineAttribute(
    useAnalytics().cart,
    selectedVariant?.id,
    RING_SIZE_ATTRIBUTE_KEY,
  );
  useEffect(() => {
    if (bagRingSize) setRingSize(bagRingSize);
  }, [bagRingSize]);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title} = product;
  // The merchant's "Size & Weight" copy stays: it carries dimensions and, on
  // diamond pieces, stone carats and counts that nothing else on the page
  // shows. Only a plain gold-weight line is dropped, and only while the
  // structured Weight row below is actually rendering it (a zero/missing
  // variant weight renders no row, so the copy keeps its line).
  const weightLabel = variantWeightLabel(
    selectedVariant?.weight,
    selectedVariant?.weightUnit,
  );
  const descriptionHtml = stripDuplicatedSpecLines(product.descriptionHtml, {
    weightShown: weightLabel !== null,
  });
  const allMedia = normalizeMedia(product.media?.nodes ?? [], title);
  // Products photographed per metal carry a whole media GROUP per option
  // value, tagged in each item's alt text — see variantMedia.ts. Switching
  // Metal has to swap the photos AND the videos, not just the one variant
  // image Shopify hands back, or a white-gold selection still plays the
  // yellow-gold clip.
  const mediaItems = mediaForSelectedOptions(
    allMedia,
    product.options ?? [],
    selectedVariant?.selectedOptions ?? [],
  );
  const productOrigin = siteOrigin(root);
  const productJsonLd = buildProductJsonLd({
    product,
    selectedVariant,
    // Structured data describes the PRODUCT, so it lists every image and
    // video the product has, not just the selected metal's group.
    mediaItems: allMedia,
    origin: productOrigin,
    priceValidUntil,
    validFrom,
    policies: root?.sitePolicies,
  });
  // VideoObject for every video in the gallery — YouTube embeds and the few
  // Shopify-hosted clips alike. `uploadDate` is the product's publishedAt:
  // Shopify's media union carries no upload timestamp, and Google requires
  // the field, so the closest true date the page holds stands in for it.
  // ponytail: swap in a real per-video date if one ever lands on a metafield.
  const videoJsonLd = buildVideoJsonLd({
    media: allMedia,
    name: title,
    description: metaDescription(
      product.seo?.description || product.description,
    ),
    uploadDate: product.publishedAt,
    pageUrl: absoluteUrl(productOrigin, productIndexPath(product.handle)),
  });
  const rawCategory = product.category?.name || product.productType || '';
  const categoryName =
    rawCategory && rawCategory.toLowerCase() !== 'uncategorized'
      ? rawCategory
      : '';
  const facts = productFacts({
    title,
    selectedOptions: selectedVariant?.selectedOptions,
    weight: selectedVariant?.weight,
    weightUnit: selectedVariant?.weightUnit,
    descriptionHtml: product.descriptionHtml,
    metafieldRows: merchantProductSpecRows(product, selectedVariant),
  });

  const authoredFaqs = parseFaqMetafield(product.faqs?.value);
  const faqs = authoredFaqs ?? fallbackFaqs(selectedVariant);

  // Resolve the category to a shoppable collection so the crumb is clickable.
  // Shopify taxonomy names look like "Necklaces in Jewelry", so we match on
  // containment as well as exact label/handle.
  const categoryMatch = getProductCategoryMatch(product);
  // The collection in the URL is where the shopper actually came from, so it
  // outranks the product's own category for the crumb — landing on
  // /collections/mens-gold-rings/products/x and being told "Rings" would
  // describe a page they were never on.
  const collectionCrumb = breadcrumbContext
    ? {
        label: breadcrumbContext.label,
        to: `/collections/${breadcrumbContext.handle}`,
      }
    : categoryMatch
      ? {label: categoryMatch.label, to: `/collections/${categoryMatch.handle}`}
      : categoryName
        ? {label: categoryName}
        : null;

  // The department above that collection — "Pendants" over "Religious
  // Pendants". Without it the product page dropped a level that the category
  // page directly above it shows, so walking Shop -> Pendants -> Religious
  // Pendants -> product silently lost "Pendants" on the last step.
  //
  // Keyed off the crumb actually being rendered, not the product's category,
  // so the parent always belongs to the collection shown beside it. Returns
  // null for a department (nothing sits above it) and when the header has not
  // loaded; <Breadcrumb> drops nullish entries, so both cases just collapse
  // back to the previous trail.
  const parentCrumb = collectionCrumb?.to
    ? getMegaMenuParentCrumb({
        handle: collectionCrumb.to.replace('/collections/', ''),
        header: root?.header,
        publicStoreDomain: root?.publicStoreDomain,
      })
    : null;

  const breadcrumbs = [
    {label: 'Home', to: '/'},
    {label: 'Shop', to: '/collections/all'},
    parentCrumb,
    ...(collectionCrumb ? [collectionCrumb] : []),
    {label: title},
  ];

  const similarCollectionTo = categoryMatch
    ? `/collections/${categoryMatch.handle}`
    : '/collections/all';

  return (
    <div className="product">
      {/*
        Escaping `<` is load-bearing, not defensive dressing. Every string in
        this payload is merchant-controlled — title, description, sku, image
        URLs, and the `custom.ai_faq` metafield that tooling writes with no
        validated form behind it. A literal `</script>` anywhere in that data
        closes this element early: broken structured data at best, injected
        markup at worst. `<` is invisible to a JSON parser and also
        neutralises `<!--`.

        Everything routed through pageSeo is escaped for free by React Router;
        this is the one hand-serialised path, which is exactly why it needed
        it.

        Wrapped in @graph rather than emitted as a bare top-level array —
        several validators read only the first or last member of a bare array.
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              productJsonLd,
              ...(authoredFaqs ? [buildFaqJsonLd(authoredFaqs)] : []),
              ...videoJsonLd,
            ],
          }).replace(/</g, '\\u003c'),
        }}
      />

      <Breadcrumb items={breadcrumbs} className="breadcrumb--pdp" />
      {/* Phone only: stands in for the breadcrumb above. */}
      <div className="pdp-mobile-top">
        <Link className="pdp-back" to={collectionCrumb?.to ?? '/collections/all'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 5-7 7 7 7" />
          </svg>
          {collectionCrumb?.to ? collectionCrumb.label : 'Shop'}
        </Link>
        {facts.metal && (
          <span className="pdp-karat-badge">{facts.metal}</span>
        )}
      </div>

      <div className="product-layout">
        <div className="product-gallery-column">
          <ProductGallery
            campaignPercent={campaignPricing?.promotional ? Math.round(root.promotionalCampaign.discount) : undefined}
            campaignRibbon={campaignPricing?.promotional ? root.promotionalCampaign.badge : null}
            media={mediaItems}
            selectedImageUrl={galleryLeadImage(
              mediaItems,
              selectedVariant?.image?.url,
            )}
            title={title}
          />
          {/* Under the gallery, not in the buy column: it is a picture of
              the pair, and it belongs with the pictures. Skipped for a
              Picture Pendant still waiting on its photo — its line cannot be
              built without one, and a bundle button that quietly adds a blank
              pendant is exactly the bypass the upload gate in ProductForm
              exists to prevent. */}
          {!(needsPhoto && !photoUrl) && (
            <FrequentlyBoughtTogether
              current={{
                id: product.id,
                title: product.title,
                imageUrl: selectedVariant?.image?.url,
                imageAlt: selectedVariant?.image?.altText,
                price: selectedVariant?.price,
                variantId: selectedVariant?.availableForSale
                  ? selectedVariant.id
                  : null,
                selectedVariant,
                attributes: [
                  ...(isRing
                    ? [{key: RING_SIZE_ATTRIBUTE_KEY, value: ringSize}]
                    : []),
                  ...(photoUrl
                    ? [{key: PENDANT_PHOTO_ATTRIBUTE_KEY, value: photoUrl}]
                    : []),
                ],
              }}
              partner={bundlePartner}
            />
          )}
          <GoogleReviewsSection productPage />
        </div>

        {/* Wrapper exists for mobile only: it is `display: contents` below 48em
            so the heading, the gallery and the buy panel become siblings that
            `order` can interleave — title, then the piece, then the price.
            On desktop it is the sticky right column, which is what
            .product-main used to be, so that layout is unchanged. */}
        <div className="product-buy-column">
          {/* Desktop: this and the purchase card below read as ONE card (see
              .product-buy-column in app.css). They stay two elements because
              on a phone the gallery goes between them. */}
          <div className="product-heading pdp-card">
            {selectedVariant?.sku?.trim() && (
              <p className="product-sku">SKU : {selectedVariant.sku.trim()}</p>
            )}
            <h1>{title}</h1>
            {facts.metalLine && (
              <p className="pdp-metal-line">
                {facts.tone && (
                  <span
                    className={`pdp-metal-swatch is-${facts.tone}`}
                    aria-hidden="true"
                  />
                )}
                {facts.metalLine}
              </p>
            )}
          </div>

          <div className="product-main">
            <div className="product-purchase-card pdp-card" ref={buyBoxRef}>
              <div className="product-price-row">
                <ProductPrice
                  product={product}
                  price={selectedVariant?.price}
                  compareAtPrice={selectedVariant?.compareAtPrice}
                />
              </div>
              {/* Shop Pay installments only from $300 (store's call). */}
              {Number(selectedVariant?.price?.amount) >= 300 && (
                <ShopPayInstallments
                  price={selectedVariant?.price}
                  variant={selectedVariant}
                  pricing={installmentsPricing}
                />
              )}
              <SpecGrid cells={facts.cells} />
              <ProductForm
                productOptions={productOptions}
                selectedVariant={selectedVariant}
                displayPrice={displayedProductPrice}
                wishlistButton={
                  <ProductWishlistButton handle={product.handle} />
                }
                variantGroup={buildVariantGroup(
                  product,
                  selectedVariant?.selectedOptions,
                )}
                product={{
                  id: product.id,
                  title: product.title,
                  handle: product.handle,
                }}
                ringSize={isRing ? ringSize : undefined}
                onRingSizeChange={setRingSize}
                photoUrl={photoUrl}
                onPhotoChange={needsPhoto ? setPhotoUrl : undefined}
              />
              <FinancingPartners
                product={{
                  title: product.title,
                  variant: selectedVariant?.title,
                  price: Number(selectedVariant?.price?.amount) || undefined,
                }}
              />
              <TrustStrip />
            </div>

            <div className="product-details-card pdp-card">
              <DescriptionAccordions
                html={descriptionHtml}
                headingTag="any"
                introLast
              />
              <ShareButtons
                title={product.title}
                image={selectedVariant?.image?.url}
                inline
              />
            </div>
          </div>
        </div>
      </div>

      <RelatedProducts
        products={recommendedProducts}
        viewAllTo={similarCollectionTo}
      />

      <ProductFaqSection faqs={faqs} />

      <RecentlyViewed productId={product.id} />

      <StickyAddToCart
        buyBox={buyBoxRef}
        wishlist={<ProductWishlistButton handle={product.handle} />}
        price={displayedProductPrice}
        availableForSale={Boolean(selectedVariant?.availableForSale)}
      />

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

function ProductWishlistButton({handle}: {handle: string}) {
  const {fetcher, active} = useWishlistToggle(handle);

  // See ProductItem's WishlistButton — same one-toggle form, same reason for
  // dropping the landmark role.
  return (
    <fetcher.Form method="post" action="/wishlist" role="presentation">
      <input type="hidden" name="handle" value={handle} />
      <button
        type="submit"
        className={`product-page-wishlist ${active ? 'is-active' : ''}`}
        aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={active}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </fetcher.Form>
  );
}

const ICON_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

const TruckIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" />
    <circle cx="6.5" cy="17.5" r="1.6" />
    <circle cx="17" cy="17.5" r="1.6" />
  </svg>
);

const PinIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);

const ChatIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z" />
  </svg>
);

/**
 * Three promises under the buy box. Shipping comes from TRUST_CLAIMS (policy
 * wording, see trustClaims.ts); the other two are the store's own address and
 * phone. No warranty or Made-in-USA here — see that file's rules.
 */
function TrustStrip() {
  const shipping = TRUST_CLAIMS.find((claim) => claim.icon === 'shipping');
  return (
    <ul className="pdp-trust-strip" aria-label="Shipping and store">
      {/* Long labels on desktop, one-line short ones on a phone (app.css). */}
      {shipping && (
        <li>
          <TruckIcon />
          <span className="pdp-trust-long">
            <strong>Free USA shipping</strong>
            {shipping.sub}
          </span>
          <span className="pdp-trust-short">Free U.S. shipping</span>
        </li>
      )}
      <li>
        <PinIcon />
        <span className="pdp-trust-long">
          <strong>LA Showroom</strong>
          <Link to="/showroom">Visit our showroom</Link>
        </span>
        <Link className="pdp-trust-short" to="/showroom">
          LA showroom
        </Link>
      </li>
      <li>
        <ChatIcon />
        <span className="pdp-trust-long">
          <strong>Talk to our team</strong>
          <a href={PHONE.tel}>{PHONE.local}</a>
        </span>
        <a className="pdp-trust-short" href={PHONE.tel}>
          Call a jeweler
        </a>
      </li>
    </ul>
  );
}

/**
 * Rendered when the product has no authored `custom.ai_faq` metafield, so the
 * section never looks empty. Deliberately NOT emitted as FAQPage JSON-LD —
 * these answers are boilerplate derived from fields already in the Product
 * schema, and marking up generated filler as Q&A is what earns a manual
 * action. Only authored FAQs get structured data (see buildFaqJsonLd).
 */
function fallbackFaqs(selectedVariant: any): Faq[] {
  return [
    {
      question: 'What size or length options are available?',
      answer:
        'Every available size, length, and metal option for this piece is shown above as a selectable tag. Options not listed are not currently offered.',
    },
    {
      question: 'Is it available right now?',
      answer: selectedVariant?.availableForSale
        ? 'Yes, this item is currently available for purchase.'
        : 'Availability can change quickly. Please check the selected variant or contact us for the latest status.',
    },
    {
      question: 'What if I need help after ordering?',
      answer:
        'We help with shipping, exchange and return questions through our customer care team and the FAQ page.',
    },
    {
      question: 'Can I get a call for more details?',
      answer: `Yes. Call us at ${PHONE.display} and our team can walk you through the details of this piece.`,
    },
  ];
}

function ProductFaqSection({faqs}: {faqs: Faq[]}) {
  if (!faqs.length) return null;
  return (
    <section className="pdp-faq-section">
      <div className="section-inner">
        <h2 className="pdp-faq-title">
          <span>FAQs</span>
        </h2>
        <div className="pdp-faq-list">
          {faqs.map((faq) => (
            <details className="pdp-faq" key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The 3-column spec panel. Cells with no real value never reach here. */
function SpecGrid({cells}: {cells: SpecCell[]}) {
  if (!cells.length) return null;

  return (
    // Columns follow the count: 4 cells sit 2×2, not 3 + 1 orphan. Spare
    // slots in a 3-column last row are taken by its final cell (app.css).
    <dl
      className="pdp-spec-grid"
      aria-label="Product specifications"
      style={{'--spec-cols': cells.length === 4 ? 2 : Math.min(cells.length, 3)} as CSSProperties}
    >
      {cells.map(({label, value, unit}) => (
        <div className="pdp-spec" key={label}>
          <dt>{label}</dt>
          <dd>
            {value}
            {unit && <small>{unit}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const SHOP_PAY_TERMS_SCRIPT_ID = 'shopify-payment-terms-script';
const SHOP_PAY_TERMS_SCRIPT =
  'https://cdn.shopify.com/shopifycloud/shop-js/modules/v2/loader.payment-terms.en.esm.js';

/**
 * Squares off the "Get it now, pay later" modal, whose 28px corners are far
 * rounder than anything else on the storefront.
 *
 * Shopify renders that modal into a portal — a bare `<div>` on `<body>` with
 * its own shadow root — and exposes no `::part` and no custom property for the
 * radius, so nothing in app.css can reach it. The shadow root is open, so a
 * stylesheet can be appended to it instead. The portal is created when the
 * widget boots, before the modal is ever opened, so this runs once rather than
 * hooking the click.
 *
 * ponytail: cosmetic only, and it leans on Shopify's internal markup. If they
 * restructure the modal the selectors stop matching and the corners go back to
 * 28px — nothing breaks. Scoped via `:has` so injecting into an unrelated
 * shadow root is inert.
 */
const TERMS_STYLE_ID = 'gc-payment-terms-radius';
const TERMS_STYLE = `
  [class*="rounded-xxl"],
  section:has([data-testid="shopify-payment-terms-modal"]) {
    border-radius: 4px !important;
  }
`;

/** Returns true once the stylesheet is in place, so the caller can stop. */
function injectTermsStyle() {
  let injected = false;
  for (const host of document.querySelectorAll('body > div')) {
    const shadow = (host as HTMLElement).shadowRoot;
    if (!shadow) continue;
    if (!shadow.getElementById(TERMS_STYLE_ID)) {
      const style = document.createElement('style');
      style.id = TERMS_STYLE_ID;
      style.textContent = TERMS_STYLE;
      shadow.appendChild(style);
    }
    injected = true;
  }
  return injected;
}

/**
 * Applies stripSplitPayCopy to every text node under `root`, crossing shadow
 * boundaries: shop-js renders the banner into nested shadow roots, which a
 * TreeWalker (and any outside CSS) cannot reach. Returns true once a cut
 * lands, so the caller can stop polling.
 */
function scrubTermsText(root: ParentNode): boolean {
  let cut = false;
  for (const node of root.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      const next = stripSplitPayCopy(node.textContent ?? '');
      if (next !== node.textContent) {
        node.textContent = next;
        cut = true;
      }
    } else if (node instanceof Element) {
      if (node.shadowRoot && scrubTermsText(node.shadowRoot)) cut = true;
      if (scrubTermsText(node)) cut = true;
    }
  }
  return cut;
}

/**
 * Runs `load` once the page has finished loading and the main thread is idle,
 * or on the shopper's first touch, whichever comes first. Returns a cancel.
 *
 * shop-js is the heaviest thing on the PDP that isn't ours: Lighthouse (mobile,
 * 4x CPU) puts it at ~200 ms of main-thread work, and it pulls ~127 KB of Shop
 * Pay webfonts. Appended at mount, both landed while the product photo — the
 * LCP image — was still downloading on a slow connection. Waiting for `load`
 * hands the photo the bandwidth first; the interaction path means a shopper
 * who taps or scrolls straight away doesn't wait on idle. Same shape as
 * AnalyticsBridge's tag loader.
 */
function afterPageSettles(load: () => void): () => void {
  const controller = new AbortController();
  let idleHandle: number | undefined;
  let timer: number | undefined;
  let done = false;

  const cancel = () => {
    controller.abort();
    if (idleHandle !== undefined) window.cancelIdleCallback?.(idleHandle);
    if (timer !== undefined) window.clearTimeout(timer);
  };
  const run = () => {
    if (done) return;
    done = true;
    cancel();
    load();
  };

  for (const type of ['pointerdown', 'keydown', 'scroll'] as const) {
    window.addEventListener(type, run, {
      passive: true,
      signal: controller.signal,
    });
  }

  const whenLoaded = () => {
    // Safari only shipped requestIdleCallback in 16.4 — the timer is the
    // fallback, roughly where the idle deadline would have landed.
    if (window.requestIdleCallback) {
      idleHandle = window.requestIdleCallback(run, {timeout: 2000});
    } else {
      timer = window.setTimeout(run, 1000);
    }
  };
  if (document.readyState === 'complete') {
    whenLoaded();
  } else {
    window.addEventListener('load', whenLoaded, {
      once: true,
      signal: controller.signal,
    });
  }

  return cancel;
}

/**
 * Shop Pay Installments banner — the same `shopify-payment-terms` custom
 * element the Liquid storefront renders from `{{ form | payment_terms }}`, so
 * the "sample plans" modal here is Shopify's real one (Affirm's plans, APRs
 * and prequalification) rather than a hand-rolled price/12 estimate.
 *
 * "Continue to checkout" in that modal navigates to `/cart/<id>:<qty>`, which
 * routes/cart.$lines.tsx turns into a cart and forwards to Shopify checkout.
 * Ring size can't ride along on that link, so the buyer picks it in the bag.
 */
function ShopPayInstallments({
  price,
  variant,
  pricing,
}: {
  price?: {amount: string; currencyCode: string};
  variant?: {id: string; availableForSale?: boolean} | null;
  pricing: InstallmentsPricing;
}) {
  const box = useRef<HTMLDivElement>(null);
  // Whether shop-js has been appended. Both polls below wait for it: started
  // at mount they would spend their 15s window before the widget even exists.
  const [termsLoaded, setTermsLoaded] = useState(false);

  useEffect(() => {
    // A second PDP in the same visit: the script is already on the page.
    if (document.getElementById(SHOP_PAY_TERMS_SCRIPT_ID)) {
      setTermsLoaded(true);
      return;
    }
    return afterPageSettles(() => {
      if (!document.getElementById(SHOP_PAY_TERMS_SCRIPT_ID)) {
        const script = document.createElement('script');
        script.id = SHOP_PAY_TERMS_SCRIPT_ID;
        script.type = 'module';
        script.src = SHOP_PAY_TERMS_SCRIPT;
        document.body.appendChild(script);
      }
      setTermsLoaded(true);
    });
  }, []);

  // Re-run per variant: switching variant rewrites `shopify-meta`, and the
  // widget re-renders the sentence from scratch. The poll keeps scrubbing for
  // the whole window rather than stopping at the first cut, because shop-js
  // repaints the banner a few times while it boots.
  useEffect(() => {
    if (!termsLoaded) return;
    const el = box.current;
    if (!el) return;
    scrubTermsText(el);
    const poll = setInterval(() => scrubTermsText(el), 200);
    const stop = setTimeout(() => clearInterval(poll), 15000);
    return () => {
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [variant?.id, price?.amount, termsLoaded]);

  useEffect(() => {
    if (!termsLoaded) return;

    // The portal only exists once the widget has booted, which is a network
    // round trip away — poll briefly rather than racing it, and give up
    // rather than watching the DOM for the rest of the session.
    if (injectTermsStyle()) return;
    const poll = setInterval(() => {
      if (injectTermsStyle()) clearInterval(poll);
    }, 250);
    const stop = setTimeout(() => clearInterval(poll), 15000);

    return () => {
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [termsLoaded]);

  const variantId = variantIdNumber(variant?.id);
  if (!price || !variantId) return null;

  const meta = buildShopPayMeta({
    pricing,
    variantId,
    price,
    available: variant?.availableForSale !== false,
  });
  if (!meta) return null;

  return (
    <div className="product-monthly" ref={box}>
      <shopify-payment-terms
        variant-id={String(variantId)}
        shopify-meta={JSON.stringify(meta)}
      />
    </div>
  );
}

/**
 * Financing partners. The logos are Shopify Files, addressed on
 * `cdn.shopify.com` rather than the storefront's own `/cdn/shop/files/` path:
 * both serve the same bytes, but the CSP `img-src` allowlist covers
 * cdn.shopify.com only, so the storefront path is blocked in local dev.
 *
 * `width=` is a Shopify CDN transform, asked for at 2x the rendered height so
 * the logos stay crisp on retina.
 */
const SHOPIFY_FILES = 'https://cdn.shopify.com/s/files/1/0806/9568/9464/files';

/**
 * Every file is 200x102, but the mark inside is letterboxed vertically by a
 * different amount. Measured ink bounding boxes:
 *
 *   acima 200x90 · american 193x94 · progressive 200x75
 *
 * That letterboxing is the whole problem. Left uncropped in a row of equal
 * cells, each logo fills the cell width and its height falls out of its own
 * aspect ratio — so progressive's wide mark renders shorter than acima's,
 * and the row looks broken rather than set.
 *
 * So each file is cropped to its own mark, and the row is then sized by height
 * instead of width (see .product-financing-list): equal height, natural
 * widths, which is how a partner strip is normally set. The marks sit centred
 * in their canvases, so a centre crop is safe; `LOGO_INK_PAD` keeps it clear
 * of the ink.
 *
 * The requested height must stay within the source's own 102px — Shopify's CDN
 * will not upscale, and silently returns the original uncropped frame if asked
 * for more. For the same reason there is no 2x retina variant to request:
 * 200x102 is all these files have.
 *
 * Note there is no horizontal margin to reclaim either — the marks run
 * edge to edge — so scaling a logo past its box only collides its neighbour.
 */
const LOGO_INK_PAD = 4;

function financingLogo(file: string, ink: number) {
  const height = ink + LOGO_INK_PAD;
  return {
    // `quality` for the same reason every other CDN image on the site carries
    // it (see ~/lib/cdnImage) — the default is ~q85 and these are flat vector
    // marks, which is the case that loses the least from a lower setting.
    src: `${SHOPIFY_FILES}/${file}.avif?v=1783667298&width=200&height=${height}&crop=center&quality=70`,
    /**
     * Share of the row this mark takes, proportional to its aspect ratio.
     * Because each image then fills its own share, every logo resolves to the
     * SAME height — row width divided by the sum of these weights — at any
     * container width. That is what lets the strip grow with the column
     * instead of sitting at a fixed size with the slack dumped between logos.
     */
    weight: 200 / height,
  };
}

/**
 * These are Gold Custom's own merchant application links, not the lenders'
 * marketing homepages — each carries a code that attributes the application to
 * this store (Acima `location_guid`, Progressive's `GoldCustomLA` portal). Sending a customer to the bare homepage
 * instead loses that attribution, so keep the query strings intact.
 *
 * Shared with the /policies/finance page via FINANCE_LINKS.
 */
const FINANCING_PARTNERS = [
  {
    name: 'Acima Leasing',
    href: FINANCE_LINKS.acima,
    ...financingLogo('acima', 90),
  },
  {
    name: 'American First Finance',
    href: FINANCE_LINKS.americanFirst,
    ...financingLogo('american', 94),
  },
  {
    name: 'Progressive Leasing',
    href: FINANCE_LINKS.progressive,
    ...financingLogo('progressive_leasing', 75),
  },
];

/**
 * Partner logos. Each one asks for name, phone and budget before sending the
 * shopper to the lender — see FinancingLink, which also owns the
 * `finance_link` / SubmitApplication tracking these links always sent.
 */
function FinancingPartners({product}: {product: FinancingProduct}) {
  return (
    <>
      {/* Heading sits outside the bordered box; `aria-labelledby` resolves by
          id across the document, so the section stays named regardless. */}

      <section
        className="product-financing"
        aria-labelledby="product-financing-label"
      >
        <div className="product-financing-copy">
          <h2 className="product-financing-label" id="product-financing-label">
            Pay over time
          </h2>
          <p>Lease-to-own and financing options</p>
        </div>
        <ul className="product-financing-list">
          {FINANCING_PARTNERS.map((partner) => (
            // flex-basis 0 + this grow factor makes the ratios describe the
            // final widths outright, rather than only sharing out leftovers.
            <li key={partner.name} style={{flexGrow: partner.weight}}>
              <FinancingLink
                partner={partner}
                product={product}
                className="product-financing-link"
              >
                <img
                  src={partner.src}
                  alt={partner.name}
                  loading="lazy"
                  decoding="async"
                />
              </FinancingLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/**
 * Placeholder for the rail while its deferred query resolves.
 *
 * It used to be `fallback={null}`, which collapsed the section to zero height
 * — so every switch to a sibling product (a Karat or Length value, which is a
 * different product and therefore a real navigation) made the page jump as the
 * rail vanished and popped back. That jump is most of what reads as "the page
 * reloaded" when nothing is reloading at all.
 *
 * Borrows the carousel's own class names rather than defining a parallel
 * layout, so the placeholder inherits the real rail's track padding, 1.5rem
 * gap, card width and the .pdp-similar mobile overrides — and cannot drift out
 * of alignment with it when those change.
 */
function RelatedProductsSkeleton() {
  return (
    <div className="hcarousel slider-carousel" aria-hidden="true">
      <div className="hcarousel-viewport">
        <div className="hcarousel-track">
          {Array.from({length: 4}).map((_, index) => (
            <article
              className="product-item product-skeleton slider-item"
              key={index}
            >
              <div className="product-image-skeleton" />
              <div className="product-card-body">
                <div className="product-text-skeleton is-title" />
                <div className="product-text-skeleton is-price" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function RelatedProducts({
  products,
  viewAllTo,
}: {
  /** Already grouped, topped up and capped — see recommendationCards. */
  products: Promise<RecommendedItemFragment[]>;
  viewAllTo: string;
}) {
  return (
    <section className="pdp-similar">
      <div className="section-inner pdp-similar-header">
        <div>
          <h2 className="pdp-similar-title">You May Also Like</h2>
        </div>
      </div>
      <Suspense fallback={<RelatedProductsSkeleton />}>
        <Await resolve={products}>
          {(items) => {
            if (!items.length) return null;
            return (
              <HorizontalCarousel
                className="slider-carousel"
                ariaLabel="You may also like"
                showButtons
              >
                {/* All lazy. The first four used to be eager, which is right
                    for a rail near the top of a collection page and wrong
                    here: this one sits below the gallery, the buy panel, the
                    description and the FAQs, so four eager cards were ~240 KB
                    fetched at LCP priority for a section a phone screen never
                    shows. `<Suspense>` already holds them back to a second
                    payload; `lazy` keeps them out of the first one's way. */}
                {items.map((product) => (
                  <ProductItem
                    key={product.id}
                    product={product}
                    className="slider-item"
                    /* .slider-item is `min(240px, 62vw)` — capped at 240px. */
                    sizes="240px"
                  />
                ))}
              </HorizontalCarousel>
            );
          }}
        </Await>
      </Suspense>
    </section>
  );
}

const RECENTLY_VIEWED_KEY = 'recently-viewed';
const RECENTLY_VIEWED_MAX = 12;

/**
 * "Recently Viewed" rail, under the FAQs. The browser keeps only the IDs of
 * the last products opened (localStorage, newest first); the cards themselves
 * come fresh from /api/recently-viewed so prices and sale badges are current.
 * The product being viewed is recorded but never shown, and the section stays
 * hidden until there is something else to show.
 */
function RecentlyViewed({productId}: {productId: string}) {
  const fetcher = useFetcher<{products: any[]}>();
  const {load} = fetcher;

  useEffect(() => {
    let ids: string[] = [];
    try {
      const saved = JSON.parse(
        localStorage.getItem(RECENTLY_VIEWED_KEY) ?? '[]',
      );
      if (Array.isArray(saved)) {
        ids = saved.filter((id) => typeof id === 'string');
      }
    } catch {
      // Unreadable or blocked storage: start a fresh list.
    }
    const others = ids.filter((id) => id !== productId);
    try {
      localStorage.setItem(
        RECENTLY_VIEWED_KEY,
        JSON.stringify([productId, ...others].slice(0, RECENTLY_VIEWED_MAX)),
      );
    } catch {
      // Private mode / full storage: the rail just won't remember this one.
    }
    if (others.length) {
      load(`/api/recently-viewed?ids=${encodeURIComponent(others.join(','))}`);
    }
  }, [productId, load]);

  const products = (fetcher.data?.products ?? []).filter(
    (product) => product.id !== productId,
  );
  if (!products.length) return null;

  return (
    <section className="pdp-similar pdp-recent">
      <div className="section-inner pdp-similar-header">
        <h2 className="pdp-similar-title">Recently Viewed</h2>
      </div>
      <HorizontalCarousel
        className="slider-carousel"
        ariaLabel="Recently viewed"
        showButtons
      >
        {products.map((product) => (
          <ProductItem
            key={product.id}
            product={product}
            className="slider-item"
            sizes="240px"
          />
        ))}
      </HorizontalCarousel>
    </section>
  );
}

/** Normalize the Storefront `media` union into the gallery's flat item shape. */
function normalizeMedia(nodes: any[], title: string): GalleryMedia[] {
  return nodes
    .map((node): GalleryMedia | null => {
      const base = {
        key: node.id ?? node.previewImage?.url ?? '',
        thumbUrl: node.previewImage?.url ?? node.image?.url ?? null,
        alt: node.alt ?? title,
      };
      switch (node.__typename) {
        case 'MediaImage':
          if (!node.image?.url) return null;
          return {...base, kind: 'image', image: node.image};
        case 'Video':
          if (!node.sources?.length) return null;
          return {...base, kind: 'video', sources: node.sources};
        case 'ExternalVideo':
          if (!node.embedUrl) return null;
          return {...base, kind: 'external', embedUrl: node.embedUrl};
        default:
          return null;
      }
    })
    .filter((item): item is GalleryMedia => item !== null);
}

/**
 * The collection segment is echoed into a breadcrumb link, so it is validated
 * rather than trusted — anything that isn't handle-shaped is dropped and the
 * page falls back to the product's own category.
 */
function normalizeCollectionHandle(value: string | null) {
  if (!value) return null;
  const handle = value.trim();
  return /^[a-z0-9][a-z0-9-]*$/i.test(handle) ? handle : null;
}

function buildProductJsonLd({
  product,
  selectedVariant,
  mediaItems,
  origin,
  priceValidUntil,
  validFrom,
  policies,
}: {
  product: any;
  selectedVariant: any;
  mediaItems: GalleryMedia[];
  origin: string;
  priceValidUntil: string;
  validFrom: string;
  policies?: SitePolicies;
}) {
  const images = mediaItems
    .map((item) => (item.kind === 'image' ? item.image?.url : item.thumbUrl))
    .filter((url): url is string => Boolean(url));
  const price = selectedVariant?.price;
  // Must match the <link rel="canonical"> emitted by `meta` above — a product
  // that advertises two different URLs splits its own ranking signals.
  const url = absoluteUrl(origin, productIndexPath(product.handle));
  // Each Offer names ITS variant's address, in the `?variant=<id>` shape
  // Google's feed links use and the loader resolves (selectedOptionsFor).
  // Pointing every Offer at the bare canonical told Google they all lived on
  // the default variant's page, at the default variant's price. The Product's
  // own `url` and `@id` stay canonical.
  const offerUrl = (variant: any) => {
    const id = variantIdNumber(variant?.id);
    return id ? `${url}?variant=${id}` : url;
  };

  // Every variant the page already holds, deduped by id. The query fetches
  // `selectedOrFirstAvailableVariant`, `adjacentVariants` and one
  // `firstSelectableVariant` per option value — Hydrogen deliberately does NOT
  // fetch the full variants() connection, so this is the complete set available
  // without a second round-trip. Each entry is a real variant with a real SKU
  // and price; nothing here is synthesised from option names.
  const variantById = new Map<string, any>();
  for (const variant of [
    selectedVariant,
    ...(product.adjacentVariants ?? []),
    ...(product.options ?? []).flatMap((option: any) =>
      (option.optionValues ?? []).map(
        (value: any) => value.firstSelectableVariant,
      ),
    ),
  ]) {
    if (variant?.id && !variantById.has(variant.id)) {
      variantById.set(variant.id, variant);
    }
  }

  // schema.org URLs for the option axes this product actually varies by, so
  // `variesBy` describes THIS product rather than a fixed guess. Anything with
  // no sensible schema.org property is left out rather than mapped to a
  // near-miss — an option Google cannot interpret is better absent than wrong.
  const VARIES_BY: Record<string, string> = {
    karat: 'https://schema.org/material',
    material: 'https://schema.org/material',
    metal: 'https://schema.org/material',
    color: 'https://schema.org/color',
    colour: 'https://schema.org/color',
    size: 'https://schema.org/size',
    length: 'https://schema.org/size',
    width: 'https://schema.org/width',
  };
  const variesBy = (product.options ?? [])
    .map((option: any) => VARIES_BY[String(option?.name ?? '').toLowerCase()])
    .filter(
      (value: string | undefined, index: number, all: (string | undefined)[]) =>
        value && all.indexOf(value) === index,
    );

  const hasVariant = [...variantById.values()].map((variant) => ({
    '@type': 'Product',
    // The variant's own option wording ('10K / 20"'), not the parent title —
    // `hasVariant` entries that all share one name describe nothing.
    name:
      variant.title && variant.title !== 'Default Title'
        ? `${product.title} — ${variant.title}`
        : product.title,
    sku: cleanSku(variant.sku),
    mpn: cleanSku(variant.sku),
    image: variant.image?.url || undefined,
    offers: variant.price
      ? {
          '@type': 'Offer',
          url: offerUrl(variant),
          price: Number(variant.price.amount).toFixed(2),
          priceCurrency: variant.price.currencyCode,
          priceValidUntil,
          validFrom,
          availability: variant.availableForSale
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {'@id': `${origin}/#organization`},
          shippingDetails: offerShippingDetails(variant.price),
          hasMerchantReturnPolicy: merchantReturnPolicy(policies),
        }
      : undefined,
  }));

  return {
    '@context': 'https://schema.org',
    // ProductGroup, not Product: these pieces vary by karat and size, and a
    // single Product node could only ever advertise the selected variant's
    // price. The parent keeps its own `offers` as well, so the canonical
    // price/availability signal that was already indexed does not disappear.
    '@type': hasVariant.length > 1 ? 'ProductGroup' : 'Product',
    ...(hasVariant.length > 1
      ? {
          productGroupID: product.id,
          ...(variesBy.length ? {variesBy} : {}),
          hasVariant,
        }
      : {}),
    // Stable node id so the Offer and the sitewide Organization resolve into
    // one graph rather than three unrelated fragments. Retrieval-based AI
    // engines follow these references; without them the price, the seller and
    // the product read as facts about three different things.
    '@id': `${url}#product`,
    name: product.title,
    url,
    mainEntityOfPage: url,
    brand: {
      '@type': 'Brand',
      name: SITE.name,
    },
    // Falls back to the sitewide description (via metaDescription, same
    // helper the <meta> tag uses) rather than `undefined` — a product with no
    // authored description or SEO description would otherwise publish
    // Product markup with no `description` field at all.
    description: metaDescription(
      product.seo?.description || product.description,
    ),
    image: images.length ? images : undefined,
    // No `|| product.handle` fallback. A URL slug is not a manufacturer part
    // number, and inventing one publishes a fabricated identifier that Google
    // may try to match against real product feeds. Omitted is honest; `sku`
    // below already carries the real identifier when there is one.
    mpn: cleanSku(selectedVariant?.sku),
    sku: cleanSku(selectedVariant?.sku),
    offers: price
      ? {
          '@type': 'Offer',
          url: offerUrl(selectedVariant),
          // The API returns a bare decimal — "440.0" — while og:price:amount
          // publishes "440.00" for the same variant. Two prices that differ in
          // text is a needless mismatch for anything reconciling the two.
          price: Number(price.amount).toFixed(2),
          priceCurrency: price.currencyCode,
          priceValidUntil,
          validFrom,
          availability: selectedVariant?.availableForSale
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {'@id': `${origin}/#organization`},
          shippingDetails: offerShippingDetails(price),
          hasMerchantReturnPolicy: merchantReturnPolicy(policies),
        }
      : undefined,
  };
}

function merchantReturnPolicy(policies?: SitePolicies) {
  if (!policies) return MERCHANT_RETURN_POLICY;
  const days = Number(
    /\b(\d{1,3})\s*[- ]?days?\b/i.exec(policies.returns)?.[1],
  );
  return Number.isFinite(days) && days > 0
    ? {...MERCHANT_RETURN_POLICY, merchantReturnDays: days}
    : MERCHANT_RETURN_POLICY;
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
    weight
    weightUnit
    stoneOriginType: metafield(namespace: "custom", key: "stone_origin_type") {
      value
    }
    centerStoneWeight: metafield(namespace: "custom", key: "center_stone_weight") {
      value
    }
    totalStoneWeight: metafield(namespace: "custom", key: "total_stone_weight") {
      value
    }
    dimensions: metafield(namespace: "custom", key: "dimensions") {
      value
    }
    certificateReport: metafield(namespace: "custom", key: "certificate_report") {
      value
    }
    soldAs: metafield(namespace: "custom", key: "sold_as") {
      value
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    productType
    collections(first: 20) {
      nodes { id handle }
    }
    # Drives the Picture Pendant photo upload — see isPicturePendantProduct.
    tags
    descriptionHtml
    description
    # VideoObject.uploadDate. See buildVideoJsonLd's caller for why this
    # stands in for the real upload date.
    publishedAt
    encodedVariantExistence
    encodedVariantAvailability
    category {
      name
    }
    faqs: metafield(namespace: "custom", key: "ai_faq") {
      value
    }
    variantLabel: metafield(namespace: "custom", key: "variant_label") {
      value
    }
    variantName: metafield(namespace: "custom", key: "variant_name") {
      value
    }
    # Merchant-verified specifications. Missing values stay off the PDP; see
    # merchantProductSpecRows. Never derive these facts from title or price.
    stoneOriginType: metafield(namespace: "custom", key: "stone_origin_type") {
      value
    }
    centerStoneWeight: metafield(namespace: "custom", key: "center_stone_weight") {
      value
    }
    totalStoneWeight: metafield(namespace: "custom", key: "total_stone_weight") {
      value
    }
    dimensions: metafield(namespace: "custom", key: "dimensions") {
      value
    }
    certificateReport: metafield(namespace: "custom", key: "certificate_report") {
      value
    }
    soldAs: metafield(namespace: "custom", key: "sold_as") {
      value
    }
    # Keeps other products of this group out of the recommendation rail and
    # the bundle partner — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    variantGroup: metafield(namespace: "custom", key: "varianthandle") {
      references(first: 30) {
        nodes {
          ... on Product {
            handle
            availableForSale
            variantName: metafield(namespace: "custom", key: "variant_name") {
              value
            }
            # Gold weight beside each Length value — see lengthWithWeight.
            variants(first: 10) {
              nodes {
                weight
                weightUnit
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
        }
      }
    }
    media(first: 25) {
      nodes {
        __typename
        id
        alt
        mediaContentType
        previewImage {
          url
        }
        ... on MediaImage {
          image {
            id
            url
            altText
            width
            height
          }
        }
        ... on Video {
          sources {
            url
            mimeType
          }
        }
        ... on ExternalVideo {
          embedUrl
        }
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;

/**
 * What a `?variant=<id>` link selects — see selectedOptionsFor. The handle
 * comes back so the variant can be checked against the product it landed on.
 */
const VARIANT_OPTIONS_QUERY = `#graphql
  query VariantOptions(
    $id: ID!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    node(id: $id) {
      ... on ProductVariant {
        selectedOptions {
          name
          value
        }
        product {
          handle
        }
      }
    }
  }
` as const;

// Shared by the recommendations and their top-up, so both render identical
// cards.
const RECOMMENDED_ITEM_FRAGMENT = `#graphql
  fragment RecommendedItem on Product {
    id
    title
    handle
    # Products sharing a group name render as one card — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    # New Arrival badge — see cardBadges() in ProductItem.tsx.
    publishedAt
    # Resolve each card's canonical /collections/<category>/products/<handle>
    # link. Without them the card falls back to the flat path, which 301s.
    productType
    category {
      name
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
    # Hover video — see CardVideo in ProductItem.tsx.
    cardVideo: media(first: 5) {
      nodes {
        # Metal tag (t4optionN_M), matched to the card photo.
        alt
        ... on Video {
          sources {
            url
            mimeType
            height
          }
        }
        ... on ExternalVideo {
          embedUrl
          host
        }
      }
    }
    # Card badges. Tags drive Karat/Diamond and best-sellers
    # membership drives Best Seller. See cardBadges() in
    # ProductItem.tsx for why only those, and only from here.
    tags
    collections(first: 15) {
      nodes {
        id
        handle
      }
    }
    selectedOrFirstAvailableVariant {
      id
      availableForSale
      # Card badges: a Sale badge must come from a real
      # compare-at price, never from a tag someone typed.
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
    }
  }
` as const;

const PRODUCT_RECOMMENDATIONS_QUERY = `#graphql
  ${RECOMMENDED_ITEM_FRAGMENT}
  query ProductRecommendations(
    $productHandle: String
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productHandle: $productHandle) {
      ...RecommendedItem
    }
  }
` as const;

/**
 * Top-up for a short "You May Also Like" rail — see recommendationCards. The
 * category collection in its own order, the same list its collection page
 * shows. 48 so that heavy grouping (six lengths of one chain in a row) still
 * leaves enough distinct pieces to fill the rail.
 */
const RECOMMENDATION_TOP_UP_QUERY = `#graphql
  ${RECOMMENDED_ITEM_FRAGMENT}
  query RecommendationTopUp(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 48) {
        nodes {
          ...RecommendedItem
        }
      }
    }
  }
` as const;

const BUNDLE_PARTNER_QUERY = `#graphql
  query BundlePartner(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 250, sortKey: BEST_SELLING) {
        nodes {
          id
          title
          handle
          # Excludes the viewed product's own group — see loadBundlePartner.
          groupName: metafield(namespace: "custom", key: "group_name") {
            value
          }
          # Resolve the card's canonical /collections/<category>/products/<handle>
          # link — same reason as the recommendations query above.
          productType
          category {
            name
          }
          featuredImage {
            url
            altText
          }
          selectedOrFirstAvailableVariant {
            id
            availableForSale
            title
            price {
              amount
              currencyCode
            }
            image {
              id
              url
              altText
              width
              height
            }
            selectedOptions {
              name
              value
            }
          }
        }
      }
    }
  }
` as const;
