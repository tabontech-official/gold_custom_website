/**
 * CHRISTMAS 2026 — TEMPORARY campaign page at /christmas, built on the retired
 * /blackfriday layout (git 4fae22a^:app/routes/blackfriday.tsx).
 * Revert: delete this file and app/styles/christmas-page.css.
 */
import {useRef} from 'react';
import {Link, redirect, useLoaderData} from 'react-router';
import {Image} from '@shopify/hydrogen';
import type {Route} from './+types/christmas';
import {ProductItem} from '~/components/ProductItem';
import {CHRISTMAS_BANNERS, SaleCountdown} from '~/components/ChristmasFeature';
import {CacheCatalog} from '~/lib/cache';
import {productIndexPath} from '~/lib/categories';
import {cdnLoader} from '~/lib/cdnImage';
import {PRODUCT_ITEM_FRAGMENT} from '~/lib/fragments';
import {groupProducts} from '~/lib/productGroups';
import {useDragScroll} from '~/lib/dragScroll';
import {
  absoluteUrl,
  pageSeo,
  rootDataFrom,
  siteOrigin,
} from '~/lib/seo';
import christmasPageStyles from '~/styles/christmas-page.css?url';

const PATH = '/christmas';

/** Cards show only pieces priced above this (USD). */
const MIN_PRICE = 450;

/**
 * Sections top to bottom. `tag` is the merchant's "top showing" product tag
 * for that category (set in Shopify admin); only those pieces are shown.
 * The collection supplies the tile image and the "Shop All" link.
 */
const SECTIONS = [
  {id: 'engagement_rings', handle: 'engagement-rings', title: 'Engagement Rings', eyebrow: 'The Proposal', tag: 'Top showing rings'},
  {id: 'rings', handle: 'rings', title: 'Gold Rings', eyebrow: 'Gold Rings', tag: 'top showing gold rings'},
  {id: 'chains', handle: 'chains', title: 'Chains', eyebrow: 'Gold Chains', tag: 'chain top showing'},
  {id: 'pendants', handle: 'pendants', title: 'Pendants', eyebrow: 'Gold Pendants', tag: 'top showing pendant'},
  {id: 'earrings', handle: 'earrings', title: 'Earrings', eyebrow: 'Gold & Diamond', tag: 'top showing earring'},
  {id: 'bracelets', handle: 'bracelets', title: 'Bracelets', eyebrow: 'Gold Bracelets', tag: 'top showing bracelet'},
  {id: 'diamond', handle: 'diamond', title: 'Diamond Jewelry', eyebrow: 'Diamonds', tag: 'top showing diamond'},
] as const;

export const links: Route.LinksFunction = () => [
  {rel: 'stylesheet', href: christmasPageStyles},
];

export const meta: Route.MetaFunction = ({matches}) => {
  const origin = siteOrigin(rootDataFrom(matches));
  return pageSeo({
    title: 'Christmas 2026 | Solid Gold Jewelry Gifts',
    description:
      'Christmas at Gold Custom: real 10K and 14K gold engagement rings, chains, earrings and bracelets, made in our Downtown LA factory.',
    url: absoluteUrl(origin, PATH),
  });
};

// Keep the seasonal layout for a future campaign without serving the expired sale.
const CHRISTMAS_CAMPAIGN_ACTIVE = false;

export async function loader({context}: Route.LoaderArgs) {
  if (!CHRISTMAS_CAMPAIGN_ACTIVE) throw redirect('/', 302);
  const data: Record<string, any> = await context.storefront.query(
    CHRISTMAS_QUERY,
    {cache: CacheCatalog()},
  );

  const sections = SECTIONS.map((s) => {
    const collection = data[s.id];
    const top = data[`top_${s.id}`]?.nodes ?? [];
    // Only the tagged top pieces, in stock, priced over MIN_PRICE (the
    // price the card shows), one card per product group, 4 per section.
    const nodes = top.filter((p: any) => {
      const price = Number(
        p.selectedOrFirstAvailableVariant?.price?.amount ??
          p.priceRange?.minVariantPrice?.amount,
      );
      return (
        p.selectedOrFirstAvailableVariant?.availableForSale !== false &&
        price > MIN_PRICE
      );
    });
    return {
      ...s,
      handle: collection?.handle ?? s.handle,
      image: collection?.image ?? null,
      products: groupProducts(nodes).slice(0, 4),
    };
  }).filter((s) => s.products.length > 0);

  return {sections};
}

export default function ChristmasPage() {
  const {sections} = useLoaderData<typeof loader>();
  const tiles = sections.filter((s) => s.image).slice(0, 4);

  return (
    <div className="bf-page">
      <section className="bf-hero" aria-labelledby="bf-hero-title">
        <div className="bf-hero-media">
          <picture>
            <source
              media={CHRISTMAS_BANNERS.desktop.media}
              srcSet={CHRISTMAS_BANNERS.desktop.srcSet}
              sizes={CHRISTMAS_BANNERS.desktop.sizes}
            />
            <img
              src={CHRISTMAS_BANNERS.mobile.src}
              srcSet={CHRISTMAS_BANNERS.mobile.srcSet}
              sizes={CHRISTMAS_BANNERS.mobile.sizes}
              alt="Gold Custom Christmas jewelry gifts"
              width={1254}
              height={1254}
              loading="eager"
              {...{fetchpriority: 'high'}}
              decoding="async"
            />
          </picture>
        </div>
        <div className="bf-hero-copy">
          <p className="bf-kicker">
            <span aria-hidden="true" className="bf-kicker-line" />
            Gold Custom
            <span aria-hidden="true" className="bf-kicker-line" />
          </p>
          <h1 id="bf-hero-title" className="bf-hero-title">
            <span className="bf-hero-title-gold">Merry</span>
            <span>Christmas</span>
          </h1>
          <p className="bf-hero-tagline">Fine Jewellery Gifts 2026</p>
          <p className="bf-hero-lede">
            Engagement rings, gold chains, earrings and bracelets in real 10K and
            14K gold, gathered on one page for everyone on your list.
          </p>
          <div className="bf-actions">
            <a className="bf-btn bf-btn--gold" href="#engagement-rings">
              Shop Engagement Rings
            </a>
            <a className="bf-btn bf-btn--ghost" href="#chains">
              Shop Gold Chains
            </a>
          </div>
          <SaleCountdown />
        </div>
      </section>

      {tiles.length > 1 && (
        <nav className="bf-tiles" aria-label="Shop by category">
          <ul className="section-inner">
            {tiles.map((s) => (
              <li key={s.id}>
                <a className="bf-tile" href={`#${s.handle}`}>
                  <Image
                    loader={cdnLoader}
                    data={s.image}
                    alt=""
                    aspectRatio="5/4"
                    sizes="(min-width: 64em) 22vw, 45vw"
                    loading="lazy"
                  />
                  <span className="bf-tile-label">
                    <span className="bf-tile-title">{s.title}</span>
                    <span className="bf-tile-cta">
                      Shop <span aria-hidden="true">→</span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {sections.map((s, index) => (
        <section
          key={s.id}
          id={s.handle}
          className="bf-section"
          aria-labelledby={`${s.id}-title`}
        >
          <div className="section-inner">
            <header className="bf-section-head">
              <p className="bf-eyebrow">
                <span className="bf-eyebrow-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {s.eyebrow}
              </p>
              <h2 id={`${s.id}-title`} className="bf-section-title">
                {s.title}
              </h2>
              <span aria-hidden="true" className="bf-divider" />
            </header>
            <BfRail>
              {s.products.map((product: any) => (
                <div className="bf-card" key={product.id}>
                  <ProductItem
                    product={product}
                    collectionHandle={s.handle}
                    sizes="(min-width: 64em) 22vw, (min-width: 40em) 36vw, 66vw"
                  />
                  <Link
                    className="bf-card-cta"
                    to={productIndexPath(product.handle)}
                    prefetch="intent"
                    aria-label={`Shop ${product.title}`}
                  >
                    Shop Now
                  </Link>
                </div>
              ))}
            </BfRail>
            <div className="bf-section-foot">
              <Link
                className="bf-btn bf-btn--ghost"
                to={`/collections/${s.handle}`}
                prefetch="intent"
              >
                Shop All {s.title} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      ))}

      <section className="bf-closing" aria-labelledby="bf-closing-title">
        <div className="section-inner">
          <div className="bf-closing-panel">
            <p className="bf-eyebrow">Gold Custom · Los Angeles</p>
            <h2 id="bf-closing-title" className="bf-section-title">
              Not sure what to give?
            </h2>
            <p className="bf-closing-text">
              Visit our Los Angeles showroom, or have a piece made to order.
            </p>
            <div className="bf-actions">
              <Link
                className="bf-btn bf-btn--gold"
                to="/custom-jewelry"
                prefetch="intent"
              >
                Start a Custom Piece
              </Link>
              <Link
                className="bf-btn bf-btn--ghost"
                to="/showroom"
                prefetch="intent"
              >
                Visit the Showroom
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Section card rail: mouse drag scrolls it; the native scrollbar is hidden in CSS. */
function BfRail({children}: {children: React.ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  useDragScroll(ref);
  return (
    <div className="bf-grid" ref={ref}>
      {children}
    </div>
  );
}

const CHRISTMAS_QUERY = `#graphql
  fragment ChristmasCollection on Collection {
    handle
    image {
      id
      url
      altText
      width
      height
    }
  }
  query ChristmasLanding($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    engagement_rings: collection(handle: "engagement-rings") {
      ...ChristmasCollection
    }
    top_engagement_rings: products(first: 40, query: "tag:'Top showing rings'") {
      nodes {
        ...ProductItem
      }
    }
    rings: collection(handle: "rings") {
      ...ChristmasCollection
    }
    top_rings: products(first: 40, query: "tag:'top showing gold rings'") {
      nodes {
        ...ProductItem
      }
    }
    chains: collection(handle: "chains") {
      ...ChristmasCollection
    }
    top_chains: products(first: 40, query: "tag:'chain top showing'") {
      nodes {
        ...ProductItem
      }
    }
    pendants: collection(handle: "pendants") {
      ...ChristmasCollection
    }
    top_pendants: products(first: 40, query: "tag:'top showing pendant'") {
      nodes {
        ...ProductItem
      }
    }
    earrings: collection(handle: "earrings") {
      ...ChristmasCollection
    }
    top_earrings: products(first: 40, query: "tag:'top showing earring'") {
      nodes {
        ...ProductItem
      }
    }
    bracelets: collection(handle: "bracelets") {
      ...ChristmasCollection
    }
    top_bracelets: products(first: 40, query: "tag:'top showing bracelet'") {
      nodes {
        ...ProductItem
      }
    }
    diamond: collection(handle: "diamond") {
      ...ChristmasCollection
    }
    top_diamond: products(first: 40, query: "tag:'top showing diamond'") {
      nodes {
        ...ProductItem
      }
    }
  }
  ${PRODUCT_ITEM_FRAGMENT}
` as const;
