import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/collections._index';
import {backCachedLoad} from '~/lib/backCache';
import {getPaginationVariables, Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import type {CollectionFragment} from 'storefrontapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {Breadcrumb} from '~/components/Breadcrumb';
import {SITE, absoluteUrl, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';
import {CacheCatalog} from '~/lib/cache';

export const meta: Route.MetaFunction = ({matches}) =>
  pageSeo({
    title: 'Shop All Collections',
    description: `Browse every ${SITE.name} collection — gold chains, rings, bracelets, pendants, earrings and charms in 10K and 14K gold.`,
    url: absoluteUrl(siteOrigin(rootDataFrom(matches)), '/collections'),
  });

/** Back/Forward reuses this page's data instead of reloading. See ~/lib/backCache. */
export const clientLoader = ({
  request,
  serverLoader,
}: Route.ClientLoaderArgs) => backCachedLoad(request, serverLoader);

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request}: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 24,
  });

  const [{collections}] = await Promise.all([
    context.storefront.query(COLLECTIONS_QUERY, {
      cache: CacheCatalog(),
      variables: paginationVariables,
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {collections};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Collections() {
  const {collections} = useLoaderData<typeof loader>();

  return (
    <div className="collection collections">
      <div className="section-inner">
        <Breadcrumb items={[{label: 'Home', to: '/'}, {label: 'Categories'}]} />
      </div>

      <section className="collection-hero">
        <div className="section-inner collection-hero-inner">
          <span className="eyebrow">Browse the Atelier</span>
          <h1>Shop by Category</h1>
          <p className="collection-description">
            From solid-gold chains to certified-diamond rings — explore every
            corner of the house.
          </p>
          <p></p>
        </div>
      </section>

      <section className="home-section is-soft">
        <div className="section-inner">
          <PaginatedResourceSection<CollectionFragment>
            connection={collections}
            resourcesClassName="collections-grid"
          >
            {({node: collection, index}) => (
              <CollectionItem
                key={collection.id}
                collection={collection}
                index={index}
              />
            )}
          </PaginatedResourceSection>
        </div>
      </section>
    </div>
  );
}

function CollectionItem({
  collection,
  index,
}: {
  collection: CollectionFragment;
  index: number;
}) {
  // Skip the many empty / unpublished tag-collections so the grid stays real.
  if (!collection.products?.nodes?.length) return null;

  return (
    <Link
      className="collection-item"
      key={collection.id}
      to={`/collections/${collection.handle}`}
      prefetch="intent"
    >
      {collection.image ? (
        <Image
          loader={cdnLoader}
          alt={collection.image.altText || collection.title}
          aspectRatio="1/1"
          data={collection.image}
          loading={index < 3 ? 'eager' : undefined}
          sizes="(min-width: 45em) 400px, 100vw"
        />
      ) : (
        <span className="collection-item-fallback" aria-hidden="true">
          {collection.title.charAt(0)}
        </span>
      )}
      <div className="collection-item-info">
        <h5>{collection.title}</h5>
      </div>
    </Link>
  );
}

const COLLECTIONS_QUERY = `#graphql
  fragment Collection on Collection {
    id
    title
    handle
    image {
      id
      url
      altText
      width
      height
    }
    products(first: 1) {
      nodes {
        id
      }
    }
  }
  query StoreCollections(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    collections(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor
    ) {
      nodes {
        ...Collection
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
` as const;
