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
        {/* Same files as the preloads in _index.tsx. Previous banners, kept for
            rollback: /christmas-desktop.jpg and /christmas-mobile.jpg. */}
        <picture>
          <source
            media="(min-width: 48.001em)"
            srcSet="/christmas-desktop-banner2.jpg"
            width={1536}
            height={1024}
          />
          <img
            src="/christmas-mobile-banner.jpg"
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
