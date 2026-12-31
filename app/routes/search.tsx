import {Link, useLoaderData, useSearchParams} from 'react-router';
import type {Route} from './+types/search';
import {backCachedLoad} from '~/lib/backCache';
import {Analytics, type Storefront} from '@shopify/hydrogen';
import {SearchResults} from '~/components/SearchResults';
import {Breadcrumb} from '~/components/Breadcrumb';
import {
  type RegularSearchReturn,
  type PredictiveSearchReturn,
  getEmptyPredictiveSearchResult,
  isFieldQualifiedTerm,
  productsMatchingTerm,
} from '~/lib/search';
import type {RegularSearchQuery} from 'storefrontapi.generated';
import {SITE, pageSeo} from '~/lib/seo';
import {tagFromSearchTerm} from '~/lib/browseTags';
import {CollectionFilterSidebar} from '~/components/CollectionFilterSidebar';
import {
  SEARCH_SORT_OPTIONS,
  getFacetFiltersFromParam,
  getFiltersFromParam,
  getSearchSortFromParam,
} from '~/lib/collectionFilter';
import {CacheCatalog} from '~/lib/cache';
import {groupProducts} from '~/lib/productGroups';
import {loadCards} from '~/lib/facetCards';
import {
  SEARCH_BATCH,
  SEARCH_PRICE_BANDS,
  filterSearch,
  searchIndexQuery,
  type SearchIndexProduct,
} from '~/lib/searchFacets';

// Result pages are thin/duplicative and would burn crawl budget across every
// query permutation, so the route is noindex — but still followable so
// crawlers can reach the products it links to.
export const meta: Route.MetaFunction = () =>
  pageSeo({
    title: 'Search',
    description: `Search ${SITE.name} for gold chains, rings, bracelets, pendants and charms.`,
    noIndex: true,
  });

/** Back/Forward reuses this page's data instead of reloading. See ~/lib/backCache. */
export const clientLoader = ({
  request,
  serverLoader,
}: Route.ClientLoaderArgs) => backCachedLoad(request, serverLoader);

export async function loader({request, context}: Route.LoaderArgs) {
  const url = new URL(request.url);
  const isPredictive = url.searchParams.has('predictive');

  const searchPromise: Promise<PredictiveSearchReturn | RegularSearchReturn> =
    isPredictive
      ? predictiveSearch({request, context})
      : regularSearch({request, context});

  searchPromise.catch((error: Error) => {
    console.error(error);
    return {term: '', result: null, error: error.message};
  });

  return await searchPromise;
}

/**
 * Renders the /search route
 */
export default function SearchPage() {
  const data = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  if (data.type === 'predictive') return null;
  const {term, result, error, facets, matched, filtered} = data;

  const hasResults = Boolean(term) && Boolean(result?.total);
  const isListView = searchParams.get('view') === 'list';

  // Non-null only when the visitor arrived from a tag link in the collection
  // sidebar, which encodes the tag as `tag:"…"` in `q`.
  const browsedTag = tagFromSearchTerm(term);

  const results = !hasResults ? (
    <SearchResults.Empty filtered={filtered} />
  ) : (
    <SearchResults result={result} term={term}>
      {({pages, products, term}) => (
        <div className="search-page-sections">
          <SearchResults.Products
            products={products}
            term={term}
            matched={matched}
          />
          <SearchResults.Pages pages={pages} term={term} />
        </div>
      )}
    </SearchResults>
  );

  return (
    <div className="search-page">
      <div className="section-inner">
        <Breadcrumb
          items={
            browsedTag
              ? [
                  {label: 'Home', to: '/'},
                  {label: 'Search', to: '/search'},
                  {label: browsedTag},
                ]
              : [{label: 'Home', to: '/'}, {label: 'Search'}]
          }
        />
        {/*
          Tag links from the collection sidebar carry a `tag:"…"` term. Showing
          that verbatim put raw query syntax in front of the shopper, so a tag
          search gets named after the tag instead — and the tag becomes the h1,
          because on those visits it, not the word "Search", is what the page
          is about.
        */}
        {/* Same title row the collection pages use — search shares their filter
            rail and grid, so it should share their masthead too. */}
        <div className="collection-title-row">
          <h1>{browsedTag ?? 'Search'}</h1>
        </div>
        {browsedTag ? (
          <p className="search-page-summary">
            {result?.total
              ? `Every ${browsedTag.toLowerCase()} piece we carry.`
              : `Nothing tagged ${browsedTag} right now.`}{' '}
            <Link to="/collections/shop-all">Shop all →</Link>
          </p>
        ) : (
          term && (
            <p className="search-page-summary">
              {result?.total
                ? `Results for "${term}"`
                : `No results for "${term}"`}
            </p>
          )
        )}

        {error && <p className="search-page-error">{error}</p>}
      </div>

      {term ? (
        // Same rail + grid the category pages use. Rendered whenever there is
        // a term, including when a filter narrows the results to nothing —
        // otherwise the only control that could undo that filter disappears
        // with the products.
        <section className="home-section">
          <div className="section-inner collection-layout">
            <CollectionFilterSidebar
              filters={[]}
              deferredFilters={facets}
              sortOptions={SEARCH_SORT_OPTIONS}
            />
            <div
              className={`collection-main${isListView ? ' is-list-view' : ''}`}
            >
              {results}
            </div>
          </div>
        </section>
      ) : (
        <div className="section-inner">{results}</div>
      )}

      <Analytics.SearchView data={{searchTerm: term, searchResults: result}} />
    </div>
  );
}

/**
 * Regular search query and fragments
 * (adjust as needed)
 */
const SEARCH_PRODUCT_FRAGMENT = `#graphql
  fragment SearchProduct on Product {
    __typename
    handle
    id
    # Campaign discounts are matched by collection ID, just like collection cards.
    collections(first: 20) {
      nodes {
        id
        handle
      }
    }
    # Resolve each result's canonical /collections/<category>/products/<handle>
    # link. Without them the card falls back to the flat path, which 301s.
    productType
    category {
      name
    }
    publishedAt
    # Products sharing a group name render as one card — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    title
    trackingParameters
    vendor
    featuredImage {
      id
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      image {
        url
        altText
        width
        height
      }
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      selectedOptions {
        name
        value
      }
      product {
        handle
        title
      }
    }
  }
` as const;

const SEARCH_PAGE_FRAGMENT = `#graphql
  fragment SearchPage on Page {
     __typename
     handle
    id
    title
    trackingParameters
  }
` as const;

// NOTE: https://shopify.dev/docs/api/storefront/latest/queries/search
export const SEARCH_QUERY = `#graphql
  query RegularSearch(
    $country: CountryCode
    $first: Int
    $language: LanguageCode
    $term: String!
    $partialTerm: String!
    $skuTerm: String!
    $titleQuery: String!
    $hasDecimal: Boolean!
    $sortKey: SearchSortKeys
    $reverse: Boolean
  ) @inContext(country: $country, language: $language) {
    pages: search(
      query: $term,
      types: [PAGE],
      first: $first,
    ) {
      nodes {
        ...on Page {
          ...SearchPage
        }
      }
    }
    products: search(
      first: $first,
      query: $term,
      sortKey: $sortKey,
      reverse: $reverse,
      types: [PRODUCT],
      unavailableProducts: LAST,
    ) {
      nodes {
        ...on Product {
          ...SearchProduct
        }
      }
    }
    # Same wildcarded, in-progress-word pass the dropdown already runs (see
    # QUICK_SEARCH_QUERY) — without it this page and the dropdown gather
    # candidates two different ways for the identical term, so a product the
    # dropdown found could be ranked outside this query's own top $first and
    # never make it here. Unioned into the candidate pool before filtering,
    # same as the dropdown does.
    partial: search(
      query: $partialTerm,
      first: $first,
      types: [PRODUCT],
      unavailableProducts: LAST,
    ) {
      nodes {
        ...on Product {
          ...SearchProduct
        }
      }
    }
    # SKU is not one of the fields Shopify's plain-text search matches — a
    # shopper pasting a SKU code got the same OR-every-word noise as a title
    # search, with the actual product often not even in it. variants.sku: is
    # the field-qualified query that actually reaches it; see regularSearch
    # for how these results skip the word-matching filter everything else
    # here goes through, since a SKU hit is already exact.
    bySku: search(
      query: $skuTerm,
      first: 10,
      types: [PRODUCT],
      unavailableProducts: LAST,
    ) {
      nodes {
        ...on Product {
          ...SearchProduct
        }
      }
    }
    # Only for a decimal ("2.4"): search ranks the 2.4x titles among 1,000 loose
    # hits, past the 250 fetched. This returns every one.
    byTitle: products(first: $first, query: $titleQuery)
      @include(if: $hasDecimal) {
      nodes {
        ...SearchProduct
      }
    }
  }
  ${SEARCH_PRODUCT_FRAGMENT}
  ${SEARCH_PAGE_FRAGMENT}
` as const;

/** Every product a search matches, reduced to what filtering needs. */
const SEARCH_INDEX_QUERY = `#graphql
  query SearchIndex(
    $country: CountryCode
    $language: LanguageCode
    $query: String!
    $after: String
  ) @inContext(country: $country, language: $language) {
    # sortKey ID: the only order whose paging was complete. RELEVANCE dropped
    # a quarter of the catalogue between pages.
    products(first: 250, after: $after, query: $query, sortKey: ID) {
      nodes {
        id
        handle
        title
        productType
        category {
          name
        }
        groupName: metafield(namespace: "custom", key: "group_name") {
          value
        }
        options {
          name
          optionValues {
            name
            # The price the card shows once this metal is picked.
            firstSelectableVariant {
              price {
                amount
              }
            }
          }
        }
        collections(first: 30) {
          nodes {
            handle
          }
        }
        selectedOrFirstAvailableVariant {
          price {
            amount
          }
        }
        priceRange {
          minVariantPrice {
            amount
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
` as const;

/**
 * The whole result set behind a search term, for the filters.
 *
 * `search` cannot supply it: it stops at 1,000 products and ORs the words, and
 * Shopify can't filter on Karat, Carat, Stone or Style at all. `products` ANDs
 * the words, so it returns the matches and little else. Split into price bands
 * that load side by side: "ring" is 1,530 products, 7 pages end to end.
 */
async function loadSearchIndex(
  storefront: Storefront,
  term: string,
): Promise<SearchIndexProduct[]> {
  const query = searchIndexQuery(term);
  if (!query) return [];

  const bands = await Promise.all(
    SEARCH_PRICE_BANDS.map(async (band) => {
      const found: SearchIndexProduct[] = [];
      let after: string | null = null;
      do {
        const data: any = await storefront.query(SEARCH_INDEX_QUERY, {
          variables: {query: `${query} AND ${band}`, after},
          cache: CacheCatalog(),
        });
        const products = data?.products;
        if (!products) break;
        found.push(...products.nodes);
        after = products.pageInfo.hasNextPage
          ? products.pageInfo.endCursor
          : null;
      } while (after);
      return found;
    }),
  );
  return bands.flat();
}

/**
 * Regular search fetcher
 */
async function regularSearch({
  request,
  context,
}: Pick<
  Route.LoaderArgs,
  'request' | 'context'
>): Promise<RegularSearchReturn> {
  const {storefront} = context;
  const url = new URL(request.url);
  const term = String(url.searchParams.get('q') || '');
  // Same `filter` and `sort` params the collection rail writes, so the sidebar
  // component works here unchanged. All of them are applied here, not by
  // Shopify: the page is a union of three searches, and handing the filter to
  // one left the other two to put every filtered-out product back.
  const facetFilters = getFacetFiltersFromParam(url.searchParams);
  const otherFilters = getFiltersFromParam(url.searchParams);
  const isFiltered = facetFilters.length + otherFilters.length > 0;
  const index = loadSearchIndex(storefront, term);
  // Awaited only after the query below; this keeps an early failure from being
  // an unhandled rejection in the meantime.
  index.catch(() => {});
  const sort = getSearchSortFromParam(url.searchParams.get('sort'));

  // Search pages and products for the `q` term — blog articles are deliberately
  // not searched here; someone searching the shop is looking for things to buy.
  //
  // Always fetched in RELEVANCE order, never `sort`'s own sortKey. Shopify's
  // `search` ORs the term's words together, so "price low to high" doesn't sort
  // the true matches — it would sort the 250 cheapest products that match ANY
  // word, most of which productsMatchingTerm below then throws out. Fetching
  // by relevance keeps the true matches in the batch; price ordering is applied
  // over the whole index, see filterSearch.
  //
  // The first view is this one fetch, at the API's ceiling of 250 a search,
  // filtered and shown in full. Load More then reads from the index, which holds
  // every match — never from this query's own pages. There used to be a cursor
  // walk here (pageBy: 48 + Hydrogen's <Pagination>), but Shopify's `pageInfo`
  // describes the RAW, unfiltered connection: it has no idea productsMatchingTerm
  // is about to throw most of a page away, so `hasNextPage` could point at a
  // page with zero real matches after filtering — the shopper had results,
  // clicked Load more, and the grid went blank.
  const {
    errors,
    pages,
    products,
    partial,
    bySku,
    byTitle,
  }: {errors?: Array<{message: string}>} & RegularSearchQuery =
    await storefront.query(SEARCH_QUERY, {
      cache: CacheCatalog(),
      variables: {
        first: 250,
        term,
        partialTerm: withTrailingWildcard(term),
        skuTerm: `${skuQuery(term)}*`,
        ...decimalTitleQuery(term),
        sortKey: 'RELEVANCE',
        reverse: false,
      },
    });

  if (!products) {
    throw new Error('No search data returned from Shopify API');
  }

  // Same relevance rule the dropdown uses: every word of the term has to be in
  // the title or product type. Without it "18 inch chain" returns 629 results of
  // which four in the first forty are actually 18 inches long.
  //
  // `partial` is unioned in BEFORE that filter — the same wildcarded pass the
  // dropdown runs, so this page gathers candidates the same way the dropdown
  // does instead of relying on one exact-term search's own top-250 ranking to
  // happen to contain the true match.
  //
  // `bySku` is unioned in AFTER — a SKU hit is already exact (it matched a
  // specific field, not a loose OR of words), and would almost certainly fail
  // the title/productType word filter since a SKU code is not in the title.
  const seenViaSku = new Set(bySku?.nodes.map((product) => product.id));
  const seenExact = new Set(products.nodes.map((product) => product.id));
  const wordMatched = productsMatchingTerm(term, [
    ...products.nodes,
    ...uniqueById([
      ...(partial?.nodes ?? []),
      ...(byTitle?.nodes ?? []),
    ]).filter((product) => !seenExact.has(product.id)),
  ]);

  // In relevance order.
  const matches = [
    ...(bySku?.nodes ?? []),
    ...wordMatched.filter((product) => !seenViaSku.has(product.id)),
  ];

  const narrow = (products: SearchIndexProduct[]) =>
    filterSearch({
      term,
      products,
      relevance: matches.map((product) => product.id),
      facetFilters,
      otherFilters,
      priceSort:
        sort.sortKey !== 'PRICE' ? null : sort.reverse ? 'desc' : 'asc',
    });

  /** Every card, in order. A SKU is in no title, so its hits are added here. */
  const allIds = (products: SearchIndexProduct[]) => {
    const {ids} = narrow(products);
    return isFiltered ? ids : [...new Set([...seenViaSku, ...ids])];
  };

  // Grouped last, so each group's card is its first product in the order the
  // shopper actually sees.
  let nodes = groupProducts(matches);
  let matched: number | Promise<number>;
  const show = Number(url.searchParams.get('show'));
  // Filters, a price sort and Load More are only right over every match.
  if (isFiltered || sort.sortKey === 'PRICE' || show > 0) {
    const ids = allIds(await index);
    nodes = (await loadCards(
      storefront,
      ids.slice(0, show > 0 ? show : SEARCH_BATCH),
    )) as unknown as typeof nodes;
    matched = ids.length;
  } else {
    const shown = nodes.length;
    matched = index
      .then((products) => allIds(products).length)
      .catch(() => shown);
  }

  const filtered = {
    // A filter is about pieces; a page has no metal to match.
    pages: isFiltered ? {...pages, nodes: []} : pages,
    products: {...products, nodes},
  };

  const total = Object.values(filtered).reduce(
    (acc: number, {nodes}: {nodes: Array<unknown>}) => acc + nodes.length,
    0,
  );

  const error = errors
    ? errors.map(({message}: {message: string}) => message).join(', ')
    : undefined;

  return {
    type: 'regular',
    term,
    error,
    result: {total, items: filtered},
    filtered: isFiltered,
    matched,
    facets: index
      .then((products) => narrow(products).groups)
      .catch((reason) => {
        console.error('[search facets]', reason);
        return [];
      }),
  };
}

/**
 * Predictive search query and fragments
 * (adjust as needed)
 */
const PREDICTIVE_SEARCH_PRODUCT_FRAGMENT = `#graphql
  fragment PredictiveProduct on Product {
    __typename
    id
    collections(first: 20) {
      nodes {
        id
      }
    }
    title
    handle
    # Products sharing a group name show once — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    # Resolve each suggestion's canonical
    # /collections/<category>/products/<handle> link, so picking one out of the
    # dropdown doesn't cost a redirect.
    productType
    category {
      name
    }
    trackingParameters
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      image {
        url
        altText
        width
        height
      }
      compareAtPrice {
        amount
        currencyCode
      }
      price {
        amount
        currencyCode
      }
    }
  }
` as const;

const PREDICTIVE_SEARCH_QUERY_FRAGMENT = `#graphql
  fragment PredictiveQuery on SearchQuerySuggestion {
    __typename
    text
    styledText
    trackingParameters
  }
` as const;

// Ceiling on how many products the dropdown shows.
const MAX_DROPDOWN_PRODUCTS = 100;

// The fallback pool searched before filtering. Shopify's OR-matching means the
// genuine hits are scattered through the results rather than sitting at the top
// ("18 inch chain": 4 real matches in the first 40, 60 in the first 250), so the
// net has to be cast wider than the number we intend to show.
const FALLBACK_SEARCH_POOL = 250;

/**
 * "ova" → "ova*", so the word still being typed matches as a prefix.
 *
 * Only the last word: wildcarding the rest widens the OR-matching this code
 * spends its time undoing.
 */
function withTrailingWildcard(term: string) {
  // `tag:"Crown Pendant"*` is not a prefix of anything the shopper is still
  // typing — a field-qualified term is complete by construction, and the
  // wildcard only pulls in neighbouring tags. See isFieldQualifiedTerm.
  if (isFieldQualifiedTerm(term)) return term;

  const words = term.trim().split(/\s+/);
  if (!words[0]) return term;
  return [...words.slice(0, -1), `${words[words.length - 1]}*`].join(' ');
}

/** Variables for the `byTitle` pass, which runs only for a decimal like "2.4". */
const decimalTitleQuery = (term: string) => ({
  titleQuery: searchIndexQuery(term),
  hasDecimal: /\d\.\d/.test(term) && !isFieldQualifiedTerm(term),
});

const uniqueById = <T extends {id: string}>(products: T[]): T[] => [
  ...new Map(products.map((product) => [product.id, product])).values(),
];

/**
 * SKU is not one of the fields Shopify's plain free-text search matches — it
 * only reaches title, product type, vendor and tags. variants.sku: is the
 * field-qualified syntax that actually reaches it, confirmed directly
 * against the Storefront API: a bare `sku:` prefix (the field name a
 * shopper's own search vocabulary would guess) silently matches nothing —
 * the real field lives one level down, on the variant, and gets this exact,
 * unquoted, wildcarded form. A quoted phrase or a quoted wildcard both also
 * came back empty; this is the one shape that works.
 */
function skuQuery(term: string) {
  // A field-qualified term is already a query; wrapping it in another field
  // ("variants.sku:tag:\"Crown Pendant\"") is nonsense, and whatever it happens
  // to match is unioned in AHEAD of the real results because SKU hits skip the
  // word filter. Search the term as written instead — a tag query then simply
  // returns the same products, which dedupe away.
  if (isFieldQualifiedTerm(term)) return term.trim();
  return `variants.sku:${term.trim()}`;
}

// Fallback for terms that name no category. Products come from the REGULAR
// search connection, not `predictiveSearch`, which caps `limit` at 10 per type —
// the API rejects anything higher, so it can never answer "show me what matches".
const QUICK_SEARCH_QUERY = `#graphql
  query QuickSearch(
    $country: CountryCode
    $language: LanguageCode
    $term: String!
    $partialTerm: String!
    $skuTerm: String!
    $titleQuery: String!
    $hasDecimal: Boolean!
    $productCount: Int!
  ) @inContext(country: $country, language: $language) {
    products: search(
      query: $term,
      types: [PRODUCT],
      first: $productCount,
      unavailableProducts: LAST,
    ) {
      totalCount
      nodes {
        ...on Product {
          ...PredictiveProduct
        }
      }
    }
    # Same search with the in-progress word wildcarded. Shopify matches whole
    # tokens, so a shopper on their way to "oval" gets exactly zero results for
    # "ova" — this alias is what keeps the list alive mid-word.
    partial: search(
      query: $partialTerm,
      types: [PRODUCT],
      first: $productCount,
      unavailableProducts: LAST,
    ) {
      nodes {
        ...on Product {
          ...PredictiveProduct
        }
      }
    }
    # SKU is not a field Shopify's plain-text search matches — variants.sku:
    # is (see skuQuery). A shopper who pastes a code deserves the same exact
    # hit here as on the results page, not the OR-every-word noise everything
    # above returns for it.
    bySku: search(
      query: $skuTerm,
      types: [PRODUCT],
      first: 10,
      unavailableProducts: LAST,
    ) {
      nodes {
        ...on Product {
          ...PredictiveProduct
        }
      }
    }
    # Only for a decimal ("2.4"): search ranks the 2.4x titles among 1,000 loose
    # hits, past the 250 fetched. This returns every one.
    byTitle: products(first: $productCount, query: $titleQuery)
      @include(if: $hasDecimal) {
      nodes {
        ...PredictiveProduct
      }
    }
    predictiveSearch(
      limit: 10,
      limitScope: EACH,
      query: $term,
      types: [QUERY],
    ) {
      queries {
        ...PredictiveQuery
      }
    }
  }
  ${PREDICTIVE_SEARCH_PRODUCT_FRAGMENT}
  ${PREDICTIVE_SEARCH_QUERY_FRAGMENT}
` as const;

/**
 * Predictive search fetcher
 */
async function predictiveSearch({
  request,
  context,
}: Pick<
  Route.ActionArgs,
  'request' | 'context'
>): Promise<PredictiveSearchReturn> {
  const {storefront} = context;
  const url = new URL(request.url);
  const term = String(url.searchParams.get('q') || '').trim();
  const type = 'predictive';

  if (!term) return {type, term, result: getEmptyPredictiveSearchResult()};

  const {
    products,
    partial,
    bySku,
    byTitle,
    predictiveSearch: suggestions,
    errors,
  } = await storefront.query(QUICK_SEARCH_QUERY, {
    cache: CacheCatalog(),
    variables: {
      term,
      partialTerm: withTrailingWildcard(term),
      skuTerm: `${skuQuery(term)}*`,
      ...decimalTitleQuery(term),
      productCount: FALLBACK_SEARCH_POOL,
    },
  });

  if (errors) {
    throw new Error(
      `Shopify API errors: ${errors.map(({message}: {message: string}) => message).join(', ')}`,
    );
  }

  if (!products) {
    throw new Error('No search data returned from Shopify API');
  }

  // Whole-word hits first — they rank better — then anything only the
  // wildcarded pass found, deduped.
  const seen = new Set(products.nodes.map((product) => product.id));
  const pool = [
    ...products.nodes,
    ...uniqueById([
      ...(partial?.nodes ?? []),
      ...(byTitle?.nodes ?? []),
    ]).filter((product) => !seen.has(product.id)),
  ];
  // SKU hits are already exact — same reasoning as regularSearch — so they
  // skip productsMatchingTerm and go in first.
  const seenViaSku = new Set(bySku?.nodes.map((product) => product.id));
  // Grouped before the cap, in ranked order, so each group is represented by
  // its best-ranked member and the dropdown's slots go to distinct pieces.
  const matching = groupProducts([
    ...(bySku?.nodes ?? []),
    ...productsMatchingTerm(term, pool).filter(
      (product) => !seenViaSku.has(product.id),
    ),
  ]).slice(0, MAX_DROPDOWN_PRODUCTS);

  return {
    type,
    term,
    result: {
      total: matching.length,
      items: {products: matching, queries: suggestions?.queries ?? []},
    },
  };
}
