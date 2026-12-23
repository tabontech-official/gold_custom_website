import {Link, useRouteLoaderData} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import type {Route} from './+types/repairs';
import {AppointmentModal} from '~/components/AppointmentModal';
import {absoluteUrl, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';
import {buildFaqJsonLd} from '~/lib/faqs';
import type {SitePolicies} from '~/lib/sitePolicies';
import customJewelryStyles from '~/styles/custom-jewelry.css?url';
import {boxToggle} from '~/components/FaqAccordion';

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
        FAQS.filter((faq) => !faq.noSchema).map(({q, a}) => ({
          question: q,
          answer: a,
        })),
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

type Linked = {text: string; to: string};

/** Renders `text` with each `links[].text` phrase turned into a link. */
function WithLinks({text, links = []}: {text: string; links?: Linked[]}) {
  const parts: React.ReactNode[] = [];
  let rest = text;
  for (const link of links) {
    const at = rest.indexOf(link.text);
    if (at < 0) continue;
    parts.push(
      rest.slice(0, at),
      <Link key={link.to + link.text} to={link.to}>
        {link.text}
      </Link>,
    );
    rest = rest.slice(at + link.text.length);
  }
  parts.push(rest);
  return <>{parts}</>;
}

/**
 * Services only: no turnaround times and no prices. Every repair is quoted
 * after inspection, and a promise we cannot keep is worse than none. The page
 * and its Service markup both read this list (the markup takes the plain
 * text; `links` only marks phrases to link on the page).
 */
const SERVICES: {title: string; body: string; links?: Linked[]}[] = [
  {
    title: 'Ring repair & resizing',
    body: "We size rings up or down, retip worn prongs, replace thin or cracked bands and solder wedding sets together so they sit straight. Bring the ring in and we'll measure your finger at the counter, or tell us the size you need when you mail it in (our ring size guide shows how to measure at home). We work on 10K, 14K and 18K gold, including rings bought somewhere else. Need a new ring instead? See our gold rings.",
    links: [
      {text: 'ring size guide', to: '/blogs/how-to-find-your-ring-size-at-home'},
      {text: 'gold rings', to: '/collections/rings'},
    ],
  },
  {
    title: 'Gold chain repair',
    body: "Broken chain, a link that came apart or a clasp that won't close? We repair Cuban, Franco, rope and other link chains, replace clasps, lengthen chains and laser-weld breaks so the repair is hard to spot. Bring the pieces in, even if a link is missing. Looking for a new chain? Browse gold chains.",
    links: [{text: 'gold chains', to: '/collections/chains'}],
  },
  {
    title: 'Bracelet repair',
    body: "A tennis bracelet with a loose stone, a bangle that's bent, or a link bracelet with a broken link or clasp? We fix all of them, replace clasps and resize bracelets so they fit your wrist. Bring the bracelet in or mail it with a note of the fit you want. Shopping for a new one? See our gold bracelets and tennis bracelets.",
    links: [
      {text: 'gold bracelets', to: '/collections/bracelets'},
      {text: 'tennis bracelets', to: '/collections/tennis-bracelets'},
    ],
  },
  {
    title: 'Diamond & stone setting',
    body: 'We tighten loose stones, replace lost ones and repair pavé and bezel settings. Every piece is photographed and its stones are plotted when you drop it off, and stones never leave our shop. Want a new diamond piece instead? See our diamond jewelry.',
    links: [{text: 'diamond jewelry', to: '/collections/diamond'}],
  },
  {
    title: 'Earring & pendant repair',
    body: "We replace earring posts and backs, fix hoop hinges that won't close, and repair or replace pendant bails so the pendant hangs right on your chain. Nameplates with a broken letter or loose link can be fixed too. Browse our gold earrings and gold pendants.",
    links: [
      {text: 'gold earrings', to: '/collections/earrings'},
      {text: 'gold pendants', to: '/collections/pendants'},
    ],
  },
  {
    title: 'Polishing & engraving',
    body: 'We clean and polish gold to bring back its shine, remove dents and scratches, and re-plate white gold with rhodium so it looks bright again. We also engrave names, dates and short messages on rings, pendants and bracelets, a simple way to make a gift personal.',
  },
  {
    title: 'Restoration & redesign',
    body: "Have an antique or a family piece that's worn or damaged? We restore heirlooms with care, or turn old gold you no longer wear into something new, such as a pendant or a ring. Tell us your idea and see our custom gold jewelry service.",
    links: [{text: 'custom gold jewelry', to: '/custom-jewelry'}],
  },
  {
    title: 'Watch & pearl services',
    body: 'We replace watch batteries, size watch bands and replace scratched or cracked crystals. We also restring pearl necklaces and bracelets so they hang evenly and stay secure.',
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

const FAQS: {q: string; a: string; links?: Linked[]; noSchema?: boolean}[] = [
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
  /* Shown on the page only, not in the FAQPage markup. */
  {
    q: 'How long does a jewelry repair take?',
    a: 'It depends on the repair and how much work the piece needs. We look at it first and give you the timing with your free estimate, before any work starts.',
    noSchema: true,
  },
  {
    q: 'Can you fix a broken Cuban link chain?',
    a: 'Yes. We repair broken Cuban link chains and clasps and can laser-weld the break. Bring every piece you have. Our Cuban link chains guide has care tips to keep it from happening again.',
    links: [{text: 'Cuban link chains guide', to: '/blogs/cuban-link-chains-guide'}],
    noSchema: true,
  },
  {
    q: 'Can I mail my jewelry for repair?',
    a: "Yes. Ship it insured to our showroom at 550 S Hill St #660, Los Angeles, CA 90013 with your name, phone number and what you'd like fixed. We'll send a quote before any work starts, and we ship it back insured, free on repairs over $250.",
    noSchema: true,
  },
  {
    q: 'Do you clean and polish jewelry?',
    a: 'Yes. We clean, polish and remove dents, and can re-plate white gold with rhodium. Want something new made from an old piece? See custom gold jewelry.',
    links: [{text: 'custom gold jewelry', to: '/custom-jewelry'}],
    noSchema: true,
  },
];

export default function Repairs() {
  const root = useRouteLoaderData<any>('root');
  const policies = root?.sitePolicies as SitePolicies | undefined;
  return (
    <main className="svc-page svc-aligned">
      <section className="showroom-hero" aria-labelledby="repairs-title">
        <div className="showroom-hero-grid">
          <div className="showroom-hero-copy">
            <h1 id="repairs-title" className="showroom-title">
              Jewelry Repair{' '}
              <br />
              in Downtown{' '}
              <br />
              Los Angeles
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

      <section className="section-inner svc-section custom-copy">
        <div className="svc-section-head">
          <p className="svc-kicker">What we repair</p>
          <h2>Our jewelry repair services.</h2>
        </div>
        <div className="svc-grid repair-services">
          {SERVICES.map((service) => (
            <article className="svc-card" key={service.title}>
              <h3>{service.title}</h3>
              <p>
                <WithLinks text={service.body} links={service.links} />
              </p>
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
          <p className="svc-kicker">Questions</p>
          <h2>Jewelry repair questions, answered.</h2>
        </div>
        <div className="svc-faq">
          {FAQS.map((faq) => (
            <details className="svc-faq-item" key={faq.q} {...boxToggle}>
              <summary>{faq.q}</summary>
              <p>
                <WithLinks text={faq.a} links={faq.links} />
              </p>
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
