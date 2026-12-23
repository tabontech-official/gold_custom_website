import {useEffect, useRef, useState} from 'react';
import {localizeLinks, splitDescriptionByHeading} from '~/lib/description';
import {boxToggle} from '~/components/FaqAccordion';

/**
 * Shopify description HTML as a visible intro plus one collapsable panel per
 * heading. Shared by product copy (`h5`) and collection copy (`h2`); the
 * `product-*` class names are what the description styles have always hung
 * off, so both get the same type scale, bullets and chevron for free.
 */
export function DescriptionAccordions({
  html,
  headingTag,
  introLast = false,
}: {
  html?: string | null;
  headingTag: 'h2' | 'h5' | 'any';
  /** Intro copy after the panels, clamped behind "Read more" (the PDP). */
  introLast?: boolean;
}) {
  const {intro, sections} = splitDescriptionByHeading(
    localizeLinks(html || ''),
    headingTag,
  );
  if (!intro && !sections.length) return null;

  const introBlock = !intro ? null : introLast ? (
    // Keyed by the copy so another product's description starts collapsed.
    <ReadMoreIntro key={intro} html={intro} />
  ) : (
    <div
      className="product-description-intro"
      dangerouslySetInnerHTML={{__html: intro}}
    />
  );

  return (
    <div className="product-accordions">
      {!introLast && introBlock}

      {/* Heading as key: it is unique within a description across the whole
          catalogue today (429 collection sections, 0 collisions). A future
          duplicate surfaces as React's own dev warning rather than silently
          mis-reconciling, which an index key would hide. */}
      {sections.map((section) => (
        <details
          className="product-details"
          key={section.heading}
          {...boxToggle}
        >
          {/* innerHTML, not a text child: the heading still carries its source
              entities and React would escape the `&` in `Design &amp; Features`
              a second time. Tags are stripped in the splitter, and the body
              below trusts the same merchant HTML, so this widens nothing. */}
          <summary dangerouslySetInnerHTML={{__html: section.heading}} />
          <div
            className="product-details-body"
            dangerouslySetInnerHTML={{__html: section.body}}
          />
        </details>
      ))}

      {introLast && introBlock}
    </div>
  );
}

/**
 * The intro cut to a few lines with a fade, and a "Read more" that opens it.
 * The button appears only when the copy actually overflows the cut (measured
 * after hydration), so a two-line description shows no button at all.
 */
function ReadMoreIntro({html}: {html: string}) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el) setOverflows(el.scrollHeight > el.clientHeight + 1);
  }, []);

  return (
    <div className="product-read-more">
      <div
        ref={ref}
        className={`product-description-intro${open ? '' : ' is-clamped'}`}
        dangerouslySetInnerHTML={{__html: html}}
      />
      {overflows && (
        <button
          type="button"
          className="product-read-more-btn"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
