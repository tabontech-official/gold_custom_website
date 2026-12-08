import type {Storefront} from '@shopify/hydrogen';
import {CacheCatalog} from './cache';
import {PRODUCT_ITEM_FRAGMENT} from './fragments';

/** The Storefront API's ceiling on ids per query. */
const PAGE_LIMIT = 250;

/** Grid cards for a filtered collection or search page, by id. */
const FACET_CARDS_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query CollectionFacetCards(
    $ids: [ID!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      ... on Product {
        ...ProductItem
        options {
          name
          optionValues {
            name
            firstSelectableVariant {
              id
              availableForSale
              selectedOptions {
                name
                value
              }
              image {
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
              compareAtPrice {
                amount
                currencyCode
              }
            }
          }
        }
        media(first: 25) {
          nodes {
            alt
            ... on MediaImage {
              image {
                id
                url
                altText
                width
                height
              }
            }
          }
        }
      }
    }
  }
` as const;

/** Grid cards for these product ids, in this order, ≤250 per query. */
export async function loadCards(
  storefront: Storefront,
  ids: string[],
) {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += PAGE_LIMIT) {
    chunks.push(ids.slice(i, i + PAGE_LIMIT));
  }
  const pages = await Promise.all(
    chunks.map((chunk) =>
      storefront.query(FACET_CARDS_QUERY, {
        variables: {ids: chunk},
        cache: CacheCatalog(),
      }),
    ),
  );
  // A product unpublished since the index was cached comes back null.
  return pages.flatMap((page) =>
    page.nodes.filter((node: {id: string} | null) => node && 'id' in node),
  );
}
