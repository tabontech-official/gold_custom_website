import {useEffect, useState} from 'react';
import {Link} from 'react-router';

// ponytail: hard-coded end date; change here if the sale ends earlier.
// End of 26 Dec, Los Angeles time (PST), so every visitor sees the same deadline.
const SALE_END = new Date('2026-12-27T00:00:00-08:00').getTime();

export function SaleCountdown() {
  // null on the server + first render, so hydration matches; ticks after mount.
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, SALE_END - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const s = left === null ? null : Math.floor(left / 1000);
  const parts: [string, number | null][] = [
    ['Days', s === null ? null : Math.floor(s / 86400)],
    ['Hours', s === null ? null : Math.floor(s / 3600) % 24],
    ['Minutes', s === null ? null : Math.floor(s / 60) % 60],
    ['Seconds', s === null ? null : s % 60],
  ];

  return (
    <div className="christmas-countdown" role="timer" aria-label="Sale ends in">
      <p className="christmas-countdown-title">Hurry up! Sale ends in</p>
      <div className="christmas-countdown-units">
        {parts.map(([label, n], i) => (
          <div key={label} className="christmas-countdown-unit">
            {i > 0 && <span className="christmas-countdown-sep" aria-hidden="true">:</span>}
            <span className="christmas-countdown-num">
              {n === null ? '--' : String(n).padStart(2, '0')}
            </span>
            <span className="christmas-countdown-label">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The banner's resized copies. /public files can't be resized on the fly, so
 * each width is its own file, exported from the .png of the same name.
 * Also used by /christmas, and by the preloads in _index.tsx: if those
 * disagree, the browser downloads the banner twice.
 *
 * Desktop `sizes`: the banner is cropped by its height, so it is drawn wider
 * than its half of the page (858px on a 1350px screen).
 */
export const CHRISTMAS_BANNERS = {
  mobile: {
    media: '(max-width: 48em)',
    src: '/christmas-mobile-banner-750.webp',
    srcSet:
      '/christmas-mobile-banner-750.webp 750w, /christmas-mobile-banner-1254.webp 1254w',
    sizes: '100vw',
  },
  desktop: {
    media: '(min-width: 48.001em)',
    src: '/christmas-desktop-banner2-1536.webp',
    srcSet:
      '/christmas-desktop-banner2-900.webp 900w, /christmas-desktop-banner2-1200.webp 1200w, /christmas-desktop-banner2-1536.webp 1536w',
    sizes: '64vw',
  },
};

/**
 * CHRISTMAS 2026 — TEMPORARY homepage takeover (replaces the hero).
 * Reuses the Black Friday split layout CSS (.black-friday-feature*) still in
 * app.css; the green/gold Christmas colours live in app/styles/christmas.css.
 * Revert: delete this file and its import + use in app/routes/_index.tsx.
 */
export function ChristmasFeature() {
  return (
    <section
      className="black-friday-feature christmas-feature"
      aria-labelledby="christmas-feature-title"
    >
      <div className="black-friday-feature-copy">
        <p className="black-friday-feature-brand">Gold Custom</p>
        <h2 id="christmas-feature-title" className="black-friday-feature-title">
          <span>Merry</span>
          <span>Christmas</span>
          {/* .christmas-hero-mobile = phones only, see christmas.css */}
          <span className="christmas-hero-mobile">Make Christmas Golden</span>
        </h2>
        <p className="black-friday-feature-subtitle">
          Fine Jewellery Gifts <span>2026</span>
        </p>
        
        <div className="black-friday-feature-actions">
          <Link to="/collections/engagement-rings" prefetch="intent">
            Shop Engagement Rings
          </Link>
          <Link to="/collections/chains" prefetch="intent">
            Shop Gold Chains
          </Link>
        </div>
        <p className="christmas-hero-mobile">Fine Jewelry Gifts 2026</p>
        <Link className="christmas-hero-mobile" to="/christmas" prefetch="intent">
          Shop Christmas Gifts
        </Link>
        <SaleCountdown />
      </div>
      <div className="black-friday-feature-media">
        <picture>
          <source
            media={CHRISTMAS_BANNERS.desktop.media}
            srcSet={CHRISTMAS_BANNERS.desktop.srcSet}
            sizes={CHRISTMAS_BANNERS.desktop.sizes}
            width={1536}
            height={1024}
          />
          <img
            src={CHRISTMAS_BANNERS.mobile.src}
            srcSet={CHRISTMAS_BANNERS.mobile.srcSet}
            sizes={CHRISTMAS_BANNERS.mobile.sizes}
            alt="Gold Custom Christmas jewellery"
            width={1254}
            height={1254}
            loading="eager"
            // React 18 drops camelCase fetchPriority; lowercase gets through.
            {...{fetchpriority: 'high'}}
            decoding="async"
          />
        </picture>
      </div>
    </section>
  );
}
