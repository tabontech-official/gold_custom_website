import type {Faq} from '~/lib/faqs';

// The summary already toggles natively; this makes the rest of the box (the
// answer and padding) toggle too, except links and text being selected.
function toggleFromBox(event: React.MouseEvent<HTMLDetailsElement>) {
  const target = event.target as HTMLElement;
  const selection = window.getSelection();
  const selecting =
    !!selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode);
  if (target.closest('summary, a') || selecting) return;
  event.currentTarget.open = !event.currentTarget.open;
}

/** Spread on any accordion <details>: the whole box toggles, and fast repeat
 *  clicks don't select a word (which read as lag and blocked the toggle); a
 *  drag-select still works. The slide itself is CSS (app.css). */
export const boxToggle = {
  onClick: toggleFromBox,
  onMouseDown: (event: React.MouseEvent<HTMLDetailsElement>) => {
    if (event.detail > 1) event.preventDefault();
  },
};

export function FaqAccordion({
  faqs,
  showHeading = true,
}: {
  faqs: Faq[];
  /**
   * The FAQ page prints its own H1, so a second "FAQs" heading directly under
   * it read as a duplicate — and its own block plus the section's top padding
   * left a band of empty space above the first question. Off there, on
   * everywhere else, where the accordion is one section among many and needs
   * naming.
   */
  showHeading?: boolean;
}) {
  if (!faqs.length) return null;

  return (
    <section
      className={`home-section homepage-faq-section${showHeading ? '' : ' is-headless'}`}
      // With no visible heading there is no element to point at, so the region
      // carries its own name rather than an aria-labelledby pointing at nothing.
      {...(showHeading
        ? {'aria-labelledby': 'homepage-faq-title'}
        : {'aria-label': 'Frequently asked questions'})}
    >
      <div className="section-inner">
        {showHeading && (
          <div className="editorial-heading">
            <h2 id="homepage-faq-title" className="editorial-title">
              FAQs
            </h2>
          </div>
        )}
        <div className="homepage-faq-panel">
          <div className="homepage-faq-list">
            {faqs.map((faq) => (
              <details
                className="homepage-faq-item"
                key={faq.question}
                {...boxToggle}
              >
                <summary>{faq.question}</summary>
                {faq.answerHtml ? (
                  <div
                    className="homepage-faq-answer"
                    dangerouslySetInnerHTML={{__html: faq.answerHtml}}
                  />
                ) : (
                  <p>{faq.answer}</p>
                )}
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
