import {Suspense} from 'react';
import {Await, Link, useSearchParams} from 'react-router';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';
import {ProductItem} from '~/components/ProductItem';
import {getFacetFiltersFromParam} from '~/lib/collectionFilter';
import {SEARCH_BATCH} from '~/lib/searchFacets';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Pick<SearchResultsProps, 'term' | 'result' | 'children'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result-section">
      <h2 className="search-result-heading">Pages</h2>
      <ul className="search-result-list">
        {pages.nodes.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <li key={page.id}>
              <Link prefetch="intent" to={pageUrl}>
                {page.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsProducts({
  products,
  matched,
}: PartialSearchResult<'products'> & Pick<RegularSearchReturn, 'matched'>) {
  const [searchParams] = useSearchParams();

  if (!products?.nodes.length) {
    return null;
  }

  // A card under a White Gold filter shows its white gold photo and price.
  const facets = getFacetFiltersFromParam(searchParams);
  const selected = (key: string) =>
    facets.filter((facet) => facet.key === key).map((facet) => facet.value);
  const shown = products.nodes.length;

  const moreParams = new URLSearchParams(searchParams);
  moreParams.set('show', String(shown + SEARCH_BATCH));

  const loadMore = (total: number) => (
    <div className="load-more-bar">
      <span className="load-more-count">
        {`${shown} of ${Math.max(total, shown)} pieces shown`}
      </span>
      {total > shown && (
        <Link
          className="load-more-btn"
          preventScrollReset
          to={`?${moreParams.toString()}`}
        >
          Load More
        </Link>
      )}
    </div>
  );

  return (
    <div className="search-result-section">
      <div className="products-grid">
        {products.nodes.map((product, index) => (
          <ProductItem
            key={product.id}
            product={product}
            selectedMetals={selected('metal')}
            selectedKarats={selected('karat')}
            loading={index < 8 ? 'eager' : undefined}
          />
        ))}
      </div>
      {typeof matched === 'number' ? (
        loadMore(matched)
      ) : (
        <Suspense fallback={null}>
          <Await resolve={matched} errorElement={null}>
            {loadMore}
          </Await>
        </Suspense>
      )}
    </div>
  );
}

function SearchResultsEmpty({filtered}: {filtered?: boolean}) {
  return (
    <div className="search-page-empty">
      <p>
        {filtered
          ? 'No pieces match these filters. Try clearing a filter.'
          : 'No results found. Try a different search term.'}
      </p>
    </div>
  );
}
