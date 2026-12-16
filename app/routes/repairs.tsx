import {Link, useRouteLoaderData} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import type {Route} from './+types/repairs';
import {AppointmentModal} from '~/components/AppointmentModal';
import {absoluteUrl, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';
import {buildFaqJsonLd} from '~/lib/faqs';
import type {SitePolicies} from '~/lib/sitePolicies';
import customJewelryStyles from '~/styles/custom-jewelry.css?url';

/* Same hero as /showroom and /custom-jewelry: Anton for the headline only,
   and the latter's photo slot. */
export const links: Route.LinksFunction = () => [
  {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous'},
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Anton&display=swap',
  },
  {rel: 'stylesheet', href: customJewelryStyles},
];

export const meta: Route.MetaFunction = ({matches}) => {
  const origin = siteOrigin(rootDataFrom(matches));
  const url = absoluteUrl(origin, '/repairs');
  return pageSeo({
    title: 'Jewelry Repair Los Angeles | Ring Sizing & Chain Repair',
    description:
      'Expert jewelry repair in Downtown Los Angeles: ring resizing, gold chain repair, stone setting, prong retipping, polishing and engraving. Free estimates.',
    url,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Jewelry Repair',
        serviceType: 'Jewelry repair',
        url,
        provider: {'@id': `${origin}/#localbusiness`},
        areaServed: {'@type': 'City', name: 'Los Angeles'},
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Jewelry repair services',
          itemListElement: SERVICES.map(({title, body}) => ({
            '@type': 'Offer',
            itemOffered: {'@type': 'Service', name: title, description: body},
          })),
        },
      } as any,
      buildFaqJsonLd(
        FAQS.map(({q, a}) => ({question: q, answer: a})),
      ),
    ],
  });
};

const DIRECTIONS_URL = 'https://maps.app.goo.gl/252CwsjSZfhSae4B6';

/* Hero photograph, from the store's Shopify Files. Dimensions are the
   original's — Hydrogen's <Image> needs them to reserve the box and to
   build the srcSet, and the CDN serves the resized copies. */
const HERO_IMAGE = {
  url: 'https://cdn.shopify.com/s/files/1/0806/9568/9464/files/ChatGPT_Image_Aug_18_2026_05_18_20_PM.png?v=1787055527',
  width: 1254,
  height: 1254,
  altText: 'Gold jewelry repair at the Gold Custom bench in Los Angeles',
};

/**
 * Services only: no turnaround times and no prices. Every repair is quoted
 * after inspection, and a promise we cannot keep is worse than none. The page
 * and its Service markup both read this list.
 */
const SERVICES = [
  {
    title: 'Ring repair & resizing',
    body: 'Ring sizing, prong retipping, band replacement and wedding set soldering.',
  },
  {
    title: 'Gold chain repair',
    body: 'Broken chains, Cuban links, clasps, lengthening and laser welding.',
  },
  {
    title: 'Bracelet repair',
    body: 'Tennis bracelets, bangles, broken links, clasps and resizing.',
  },
  {
    title: 'Diamond & stone setting',
    body: 'Loose stones tightened, lost stones replaced, pavé and bezel repair.',
  },
  {
    title: 'Earring & pendant repair',
    body: 'Posts, backs, hoop hinges, pendant bails and nameplates.',
  },
  {
    title: 'Polishing & engraving',
    body: 'Cleaning, polishing, dent removal, rhodium plating and engraving.',
  },
  {
    title: 'Restoration & redesign',
    body: 'Antique and heirloom restoration, or old gold made into a new piece.',
  },
  {
    title: 'Watch & pearl services',
    body: 'Watch batteries, band sizing, crystals and pearl restringing.',
  },
];

const STEPS = [
  {
    title: 'Bring it in or mail it',
    body: 'Walk in during business hours, or ship it insured to 550 S Hill St #660, Los Angeles, CA 90013.',
  },
  {
    title: 'Get a free quote',
    body: 'A jeweler inspects the piece and gives you a firm price. No work starts until you approve.',
  },
  {
    title: 'Pick it up',
    body: 'Collect it at the counter, or we ship it back insured, free on repairs over $250.',
  },
];

const FAQS = [
  {
    q: 'Where can I get jewelry repaired near me in Los Angeles?',
    a: 'At Gold Custom, 550 S Hill St #660, in the Downtown LA Jewelry District. No appointment needed.',
  },
  {
    q: 'How much does jewelry repair cost?',
    a: 'It depends on the piece, so every repair gets a free inspection and quote first.',
  },
  {
    q: 'Do you repair jewelry you did not sell?',
    a: 'Yes. We repair 10K, 14K and 18K gold wherever you bought it, including antique and inherited pieces.',
  },
  {
    q: 'Will my stones be swapped?',
    a: 'No. Every piece is photographed and its stones plotted when you drop it off.',
  },
  {
    q: 'Is the repair guaranteed?',
    a: 'Yes. Workmanship is warrantied for six months in normal wear.',
  },
];

export default function Repairs() {
  const root = useRouteLoaderData<any>('root');
  const policies = root?.sitePolicies as SitePolicies | undefined;
  return (
    <main className="svc-page">
      <section className="showroom-hero" aria-labelledby="repairs-title">
        <div className="showroom-hero-grid">
          <div className="showroom-hero-copy">
            <h1 id="repairs-title" className="showroom-title">
              Jewelry{' '}
              <br />
              repair in{' '}
              <br />
              Los Angeles.
            </h1>
            <p className="showroom-lede">
              Ring resizing, gold chain repair, stone setting, polishing and
              restoration, done on our own bench in the Downtown LA Jewelry
              District. Every estimate is free. And if a clasp or link ever
              breaks, we offer gold chain repair in-house.
            </p>
            <p className="showroom-lede">
              <strong>Showroom:</strong> 550 S Hill St #660, Los Angeles, CA
              90013
            </p>
            <div className="showroom-actions">
              <a
                className="showroom-btn showroom-btn--gold"
                href={DIRECTIONS_URL}
                target="_blank"
                rel="noreferrer"
              >
                Get directions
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
          <li>Free inspection and quote</li>
          <li>Repaired in-house</li>
          <li>Your stones never leave</li>
          <li>{policies?.warranty ?? '6-month workmanship warranty'}</li>
        </ul>
      </section>

      <section className="section-inner svc-section">
        <div className="svc-section-head">
          <p className="svc-kicker">What we repair</p>
          <h2>Our jewelry repair services.</h2>
        </div>
        <div className="svc-grid svc-grid--four">
          {SERVICES.map((service) => (
            <article className="svc-card" key={service.title}>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="svc-process">
        <div className="section-inner">
          <div className="svc-section-head">
            <p className="svc-kicker">Three steps, no surprises</p>
            <h2>How our jewelry repair works.</h2>
          </div>
          <div className="svc-grid">
            {STEPS.map((step) => (
              <article className="svc-card" key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-inner svc-section">
        <div className="svc-section-head">
          <p className="svc-kicker">Questions</p>
          <h2>Jewelry repair questions, answered.</h2>
        </div>
        <div className="svc-faq">
          {FAQS.map((faq) => (
            <details className="svc-faq-item" key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="svc-band">
        <div className="section-inner">
          <h2>Bring in the piece you stopped wearing.</h2>
          <p>
            Walk in during business hours, or book a time so a consultant is
            waiting for you.
          </p>
          <div className="svc-actions">
            <AppointmentModal
              triggerLabel="Book a meeting with a consultant"
              triggerClassName="btn btn-primary svc-cta"
            />
            <Link className="btn svc-cta svc-cta-ghost" to="/custom-jewelry">
              Beyond repair? Redesign it
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
