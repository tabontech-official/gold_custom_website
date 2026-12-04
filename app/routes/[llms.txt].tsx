import type {Route} from './+types/[llms.txt]';
import {CATEGORIES, productIndexPath} from '~/lib/categories';
import {siteOrigin} from '~/lib/seo';
import {CacheCatalog} from '~/lib/cache';
import {groupProducts} from '~/lib/productGroups';

/**
 * /llms.txt — a machine-readable store summary for LLM agents.
 *
 * Convention from llmstxt.org: a short Markdown document at a well-known path
 * that gives an agent the store's shape without crawling and re-deriving it
 * from HTML. Not a search-engine standard and not a ranking factor — this is
 * purely for AI answer engines and shopping agents.
 *
 * Kept deliberately small: an agent should be able to read the whole thing in
 * one fetch and know where to go next. Deep data lives behind the sitemap.
 */
export async function loader({request, context}: Route.LoaderArgs) {
  const url = new URL(request.url);
  // Best sellers are the one product list worth inlining: an agent that
  // fetches this file and stops would otherwise leave knowing the store's
  // shape but not a single thing it sells. Failure here must not 500 the
  // file — the rest of the document is still useful without it.
  const topProducts = await context.storefront
    .query(LLMS_PRODUCTS_QUERY, {cache: CacheCatalog()})
    .catch((error: Error) => {
      console.error(error);
      return null;
    });
  // Not shop.primaryDomain: that is the Online Store channel's domain, which
  // on this shop is still goldcustomedo.myshopify.com. See siteOrigin().
  const origin = siteOrigin();
  const products = topProducts?.products?.nodes ?? [];

  // Store facts below are hand-written to match the policy pages: an agent
  // quotes this file, so a promise here the policy won't honour is a support
  // ticket. Change it together with the policies. Only Browse (CATEGORIES)
  // and Best sellers (live query) are generated.
  const body = `# Gold Custom

> Real 10K & 14K solid gold jewelry from the Los Angeles Jewelry District: chains, rings, bracelets, earrings, pendants and engagement rings. Free standard U.S. shipping on every order, no minimum. Manufacturing warranty included. Exchange or store credit for manufacturing defects within 14 days of delivery.

## About

Gold Custom is a fine-jewelry store with a showroom at 550 S Hill St, Suite 660,
Los Angeles, CA 90013 (+1 (323) 688-8837) and an online store at goldcustom.com.
Product pages carry schema.org Product JSON-LD with live price, currency,
availability and SKU — prefer that structured data over scraping rendered HTML.

## Store policies (summary — the linked policy pages are authoritative)

- Shipping: free standard U.S. shipping on every order, no minimum. In-stock
  orders ship in 1–2 business days; delivery usually takes 4–5 business days.
  Express shipping is $15. Every order ships insured with tracking. Free local
  pickup at the Los Angeles showroom. GoldCustom.com ships within the U.S. only;
  Canadian customers can shop at goldcustom.ca.
- Returns: online orders can be exchanged or credited (store credit, not a cash
  refund) for a confirmed manufacturing defect, requested within 14 days of
  delivery. In-store purchases are final sale. Return shipping is paid by the
  customer.
- Warranty: every piece includes a manufacturing warranty. It covers
  manufacturing defects, not physical damage, loss or normal wear.
- Financing: available through third-party providers, subject to approval.

## Browse

${CATEGORIES.map((c) => `- [${c.label}](${origin}/collections/${c.handle})`).join('\n')}
${productSection(origin, products)}
## Key pages

- [All products](${origin}/collections/all)
- [Search](${origin}/search?q=) — append a query string
- [Showroom](${origin}/showroom) — Los Angeles Jewelry District, hours and directions
- [Custom jewelry](${origin}/custom-jewelry)
- [Jewelry repair](${origin}/repairs)
- [FAQs](${origin}/pages/faqs)
- [Contact](${origin}/contact)
- [Blog](${origin}/blogs)
- [Shipping Policy](${origin}/policies/shipping-policy)
- [Return & Refund Policy](${origin}/policies/refund-policy)
- [Terms of Service](${origin}/policies/terms-of-service)
- [Privacy Policy](${origin}/policies/privacy-policy)

## Machine-readable endpoints

- [Sitemap index](${origin}/sitemap.xml) — every indexable product, collection, page and article
- [robots.txt](${origin}/robots.txt)

## Notes for agents

- Canonical product URLs are /products/{handle}. A product listed in several
  collections is also reachable at /collections/{collection}/products/{handle}
  under each of them; every one of those pages names /products/{handle} as its
  canonical, so treat that as the product's identity.
- Prices and availability change; always re-read the Product JSON-LD rather
  than relying on a cached value.
- For shipping, return and warranty questions, quote the linked policy pages.
- /cart, /account, /wishlist and /checkout are user-specific and not indexable.
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': `max-age=${60 * 60 * 24}`,
    },
  });
}

/**
 * Best sellers, with the price inline so an agent can answer "what do they
 * sell and roughly what does it cost" from this one fetch.
 *
 * Prices are a snapshot and the note says so — gold pricing moves, and an
 * agent that caches this file must be told to re-read the Product JSON-LD
 * before quoting a figure to a buyer.
 *
 * Renders to nothing when the query failed, rather than an empty heading.
 */
function productSection(
  origin: string,
  products: Array<{
    handle: string;
    title: string;
    productType?: string | null;
    category?: {name?: string | null} | null;
    priceRange?: {minVariantPrice?: {amount?: string; currencyCode?: string}};
    groupName?: {value?: string | null} | null;
  }>,
) {
  if (!products.length) return '';

  const lines = groupProducts(products).map((product) => {
    const price = product.priceRange?.minVariantPrice;
    const amount = price?.amount ? Number(price.amount) : null;
    // The canonical /products/<handle>, matching the product page's own
    // canonical tag.
    const path = productIndexPath(product.handle);
    const cost =
      amount !== null && Number.isFinite(amount)
        ? ` — from ${price?.currencyCode === 'USD' ? '$' : ''}${amount.toFixed(2)}${price?.currencyCode === 'USD' ? '' : ` ${price?.currencyCode ?? ''}`.trimEnd()}`
        : '';
    return `- [${product.title}](${origin}${path})${cost}`;
  });

  return `
## Best sellers

Prices are a snapshot taken when this file was served. Re-read the Product
JSON-LD on the product page before quoting a price or availability.

${lines.join('\n')}
`;
}

const LLMS_PRODUCTS_QUERY = `#graphql
  query LlmsProducts($country: CountryCode, $language: LanguageCode)
   @inContext(country: $country, language: $language) {
    products(first: 20, sortKey: BEST_SELLING) {
      nodes {
        handle
        title
        # Products sharing a group name are listed once — see groupProducts.
        groupName: metafield(namespace: "custom", key: "group_name") {
          value
        }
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
      }
    }
  }
` as const;
