import type {Route} from './+types/api.recently-viewed';
import {CachePrice} from '~/lib/cache';

/** Same cap the client keeps in localStorage — see RecentlyViewed. */
const MAX_IDS = 12;

/**
 * Card data for the PDP's "Recently Viewed" rail. The browser only remembers
 * product IDs; prices, sale badges and images are always read fresh here, so a
 * card can never show a price that has since changed.
 */
export async function loader({request, context}: Route.LoaderArgs) {
  const ids = (new URL(request.url).searchParams.get('ids') ?? '')
    .split(',')
    .filter((id) => /^gid:\/\/shopify\/Product\/\d+$/.test(id))
    .slice(0, MAX_IDS);
  if (!ids.length) return {products: []};

  const {nodes} = await context.storefront.query(RECENTLY_VIEWED_QUERY, {
    variables: {ids},
    cache: CachePrice(),
  });
  // `nodes` keeps the request order (most recent first) and returns null for
  // a product that was deleted or unpublished since it was viewed.
  return {products: nodes.filter((node: any) => node?.handle)};
}

const RECENTLY_VIEWED_QUERY = `#graphql
  query RecentlyViewed(
    $ids: [ID!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      ... on Product {
        id
        title
        handle
        # New Arrival badge — see cardBadges() in ProductItem.tsx.
        publishedAt
        # Canonical card link — see productCanonicalPath.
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
        # Best Seller badge — see cardBadges() in ProductItem.tsx.
        collections(first: 15) {
          nodes {
            handle
          }
        }
        selectedOrFirstAvailableVariant {
          id
          availableForSale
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
    }
  }
` as const;
