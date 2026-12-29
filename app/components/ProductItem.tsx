import {productImageAlt} from '~/lib/productImageAlt';
import {useEffect, useRef, useState} from 'react';
import {Link, useRouteLoaderData} from 'react-router';
import type {RootLoader} from '~/root';
import {Image, Money, useAnalytics} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import {analyticsProduct} from '~/lib/analytics';
import type {
  ProductItemFragment,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {productCanonicalPath} from '~/lib/categories';
import {formatUsd, savingsFor} from '~/lib/discount';
import {promotionPricing} from '~/lib/promotionPricing';
import {AddToCartButton, AddedToBagLabel} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {
  galleryLeadImage,
  mediaForSelectedOptions,
  mediaOptionTag,
  variantForFilterSelection,
} from '~/lib/variantMedia';

export function ProductItem({
  product,
  loading,
  className,
  collectionHandle,
  selectedMetals = [],
  selectedKarats = [],
  showQuickAdd = false,
  sizes = '(min-width: 45em) 400px, calc(100vw - 3rem)',
}: {
  product: ProductItemFragment | RecommendedProductFragment | any;
  loading?: 'eager' | 'lazy';
  className?: string;
  /**
   * How wide this card actually renders. The default describes the grid
   * (`--grid-item-width`, minus `body > main`'s 1.5rem side margins).
   *
   * Rails and sliders MUST override it: their cards top out at 240–340px, so
   * the grid's `100vw` had them pulling an ~800px image into a 240px box —
   * roughly ten times the pixels needed, times every card on screen.
   */
  sizes?: string;
  /**
   * The collection this card is being shown in, if any. Set, the card links
   * into that collection so the shopper stays where they are browsing; unset
   * (sliders, search, wishlist) the flat path redirects to the canonical URL.
   */
  collectionHandle?: string;
  /** Active collection facets used to choose the card's matching variant. */
  selectedMetals?: string[];
  selectedKarats?: string[];
  /** Wishlist cards can add their first available variant without leaving the page. */
  showQuickAdd?: boolean;
}) {
  // Without a collection to stay inside, link straight at the canonical URL
  // instead of the flat path — otherwise every card outside a collection grid
  // costs the shopper a redirect on click. `productCanonicalPath` returns that
  // flat path anyway when the card's query didn't ask for category, so a
  // fragment missing those fields degrades to the old behaviour rather than
  // producing a broken link.
  const filterVariant: any = variantForFilterSelection<any>(
    product.options ?? [],
    selectedMetals,
    selectedKarats,
  );
  const baseProductUrl = productCanonicalPath(product);
  const variantId = filterVariant?.id?.split('/').pop();
  const productUrl = variantId
    ? `${baseProductUrl}?variant=${encodeURIComponent(variantId)}`
    : baseProductUrl;
  const image = cardImageForVariant(product, filterVariant);
  const badges = cardBadges(product);
  const root = useRouteLoaderData<RootLoader>('root');
  const pricing = promotionPricing(product, filterVariant, root?.promotionalCampaigns);
  const campaign = pricing?.campaign;
  const campaignEligible = Boolean(campaign);
  const savings = pricing && campaign
    ? {percent: Math.round(campaign.discount), amount: Math.round((Number(pricing.compareAtPrice?.amount) - Number(pricing.price.amount)) * 100) / 100}
    : savingsFor(pricing?.price.amount, pricing?.compareAtPrice?.amount);
  const video = cardVideoSource(product, image);
  /** Drives CardVideo: a mouse resting on the card, or a long press. */
  const [previewing, setPreviewing] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const pressTimer = useRef<number>();
  /** Set when a long press fired, so the release doesn't open the product. */
  const longPressed = useRef(false);
  const scrolledDuringPress = useRef(false);
  const cancelPress = () => window.clearTimeout(pressTimer.current);

  // A touch-started preview keeps playing after the finger lifts, until the
  // next touch anywhere else: a scroll, a tap, or a long press on another
  // card, which is also what keeps it to one video at a time.
  useEffect(() => {
    if (!previewing) return;
    const stop = (e: PointerEvent) => {
      if (!cardRef.current?.contains(e.target as Node)) setPreviewing(false);
    };
    document.addEventListener('pointerdown', stop);
    return () => document.removeEventListener('pointerdown', stop);
  }, [previewing]);

  const {publish} = useAnalytics();

  /**
   * GA4 pairs `select_item` with the `view_item_list` the collection route
   * sends, which is what turns a grid into a list-performance report: which
   * collection a shopper clicked from, and in what position. The list name has
   * to match on both sides, so both use the collection handle — a card outside
   * any collection (search, wishlist, a rail) reports the surface it sits on
   * instead of pretending to belong to one.
   */
  const listId = collectionHandle ?? 'other';
  const trackSelect = () =>
    publish('custom_ga4', {
      event: 'select_item',
      params: {item_list_id: listId, item_list_name: listId},
      products: [analyticsProduct(product)],
    });

  return (
    <article
      ref={cardRef}
      className={`product-item${className ? ` ${className}` : ''}${
        video ? ' has-card-video' : ''
      }${savings ? ' is-on-sale' : ''}`} // is-on-sale: CHRISTMAS 2026 card styling hook
      // The whole card (photo, title, price) starts the hover video. Touch
      // has no hover, so there a press held past LONG_PRESS_MS starts it.
      //
      // Touch events, not pointer events: once a scroll starts the browser
      // cancels the pointer, but a finger resting on a card while scrolling is
      // still "holding" it (the card moves with the finger), so the timer
      // keeps running through the scroll and only lifting the finger stops it.
      onTouchStart={
        video
          ? () => {
              longPressed.current = false;
              scrolledDuringPress.current = false;
              cancelPress();
              pressTimer.current = window.setTimeout(() => {
                longPressed.current = true;
                // A buzz confirms a still hold; mid-scroll it would just jar.
                if (!scrolledDuringPress.current) navigator.vibrate?.(15);
                setPreviewing(true);
              }, LONG_PRESS_MS);
            }
          : undefined
      }
      onTouchMove={
        video ? () => (scrolledDuringPress.current = true) : undefined
      }
      // Lifting early is a normal tap or a quick flick: no preview.
      onTouchEnd={video ? cancelPress : undefined}
      onTouchCancel={video ? cancelPress : undefined}
      onClickCapture={
        video
          ? (e) => {
              if (!longPressed.current) return;
              longPressed.current = false;
              e.preventDefault();
              e.stopPropagation();
            }
          : undefined
      }
      // Android opens a link menu on long press; the preview replaces it.
      onContextMenu={
        video
          ? (e) => longPressed.current && e.preventDefault()
          : undefined
      }
      onPointerEnter={
        video
          ? (e) =>
              e.pointerType === 'mouse' &&
              !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
              setPreviewing(true)
          : undefined
      }
      onPointerLeave={
        video
          ? (e) => e.pointerType === 'mouse' && setPreviewing(false)
          : undefined
      }
    >
      <div className={`product-image-wrap${savings ? ' has-sale-ribbon' : ''}`}>
        <Link
          prefetch="intent"
          to={productUrl}
          className="product-image-link"
          onClick={trackSelect}
        >
          {image && (
            <Image
              loader={cdnLoader}
              alt={productImageAlt(product.title, 1, image.altText)}
              aspectRatio="1/1"
              data={image}
              className="product-image"
              loading={loading ?? 'lazy'}
              sizes={sizes}
              /* 200-1300px in 100px steps. Hydrogen's default steps by 200, so
                 a phone needing 455px was sent 600px — and it runs to 3000px,
                 which no card comes near. */
              srcSetOptions={{
                intervals: 12,
                startingWidth: 200,
                incrementSize: 100,
                placeholderWidth: 100,
              }}
            />
          )}
          {video && <CardVideo video={video} active={previewing} />}
        </Link>

        {(['bottom-left', 'bottom-right'] as const).map((slot) => {
          const inSlot = badges.filter((badge) => badge.slot === slot);
          if (!inSlot.length) return null;
          return (
            /* One positioned box per corner, laying its badges out in a row.
               Absolutely positioning each badge instead would need the second
               one offset by the FIRST one's width, which nothing in CSS can
               measure — it would overlap or gap depending on the karat text. */
            <div className={`product-card-badges at-${slot}`} key={slot}>
              {inSlot.map((badge) => (
                <span
                  className={`product-card-badge is-${badge.tone}`}
                  key={badge.label}
                >
                  {badge.label}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      {campaignEligible && campaign?.badge && (
        <div className="product-sale-ribbon" aria-label={campaign.badge}>
          <span><strong>{campaign.badge}</strong></span>
        </div>
      )}
      {savings && campaignEligible && (
        <span className="product-off-badge" aria-label={`${savings.percent}% off`}>
          <strong>{savings.percent}%</strong>
          <span>OFF</span>
        </span>
      )}
      {savings && !campaignEligible && (
        <>
          <span
            className="product-off-badge"
            aria-label={`${savings.percent}% off`}
          >
            <strong>{savings.percent}%</strong>
            <span>OFF</span>
          </span>
          <div className="product-sale-ribbon">
            <span>
              <strong>Special</strong>
              <span>Offer</span>
            </span>
          </div>
        </>
      )}

      <div className="product-card-body">
        {/* h3, not h4. Every grid and rail that renders these cards sits under
            an h2 section heading, so h4 skipped a level and broke the document
            outline — an agent walking the tree sees a gap where a section
            should be. The two places that had a bare h1 above the grid
            (collections, wishlist) now carry a visually-hidden h2, which also
            gives those regions a name worth navigating to. */}
        <Link
          prefetch="intent"
          to={productUrl}
          className="product-item-copy"
          onClick={trackSelect}
        >
          <h3>{product.title}</h3>
        </Link>
        {savings ? (
          <div className="product-card-price is-sale">
            <s className="product-card-was">
              <Money data={pricing!.compareAtPrice!} />
            </s>
            <Money data={pricing!.price} />
          </div>
        ) : (
          <div className="product-card-price">
            <Money
              data={pricing?.price ?? product.priceRange.minVariantPrice}
            />
          </div>
        )}
        {savings ? (
          <div className="product-card-savings">
            You save {formatUsd(savings.amount)}
          </div>
        ) : (
          <div
            className="product-card-savings is-placeholder"
            aria-hidden="true"
          >
            Price saving
          </div>
        )}
      </div>
      {showQuickAdd && <WishlistQuickAdd product={product} />}
    </article>
  );
}

/** Wait this long on a card before loading its video, so sweeping the
    cursor across a grid starts no downloads. */
const VIDEO_HOVER_DELAY_MS = 80;

/** How long a touch must be held to preview the video. A quick tap lifts in
    ~100-150ms, so this sits just past it. */
const LONG_PRESS_MS = 200;

/**
 * Opens the connections a YouTube embed needs before the first hover, so the
 * player's own start-up is all that is left to wait for. Once per page, and
 * only where a mouse can hover at all.
 */
let youtubeWarmed = false;
function warmYouTube() {
  if (
    youtubeWarmed ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  )
    return;
  youtubeWarmed = true;
  for (const href of ['https://www.youtube.com', 'https://www.google.com']) {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = href;
    link.crossOrigin = '';
    document.head.append(link);
  }
}

type CardVideoSource =
  | {kind: 'file'; src: string}
  | {kind: 'youtube'; id: string};

/**
 * The card's hover video. A Shopify-hosted video wins, as the smallest MP4
 * that is still sharp in a card (Shopify encodes 480, 720 and 1080 squares;
 * cards render at most ~400px). Most products only have a YouTube video
 * (ExternalVideo), which plays through the YouTube embed instead.
 */
function cardVideoSource(
  product: any,
  image: {url?: string; altText?: string | null} | null | undefined,
): CardVideoSource | undefined {
  // A product sold in two metals carries one video per metal, tagged like
  // its photos (t4optionN_M in the alt text). Only a video for the metal the
  // card is showing, or an untagged one, may play over it: taking simply the
  // first video put a yellow gold ring's video over a white gold photo. With
  // no fitting video the card keeps its photo.
  const shownTag = mediaOptionTag(
    (product?.media?.nodes ?? []).find(
      (item: any) => item?.image?.url && item.image.url === image?.url,
    )?.alt ?? image?.altText,
  );
  const nodes: any[] = (product?.cardVideo?.nodes ?? []).filter(
    (node: any) => {
      const tag = mediaOptionTag(node?.alt);
      return (
        !tag ||
        (tag.optionIndex === shownTag?.optionIndex &&
          tag.valueIndex === shownTag?.valueIndex)
      );
    },
  );
  const mp4s = (
    (nodes.find((node) => node?.sources?.length)?.sources ?? []) as any[]
  )
    .filter((source) => source.mimeType === 'video/mp4')
    .sort((a, b) => (a.height ?? 0) - (b.height ?? 0));
  const src = (
    mp4s.find((source) => (source.height ?? 0) >= 480) ?? mp4s.at(-1)
  )?.url;
  if (src) return {kind: 'file', src};

  // ponytail: YouTube only; every external video in the store is YouTube.
  const embedUrl = nodes.find((node) => node?.host === 'YOUTUBE')?.embedUrl;
  const id = embedUrl?.match(/\/embed\/([\w-]{11})/)?.[1];
  return id ? {kind: 'youtube', id} : undefined;
}

/** Sends a command to a YouTube embed (needs enablejsapi=1). */
function youtubePost(frame: HTMLIFrameElement | null, message: object) {
  frame?.contentWindow?.postMessage(
    JSON.stringify(message),
    'https://www.youtube.com',
  );
}

/**
 * Plays over the card photo while a mouse rests on it.
 *
 * The player is only created after the first real hover, so a grid costs no
 * video bytes until someone asks. It stays transparent until playback has
 * actually started, then fades in over the photo, so the shopper never sees a
 * blank, buffering or YouTube-branded frame. Leaving fades it out and pauses
 * it; the next hover resumes where it stopped.
 *
 * YouTube reports its state by postMessage once the page says it is
 * listening, which is what replaces the <video> 'playing' event there.
 */
function CardVideo({video, active}: {video: CardVideoSource; active: boolean}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const wantedRef = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const youtubeId = video.kind === 'youtube' ? video.id : undefined;

  useEffect(() => {
    if (video.kind === 'youtube') warmYouTube();
  }, [video.kind]);

  useEffect(() => {
    if (!active) {
      setWanted(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setMounted(true);
      setWanted(true);
    }, VIDEO_HOVER_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  useEffect(() => {
    wantedRef.current = wanted;
    if (video.kind === 'youtube') {
      youtubePost(frameRef.current, {
        event: 'command',
        func: wanted ? 'playVideo' : 'pauseVideo',
        args: [],
      });
      return;
    }
    const el = videoRef.current;
    if (!el) return;
    if (wanted) {
      // Muted as a property too: autoplay rules read the property, and React
      // does not reliably reflect the `muted` attribute.
      el.muted = true;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [wanted, mounted, video.kind]);

  useEffect(() => {
    if (!mounted || !youtubeId) return;
    // The player ignores 'listening' until its script is up, which can be
    // after the iframe's load event. Repeat it until the player answers, as
    // YouTube's own iframe API does, so the first state report isn't lost.
    const handshake = window.setInterval(
      () => youtubePost(frameRef.current, {event: 'listening', id: youtubeId}),
      100,
    );
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      window.clearInterval(handshake);
      let data: any;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      const state =
        data?.event === 'onStateChange' ? data.info : data?.info?.playerState;
      if (state === 1) {
        // Autoplay can win the race against a quick hover-out.
        if (!wantedRef.current)
          youtubePost(frameRef.current, {
            event: 'command',
            func: 'pauseVideo',
            args: [],
          });
        setPlaying(true);
      } else if (state === 2) {
        setPlaying(false);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.clearInterval(handshake);
      window.removeEventListener('message', onMessage);
    };
  }, [mounted, youtubeId]);

  if (!mounted) return null;

  const className = `product-card-video${
    video.kind === 'youtube' ? ' is-youtube' : ''
  }${wanted && playing ? ' is-playing' : ''}`;

  if (video.kind === 'youtube') {
    const params = new URLSearchParams({
      autoplay: '1',
      mute: '1',
      controls: '0',
      loop: '1',
      playlist: video.id, // loop only works with a playlist
      playsinline: '1',
      rel: '0',
      disablekb: '1',
      iv_load_policy: '3',
      enablejsapi: '1',
      origin: window.location.origin,
    });
    return (
      <iframe
        ref={frameRef}
        className={className}
        src={`https://www.youtube.com/embed/${video.id}?${params}`}
        title="Product video"
        allow="autoplay; encrypted-media"
        aria-hidden="true"
        tabIndex={-1}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      className={className}
      src={video.src}
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
    />
  );
}

function cardImageForVariant(product: any, variant: any) {
  if (!variant) return product.featuredImage;
  const media = mediaForSelectedOptions<any>(
    (product.media?.nodes ?? []) as any[],
    product.options ?? [],
    variant.selectedOptions ?? [],
  );
  const leadUrl = galleryLeadImage(media, variant.image?.url);
  const lead = leadUrl
    ? media.find((item: any) => item.image?.url === leadUrl)?.image
    : undefined;
  const tagged = media.find(
    (item: any) => item.image && mediaOptionTag(item.alt),
  )?.image;
  const first = media.find((item: any) => item.image)?.image;
  return lead ?? tagged ?? variant.image ?? first ?? product.featuredImage;
}

type CardBadge = {
  label: string;
  tone: 'sale' | 'best-seller' | 'new-arrival';
  /** Bottom-right is Sale; bottom-left is the accolade. */
  slot: 'bottom-left' | 'bottom-right';
};

/** The one collection small enough to be a real distinction: 27 products. */
const BEST_SELLER_COLLECTION = 'best-sellers';

/** How long a piece stays marked New Arrival after `publishedAt`. */
const NEW_ARRIVAL_DAYS = 7;

/**
 * Three badges, at most two per card: Sale, Best Seller, New Arrival.
 *
 * ponytail: material/spec badges (karat, construction, Diamond, audience) were
 * removed — they were derived from titles and tags and got them wrong. Add back
 * only from structured product data, never string matching.
 */
function cardBadges(product: any): CardBadge[] {
  const badges: CardBadge[] = [];

  // Best Seller first: rarer than New Arrival, so it wins the shared corner.
  const inBestSellers = (product?.collections?.nodes ?? []).some(
    (node: any) => node?.handle === BEST_SELLER_COLLECTION,
  );
  if (inBestSellers) {
    badges.push({
      label: 'Best Seller',
      tone: 'best-seller',
      slot: 'bottom-left',
    });
    return badges;
  }

  const publishedAt = product?.publishedAt
    ? new Date(product.publishedAt)
    : null;
  if (publishedAt && !Number.isNaN(publishedAt.getTime())) {
    const days = (Date.now() - publishedAt.getTime()) / 86_400_000;
    if (days <= NEW_ARRIVAL_DAYS) {
      badges.push({
        label: 'New Arrival',
        tone: 'new-arrival',
        slot: 'bottom-left',
      });
    }
  }

  return badges;
}

function WishlistQuickAdd({product}: {product: any}) {
  const {open} = useAside();
  const variant = product.selectedOrFirstAvailableVariant;

  if (!variant) return null;

  return (
    <AddToCartButton
      className="wishlist-quick-add"
      disabled={!variant.availableForSale}
      lines={[
        {
          merchandiseId: variant.id,
          quantity: 1,
          selectedVariant: variant,
        },
      ]}
      onClick={() => open('cart')}
      addedChildren={<AddedToBagLabel />}
    >
      {variant.availableForSale ? 'Add to bag →' : 'Sold out'}
    </AddToCartButton>
  );
}
