import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/_index';
import {backCachedLoad} from '~/lib/backCache';
import {Suspense, useCallback, useEffect, useRef, useState} from 'react';
import type {
  RecommendedProductsQuery,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {ProductItem} from '~/components/ProductItem';
import {MarketBar} from '~/components/MarketBar';
import {CoverflowCarousel} from '~/components/CoverflowCarousel';
import {DragScroller} from '~/components/DragScroller';
import {cdnWidth} from '~/lib/cdnImage';
import {collectionLabel} from '~/lib/categories';
import {SocialFollow} from '~/components/SocialRail';
import {GoogleReviewsSection} from '~/components/GoogleReviewsSection';
/**
 * Imported as Vite assets, NOT referenced as `/purity.webp` out of `public/`.
 *
 * Anything in `public/` is served from a fixed path with
 * `Cache-Control: max-age=31536000`. That combination is a trap: the URL never
 * changes, so a year-long cache entry can outlive the file behind it. These
 * four were re-encoded from ~250 KB of PNG/JPEG down to 43 KB of real WebP and
 * committed — and the live site still serves the old PNGs, byte for byte, at
 * the same paths. The repo is right, the build output is right, and shoppers
 * still get the 250 KB.
 *
 * `?url` gives each file a content hash, so the URL changes whenever the bytes
 * do and the immutable cache becomes correct instead of dangerous. It also
 * means the next person to optimise an image does not have to know any of this.
 */
import {SITE, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';
import {FaqAccordion} from '~/components/FaqAccordion';
import {buildFaqJsonLd, FAQS_QUERY, parseFaqs} from '~/lib/faqs';
import {decodeHtmlEntities} from '~/lib/description';
import {getGoldRates} from '~/lib/goldRates';
import {TikTokFeedSection} from '~/components/TikTokFeedSection';
import {CacheCatalog, CacheContent} from '~/lib/cache';
import {groupProducts} from '~/lib/productGroups';
import {policySeoDescription, type SitePolicies} from '~/lib/sitePolicies';

/** One-switch seasonal takeover: restores the Shopify hero when set false. */
const BLACK_FRIDAY_HOMEPAGE = false;
const VIDEO_HERO = true;

export const meta: Route.MetaFunction = ({data, matches}) => {
  const origin = siteOrigin(rootDataFrom(matches));
  const policies = (rootDataFrom(matches) as any)?.sitePolicies as
    | SitePolicies
    | undefined;

  return [
    ...pageSeo({
      // Carries the brand at the SEO team's request, unlike most pages.
      // pageSeo only strips a bare "| Gold Custom", so the "LA" form stays.
      title:
        'Real 10K & 14K Gold Chains, Rings & Custom Jewelry | Gold Custom LA',
      titleTemplate: '%s',
      description: policies ? policySeoDescription(policies) : SITE.description,
      url: origin,
      jsonLd: data?.faqs?.length ? [buildFaqJsonLd(data.faqs)] : undefined,
    }),
    ...(VIDEO_HERO
      ? [{tagName: 'link', rel: 'preload', as: 'image', href: '/new-year-fireworks-poster-v2.webp', fetchpriority: 'high'}]
      : BLACK_FRIDAY_HOMEPAGE ? [] : heroPreloadTags(data?.hero ?? null)),
  ];
};

/**
 * LCP preload for whichever hero the visitor will actually see.
 *
 * Emitted through `meta` rather than as a `<link>` in the component tree, and
 * that placement IS the optimisation. root.tsx inlines the whole stylesheet —
 * ~163 KB minified — as a `<style>` in `<head>`, and the tag this replaces sat
 * in `<body>`, so the preload scanner only reached it after chewing through all
 * of that plus the cart aside, the search aside, the whole mobile mega-menu and
 * the header. `<Meta />` renders FIRST in `<head>`, ahead of both `<Links />`
 * and that `<style>`, so the image request now leaves in the document's opening
 * packets instead of after its last.
 *
 * Two tags, `media`-scoped to mirror what actually renders: phones get the
 * portrait <img> from MobileHeroSlider (`@media (max-width: 48em)`), desktop
 * gets the landscape CSS background. The scopes don't overlap, so this never
 * costs a second download — the boundary is 47.99em/48em because at exactly
 * 48em the later desktop rules win in the stylesheet.
 *
 * The mobile tag is the one that matters. There was no mobile preload at all
 * before — the old tag was `media="(min-width: 48em)"`, desktop only — which is
 * why phones discovered their LCP image dead last.
 */
function heroPreloadTags(hero: HeroContent | null) {
  const desktop = hero?.slides?.[0]?.image;
  const mobile = hero?.mobileSlides?.[0]?.image;
  const tags: Array<Record<string, string>> = [];

  if (mobile) {
    tags.push({
      tagName: 'link',
      rel: 'preload',
      as: 'image',
      href: cdnWidth(mobile, 800),
      // Must mirror the <img> in MobileHeroSlider exactly. A preload whose
      // srcset/sizes disagree with the element's is not a head start, it is a
      // second download of a different resize on the connection least able to
      // afford one.
      // camelCase for these two, lowercase for `fetchpriority` — the split is
      // not a style choice, it is which names React 18 actually knows.
      //
      // `imageSrcSet` and `imageSizes` ARE in React's property list: it maps
      // them to the real `imagesrcset` / `imagesizes` attributes. Passing the
      // lowercase spellings instead makes them UNKNOWN props, which React
      // still renders but warns about in dev ("Invalid DOM property
      // `imagesrcset`. Did you mean `imageSrcSet`?"). They happened to work
      // only because HTML attribute names are case-insensitive.
      //
      // `fetchPriority` is the opposite case — React 18 has no mapping for it,
      // so the camelCase spelling would be dropped and the lowercase one is
      // what gets through. React 19 adds it; this can go camelCase on upgrade.
      imageSrcSet: `${cdnWidth(mobile, 480)} 480w, ${cdnWidth(mobile, 800)} 800w, ${cdnWidth(mobile, 1200)} 1200w`,
      imageSizes: '100vw',
      media: '(max-width: 47.99em)',
      fetchpriority: 'high',
    });
  }

  if (desktop) {
    tags.push({
      tagName: 'link',
      rel: 'preload',
      as: 'image',
      href: cdnWidth(desktop, 2000),
      // Scoped to desktop ONLY when a mobile set exists. Without one,
      // `.hero:not([data-has-mobile])` keeps the landscape track at every
      // width, so the banner is the phone's LCP too and a desktop-scoped
      // preload would leave mobile with nothing again.
      ...(mobile ? {media: '(min-width: 48em)'} : {}),
      fetchpriority: 'high',
    });
  }

  return tags;
}

/** The `text_position` dropdown in Shopify: left | right | up. */
type HeroPosition = 'left' | 'right' | 'up';

type HeroSlide = {
  image: string;
  /** Words that sit on this banner. Authored per slide in Shopify. */
  text: string | null;
  /** Where on the banner the words sit — authored per slide. */
  position: HeroPosition;
};

type HeroContent = {
  slides: HeroSlide[];
  /** Portrait slides for phones; empty falls back to the desktop `slides`. */
  mobileSlides: HeroSlide[];
};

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
async function loadCriticalData({context}: Route.LoaderArgs) {
  // Banners, category tiles, badges and FAQs are authored content that changes
  // a few times a year — CacheContent (5 min fresh, 65 min worst case).
  //
  // CORRECTION to the note that used to sit here: the storefront default is
  // NOT "CacheShort: 1s". It is CacheDefault — maxAge 1 + SWR 86399, a ONE DAY
  // stale window. So leaving the featured-collection query on the default to
  // keep its prices fresh did the exact opposite: it was the single stalest
  // price on the site. It now uses CacheCatalog like every other product rail.
  const [
    {collection: featuredCollection},
    categoryResponse,
    heroResponse,
    faqsResponse,
    goldRates,
  ] = await Promise.all([
    context.storefront.query(FEATURED_COLLECTION_QUERY, {
      cache: CacheCatalog(),
    }),
    context.storefront.query(SHOP_BY_CATEGORIES_QUERY, {
      cache: CacheContent(),
    }),
    VIDEO_HERO || BLACK_FRIDAY_HOMEPAGE
      ? Promise.resolve(null)
      : context.storefront
          .query(HERO_CONTENT_QUERY, {cache: CacheContent()})
          .catch((error: Error) => {
            console.error(error);
            return null;
          }),
    context.storefront
      .query(FAQS_QUERY, {cache: CacheContent()})
      .catch((error: Error) => {
        console.error(error);
        return null;
      }),
    getGoldRates(context.withCache, context.env),
  ]);

  return {
    // The "All" collection, in the order it is arranged in the admin — the
    // same sequence /collections/all shows, which is where this rail's
    // "View All" already points.
    //
    // This used to be `collections(first: 10, sortKey: UPDATED_AT, reverse:
    // true)` picking the first one with products, i.e. whichever collection
    // anyone had edited most recently. Saving an unrelated collection silently
    // re-pointed the homepage rail, and the order inside it was never anything
    // the store had chosen.
    // Rotates: a random 24 of the first 48 on every load (see rotatingPick),
    // ordered so no two pieces of the same kind sit side by side.
    featuredCollection: featuredCollection && {
      ...featuredCollection,
      products: {
        nodes: mixedKinds(rotatingPick(featuredCollection.products.nodes)),
      },
    },
    categories: [
      categoryResponse.rings,
      categoryResponse.chains,
      categoryResponse.bracelets,
      categoryResponse.earrings,
      categoryResponse.pendants,
      categoryResponse.necklaces,
      categoryResponse.charms,
      categoryResponse.diamond,
      categoryResponse.engagementRings,
    ].filter(Boolean),
    hero: parseHeroContent(heroResponse),
    // pages_faqs is the dedicated homepage FAQ source. Collection pages read
    // their own linked metafields instead, so no collection FAQ can leak here.
    faqs: parseFaqs(faqsResponse),
    goldRates,
  };
}

// Pull ordered image URLs + heading out of one hero_content entry's fields.
// Flatten one `hero_section` entry into a slide. Field keys come straight from
// the metaobject definition: image / image_text / text_position.
function toHeroSlide(entry: any): HeroSlide | null {
  if (!Array.isArray(entry?.fields)) return null;

  let image: string | null = null;
  let text: string | null = null;
  let position: HeroPosition = 'left';

  for (const field of entry.fields as any[]) {
    const key = String(field?.key ?? '')
      .replace(/[-_\s]+/g, '')
      .toLowerCase();
    const url = field?.reference?.image?.url;
    if (url && !image) image = url;
    if (key === 'imagetext' && field?.value) text = String(field.value).trim();
    // The authored dropdown. An unrecognised value falls back to `left` rather
    // than leaking the raw string into a data attribute.
    if (key === 'textposition') {
      const value = String(field?.value ?? '')
        .trim()
        .toLowerCase();
      if (value === 'right' || value === 'up' || value === 'left') {
        position = value;
      }
    }
  }

  return image ? {image, text, position} : null;
}

// `web_hero_section` holds image1..imageN pointing at hero_section entries.
// Slides sort by the numeric suffix in the key so they keep the author's order
// regardless of the order the API returns fields in.
function parseHeroSlides(container: any): HeroSlide[] {
  if (!Array.isArray(container?.fields)) return [];

  const ordered: {order: number; slide: HeroSlide}[] = [];
  for (const field of container.fields as any[]) {
    const order = Number(String(field?.key ?? '').match(/(\d+)/)?.[1] ?? 999);
    // image1 is a list reference, image2+ are single references.
    const entries = [
      ...(field?.references?.nodes ?? []),
      ...(field?.reference ? [field.reference] : []),
    ];
    for (const entry of entries) {
      const slide = toHeroSlide(entry);
      if (slide) ordered.push({order, slide});
    }
  }

  return ordered.sort((a, b) => a.order - b.order).map((o) => o.slide);
}

// Desktop slides drive the rotating banner and its per-slide words; the mobile
// entry's populated images become the mobile slider (empty → falls back to the
// desktop banners). Duplicate URLs are collapsed so the same file isn't slid
// twice. See HERO_CONTENT_QUERY.
function parseHeroContent(response: any): HeroContent | null {
  const slides = parseHeroSlides(response?.desktop);
  const mobileSlides = parseHeroSlides(response?.mobile);
  if (!slides.length && !mobileSlides.length) return null;

  return {
    slides,
    mobileSlides,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  // All four were on the 24h default. The three product rails carry prices, so
  // they take the catalog tier; the journal rail is authored content.
  // New Arrivals rotate: a fresh random pick from the newest pool on every
  // page load, chosen here so only the shown cards reach the browser.
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY, {cache: CacheCatalog()})
    .then(balancedNewArrivals)
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });

  const bestSellingProducts = context.storefront
    .query(BEST_SELLING_PRODUCTS_QUERY, {cache: CacheCatalog()})
    // Shuffled on every load; the collection is smaller than the rail, so
    // this rotates the order rather than the pieces.
    .then((response) =>
      response?.collection
        ? {
            collection: {
              ...response.collection,
              products: {nodes: rotatingPick(response.collection.products.nodes)},
            },
          }
        : response,
    )
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  const genderNewArrivals = context.storefront
    .query(NEW_ARRIVALS_BY_GENDER_QUERY, {cache: CacheCatalog()})
    .then((response) => ({
      women: rotatingPick(response?.womens?.products?.nodes),
      men: rotatingPick(response?.mens?.products?.nodes),
    }))
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  const journalArticles = context.storefront
    .query(HOME_ARTICLES_QUERY, {cache: CacheContent()})
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {
    recommendedProducts,
    bestSellingProducts,
    genderNewArrivals,
    journalArticles,
  };
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  return (
    <div className="home">
      {VIDEO_HERO ? <SaleVideoHero /> : !BLACK_FRIDAY_HOMEPAGE && <Hero content={data.hero} />}
      <MarketBar rates={data.goldRates} />
      <ShopByCategory categories={data.categories} />
      {/* Phones and tablets only — the left rail covers 64em and up. */}
      <SocialFollow />
      <RecommendedProducts
        products={data.recommendedProducts}
        genderNewArrivals={data.genderNewArrivals}
      />
      <TikTokFeedSection />
      <FeaturedProducts
        collection={data.featuredCollection}
        bestSelling={data.bestSellingProducts}
      />
      <FaqAccordion faqs={data.faqs} />

      <HomeJournal articles={data.journalArticles} />
      <GoogleReviewsSection />
    </div>
  );
}

function SaleVideoHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [animatedFallback, setAnimatedFallback] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Set DOM properties before requesting playback: Safari can reject play()
    // if muting has only been expressed as React's initial JSX property.
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.controls = false;
    video.disablePictureInPicture = true;
    // The 1.5x timing and color adjustments are baked into these smaller files.
    video.playbackRate = 1;
    let visible = true;
    let disposed = false;
    let playPending = false;
    const sync = () => {
      if (disposed) return;
      if (visible && !document.hidden) {
        video.muted = true;
        if (video.paused && !playPending) {
          playPending = true;
          void video.play().catch((error: DOMException) => {
            if (!disposed && error.name !== 'AbortError') setAnimatedFallback(true);
          }).finally(() => { playPending = false; });
        }
      } else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; setHeroVisible(visible); sync(); });
    observer.observe(video.parentElement ?? video);
    video.addEventListener('loadedmetadata', sync);
    video.addEventListener('canplay', sync);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    document.addEventListener('touchstart', sync, {passive: true});
    document.addEventListener('pointerdown', sync, {passive: true});
    const fallbackTimer = window.setTimeout(() => {
      if (!disposed && video.paused && visible && !document.hidden) setAnimatedFallback(true);
    }, 1800);
    sync();
    return () => {
      clearTimeout(fallbackTimer);
      disposed = true;
      observer.disconnect();
      video.removeEventListener('loadedmetadata', sync);
      video.removeEventListener('canplay', sync);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('touchstart', sync);
      document.removeEventListener('pointerdown', sync);
      video.pause();
    };
  }, []);
  return (
    <section className="sale-video-hero" aria-labelledby="sale-video-title" data-video-playing={videoPlaying ? 'true' : 'false'}>
      <img className="sale-video-media sale-video-poster" src="/new-year-fireworks-poster-v2.webp" alt="" width={768} height={432} {...{fetchpriority: 'high'}} aria-hidden="true" />
      <video ref={videoRef} className="sale-video-media" autoPlay muted loop playsInline preload="auto" controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" onPlaying={() => { setVideoPlaying(true); setAnimatedFallback(false); }} onError={() => setAnimatedFallback(true)}>
        <source media="(max-width: 48em)" src="/new-year-fireworks-mobile-v2.mp4" type="video/mp4" />
        <source src="/new-year-fireworks-desktop-v2.mp4" type="video/mp4" />
      </video>
      {animatedFallback && !videoPlaying && heroVisible && (
        <img className="sale-video-media sale-video-fallback" src="/new-year-fireworks-light-v2.webp" alt="" width={384} height={216} aria-hidden="true" />
      )}
      <div className="sale-video-copy">
        <h1 id="sale-video-title"><span>New Year</span><br /><span className="sale-video-year">Sale 2027</span></h1>
        <p className="sale-video-live">The New Year sale is live</p>
        <p className="sale-video-offer">Enjoy up to <strong>50% off sitewide</strong>.<br />Discover New Year savings across our entire collection.</p>
        <div className="sale-video-actions">
          <Link className="sale-video-cta" to="/collections/engagement-rings">Shop engagement rings</Link>
          <Link className="sale-video-cta sale-video-cta--outline" to="/collections/chains">Shop gold chains</Link>
        </div>
      </div>
    </section>
  );
}

// Shared touch-slider behavior for both hero variants: axis-locked horizontal
// swipe on a NON-passive listener so preventDefault stops vertical page scroll
// only once the gesture reads as horizontal, plus 5s auto-advance that pauses
// while dragging. Handlers are bound once per count and read live state via
// refs, so the gesture never tears from a mid-swipe rebind.
function useSwipeSlider<T extends HTMLElement>(
  count: number,
  ref: React.RefObject<T | null>,
) {
  // Seamless infinite loop via a clone at each end. Slides render as
  // [cloneOfLast, ...real, cloneOfFirst]; `pos` is the index into THAT array,
  // so real slide 0 sits at pos 1. Stepping off either edge (pos 0 or
  // count+1) animates into the clone, then — on transitionend — snaps
  // (transition off) to the matching real slide so the motion never reverses.
  const [pos, setPos] = useState(1);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [snapping, setSnapping] = useState(false); // transition off during snap
  const start = useRef<{x: number; y: number} | null>(null);
  const axis = useRef<'h' | 'v' | null>(null);
  const dragRef = useRef(0);

  // Real slide index for the dots (pos 1..count → 0..count-1; clones map back).
  const active = (((pos - 1) % count) + count) % count;
  // Never let pos escape [0, count+1] — stepping past an edge lands on the
  // clone there; the effect below then snaps back to the matching real slide.
  const step = (dir: number) =>
    setPos((p) => Math.max(0, Math.min(count + 1, p + dir)));
  const goReal = (realIndex: number) => setPos(realIndex + 1);

  useEffect(() => {
    if (count <= 1 || dragging || snapping) return;
    const id = setInterval(() => step(1), 5000);
    return () => clearInterval(id);
  }, [count, pos, dragging, snapping]);

  // Whenever pos lands on a clone (0 or count+1), let the 750ms slide finish,
  // then jump (transition off) to the matching real slide. Timer-driven — NOT
  // transitionend, which fires unreliably when the auto-advance interrupts the
  // animation and was leaving the track parked blank on a clone.
  const SLIDE_MS = 750;
  useEffect(() => {
    if (count <= 1) return;
    if (pos !== 0 && pos !== count + 1) return;
    const real = pos === 0 ? count : 1;
    const id = setTimeout(() => {
      setSnapping(true); // transition off for the instant jump
      setPos(real);
    }, SLIDE_MS);
    return () => clearTimeout(id);
  }, [pos, count]);

  // After a snap has painted, re-enable the transition (double rAF so the
  // browser commits the jumped position with transition:none first, and never
  // animates the snap itself).
  useEffect(() => {
    if (!snapping) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setSnapping(false));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [snapping]);

  useEffect(() => {
    const el = ref.current;
    if (!el || count <= 1) return;

    const setD = (v: number) => {
      dragRef.current = v;
      setDrag(v);
    };
    // A press that begins on a control (the dots) is a click, not a swipe.
    // Critically, `setPointerCapture` below would otherwise retarget pointerup
    // to the slider, so the browser fires `click` there instead of on the dot
    // and the dot's onClick never runs.
    const isControl = (target: EventTarget | null) =>
      target instanceof Element && target.closest('button') !== null;

    const onStart = (e: TouchEvent) => {
      if (isControl(e.target)) return;
      start.current = {x: e.touches[0].clientX, y: e.touches[0].clientY};
      axis.current = null;
    };
    const onMove = (e: TouchEvent) => {
      if (!start.current) return;
      const dx = e.touches[0].clientX - start.current.x;
      const dy = e.touches[0].clientY - start.current.y;
      if (!axis.current && Math.abs(dx) + Math.abs(dy) > 8) {
        axis.current = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
        if (axis.current === 'h') setDragging(true);
      }
      if (axis.current === 'h') {
        e.preventDefault();
        setD(dx);
      }
    };
    const onEnd = () => {
      if (axis.current === 'h') {
        const width = window.innerWidth || 1;
        if (Math.abs(dragRef.current) > width * 0.12) {
          step(dragRef.current < 0 ? 1 : -1);
        }
      }
      start.current = null;
      axis.current = null;
      setDragging(false);
      setD(0);
    };

    // Mouse/pen drag for desktop (touch keeps its own handlers below so the
    // axis-lock + preventDefault logic stays intact). Pointer events fire for
    // touch too, so ignore pointerType 'touch' here to avoid double-driving.
    const onPtrDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isControl(e.target)) return;
      start.current = {x: e.clientX, y: e.clientY};
      axis.current = 'h'; // mouse has no scroll conflict — treat as horizontal
      setDragging(true);
      el.setPointerCapture?.(e.pointerId);
    };
    const onPtrMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !start.current) return;
      setD(e.clientX - start.current.x);
    };
    const onPtrUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !start.current) return;
      onEnd();
    };

    el.addEventListener('touchstart', onStart, {passive: true});
    el.addEventListener('touchmove', onMove, {passive: false});
    el.addEventListener('touchend', onEnd, {passive: true});
    el.addEventListener('touchcancel', onEnd, {passive: true});
    el.addEventListener('pointerdown', onPtrDown);
    el.addEventListener('pointermove', onPtrMove);
    el.addEventListener('pointerup', onPtrUp);
    el.addEventListener('pointercancel', onPtrUp);
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onEnd);
      el.removeEventListener('pointerdown', onPtrDown);
      el.removeEventListener('pointermove', onPtrMove);
      el.removeEventListener('pointerup', onPtrUp);
      el.removeEventListener('pointercancel', onPtrUp);
    };
  }, [count, ref]);

  // Track transform: base position (incl. the leading clone via `pos`) plus the
  // live finger/mouse drag as a % of viewport width.
  const dragPct = dragging ? (drag / (window.innerWidth || 1)) * 100 : 0;
  const offset = -pos * 100 + dragPct;
  // Never animate while dragging or during an edge snap.
  const animate = !dragging && !snapping;

  return {active, goReal, offset, animate};
}

// One slide's words. Rendered inside each slide so the type travels with its
// photo instead of hanging still over a moving background. The tracks are
// aria-hidden, so these are presentational — the sr-only <h1> carries the
// semantics.
function HeroCaption({slide}: {slide: HeroSlide}) {
  if (!slide.text) return null;

  return (
    <div className="hero-inner" data-position={slide.position}>
      <div className="hero-heading">
        <span className="hero-rule" aria-hidden="true" />
        {slide.text}
      </div>
    </div>
  );
}

// Keep the server response and first paint to the one image the visitor can
// actually see. The second animation frame guarantees that image has had a
// chance to paint before the carousel track, off-screen slides and loop clones
// are mounted.
function useDeferredCarousel() {
  const [ready, setReady] = useState(false);
  const frame = useRef<number | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const activate = useCallback(() => {
    if (ready || frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        setReady(true);
      });
    });
  }, [ready]);

  // A head-preloaded image can finish before React hydrates and attaches its
  // load listener. In that case `complete` is the reliable activation signal.
  useEffect(() => {
    if (imageRef.current?.complete) activate();
  }, [activate]);

  useEffect(
    () => () => {
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
        frame.current = null;
      }
    },
    [],
  );

  return {ready, activate, imageRef};
}

function Hero({content}: {content: HeroContent | null}) {
  const slides = content?.slides ?? [];
  const mobileSlides = content?.mobileSlides ?? [];
  const count = slides.length;
  const sectionRef = useRef<HTMLElement>(null);
  const desktopCarousel = useDeferredCarousel();
  const {active, goReal, offset, animate} = useSwipeSlider(
    desktopCarousel.ready ? count : 1,
    sectionRef,
  );

  // Clone the last slide before + first slide after for a seamless loop.
  const loopSlides = desktopCarousel.ready
    ? count > 1
      ? [slides[count - 1], ...slides, slides[0]]
      : slides
    : slides.slice(0, 1);

  return (
    <>
      {/*
        The hero preloads used to live here. They are in `heroPreloadTags` now,
        emitted via the route's `meta` export — a `<link>` rendered here lands
        in `<body>`, behind the whole inlined stylesheet; `<Meta />` puts it at
        the top of `<head>`. See the comment on that function.
      */}
      <section
        ref={sectionRef}
        className="hero"
        data-has-mobile={mobileSlides.length ? 'true' : undefined}
      >
        {/* Portrait slider on mobile; CSS hides it (and shows the desktop
            rotating track) on desktop. Only rendered when the mobile
            container has slides — otherwise phones fall back to the landscape
            banners below. Its own swipe state, independent of the desktop
            track above. */}
        <h1 className="sr-only">
          Real Solid Gold Jewelry, Made in Our Downtown LA Factory.
        </h1>
        {mobileSlides.length > 0 && <MobileHeroSlider slides={mobileSlides} />}
        {count > 0 && (
          <div
            className="hero-track"
            style={{
              transform: `translate3d(${desktopCarousel.ready && count > 1 ? offset : 0}%, 0, 0)`,
              transition: animate
                ? 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
            aria-hidden="true"
          >
            {loopSlides.map((slide, index) => (
              <div
                key={index}
                className="hero-slide"
                data-position={slide.position}
                /* Desktop LCP. A CSS background can't take a srcSet, so cap it
                   at a sane full-bleed width instead of shipping the original. */
                style={
                  desktopCarousel.ready
                    ? {backgroundImage: `url(${cdnWidth(slide.image, 2000)})`}
                    : undefined
                }
              >
                {!desktopCarousel.ready && (
                  <img
                    ref={desktopCarousel.imageRef}
                    className="hero-slide-image"
                    src={cdnWidth(slide.image, 2000)}
                    alt=""
                    width={2000}
                    height={1125}
                    loading="eager"
                    decoding="async"
                    {...{fetchpriority: 'high'}}
                    onLoad={desktopCarousel.activate}
                    onError={desktopCarousel.activate}
                    draggable={false}
                  />
                )}
                <HeroCaption slide={slide} />
              </div>
            ))}
          </div>
        )}
        {desktopCarousel.ready && count > 1 && (
          <div className="hero-dots" role="tablist" aria-label="Hero slides">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`hero-dot ${index === active ? 'is-active' : ''}`}
                aria-label={`Go to slide ${index + 1}`}
                aria-selected={index === active}
                role="tab"
                onClick={() => goReal(index)}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

// Mobile-only hero slider: rotates the portrait images from the
// `mobile_cover_imagess` entry. Shown only ≤48em (CSS); the desktop banner
// track is hidden there. Self-contained swipe/auto-advance so it never
// desyncs from the desktop hero, which can have a different image count.
//
// Touch is wired via a non-passive native listener (React's onTouchMove is
// passive, so preventDefault there is ignored). We only hijack the gesture
// once it reads as horizontal, so vertical page scroll still works, and we
// stopPropagation so the parent .hero swipe handler never double-fires.
function MobileHeroSlider({slides}: {slides: HeroSlide[]}) {
  const count = slides.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const carousel = useDeferredCarousel();
  const {active, goReal, offset, animate} = useSwipeSlider(
    carousel.ready ? count : 1,
    rootRef,
  );

  // Clone last before + first after for a seamless loop.
  const loopSlides = carousel.ready
    ? count > 1
      ? [slides[count - 1], ...slides, slides[0]]
      : slides
    : slides.slice(0, 1);
  // The clone at index 0 sits off-screen to the left, so the first slide the
  // visitor actually sees is index 1 once the loop exists.
  const firstVisibleIndex = carousel.ready && count > 1 ? 1 : 0;

  return (
    <div className="hero-mobile-slider" ref={rootRef}>
      <div
        className="hero-mobile-track"
        style={{
          transform: `translate3d(${carousel.ready && count > 1 ? offset : 0}%, 0, 0)`,
          transition: animate
            ? 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none',
        }}
        aria-hidden="true"
      >
        {loopSlides.map((slide, index) => (
          <div key={index} className="hero-mobile-slide">
            <img
              ref={
                !carousel.ready && index === firstVisibleIndex
                  ? carousel.imageRef
                  : undefined
              }
              className="hero-mobile-image"
              /**
               * This is the mobile LCP element. It used to render the
               * metaobject's original upload — a multi-thousand-pixel banner
               * decoded down to a ~400px-wide phone viewport. The slider is
               * only shown below 48em, so 1200w covers even a DPR-3 handset.
               */
              src={cdnWidth(slide.image, 800)}
              srcSet={`${cdnWidth(slide.image, 480)} 480w, ${cdnWidth(slide.image, 800)} 800w, ${cdnWidth(slide.image, 1200)} 1200w`}
              sizes="100vw"
              alt=""
              width={1400}
              height={2000}
              decoding="async"
              draggable={false}
              /**
               * Only the slide on screen at load is the LCP candidate. The
               * loop puts a clone of the LAST slide at index 0, so that is
               * index 1 whenever the carousel loops. Every slide used to load
               * eagerly at equal priority, so the one the visitor could
               * actually see queued behind clones of ones they could not.
               */
              loading={index === firstVisibleIndex ? 'eager' : 'lazy'}
              {...(index === firstVisibleIndex
                ? {fetchpriority: 'high'}
                : null)}
              onLoad={
                !carousel.ready && index === firstVisibleIndex
                  ? carousel.activate
                  : undefined
              }
              onError={
                !carousel.ready && index === firstVisibleIndex
                  ? carousel.activate
                  : undefined
              }
            />
            <HeroCaption slide={slide} />
          </div>
        ))}
      </div>
      {carousel.ready && count > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Hero slides">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`hero-dot ${index === active ? 'is-active' : ''}`}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === active}
              role="tab"
              onClick={() => goReal(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type CategoryTile = any;

export function ShopByCategory({
  categories,
}: {
  categories: CategoryTile[] | any[];
}) {
  // No /public fallback images: they were multi-megapixel originals rendered
  // into a 495px card and have been removed. A collection with no image in
  // Shopify now falls through to CoverflowCarousel's initial-letter card
  // rather than a 404'd <img>.
  return (
    <section className="home-section shop-by-category">
      <div className="section-inner">
        <div className="editorial-heading">
          <h2 className="editorial-title">Shop by Category</h2>
        </div>
        <CoverflowCarousel
          items={categories.map((category) => ({
            id: category.id,
            // The card's name comes from the category label, not the Shopify
            // collection title: those titles are SEO copy ("Luxury Engagement
            // Rings", "Solid Gold Cuban Link Chains") and overflowed the card.
            // collectionLabel falls back to a title-cased handle for a
            // collection CATEGORIES doesn't list.
            title: collectionLabel(category.handle),
            handle: category.handle,
            image: category.image?.url ?? undefined,
          }))}
        />
      </div>
    </section>
  );
}

const RAIL_BATCH = 8; // products shown initially and revealed per scroll-to-end

// A single-row, swipeable product rail. Renders a batch and appends the next
// batch as the end scrolls into view, so more pieces appear as you scroll.
function ProductRail({
  products: ungrouped,
  ariaLabel,
  emptyMessage = 'No products to show right now.',
  collectionHandle,
}: {
  products: any[];
  ariaLabel: string;
  emptyMessage?: string;
  /** Set when the rail IS a collection's products, so cards link into it. */
  collectionHandle?: string;
}) {
  // Every homepage rail renders through here, so this is the one place they
  // all collapse products sharing a `custom.group_name` — see groupProducts.
  // Grouped before the reveal batching, so a group can never come back in a
  // later scroll-to-end batch.
  const products = groupProducts(ungrouped);
  const [shown, setShown] = useState(RAIL_BATCH);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Switching tabs resets this rail by REMOUNTING it — callers pass a `key`.
  //
  // There used to be a `useEffect(() => setShown(RAIL_BATCH), [products])`
  // here, and it silently broke the one rail whose products are built fresh on
  // every render (balancedNewArrivals interleaves six department queries, so it
  // returns a new array each time). A new array is a changed dependency, so the
  // reset fired on every render and pinned `shown` to the first batch: the New
  // Arrivals rail scrolled to its end and never revealed products 9-24, while
  // every other rail — all of which pass a stable `.nodes` reference — worked.
  // Array identity was never the right signal for "the product set changed".

  const hasMore = shown < products.length;

  useEffect(() => {
    if (!hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShown((s) => Math.min(s + RAIL_BATCH, products.length));
        }
      },
      {rootMargin: '0px 400px'}, // reveal a bit before the true end
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, products.length]);

  if (!products.length) {
    return <p className="recommended-products-empty">{emptyMessage}</p>;
  }

  return (
    <DragScroller className="split-rail" ariaLabel={ariaLabel} showScrollbar>
      {products.slice(0, shown).map((product: any) => (
        <ProductItem
          key={product.id}
          product={product}
          className="split-rail-item"
          collectionHandle={collectionHandle}
          /* --rail-card-w is `clamp(260px, 30vw, 340px)`: 30vw only beats the
             260px floor above ~867px of viewport, so phones get the floor. */
          sizes="(min-width: 54em) 340px, 260px"
          /* No `loading` override: ProductItem defaults to lazy. Every rail
             sits below the hero and Shop by Category on phones and desktop,
             and the first four of each used to be eager — eight product
             images competing with the hero (LCP) for the first bytes. */
        />
      ))}
      {hasMore && (
        <div
          ref={sentinelRef}
          className="split-rail-sentinel"
          aria-hidden="true"
        />
      )}
    </DragScroller>
  );
}

// Split featured section: a small trust-building intro on the left, a
// horizontally scrollable product showcase on the right. Two tabs switch the
// rail between the featured collection and best sellers.
function FeaturedProducts({
  collection,
  bestSelling,
}: {
  collection: any;
  bestSelling: Promise<{
    collection?: {handle: string; products: {nodes: any[]}} | null;
  } | null>;
}) {
  const [tab, setTab] = useState<'featured' | 'best'>('featured');
  if (!collection) return null;
  const featuredNodes = collection.products?.nodes ?? [];
  // `collection` is whichever collection was edited last (see the loader), so
  // linking to it sends shoppers somewhere unrelated to the rail they're
  // looking at. Featured falls back to /collections/all; Best Selling goes to
  // the real "Best-Selling Solid Gold Jewelry" collection the rail is built
  // from, so View All shows exactly those products and nothing else.
  const viewAllHref =
    tab === 'best' ? '/collections/best-sellers' : '/collections/all';

  return (
    <section className="home-section featured-split">
      <div className="section-inner">
        <div className="editorial-heading-row">
          <div className="editorial-heading">
            <h2 className="editorial-title">Loved Pieces</h2>
          </div>
        </div>
        <div className="split-showcase">
          <div
            className="tab-switch"
            role="tablist"
            aria-label="Product filter"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'featured'}
              className={`tab-switch-btn${tab === 'featured' ? ' is-active' : ''}`}
              onClick={() => setTab('featured')}
            >
              Featured
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'best'}
              className={`tab-switch-btn${tab === 'best' ? ' is-active' : ''}`}
              onClick={() => setTab('best')}
            >
              Best Selling
            </button>
          </div>
          <Link className="editorial-viewall split-viewall" to={viewAllHref}>
            View All &rarr;
          </Link>

          {tab === 'featured' ? (
            <ProductRail
              products={featuredNodes}
              ariaLabel="featured products"
              emptyMessage="Featured products are loading right now."
              collectionHandle={collection.handle}
            />
          ) : (
            <Suspense fallback={<ProductSliderSkeleton />}>
              <Await resolve={bestSelling}>
                {(response) => (
                  <ProductRail
                    products={response?.collection?.products.nodes ?? []}
                    ariaLabel="best selling products"
                    emptyMessage="Best sellers are loading right now."
                    collectionHandle={response?.collection?.handle}
                  />
                )}
              </Await>
            </Suspense>
          )}
        </div>
      </div>
    </section>
  );
}

// New Arrivals: editorial title above a single-row scroll rail, with a
// trust-building panel on the right (mirrors FeaturedProducts). Tabs filter
// the rail to All / Women / Men.
function RecommendedProducts({
  products,
  genderNewArrivals,
}: {
  products: Promise<RecommendedProductFragment[] | null>;
  genderNewArrivals: Promise<Record<'women' | 'men', any[]> | null>;
}) {
  const [tab, setTab] = useState<'all' | 'women' | 'men'>('all');
  const viewAllHref =
    tab === 'women'
      ? '/collections/womens?sort=date-desc'
      : tab === 'men'
        ? '/collections/mens?sort=date-desc'
        : '/collections/all?sort=date-desc';

  return (
    <section className="home-section new-arrivals">
      <div className="section-inner">
        <div className="editorial-heading-row">
          <div className="editorial-heading">
            <h2 className="editorial-title">New Arrivals</h2>
          </div>
        </div>
        <div className="split-showcase">
          <div
            className="tab-switch"
            role="tablist"
            aria-label="New arrivals filter"
          >
            {(['all', 'women', 'men'] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                className={`tab-switch-btn${tab === value ? ' is-active' : ''}`}
                onClick={() => setTab(value)}
              >
                {value === 'all' ? 'All' : value === 'women' ? 'Women' : 'Men'}
              </button>
            ))}
          </div>
          <Link className="editorial-viewall split-viewall" to={viewAllHref}>
            View All &rarr;
          </Link>
          {tab === 'all' ? (
            <Suspense fallback={<ProductSliderSkeleton />}>
              <Await resolve={products}>
                {(response) => (
                  <ProductRail
                    key="all"
                    products={response ?? []}
                    ariaLabel="new arrivals"
                    emptyMessage="New arrivals are loading or unavailable right now."
                  />
                )}
              </Await>
            </Suspense>
          ) : (
            <Suspense fallback={<ProductSliderSkeleton />}>
              <Await resolve={genderNewArrivals}>
                {(response) => (
                  <ProductRail
                    key={tab}
                    products={response?.[tab] ?? []}
                    ariaLabel={`${tab} new arrivals`}
                    emptyMessage="New arrivals are loading or unavailable right now."
                  />
                )}
              </Await>
            </Suspense>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductSliderSkeleton() {
  return (
    <div
      className="slider-section product-skeleton-slider"
      aria-label="Loading products"
    >
      <div className="slider-track">
        {Array.from({length: 4}).map((_, index) => (
          <ProductCardSkeleton key={index} className="slider-item" />
        ))}
      </div>
    </div>
  );
}

function ProductCardSkeleton({className}: {className?: string}) {
  return (
    <article
      className={
        className
          ? `product-item product-skeleton ${className}`
          : 'product-item product-skeleton'
      }
    >
      <div className="product-image-skeleton" />
      <div className="product-card-body">
        <div className="product-text-skeleton is-title" />
        <div className="product-text-skeleton is-price" />
      </div>
    </article>
  );
}

const FEATURED_COLLECTION_QUERY = `#graphql
  fragment FeaturedCollection on Collection {
    id
    title
    image {
      id
      url
      altText
      width
      height
    }
    handle
    # No sortKey: the default is COLLECTION_DEFAULT, which is the collection's
    # OWN order — the manual arrangement set in the admin. Naming MANUAL here
    # instead would break the rail the day someone switches "All" to sort by
    # best-selling or price, because MANUAL returns nothing then.
    #
    # 48: the loader shows a random 24 of them on each load (rotation), and
    # the rail reveals RAIL_BATCH (8) at a time as you scroll.
    products(first: 48) {
      nodes {
        id
        title
        handle
        # Kind of piece, so the rail never puts two alike side by side.
        productType
        # Products sharing a group name render as one card — see groupProducts.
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
        # Hover video — see CardVideo in ProductItem.tsx.
        cardVideo: media(first: 5) {
          nodes {
            # Metal tag (t4optionN_M), matched to the card photo.
            alt
            ... on Video {
              sources {
                url
                mimeType
                height
              }
            }
            ... on ExternalVideo {
              embedUrl
              host
            }
          }
        }
        # Card badges. Tags drive Karat/Diamond and best-sellers
        # membership drives Best Seller. See cardBadges() in
        # ProductItem.tsx for why only those, and only from here.
        tags
        collections(first: 15) {
          nodes {
            id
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
      }
    }
  }
  query FeaturedCollection($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collection(handle: "all") {
      ...FeaturedCollection
    }
  }
` as const;

export const SHOP_BY_CATEGORIES_QUERY = `#graphql
  fragment CategoryCollection on Collection {
    id
    title
    handle
    image {
      url
      altText
    }
  }
  query ShopByCategories($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    rings: collection(handle: "rings") {
      ...CategoryCollection
    }
    chains: collection(handle: "chains") {
      ...CategoryCollection
    }
    bracelets: collection(handle: "bracelets") {
      ...CategoryCollection
    }
    earrings: collection(handle: "earrings") {
      ...CategoryCollection
    }
    pendants: collection(handle: "pendants") {
      ...CategoryCollection
    }
    necklaces: collection(handle: "necklaces") {
      ...CategoryCollection
    }
    charms: collection(handle: "charms") {
      ...CategoryCollection
    }
    diamond: collection(handle: "diamond") {
      ...CategoryCollection
    }
    engagementRings: collection(handle: "engagement-rings") {
      ...CategoryCollection
    }
  }
` as const;

// Two hero_content entries by handle: `desktop` has the rotating banners +
// One `hero_section` entry per slide: the banner image, the words that sit on
// it, and which side they sit on.
const HERO_SLIDE_FRAGMENT = `#graphql
  fragment HeroSlide on Metaobject {
    handle
    fields {
      key
      value
      reference {
        ... on MediaImage {
          image {
            url
            altText
          }
        }
      }
    }
  }
`;

// `web_hero_section` is the ordered container: image1..imageN each point at a
// `hero_section` entry. image1 is authored as a *list* reference and the rest
// as single references, so both `references` and `reference` are selected —
// parseHeroSlides reads whichever is populated.
const HERO_CONTENT_QUERY = `#graphql
  query HeroContent($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    desktop: metaobject(
      handle: {type: "web_hero_section", handle: "web-hero-section-ogaqzqnu"}
    ) {
      fields {
        key
        references(first: 10) {
          nodes {
            ...HeroSlide
          }
        }
        reference {
          ...HeroSlide
        }
      }
    }
    # Same container shape as desktop, pointing at the portrait (1400x2000)
    # variants of the same four slides.
    mobile: metaobject(
      handle: {type: "web_hero_section", handle: "mobile_hero_section"}
    ) {
      fields {
        key
        references(first: 10) {
          nodes {
            ...HeroSlide
          }
        }
        reference {
          ...HeroSlide
        }
      }
    }
  }
  ${HERO_SLIDE_FRAGMENT}
` as const;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    # New Arrival badge — see cardBadges() in ProductItem.tsx.
    publishedAt
    # Products sharing a group name render as one card — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    # Resolve each card's canonical /collections/<category>/products/<handle>
    # link. Without them the card falls back to the flat path, which 301s.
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
    # Hover video — see CardVideo in ProductItem.tsx.
    cardVideo: media(first: 5) {
      nodes {
        # Metal tag (t4optionN_M), matched to the card photo.
        alt
        ... on Video {
          sources {
            url
            mimeType
            height
          }
        }
        ... on ExternalVideo {
          embedUrl
          host
        }
      }
    }
    # Card badges. Tags drive Karat/Diamond and best-sellers
    # membership drives Best Seller. See cardBadges() in
    # ProductItem.tsx for why only those, and only from here.
    tags
    collections(first: 15) {
      nodes {
        id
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
  }
  # One newest-first slice per department, not one flat newest-first query
  # across the whole catalogue. A flat query reads as "New Arrivals" but is
  # really "whatever category got bulk-uploaded most recently" — a single
  # same-day batch of earrings can fill all 24 slots and shut out every other
  # department for as long as it stays the most recent thing in the store.
  # Six aliased department collections, eight each, interleaved client-side
  # (see balancedNewArrivals below), keeps the rail representative of the
  # whole catalogue instead of whichever category shipped last.
  #
  # Not engagement-rings or diamond: both are cross-cuts of the six below
  # (57/144 engagement-rings products are also in rings; 184/309 diamond
  # products are also in pendants) rather than distinct product types, so
  # including them risks the same product filling two of the rail's slots.
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    bracelets: collection(handle: "bracelets") {
      products(first: 24, sortKey: CREATED, reverse: true) {
        nodes {
          ...RecommendedProduct
        }
      }
    }
    chains: collection(handle: "chains") {
      products(first: 24, sortKey: CREATED, reverse: true) {
        nodes {
          ...RecommendedProduct
        }
      }
    }
    necklaces: collection(handle: "necklaces") {
      products(first: 24, sortKey: CREATED, reverse: true) {
        nodes {
          ...RecommendedProduct
        }
      }
    }
    earrings: collection(handle: "earrings") {
      products(first: 24, sortKey: CREATED, reverse: true) {
        nodes {
          ...RecommendedProduct
        }
      }
    }
    pendants: collection(handle: "pendants") {
      products(first: 24, sortKey: CREATED, reverse: true) {
        nodes {
          ...RecommendedProduct
        }
      }
    }
    rings: collection(handle: "rings") {
      products(first: 24, sortKey: CREATED, reverse: true) {
        nodes {
          ...RecommendedProduct
        }
      }
    }
  }
` as const;

/**
 * Round-robins the six departments' newest-first lists into one 24-item feed:
 * newest bracelet, newest chain, newest necklace, ... then second-newest of
 * each, and so on. A straight concatenation (all bracelets, then all chains)
 * would put four whole departments off the end of a rail most shoppers never
 * scroll to; round-robin means every department is visible from the first
 * screen regardless of scroll depth.
 *
 * Deduplicates by id — the six source collections are chosen to barely
 * overlap (see the query comment), but "barely" is not "never", and one
 * product occupying two of the rail's 24 slots would just reintroduce the
 * imbalance this exists to fix.
 *
 * Grouped (see groupProducts) BEFORE the 24 cap, not after: a bulk upload is
 * usually one piece in six lengths sharing a group name, so four newest per
 * department collapsed to as few as three and the rail came up short. Eight per
 * department, interleaved, grouped, then capped keeps all 24 slots filled.
 */
function balancedNewArrivals(
  response: RecommendedProductsQuery | null | undefined,
): RecommendedProductFragment[] {
  // Each department's newest 24, shuffled, so every load shows a different
  // few from each (rotation; see the loader).
  const lanes = [
    response?.bracelets?.products.nodes,
    response?.chains?.products.nodes,
    response?.necklaces?.products.nodes,
    response?.earrings?.products.nodes,
    response?.pendants?.products.nodes,
    response?.rings?.products.nodes,
  ].map((nodes) => shuffled(nodes ?? []));

  const seen = new Set<string>();
  const merged: RecommendedProductFragment[] = [];
  for (let row = 0; lanes.some((lane) => row < lane.length); row++) {
    for (const lane of lanes) {
      const product = lane[row];
      if (!product || seen.has(product.id)) continue;
      seen.add(product.id);
      merged.push(product);
    }
  }
  return groupProducts(merged).slice(0, 24);
}

/** Fisher-Yates shuffle into a new array. */
function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A random, grouped 24 of `nodes`: the rotating homepage rails. */
function rotatingPick<T extends Parameters<typeof groupProducts>[0][number]>(
  nodes: T[] | null | undefined,
): T[] {
  return groupProducts(shuffled(nodes ?? [])).slice(0, 24);
}

/** Broad kind of piece from its product type ("Multi-Stone Rings" -> ring). */
// Earring before ring: "Hoop Earrings" contains "ring".
const PIECE_KINDS: [string, string][] = [
  ['earring', 'earring'],
  ['ring', 'ring'],
  ['pendant', 'pendant'],
  ['charm', 'pendant'],
  ['bracelet', 'bracelet'],
  ['bangle', 'bracelet'],
  ['chain', 'chain'],
  ['necklace', 'chain'],
];

function pieceKind(productType?: string | null) {
  const type = (productType ?? '').toLowerCase();
  return PIECE_KINDS.find(([word]) => type.includes(word))?.[1] ?? type;
}

/**
 * Reorders so neighbours differ in kind where possible: each step takes the
 * kind with the most pieces left that is not the previous card's kind, so a
 * pendant-heavy pick is spread out instead of bunching at the end.
 */
function mixedKinds<T extends {productType?: string | null}>(items: T[]): T[] {
  const byKind = new Map<string, T[]>();
  for (const item of items) {
    const kind = pieceKind(item.productType);
    byKind.set(kind, [...(byKind.get(kind) ?? []), item]);
  }
  const out: T[] = [];
  let previous = '';
  while (out.length < items.length) {
    const [kind, queue] = [...byKind]
      .filter(([k, q]) => q.length && k !== previous)
      .sort((a, b) => b[1].length - a[1].length)[0] ??
      [...byKind].find(([, q]) => q.length)!;
    out.push(queue.shift()!);
    previous = kind;
  }
  return out;
}

// ponytail: 24 fetched up front; the rail reveals them in batches as you
// scroll. Swap to cursor pagination only if a store needs to browse past 24.
const BEST_SELLING_PRODUCTS_QUERY = `#graphql
  fragment BestSellingProduct on Product {
    id
    title
    handle
    # New Arrival badge — see cardBadges() in ProductItem.tsx.
    publishedAt
    # Products sharing a group name render as one card — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    # See RecommendedProduct — canonical link resolution.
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
    # Hover video — see CardVideo in ProductItem.tsx.
    cardVideo: media(first: 5) {
      nodes {
        # Metal tag (t4optionN_M), matched to the card photo.
        alt
        ... on Video {
          sources {
            url
            mimeType
            height
          }
        }
        ... on ExternalVideo {
          embedUrl
          host
        }
      }
    }
    # Card badges. Tags drive Karat/Diamond and best-sellers
    # membership drives Best Seller. See cardBadges() in
    # ProductItem.tsx for why only those, and only from here.
    tags
    collections(first: 15) {
      nodes {
        id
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
  }
  query BestSellingProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collection(handle: "best-sellers") {
      handle
      products(first: 24) {
        nodes {
          ...BestSellingProduct
        }
      }
    }
  }
` as const;

// Newest products in the Women's / Men's collections, for the New Arrivals tabs.
const NEW_ARRIVALS_BY_GENDER_QUERY = `#graphql
  fragment GenderArrivalProduct on Product {
    id
    title
    handle
    # New Arrival badge — see cardBadges() in ProductItem.tsx.
    publishedAt
    # Products sharing a group name render as one card — see groupProducts.
    groupName: metafield(namespace: "custom", key: "group_name") {
      value
    }
    # See RecommendedProduct — canonical link resolution.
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
    # Hover video — see CardVideo in ProductItem.tsx.
    cardVideo: media(first: 5) {
      nodes {
        # Metal tag (t4optionN_M), matched to the card photo.
        alt
        ... on Video {
          sources {
            url
            mimeType
            height
          }
        }
        ... on ExternalVideo {
          embedUrl
          host
        }
      }
    }
    # Card badges. Tags drive Karat/Diamond and best-sellers
    # membership drives Best Seller. See cardBadges() in
    # ProductItem.tsx for why only those, and only from here.
    tags
    collections(first: 15) {
      nodes {
        id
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
  }
  query NewArrivalsByGender($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    womens: collection(handle: "womens") {
      products(first: 48, sortKey: CREATED, reverse: true) {
        nodes {
          ...GenderArrivalProduct
        }
      }
    }
    mens: collection(handle: "mens") {
      products(first: 48, sortKey: CREATED, reverse: true) {
        nodes {
          ...GenderArrivalProduct
        }
      }
    }
  }
` as const;

type JournalArticle = {
  id: string;
  title: string;
  handle: string;
  excerpt?: string | null;
  publishedAt?: string | null;
  blog: {handle: string};
  image?: {
    id?: string | null;
    altText?: string | null;
    url: string;
    width?: number | null;
    height?: number | null;
  } | null;
};

// Homepage "From the Journal" rail: recent blog articles in a touch/drag
// scroller, reusing the same .blog-card look as the blog pages.
function HomeJournal({
  articles,
}: {
  articles: Promise<{articles: {nodes: JournalArticle[]}} | null>;
}) {
  return (
    <section className="home-section home-journal">
      <div className="section-inner">
        <div className="editorial-heading-row">
          <div className="editorial-heading">
            <h2 className="editorial-title">From the Journal</h2>
          </div>
          <Link className="editorial-viewall" to="/blogs">
            View All &rarr;
          </Link>
        </div>
      </div>
      <Suspense fallback={null}>
        <Await resolve={articles}>
          {(data) => {
            const nodes = data?.articles?.nodes ?? [];
            if (!nodes.length) return null;
            return (
              <DragScroller
                className="home-journal-rail"
                ariaLabel="journal articles"
                showScrollbar
              >
                {nodes.map((article) => (
                  <JournalCard key={article.id} article={article} />
                ))}
              </DragScroller>
            );
          }}
        </Await>
      </Suspense>
    </section>
  );
}

function JournalCard({article}: {article: JournalArticle}) {
  const to = `/blogs/${article.handle}`;
  const publishedAt = article.publishedAt
    ? new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(article.publishedAt))
    : null;

  return (
    <article className="blog-card home-journal-card">
      <Link className="blog-card-media" to={to} prefetch="intent" tabIndex={-1}>
        {article.image && (
          <img
            src={cdnWidth(article.image.url, 800)}
            srcSet={[480, 680, 800]
              .map((w) => `${cdnWidth(article.image!.url, w)} ${w}w`)
              .join(', ')}
            // Wider than the card (78vw, max 340px): a 16:9 photo filling a
            // 3:2 box is drawn 1.185x the box's width and cropped.
            sizes="(min-width: 436px) 403px, 93vw"
            alt={article.image.altText || decodeHtmlEntities(article.title)}
            // Always lazy: the Journal sits near the bottom of the homepage, so
            // "the first three" were never on screen at load — they were just
            // three full-size downloads competing with the hero.
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        )}
      </Link>
      <div className="blog-card-body">
        {publishedAt && <time className="blog-card-date">{publishedAt}</time>}
        <h3 className="blog-card-title">
          <Link to={to} prefetch="intent">
            {decodeHtmlEntities(article.title)}
          </Link>
        </h3>
        <Link className="blog-card-more" to={to} prefetch="intent">
          Read More &rarr;
        </Link>
      </div>
    </article>
  );
}

// Latest articles across every blog (the store may have just one blog), for the
// homepage Journal rail.
const HOME_ARTICLES_QUERY = `#graphql
  query HomeArticles($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    articles(first: 8, sortKey: PUBLISHED_AT, reverse: true) {
      nodes {
        id
        title
        handle
        excerpt
        publishedAt
        blog {
          handle
        }
        image {
          id
          altText
          url
          width
          height
        }
      }
    }
  }
` as const;
