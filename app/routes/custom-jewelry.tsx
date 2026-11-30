import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import type {Route} from './+types/custom-jewelry';
import {CustomDesignBuilder} from '~/components/CustomDesignBuilder';
import {JewelerStudio} from '~/components/JewelerStudio';
import {PHONE, SITE, absoluteUrl, pageSeo, rootDataFrom, siteOrigin} from '~/lib/seo';
import customDesignStyles from '~/styles/custom-design.css?url';
import customJewelryStyles from '~/styles/custom-jewelry.css?url';

/* Same chrome as /showroom: Anton for the hero headline only, plus the one
   rule this page adds (a photo in the slot the showroom gives its tour). */
export const links: Route.LinksFunction = () => [
  {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous'},
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Anton&display=swap',
  },
  {rel: 'stylesheet', href: customJewelryStyles},
  // The request form under the closing band.
  {rel: 'stylesheet', href: customDesignStyles},
];

export const meta: Route.MetaFunction = ({matches}) =>
  pageSeo({
    title: 'Custom Gold Jewelry in Los Angeles | Gold Custom',
    preserveBrandSuffix: true,
    description: `Request custom gold jewelry from ${SITE.name}. Choose available metals, stones and personalization, then contact our Los Angeles team for a consultation and quote.`,
    url: absoluteUrl(siteOrigin(rootDataFrom(matches)), '/custom-jewelry'),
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
    body: 'The consultation and quote are free. Solid 10K, 14K or 18K gold, never plated.',
  },
];

/**
 * Laid out like /showroom: black hero panel with the photo beside it, a fact
 * strip, three steps, and the closing band. "Start your design" opens the
 * Jeweler Studio design tool fullscreen over the page.
 */
export default function CustomJewelry() {
  const [started, setStarted] = useState(false);
  const start = () => setStarted(true);

  /* The closing band's request form: opened on demand, then scrolled to. */
  const [formOpen, setFormOpen] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const openForm = () => {
    if (formOpen) formRef.current?.scrollIntoView({behavior: 'smooth'});
    else setFormOpen(true);
  };
  useEffect(() => {
    if (formOpen) formRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [formOpen]);

  return (
    <main className="svc-page">
      {started && <JewelerStudio />}

      <section className="showroom-hero" aria-labelledby="custom-title">
        <div className="showroom-hero-grid">
          <div className="showroom-hero-copy">
            <h1 id="custom-title" className="showroom-title">
              Custom gold.
              <br />
              Your design.
              <br />
              Made for you.
            </h1>
            <p className="showroom-lede">
              Tell us the piece, metal, stones and personalization you want.
              Our team will review the request and contact you to confirm
              available options and provide a quote.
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
          <li>10K · 14K · 18K solid gold</li>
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

      <section className="svc-band">
        <div className="section-inner">
          <h2>Have an idea? Start here.</h2>
          <p>
            Send us the details with the request form, or come to the Hill
            Street showroom with a photo and talk it through in person.
          </p>
          <div className="svc-actions">
            <button
              type="button"
              className="btn btn-primary svc-cta"
              onClick={openForm}
              aria-expanded={formOpen}
              aria-controls="custom-request-form"
            >
              Use the request form
            </button>
            <Link className="btn svc-cta svc-cta-ghost" to="/showroom">
              Visit the showroom
            </Link>
          </div>
        </div>
      </section>

      {formOpen && (
        <div
          id="custom-request-form"
          className="custom-request-form"
          ref={formRef}
        >
          <CustomDesignBuilder />
        </div>
      )}
    </main>
  );
}
