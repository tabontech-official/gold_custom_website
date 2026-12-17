/**
 * /search's filters, worked out by the storefront.
 *
 * The collection pages' derived facets (lib/facets: Metal, Karat, Carat,
 * Length, Width, Style) over every product a term matches, plus three a search
 * needs because it crosses departments:
 *
 *   Category  Rings, Chains, Pendants… (lib/categories)
 *   Stone     Diamond, CZ, Gemstone — from the title and the merchant's
 *             diamond collections
 *   Gender    membership of the men's / women's collections
 *
 * Plain TS, so `node app/lib/searchFacets.test.ts` runs it.
 */
import type {ProductFilter} from '@shopify/hydrogen/storefront-api-types';
import {
  facetGroups,
  indexProduct,
  matchesFacets,
  type FacetFilter,
  type FacetSource,
} from './facets.ts';
import {getProductCategoryMatch} from './categories.ts';
import {matchesInput} from './groupedFacetCounts.ts';
import {groupProducts} from './productGroups.ts';
import {
  isFieldQualifiedTerm,
  namedPieces,
  plainText,
  productsMatchingTerm,
  singular,
} from './search.ts';
import {variantForFilterSelection} from './variantMedia.ts';

/** Cards per Load More on a filtered search. */
export const SEARCH_BATCH = 96;

/** Splits a search so its pages load side by side; covers every price. */
export const SEARCH_PRICE_BANDS = [
  'variants.price:<450',
  '(variants.price:>=450 AND variants.price:<900)',
  '(variants.price:>=900 AND variants.price:<1800)',
  'variants.price:>=1800',
];

export type FacetGroup = ReturnType<typeof facetGroups>[number];

type Price = {price?: {amount: string} | null};

export type SearchIndexProduct = Omit<FacetSource, 'options'> & {
  productType?: string | null;
  category?: {name?: string | null} | null;
  options: {
    name: string;
    optionValues: {name: string; firstSelectableVariant?: Price | null}[];
  }[];
  selectedOrFirstAvailableVariant?: Price | null;
  priceRange: {minVariantPrice: {amount: string}};
};

/**
 * `products(query:)` for a search term: every word starting a word of the title
 * or product type, the rule productsMatchingTerm then applies exactly. Only
 * letters, digits and inner dots ("0.5") get through, so nothing a shopper
 * types can be read as query syntax. '' when there is nothing to search for.
 */
export function searchIndexQuery(term: string): string {
  if (isFieldQualifiedTerm(term)) return `(${term.trim()})`;
  const words =
    plainText(term)
      // Shopify reads "2.40CT" as one word, which "ct*" does not start. The
      // unit is left for productsMatchingTerm to check.
      .replace(/(\d\.\d+)\s*(?:ct|mm)\b/g, '$1')
      .match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g) ?? [];
  return words
    .map(singular)
    .map((word) => `(title:${word}* OR product_type:${word}*)`)
    .join(' AND ');
}

const CZ = /\b(cz|cubic zirconia|crystals?)\b/i;
const GEMSTONE =
  /\b(ruby|rubies|sapphires?|emeralds?(?![\s-]*(cut|shape))|onyx|opals?|topaz|amethysts?|turquoise|pearls?|jade|garnets?|malachite|gemstones?)\b/i;

/** What the piece is set with. A "diamond-cut" chain has no diamonds. */
export function stonesOf(
  product: Pick<FacetSource, 'title' | 'collections'>,
): string[] {
  const {title} = product;
  const cz = CZ.test(title);
  const diamond =
    /\bdiamonds?\b/i.test(title.replace(/diamond[\s-]*cut|cz diamonds?/gi, '')) ||
    // Engagement rings are titled by shape and carat, never "diamond".
    (!cz &&
      (product.collections?.nodes ?? []).some(({handle}) =>
        /\bdiamond\b/.test(handle),
      ) &&
      !/diamond[\s-]*cut/i.test(title));
  return [
    ...(diamond ? ['Diamond'] : []),
    ...(cz ? ['CZ'] : []),
    ...(GEMSTONE.test(title) ? ['Gemstone'] : []),
  ];
}

export function gendersOf(product: Pick<FacetSource, 'collections'>): string[] {
  const inAny = (pattern: RegExp) =>
    (product.collections?.nodes ?? []).some(({handle}) => pattern.test(handle));
  return [
    ...(inAny(/^mens?(-|$)/) ? ['Men'] : []),
    ...(inAny(/^womens?(-|$)/) ? ['Women'] : []),
  ];
}

/** The product's category, unless its title plainly names another piece. */
export function categoryOf(
  product: Pick<SearchIndexProduct, 'title' | 'category' | 'productType'>,
): string[] {
  const label = getProductCategoryMatch(product)?.label;
  const named = namedPieces(product.title);
  if (named.length === 1 && namedPieces(label).length === 1) return named;
  return label ? [label] : [];
}

const valuesOf = (filters: FacetFilter[], key: string) =>
  filters.filter((filter) => filter.key === key).map((filter) => filter.value);

/** What the card will show: the picked metal's price, else the default's. */
function cardPrice(product: SearchIndexProduct, facetFilters: FacetFilter[]) {
  const variant =
    variantForFilterSelection<Price>(
      product.options,
      valuesOf(facetFilters, 'metal'),
      valuesOf(facetFilters, 'karat'),
    ) ?? product.selectedOrFirstAvailableVariant;
  return Number(
    variant?.price?.amount ?? product.priceRange.minVariantPrice.amount,
  );
}

/**
 * The products left under the active filters, as card ids in display order,
 * and the sidebar's groups counted in those same cards.
 */
export function filterSearch({
  term,
  products,
  relevance,
  facetFilters,
  otherFilters,
  priceSort,
}: {
  term: string;
  products: SearchIndexProduct[];
  /** Ids in Shopify's order. The rest follow. */
  relevance: string[];
  facetFilters: FacetFilter[];
  /** Price, and any Shopify facet left in an old link. */
  otherFilters: ProductFilter[];
  priceSort: 'asc' | 'desc' | null;
}): {ids: string[]; groups: FacetGroup[]} {
  const rank = new Map(relevance.map((id, position) => [id, position]));
  const rankOf = (id: string) => rank.get(id) ?? Infinity;
  // A product with variants in two price bands was loaded once for each.
  const unique = [...new Map(products.map((p) => [p.id, p])).values()];
  const pool = productsMatchingTerm(term, unique).map((product) => ({
    ...indexProduct(product),
    category: categoryOf(product),
    stone: stonesOf(product),
    gender: gendersOf(product),
    price: cardPrice(product, facetFilters),
  }));
  pool.sort((a, b) =>
    rankOf(a.id) === rankOf(b.id) ? 0 : rankOf(a.id) - rankOf(b.id),
  );

  const priced = pool.filter((product) =>
    otherFilters.every((filter) => {
      if (filter?.price) {
        const {min, max} = filter.price;
        return product.price >= (min ?? 0) && product.price <= (max ?? Infinity);
      }
      return matchesInput(product, filter) !== false;
    }),
  );

  const matched = priced.filter((product) =>
    matchesFacets(product, facetFilters),
  );
  if (priceSort) {
    const direction = priceSort === 'asc' ? 1 : -1;
    matched.sort((a, b) => direction * (a.price - b.price));
  }
  const cards = groupProducts(matched);

  const prices = pool.map((product) => product.price);
  return {
    ids: cards.map((product) => product.id),
    groups: [
      ...(prices.length
        ? [
            {
              id: 'search.price',
              label: 'Price',
              type: 'PRICE_RANGE',
              values: [
                {
                  id: 'search.price.range',
                  label: 'Price',
                  count: 0,
                  input: JSON.stringify({
                    price: {min: Math.min(...prices), max: Math.max(...prices)},
                  }),
                },
              ],
            },
          ]
        : []),
      // A box every card already has ("Pendants", on a pendant search) is no
      // choice, unless it is the one that is ticked.
      ...facetGroups(priced, facetFilters, groupProducts).filter(
        ({id, values}) =>
          values.length > 1 ||
          values[0].count < cards.length ||
          facetFilters.some((filter) => id === `facet.${filter.key}`),
      ),
    ],
  };
}
