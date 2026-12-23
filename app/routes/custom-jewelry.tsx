import {useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import type {Route} from './+types/custom-jewelry';
import {AppointmentModal} from '~/components/AppointmentModal';
import {JewelerStudio} from '~/components/JewelerStudio';
import {PHONE, absoluteUrl, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';
import {buildFaqJsonLd} from '~/lib/faqs';
import {RING_SIZE_GUIDE_URL} from '~/lib/ringSizes';
import customJewelryStyles from '~/styles/custom-jewelry.css?url';
import {boxToggle} from '~/components/FaqAccordion';

/* Same chrome as /showroom: Anton for the hero headline only, plus the one
   rule this page adds (a photo in the slot the showroom gives its tour). */
export const links: Route.LinksFunction = () => [
  {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous'},
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Anton&display=swap',
  },
  {rel: 'stylesheet', href: customJewelryStyles},
];

export const meta: Route.MetaFunction = ({matches}) =>
  pageSeo({
    title: 'Custom Gold Jewelry in Los Angeles | 10K & 14K',
    titleTemplate: '%s',
    description:
      'Design custom gold jewelry with our Los Angeles Jewelry District team: pendants, rings, chains and name pieces in real 10K or 14K gold. Free quote.',
    url: absoluteUrl(siteOrigin(rootDataFrom(matches)), '/custom-jewelry'),
    jsonLd: buildFaqJsonLd(FAQS.map(({q, a}) => ({question: q, answer: a}))),
  });

/* Hero photograph, from the store's Shopify Files. Dimensions are the
   original's — Hydrogen's <Image> needs them to reserve the box and to
   build the srcSet, and the CDN serves the resized copies. */
const HERO_IMAGE = {
  url: 'https://cdn.shopify.com/s/files/1/0806/9568/9464/files/custom-gold-jewelry-crafting-process_webp.png?v=1783324139',
  width: 2528,
  height: 1696,
  altText: 'A custom gold ring being crafted at the bench',
};

const STEPS = [
  {
    title: 'Design it',
    body: 'Choose the piece, metal, stones and personalization in the design tool, or bring a reference photo.',
  },
  {
    title: 'We review it',
    body: 'Our Los Angeles team looks over the request and contacts you to confirm the options available for your piece.',
  },
  {
    title: 'Get your quote',
    body: 'The consultation and quote are free. Real 10K or 14K gold, never plated.',
  },
];

const EMAIL = 'mr10k@goldcustom.com';

/* An answer may carry one link: `link.text` is the phrase in `a` that
   becomes it. The plain `a` also feeds the FAQPage markup. */
const FAQS: {q: string; a: string; link?: {text: string; to: string}}[] = [
  {
    q: 'How much does custom gold jewelry cost?',
    a: "It depends on the gold weight, the karat and the stones. Send us your idea and we'll give you a free quote before anything is made.",
  },
  {
    q: 'How long does a custom piece take?',
    a: "It depends on the design and the stones. We'll give you a timeline with your quote, before anything is made.",
  },
  {
    q: 'Is custom jewelry real gold?',
    a: 'Yes. Every custom piece is made in real 10K or 14K gold, never plated, and made in the USA.',
  },
  {
    q: 'Can I send a photo of a piece I like?',
    a: "Yes. Upload a photo or screenshot when you start your design, or bring it to our showroom. We'll tell you what's possible and quote it.",
    link: {text: 'our showroom', to: '/showroom'},
  },
  {
    q: 'Can I see my design before it\'s made?',
    a: 'We go over every detail with you, from the gold to the stones and the text, and confirm it before we start making your piece.',
  },
  {
    q: 'Do I need to pay up front?',
    a: "We'll explain the payment steps with your quote. Financing is available through third-party providers, subject to approval.",
  },
  {
    q: 'Can I return a custom piece?',
    a: "Custom pieces are made to order just for you, so we'll go over the return terms with your quote. Every piece includes a manufacturing warranty.",
  },
  {
    q: 'How do I care for custom gold jewelry?',
    a: "Wipe it with a soft cloth, wash it now and then in warm water with a little mild soap, and dry it well. Take it off before swimming, cleaning with chemicals or the gym, and store each piece apart so it doesn't scratch. We can also clean and repair pieces at our repairs counter.",
    link: {text: 'repairs counter', to: '/repairs'},
  },
  {
    q: 'What should I look for when ordering custom jewelry online?',
    a: 'Check that the jeweler states the karat (10K or 14K, not plated), gives you a written quote, shows you real photos of past work and has a place you can visit. We do all four, from our showroom in the LA Jewelry District.',
    link: {text: 'our showroom', to: '/showroom'},
  },
];

function FaqAnswer({a, link}: (typeof FAQS)[number]) {
  if (!link) return <p>{a}</p>;
  const [before, after] = a.split(link.text);
  return (
    <p>
      {before}
      <Link to={link.to}>{link.text}</Link>
      {after}
    </p>
  );
}

/**
 * Laid out like /showroom: black hero panel with the photo beside it, a fact
 * strip, three steps, and the closing band. "Start your design" swaps those
 * for the Jeweler Studio design tool, inline under the site header, with a
 * back button to return.
 */
export default function CustomJewelry() {
  const [started, setStarted] = useState(false);
  const toggle = (on: boolean) => {
    setStarted(on);
    window.scrollTo({top: 0});
  };
  const start = () => toggle(true);

  if (started) {
    return (
      <main className="svc-page custom-studio">
        <div className="section-inner">
          <button
            type="button"
            className="custom-studio-back"
            onClick={() => toggle(false)}
          >
            <span aria-hidden="true">‹</span> Back
          </button>
          <JewelerStudio />
        </div>
      </main>
    );
  }

  return (
    <main className="svc-page svc-aligned">
      <section className="showroom-hero" aria-labelledby="custom-title">
        <div className="showroom-hero-grid">
          <div className="showroom-hero-copy">
            <h1 id="custom-title" className="showroom-title">
              Custom Gold{' '}
              <br />
              Jewelry, Made in{' '}
              <br />
              Los Angeles
            </h1>
            <p className="showroom-lede">
              Tell us what you have in mind and our team in the Los Angeles
              Jewelry District will make it in real gold. Pick the piece, the
              gold, the stones and the personal details, or send us a photo of
              something you love. We review every request, call you to confirm
              the options and give you a free quote. Every piece is real 10K or
              14K gold, never plated, and made in the USA.
            </p>
            <div className="showroom-actions">
              <button
                type="button"
                className="showroom-btn showroom-btn--gold"
                onClick={start}
              >
                Start your design
              </button>
              <a className="showroom-btn showroom-btn--ghost" href={PHONE.tel}>
                Call {PHONE.display}
              </a>
            </div>
          </div>

          <div className="custom-hero-media">
            <Image
              loader={cdnLoader}
              data={HERO_IMAGE}
              sizes="(min-width: 60em) 58vw, 100vw"
              loading="eager"
            />
          </div>
        </div>

        <ul className="showroom-strip">
          <li>Real 10K &amp; 14K gold</li>
          <li>Never plated</li>
          <li>Made in USA</li>
          <li>Free consultation and quote</li>
        </ul>
      </section>

      <section className="svc-process">
        <div className="section-inner">
          <div className="svc-section-head">
            <p className="svc-kicker">How it works</p>
            <h2>From your idea to a quote.</h2>
          </div>
          <div className="svc-grid custom-grid-3">
            {STEPS.map((step) => (
              <article className="svc-card" key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-inner svc-section custom-copy">
        <div className="svc-section-head">
          <p className="svc-kicker">Custom pieces</p>
          <h2>What we can make for you</h2>
        </div>
        <div className="svc-grid custom-grid-4">
          <article className="svc-card">
            <h3>Custom gold pendants</h3>
            <p>
              Name and initial pendants, photo pendants (picture pendants with
              a diamond or Cuban-link border), religious pendants such as St.
              Jude, Virgin Mary and Santa Muerte, and one-off designs from your
              sketch. See all our{' '}
              <Link to="/collections/pendants">gold pendants</Link> for ideas.
            </p>
          </article>
          <article className="svc-card">
            <h3>Custom rings</h3>
            <p>
              Engagement rings, wedding bands, quinceañera rings, two-finger
              rings and signet rings with your initials. Start from one of{' '}
              <Link to="/collections/rings">our rings</Link> and change the
              stone or the band, or design it from scratch.
            </p>
          </article>
          <article className="svc-card">
            <h3>Custom chains and bracelets</h3>
            <p>
              The link style, width and length you want, including Cuban,
              Franco and rope styles. Browse our{' '}
              <Link to="/collections/chains">gold chains</Link> and{' '}
              <Link to="/collections/bracelets">gold bracelets</Link>.
            </p>
          </article>
          <article className="svc-card">
            <h3>Name and word pieces</h3>
            <p>
              Names, dates and short words in gold, for necklaces, pendants and
              rings.
            </p>
          </article>
        </div>
      </section>

      <section className="svc-process custom-copy">
        <div className="section-inner svc-split">
          <div>
            <p className="svc-kicker">Materials</p>
            <h2>Choose your gold and stones</h2>
          </div>
          <dl className="svc-specs">
            <div>
              <dt>Gold</dt>
              <dd>
                Real 10K or 14K gold in yellow, white or rose. 10K is harder
                and costs less; 14K has more gold and a richer color. Read{' '}
                <Link to="/blogs/blogs-news-10k-vs-14k-vs-18k-gold">
                  10K vs 14K vs 18K gold
                </Link>
                .
              </dd>
            </div>
            <div>
              <dt>Stones</dt>
              <dd>
                Diamonds or colored stones, set the way you want: a single
                stone, a halo, a cluster or a full pavé surface.
              </dd>
            </div>
            <div>
              <dt>Personal touches</dt>
              <dd>Names, initials, dates and engraving.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section-inner svc-section custom-copy">
        <div className="svc-split">
          <div>
            <p className="svc-kicker">Your quote</p>
            <h2>What to send us for a quote</h2>
          </div>
          <div>
            <ol className="custom-checklist">
              <li>
                A photo, screenshot or sketch of the idea (optional but helps
                most).
              </li>
              <li>The type of piece and roughly how big you want it.</li>
              <li>Your gold choice (10K or 14K, and the color).</li>
              <li>Any stones and any names or text.</li>
              <li>
                Your ring size or chain length, if you know it. Not sure of
                your size? Use our{' '}
                <a href={RING_SIZE_GUIDE_URL} target="_blank" rel="noreferrer">
                  ring size guide
                </a>
                .
              </li>
            </ol>
            <p className="svc-body">
              Then press Start your design, call us at {PHONE.local} or email{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </p>
            <div className="svc-actions svc-actions-tight">
              <button
                type="button"
                className="btn btn-primary svc-cta"
                onClick={start}
              >
                Start your design
              </button>
              <a className="btn svc-cta svc-cta-ghost" href={PHONE.tel}>
                Call {PHONE.local}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="svc-band">
        <div className="section-inner">
          <h2>Design it in person in the LA Jewelry District</h2>
          <p>
            Prefer to talk it through face to face? Visit our showroom at 550 S
            Hill St #660, Los Angeles, or book a time with a jewelry expert.
            Bring photos or old pieces you'd like to use as a starting point.
          </p>
          <div className="svc-actions">
            <AppointmentModal
              triggerLabel="Book a meeting with our expert"
              triggerClassName="btn btn-primary svc-cta"
            />
            <Link className="btn svc-cta svc-cta-ghost" to="/showroom">
              Visit the showroom
            </Link>
          </div>
        </div>
      </section>

      <section className="section-inner svc-section custom-copy">
        <div className="svc-section-head">
          <p className="svc-kicker">Questions</p>
          <h2>Custom gold jewelry questions, answered.</h2>
        </div>
        <div className="svc-faq">
          {FAQS.map((faq) => (
            <details className="svc-faq-item" key={faq.q} {...boxToggle}>
              <summary>{faq.q}</summary>
              <FaqAnswer {...faq} />
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
