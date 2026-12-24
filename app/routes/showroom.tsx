import {useRef} from 'react';
import {Link} from 'react-router';
import type {Route} from './+types/showroom';
import {AppointmentModal} from '~/components/AppointmentModal';
import {boxToggle} from '~/components/FaqAccordion';
import {PHONE, SITE, absoluteUrl, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';

/* Condensed display face for the hero headline only. */
export const links: Route.LinksFunction = () => [
  {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous'},
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Anton&display=swap',
  },
];

export const meta: Route.MetaFunction = ({matches}) =>
  pageSeo({
    title: 'Gold Jewelry Store in the LA Jewelry District | Gold Custom',
    preserveBrandSuffix: true,
    description: `Visit the ${SITE.name} showroom at 550 S Hill St #660 in the Los Angeles Jewelry District. Try on chains, rings and custom pieces, or book a private appointment.`,
    url: absoluteUrl(siteOrigin(rootDataFrom(matches)), '/showroom'),
  });

const DIRECTIONS_URL = 'https://maps.app.goo.gl/252CwsjSZfhSae4B6';
const TOUR_URL =
  'https://www.google.com/maps/embed?pb=!4v1795779170360!6m8!1m7!1sCAoSHENJQUJJaEJYbzNpQ0Nsdld5NTVEUTYzeTdHRUM.!2m2!1d34.04772768137797!2d-118.2526079191636!3f140!4f4.212907604223233!5f0.7820865974627469';

// Add only verified Google reviews here, with their original text and date.
const GOOGLE_REVIEWS: {name: string; rating: number; date: string; text: string}[] = [];

const INSTAGRAM_URL = 'https://www.instagram.com/goldcustom_la';

/* Portrait for "Meet Mr. 10K" — a Shopify Files URL plus its real size.
   null hides the photo and the copy takes the full width. */
const JEWELER_IMAGE: {
  url: string;
  width: number;
  height: number;
  alt: string;
} | null = {
  url: '/mr-10k-jeweler.jpg',
  width: 900,
  height: 1152,
  alt: 'Mr. 10K in the Gold Custom showroom on Hill Street',
};

/* These must stay in step with `openingHoursSpecification` in app/lib/seo.ts —
   Google matches the markup against what the page says, and hours that
   disagree with the Business Profile read as a stale listing. Change both. */
const HOURS = [
  {day: 'Monday – Saturday', time: '12:00pm – 5:00pm'},
  {day: 'Sunday', time: 'Closed'},
  {day: 'Outside those hours', time: 'By appointment'},
];

const COUNTER = [
  {to: '/collections/all', title: 'Shop the collection', action: 'Browse'},
  {to: '/custom-jewelry', title: 'Custom jewelry', action: 'See the process'},
  {to: '/repairs', title: 'Repairs', action: 'Repair services'},
];

const EXPECT = [
  {
    title: 'Try the weight on',
    body: 'A 10mm Cuban link reads differently in a photo than it does on your neck. Everything in the case can come out and go on.',
  },
  {
    title: 'Loupe anything',
    body: 'Ask for the scope. We will show you the setting, the stone, the stamp and the solder joints on any piece you are considering.',
  },
  {
    title: 'Sizing on the spot',
    body: 'Ring and bracelet sizing is measured at the counter, and most sizing on pieces you buy from us is done free within 60 days.',
  },
  {
    title: 'Start a custom order',
    body: 'Bring a reference photo and discuss available metals, stones and personalization with our team. We will follow up with the options and a quote.',
  },
];

export default function Showroom() {
  const tourRef = useRef<HTMLDivElement>(null);

  /* "Visit in 360°": the tour full screen where the browser allows it
     (iPhone Safari has no element fullscreen), otherwise scroll to it. */
  const openTour = () => {
    const tour = tourRef.current;
    if (!tour) return;
    if (tour.requestFullscreen) {
      tour.requestFullscreen().catch(() =>
        tour.scrollIntoView({behavior: 'smooth', block: 'center'}),
      );
    } else {
      tour.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
  };

  return (
    <main className="svc-page">
      {/* Hero: dark copy panel left, the Google Street View tour bleeding to
          the right edge, a strip of visit facts underneath. */}
      <section className="showroom-hero" aria-labelledby="showroom-title">
        <div className="showroom-hero-grid">
          <div className="showroom-hero-copy">
            <h1 id="showroom-title" className="showroom-title">
              Gold Jewelry Store in the LA Jewelry District
            </h1>
            <p className="showroom-subtitle">Real gold. In person. Downtown LA.</p>
            <p className="showroom-lede">
              Walk the showroom from here, then come try it on. Six floors above
              Hill Street, walk in during business hours or book the room to
              yourself.
            </p>
            <div className="showroom-actions">
              <AppointmentModal
                triggerLabel="Book a private appointment"
                triggerClassName="showroom-btn showroom-btn--gold"
              />
              <button
                type="button"
                className="showroom-btn showroom-btn--ghost"
                onClick={openTour}
              >
                Visit in 360°
              </button>
            </div>
          </div>

          {/* The label sits over the tour with pointer-events: none, so drag
              and the walk arrows still reach it. */}
          <div className="showroom-tour" id="showroom-tour" ref={tourRef}>
            <iframe
              title="3D walkthrough of the Gold Custom showroom"
              src={TOUR_URL}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <span className="showroom-tour-label" aria-hidden="true">
              <span className="showroom-tour-icon">360°</span>
              Drag to walk through the showroom
            </span>
          </div>
        </div>

        <ul className="showroom-strip">
          <li>550 S Hill St #660, Los Angeles</li>
          <li>Mon–Sat 12–5 · Walk-ins welcome</li>
          <li>Financing and layaway</li>
          <li>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
            >
              @goldcustom_la on Instagram
            </a>
          </li>
        </ul>
      </section>

      <section className="section-inner svc-section">
        <div className="svc-split">
          <div>
            <p className="svc-kicker">Visit</p>
            <h2>Hours and directions.</h2>
            <dl className="svc-hours">
              {HOURS.map((row) => (
                <div key={row.day}>
                  <dt>{row.day}</dt>
                  <dd>{row.time}</dd>
                </div>
              ))}
            </dl>
            <p className="svc-body">
              We are inside the jewelry building on the corner of 6th and Hill.
              Take the elevators to the sixth floor and turn right. Metered
              street parking and several pay lots sit within a block, and
              Pershing Square station is a four-minute walk.
            </p>
            <div className="svc-actions svc-actions-tight">
              <a className="btn btn-primary svc-cta" href={PHONE.tel}>
                {PHONE.display}
              </a>
              <a
                className="btn svc-cta svc-cta-dark"
                href="mailto:mr10k@goldcustom.com"
              >
                mr10k@goldcustom.com
              </a>
            </div>
          </div>
          <div className="svc-map-wrap">
            <iframe
              className="svc-map"
              title="Gold Custom showroom at 550 S Hill Street, Los Angeles"
              src="https://www.google.com/maps?q=550%20S%20Hill%20St%20%23660%2C%20Los%20Angeles%2C%20CA%2090013&z=16&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              className="svc-map-caption"
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section className="section-inner svc-section" aria-labelledby="showroom-chains-title">
        <div className="svc-section-head">
          <h2 id="showroom-chains-title">Gold chains in the LA Jewelry District</h2>
        </div>
        <p className="svc-body">
          Most people come in for a chain. Try Cuban, Franco, rope, Monaco and Chino
          link chains on before you buy, from thin everyday widths to heavy statement
          links, in 10K and 14K gold. Feel the weight, check the clasp and the karat
          stamp under a loupe, and pick the length in the mirror. Browse{' '}
          <Link to="/collections/chains">gold chains</Link>,{' '}
          <Link to="/collections/cuban-chains">Cuban link chains</Link>,{' '}
          <Link to="/collections/franco-chains">Franco chains</Link> and{' '}
          <Link to="/collections/rope-chains">rope chains</Link> online, then come see them on.
        </p>
      </section>

      <section
        className="section-inner svc-section showroom-jeweler"
        aria-labelledby="jeweler-title"
      >
        {JEWELER_IMAGE && (
          <div className="showroom-jeweler-media">
            <img
              src={JEWELER_IMAGE.url}
              width={JEWELER_IMAGE.width}
              height={JEWELER_IMAGE.height}
              alt={JEWELER_IMAGE.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="showroom-jeweler-copy">
          <p className="showroom-jeweler-kicker">The jeweler</p>
          <h2 id="jeweler-title" className="showroom-jeweler-title">
            Meet Mr. 10K
          </h2>
          <p>
            The person you see on Instagram is the person behind the counter.
            Every piece is real solid gold, with the karat stated on every
            piece, and you can hold it in your hand at the Hill Street showroom
            before you buy.
          </p>
          <p>
            Want something that does not exist yet? Send a photo or an idea and
            get a price on a custom piece.
          </p>
          <div className="showroom-jeweler-actions">
            <Link className="showroom-btn showroom-btn--ink" to="/custom-jewelry">
              Start a custom piece
            </Link>
            <a
              className="showroom-btn showroom-btn--outline"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
            >
              DM @goldcustom_la
            </a>
          </div>
        </div>
      </section>

      <section className="svc-process">
        <div className="section-inner">
          <div className="svc-section-head">
            <p className="svc-kicker">What to expect</p>
            <h2>No pressure, no velvet rope.</h2>
          </div>
          <div className="svc-grid custom-grid-4">
            {EXPECT.map((item) => (
              <article className="svc-card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-inner svc-section">
        <div className="svc-section-head">
          <p className="svc-kicker">At the counter</p>
          <h2>Everything we do, in one room.</h2>
        </div>
        <div className="svc-nav-grid">
          {COUNTER.map((item, i) => (
            <Link className="svc-nav-card" key={item.to} to={item.to}>
              <span className="svc-nav-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="svc-nav-title">{item.title}</span>
              <span className="svc-nav-action">
                {item.action} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {GOOGLE_REVIEWS.length >= 3 && (
        <section className="section-inner svc-section" aria-labelledby="showroom-reviews-title">
          <div className="svc-section-head"><h2 id="showroom-reviews-title">What customers say</h2></div>
          <div className="svc-grid custom-grid-4">
            {GOOGLE_REVIEWS.slice(0, 6).map((review, index) => (
              <article className="svc-card" key={`${review.name}-${review.date}-${index}`}>
                <h3>{review.name}</h3>
                <p aria-label={`${review.rating} out of 5 stars`}>{'?'.repeat(review.rating)}</p>
                <p>{review.date}</p>
                <p>{review.text}</p>
              </article>
            ))}
          </div>
          <p className="svc-body"><a href={DIRECTIONS_URL} target="_blank" rel="noreferrer">Read all reviews on Google</a></p>
        </section>
      )}

      <section className="svc-band">
        <div className="section-inner">
          <h2>Come see it on.</h2>
          <p>
            Book a private appointment and we will have the pieces you are
            interested in out of the case and waiting.
          </p>
          <div className="svc-actions">
            <AppointmentModal
              triggerLabel="Book an appointment"
              triggerClassName="btn btn-primary svc-cta"
            />
            <Link className="btn svc-cta svc-cta-ghost" to="/contact">
              Contact the concierge
            </Link>
          </div>
        </div>
      </section>
      <section className="section-inner svc-section" aria-labelledby="showroom-faq-title">
        <div className="svc-section-head"><h2 id="showroom-faq-title">Showroom FAQs</h2></div>
        <div className="svc-faq">
          <details className="svc-faq-item" {...boxToggle}><summary>Where exactly is the showroom?</summary><p>Inside the jewelry building at 6th and Hill: 550 S Hill St #660, Los Angeles, CA 90013. Take the elevators to the sixth floor and turn right.</p></details>
          <details className="svc-faq-item" {...boxToggle}><summary>Where do I park?</summary><p>There&apos;s metered street parking and several pay lots within a block. Pershing Square Metro station is a four-minute walk.</p></details>
          <details className="svc-faq-item" {...boxToggle}><summary>Do I need an appointment?</summary><p>No. Walk-ins are welcome Monday to Saturday, 12 to 5. You can also book a private appointment, outside those hours too, and we&apos;ll have the pieces you want ready out of the case.</p></details>
          <details className="svc-faq-item" {...boxToggle}><summary>Can I get a ring or bracelet sized while I wait?</summary><p>We size rings and bracelets in the showroom, and sizing is free within 60 days for pieces bought here.</p></details>
          <details className="svc-faq-item" {...boxToggle}><summary>Can I order a custom piece at the showroom?</summary><p>Yes. Bring a photo or your idea and we&apos;ll talk through options and give you a quote. See <Link to="/custom-jewelry">custom gold jewelry</Link>.</p></details>
          <details className="svc-faq-item" {...boxToggle}><summary>Do you repair jewelry?</summary><p>Yes. See our <Link to="/repairs">repair services</Link>.</p></details>
          <details className="svc-faq-item" {...boxToggle}><summary>Is the jewelry real gold?</summary><p>Yes. Every piece is real 10K or 14K gold, never plated, with the karat stamped on it.</p></details>
        </div>
      </section>
    </main>
  );
}
