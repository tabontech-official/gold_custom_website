import type {Route} from './+types/api.cart-best-sellers';
import {CachePrice} from '~/lib/cache';
import {groupProducts} from '~/lib/productGroups';

const BEST_SELLER_COUNT = 4;

/**
 * Best sellers for an empty bag (see CartBestSellers). A failure answers with
 * none: a suggestion must never be the reason a cart does not work.
 */
export async function loader({context}: Route.LoaderArgs) {
  try {
    const {collection} = await context.storefront.query(
      CART_BEST_SELLERS_QUERY,
      {cache: CachePrice()},
    );
    const available = (collection?.products.nodes ?? []).filter(
      (product) => product.selectedOrFirstAvailableVariant?.availableForSale,
    );
    return Response.json(
      // One card per group, or the four are four lengths of the same chain.
      {products: groupProducts(available).slice(0, BEST_SELLER_COUNT)},
      {headers: {'Cache-Control': 'private, max-age=300'}},
    );
  } catch (error) {
    console.error(error);
    return Response.json({}, {headers: {'Cache-Control': 'no-store'}});
  }
}

const CART_BEST_SELLERS_QUERY = `#graphql
  query CartBestSellers($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collection(handle: "best-sellers") {
      products(first: 24) {
        nodes {
          id
          title
          handle
          vendor
          publishedAt
          productType
          category {
            name
          }
          groupName: metafield(namespace: "custom", key: "group_name") {
            value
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
          # Best Seller badge and sale campaign — see ProductItem.tsx.
          collections(first: 15) {
            nodes {
              id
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
  }
` as const;
