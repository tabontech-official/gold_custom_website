import {CacheCatalog} from '~/lib/cache';
import {groupProducts} from '~/lib/productGroups';
import {mediaForSelectedOptions} from '~/lib/variantMedia';

/** The two metals every top showing ring is sold in, alternated card by card. */
const TOP_RING_METALS = ['yellow gold', 'white gold'];

/**
 * The Engagement Rings dropdown's cards: best-selling "Top showing rings",
 * alternating yellow, white, yellow — the same mix as the head of the
 * engagement collection page. Each card is flattened to that metal: its photo
 * (by the t4option media tags, not the variant image, which the catalog gets
 * wrong on some rings), its price, and the option query that opens it.
 */
async function topEngagementRings(context: any) {
  const data = await context.storefront.query(TOP_RINGS_QUERY, {
    cache: CacheCatalog(),
  });
  return (data?.products?.nodes ?? []).map((product: any, index: number) => {
    const metal = TOP_RING_METALS[index % TOP_RING_METALS.length];
    const variants: any[] = product.variants?.nodes ?? [];
    const variant =
      variants.find((v) =>
        v.selectedOptions.some((o: any) =>
          o.value.toLowerCase().includes(metal),
        ),
      ) ?? variants[0];
    const image = variant
      ? mediaForSelectedOptions<any>(
          product.media?.nodes ?? [],
          product.options ?? [],
          variant.selectedOptions,
        ).find((item: any) => item.image)?.image
      : null;
    return {
      id: product.id,
      title: product.title,
      handle: product.handle,
      featuredImage: image ?? product.featuredImage,
      priceRange: {
        minVariantPrice: variant?.price ?? product.priceRange.minVariantPrice,
      },
      optionQuery: variant
        ? new URLSearchParams(
            variant.selectedOptions.map((o: any) => [o.name, o.value]),
          ).toString()
        : '',
    };
  });
}

const TOP_RINGS_QUERY = `#graphql
  query MenuTopEngagementRings($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(
      first: 3
      sortKey: BEST_SELLING
      query: "tag:'Top showing rings' available_for_sale:true"
    ) {
      nodes {
        id
        title
        handle
        options {
          name
          optionValues {
            name
          }
        }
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
        media(first: 20) {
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
        variants(first: 10) {
          nodes {
            selectedOptions {
              name
              value
            }
            price {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
` as const;

const MENU_TAG_QUERY = `#graphql
  query MenuTagProducts($q: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 3, sortKey: BEST_SELLING, query: $q) {
      nodes {
        id
        title
        handle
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
      }
    }
  }
` as const;

export async function loader({request, context}: any) {
  try {
    const url = new URL(request.url);
    const handle = url.searchParams.get('handle');
    const tag = url.searchParams.get('tag');

    if (url.searchParams.get('topRings') === '1') {
      return new Response(
        JSON.stringify({products: await topEngagementRings(context)}),
        {headers: {'Content-Type': 'application/json'}},
      );
    }

    // A department's hand-picked menu cards (see `topTag` in megaMenu.ts).
    const menuTag = url.searchParams.get('menuTag');
    if (menuTag) {
      const data = await context.storefront.query(MENU_TAG_QUERY, {
        variables: {
          q: `tag:"${menuTag.replace(/["\\]/g, '\\$&')}" available_for_sale:true`,
        },
        cache: CacheCatalog(),
      });
      return new Response(
        JSON.stringify({products: data?.products?.nodes ?? []}),
        {headers: {'Content-Type': 'application/json'}},
      );
    }

    if (!handle) {
      return new Response(JSON.stringify({error: 'missing handle'}), {status: 400});
    }

    const tagRaw = tag && tag !== 'All Products' ? String(tag).replace(/"/g, '\\"') : null;

    // If a tag is provided, use top-level products(query:) to combine collection+tag.
    if (tagRaw) {
      const q = `collection:${handle} tag:\"${tagRaw}\" available_for_sale:true`;
      const queryWithTag = `#graphql
        fragment ProductNode on Product {
          id
          title
          handle
          # Products sharing a group name show once — see groupProducts.
          groupName: metafield(namespace: "custom", key: "group_name") {
            value
          }
          tags
          # Card badges. Tags drive Karat/Diamond and best-sellers
          # membership drives Best Seller. See cardBadges() in
          # ProductItem.tsx for why only those, and only from here.
          tags
          collections(first: 15) {
            nodes {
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
          variants(first: 1) {
            nodes {
              id
              availableForSale
            }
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
        }

        query CollectionProducts($q: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
          products(first: 48, query: $q) {
            nodes {
              ...ProductNode
            }
          }
        }
      `;

      const result = await context.storefront.query(queryWithTag, {
        variables: {q},
        cache: CacheCatalog(),
      });

      const products = groupProducts(result?.products?.nodes ?? []);
      return new Response(JSON.stringify({products}), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // The header mega menu asks for ONE collection ("Display Products"), which
    // the merchant curates and orders by hand, and then shows the pieces in it
    // that belong to whichever department is hovered. That per-department split
    // needs each product's collection memberships, which the two queries below
    // deliberately do not carry: this endpoint also feeds the collection-page
    // icon strip, and adding 50 collection handles to all 48 products there
    // would be pure payload for a consumer that only wants one image.
    if (url.searchParams.get('withCollections') === '1') {
      const menuQuery = `#graphql
        query MenuDisplayProducts($handle: String!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
          collection(handle: $handle) {
            products(first: 100) {
              nodes {
                id
                title
                handle
                # Products sharing a group name show once — see groupProducts.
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
                collections(first: 50) {
                  nodes {
                    handle
                  }
                }
              }
            }
          }
        }
      `;

      const menuResult = await context.storefront.query(menuQuery, {
        variables: {handle},
        cache: CacheCatalog(),
      });

      return new Response(
        JSON.stringify({
          products: groupProducts(menuResult?.collection?.products?.nodes ?? []),
        }),
        {headers: {'Content-Type': 'application/json'}},
      );
    }

    // No tag — fetch the collection directly to avoid cross-collection matches
    const collectionQuery = `#graphql
      fragment ProductNode on Product {
        id
        title
        handle
        # Products sharing a group name show once — see groupProducts.
        groupName: metafield(namespace: "custom", key: "group_name") {
          value
        }
        tags
        # Card badges. Tags drive Karat/Diamond and best-sellers
        # membership drives Best Seller. See cardBadges() in
        # ProductItem.tsx for why only those, and only from here.
        tags
        collections(first: 15) {
          nodes {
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
        variants(first: 1) {
          nodes {
            id
            availableForSale
          }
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
      }

      query CollectionByHandle($handle: String!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
        collection(handle: $handle) {
          image {
            url
            altText
          }
          products(first: 48, filters: {available: true}) {
            nodes {
              ...ProductNode
            }
          }
        }
      }
    `;

    const result = await context.storefront.query(collectionQuery, {
      variables: {handle},
      cache: CacheCatalog(),
    });

    const products = groupProducts(result?.collection?.products?.nodes ?? []);
    const image = result?.collection?.image ?? null;

    return new Response(JSON.stringify({products, image}), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error(err);
    return new Response(JSON.stringify({error: err.message || String(err)}), {status: 500});
  }
}

export const unstable_shouldReload = () => false;
