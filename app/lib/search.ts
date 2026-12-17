import type {
  QuickSearchQuery,
  RegularSearchQuery,
} from 'storefrontapi.generated';
import type {FacetGroup} from './searchFacets';

type ResultWithItems<Type extends 'predictive' | 'regular', Items> = {
  type: Type;
  term: string;
  error?: string;
  result: {total: number; items: Items};
};

/** What the dropdown renders: the matching products, and query suggestions. */
export type QuickSearchItems = {
  products: QuickSearchQuery['products']['nodes'];
  queries: NonNullable<QuickSearchQuery['predictiveSearch']>['queries'];
};

/**
 * What the page renders: `partial`/`bySku` are candidate-gathering only (see
 * regularSearch) and never reach here — their matches are merged straight
 * into `products.nodes` before this shape is built.
 */
export type RegularSearchReturn = ResultWithItems<
  'regular',
  Pick<RegularSearchQuery, 'pages' | 'products'>
> & {
  /** Sidebar groups, streamed in after the grid — see lib/searchFacets. */
  facets: Promise<FacetGroup[]>;
  /** Whether a filter is on, for the wording of an empty page. */
  filtered: boolean;
  /**
   * Cards matching in all. Streamed in after the first view, which doesn't wait
   * for the full list ("gold" is 3,300 products).
   */
  matched: number | Promise<number>;
};
export type PredictiveSearchReturn = ResultWithItems<
  'predictive',
  QuickSearchItems
>;

/**
 * Returns the empty state of a predictive search result to reset the search state.
 */
export function getEmptyPredictiveSearchResult(): PredictiveSearchReturn['result'] {
  return {
    total: 0,
    items: {products: [], queries: []},
  };
}

interface UrlWithTrackingParams {
  /** The base URL to which the tracking parameters will be appended. */
  baseUrl: string;
  /** The trackingParams returned by the Storefront API. */
  trackingParams?: string | null;
  /** Any additional query parameters to be appended to the URL. */
  params?: Record<string, string>;
  /** The search term to be appended to the URL. */
  term: string;
}

/**
 * A utility function that appends tracking parameters to a URL. Tracking parameters are
 * used internally by Shopify to enhance search results and admin dashboards.
 * @example
 * ```ts
 * const baseUrl = 'www.example.com';
 * const trackingParams = 'utm_source=shopify&utm_medium=shopify_app&utm_campaign=storefront';
 * const params = { foo: 'bar' };
 * const term = 'search term';
 * const url = urlWithTrackingParams({ baseUrl, trackingParams, params, term });
 * console.log(url);
 * // Output: 'https://www.example.com?foo=bar&q=search%20term&utm_source=shopify&utm_medium=shopify_app&utm_campaign=storefront'
 * ```
 */
export function urlWithTrackingParams({
  baseUrl,
  trackingParams,
  params: extraParams,
  term,
}: UrlWithTrackingParams) {
  // URLSearchParams already encodes values — pre-encoding the term made
  // "cuban chain" arrive as q=cuban%2520chain. Its `+` for a space is turned
  // into `%20` (a literal "+" in the term is already `%2B`, so this is safe).
  let search = new URLSearchParams({...extraParams, q: term})
    .toString()
    .replace(/\+/g, '%20');

  if (trackingParams) {
    search = `${search}&${trackingParams}`;
  }

  return `${baseUrl}?${search}`;
}

/** One spelling for "Men's" / "mens" and for "4 MM" / "4mm". */
export const plainText = (value: string) =>
  value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/(\d)\s+mm\b/g, '$1mm');

const DECIMAL = /\d+\.\d+/;

/**
 * Words of a string, lowercased, punctuation dropped. A decimal stays whole and
 * apart from its unit, so "2.48ct" and "2.48 CT" both read as "2.48", "ct".
 * Split at the dot, "2.4" became "2" and "4", and the search came back empty.
 */
const searchWords = (value: string) =>
  plainText(value).match(/\d+\.\d+|[a-z0-9]+/g) ?? [];

/**
 * Crude singular form, so "earrings" and "earring" unify.
 *
 * The -es case is not optional padding: chain lengths are titled "18 Inches",
 * and stripping only the -s leaves "inche", which never matches a shopper
 * typing "18 inch".
 *
 * ponytail: suffix strip, not a stemmer. Every word this catalogue pluralises
 * is regular, so a real stemmer would be a dependency earning nothing.
 */
export const singular = (word: string) => {
  if (word.length > 4 && /(ch|sh|s|x|z)es$/.test(word))
    return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss'))
    return word.slice(0, -1);
  return word;
};

/** A product's words, plus the whole part of a decimal: "2 ct" finds 2.48 CT. */
const productWords = (value: string) =>
  new Set(
    searchWords(value).flatMap((word) =>
      DECIMAL.test(word) ? [word, word.split('.')[0]] : [singular(word)],
    ),
  );

/**
 * Does `word` appear in `haystack`, allowing the last word of a search to be a
 * prefix?
 *
 * A shopper reaches "oval" by typing "ova", and nothing about "ova" is a whole
 * word — so the final word is always treated as unfinished. Only the final one:
 * matching every word by prefix would let "ring" hit "ringlet" and undo the
 * whole-word rule that keeps "ring" away from "earrings". Prefixes are anchored
 * at the start of a word, which is why "ring" still cannot reach "earrings".
 */
const wordInHaystack = (word: string, haystack: Set<string>, partial: boolean) =>
  haystack.has(word) ||
  (partial &&
    [...haystack].some((candidate) =>
      word.length >= 2
        ? candidate.startsWith(word)
        : // A lone digit reaches its unit ("4" → "4mm"), not "48".
          /^\d[a-z]/.test(candidate) && candidate[0] === word,
    ));

/**
 * A field-qualified Shopify query — `tag:"Crown Pendant"` from the sidebar's
 * category links, `variants.sku:AB-12` from a pasted code.
 *
 * These are not free text. Shopify matched them exactly against one field, so
 * none of the OR-widening that the word filter and the trailing wildcard exist
 * to undo has happened, and applying either does damage instead: the word
 * filter reads `tag` as a search word, finds it in no product title, and throws
 * away every result — which is why the Categories rail's tag links all landed
 * on an empty page.
 *
 * Anchored at the start, so an ordinary search that merely contains a colon is
 * still treated as free text.
 */
export function isFieldQualifiedTerm(term: string): boolean {
  return /^[a-z_]+(\.[a-z_]+)*:/i.test(term.trim());
}

/**
 * The pieces a text names, as category labels: "Cross Pendant" → ["Pendants"].
 * Chain and necklace are left out: the catalogue uses them for each other, and
 * "chain-link" describes rings and bracelets too.
 */
export function namedPieces(text?: string | null): string[] {
  const words = (text ?? '').matchAll(/\b(ring|bracelet|earring|pendant)s?\b/gi);
  return [
    ...new Set(
      [...words].map(
        ([, word]) => `${word[0].toUpperCase()}${word.slice(1).toLowerCase()}s`,
      ),
    ),
  ];
}

/**
 * The product type, unless the title contradicts it. 25 pendants are typed
 * "Rings" in Shopify, which put them in every search for a ring.
 */
function trustedType(product: {title: string; productType?: string | null}) {
  const inTitle = namedPieces(product.title);
  const inType = namedPieces(product.productType);
  const contradicts =
    inTitle.length > 0 &&
    inType.length > 0 &&
    !inType.some((piece) => inTitle.includes(piece));
  return contradicts ? '' : (product.productType ?? '');
}

/**
 * Keep only the products a shopper would accept as an answer.
 *
 * Shopify ORs the words of a query together, so "18 inch chain" comes back as
 * 629 things that are a chain OR mention 18 — four of the first forty actually
 * being 18-inch. Requiring every word in the title (or product type) is what
 * turns that back into a result list, with the last word allowed to be a prefix
 * so results hold steady while it is still being typed. Tags are deliberately
 * not searched: they are so broadly applied here that matching against them
 * keeps 248 of any 250.
 *
 * Genuinely empty if nothing survives — NOT Shopify's unfiltered order. This
 * runs per fetched batch (regularSearch pages 48 at a time), and Shopify's OR
 * ranking runs dry well before its cursor does: "oval" stays 100% on-title
 * through two pages, then batch 4 has zero oval-titled products in it. Falling
 * back to "show the batch anyway" there means the shopper searching oval rings
 * gets served Figaro chains — the exact dishonesty this filter exists to
 * prevent, just deferred to whichever batch runs out of real matches.
 */
export function productsMatchingTerm<
  T extends {title: string; productType?: string | null},
>(term: string, products: T[]): T[] {
  // Already exact — see isFieldQualifiedTerm. Nothing to narrow.
  if (isFieldQualifiedTerm(term ?? '')) return products;

  const termWords = searchWords(term ?? '').map(singular);
  if (!termWords.length) return products;

  return products.filter((product) => {
    const words = productWords(`${product.title} ${trustedType(product)}`);
    // A decimal is a prefix wherever it stands: "2.4 ct ring" means 2.40–2.49.
    return termWords.every((word, index) =>
      wordInHaystack(
        word,
        words,
        index === termWords.length - 1 || DECIMAL.test(word),
      ),
    );
  });
}
