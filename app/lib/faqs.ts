export type Faq = {
  question: string;
  answer: string;
  /** Set by FAQs lifted out of description HTML, and by metaobject FAQs whose
   *  answer contains an <a> link, so the link renders. Otherwise omitted. */
  answerHtml?: string;
};

const SAFE_CUSTOM_SERVICE_ANSWER =
  'Yes. Gold Custom offers custom jewelry, sizing, repair and available personalization. Contact our team to confirm the options and pricing for your piece.';

/**
 * Homepage FAQs are merchant-authored in Shopify and can outlive a service
 * change. Keep custom-jewelry guidance useful without publishing unverified
 * workflow, staffing, factory or turnaround promises.
 */
function approvedHomepageFaq(faq: Faq): Faq {
  const claim = `${faq.question} ${faq.answer}`;
  const hasUnsupportedPromise =
    /\bCAD\b|3D\s+(?:render|preview)|\bdesigner(?:s)?\b|\bproduction\b|\bfactory\b|\bcraft(?:ed|ing)\b|\b(?:gemstone|stone)\s+customi[sz]ation\b|\b2\s*(?:–|-|to)\s*4\s*weeks?\b/i.test(
      claim,
    );

  return hasUnsupportedPromise
    ? {
        ...faq,
        question: 'What custom services are available?',
        answer: SAFE_CUSTOM_SERVICE_ANSWER,
      }
    : faq;
}

function normalizeHandle(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '-');
}

function matchesSection(node: any, sectionHandle: string): boolean {
  const target = normalizeHandle(sectionHandle);
  const nodeHandle = normalizeHandle(node?.handle);
  if (nodeHandle === target || nodeHandle.startsWith(`${target}-`) || nodeHandle.endsWith(`-${target}`)) {
    return true;
  }

  return (node?.fields ?? []).some((field: any) => {
    const key = normalizeHandle(field?.key);
    return (
      ['section', 'section-handle', 'collection', 'collection-handle', 'category', 'category-handle', 'handle'].includes(key) &&
      normalizeHandle(field?.value) === target
    );
  });
}

/** Converts the JSON stored in the pages_faqs metaobject into FAQ entries.
 * When a collection handle is given, only that collection's metaobject is used;
 * a generic FAQ object is intentionally never used as a category fallback.
 */
export function parseFaqs(response: any, sectionHandle?: string): Faq[] {
  const nodes = response?.metaobjects?.nodes as any[] | undefined;
  if (!Array.isArray(nodes)) return [];
  const selectedNodes = sectionHandle
    ? nodes.filter((node) => matchesSection(node, sectionHandle))
    : nodes;

  for (const rawNode of selectedNodes) {
    const node = rawNode as any;
    const fields = node?.fields as any[] | undefined;
    if (!Array.isArray(fields)) continue;
    for (const rawField of fields) {
      const field = rawField as any;
      if (typeof field?.value !== 'string') continue;
      try {
        const parsed: any = JSON.parse(field.value);
        const entries = Array.isArray(parsed)
          ? parsed
          : parsed?.faqs ?? parsed?.items ?? parsed?.questions;
        if (!Array.isArray(entries)) continue;

        const faqs = entries
          .map((faq: any) => {
            const answer = String(faq?.answer ?? faq?.a ?? faq?.content ?? '').trim();
            return {
              question: String(faq?.question ?? faq?.q ?? faq?.title ?? '').trim(),
              // Admin-authored: an answer with a link renders as HTML; the
              // plain text (tags stripped) still feeds the FAQ schema.
              answer: answer.replace(/<[^>]+>/g, ''),
              answerHtml: /<a\s/i.test(answer) ? answer : undefined,
            };
          })
          .filter((faq: Faq) => faq.question && faq.answer);
        if (faqs.length) {
          if (sectionHandle) return faqs;
          return faqs
            .map(approvedHomepageFaq)
            .filter(
              (faq, index, all) =>
                all.findIndex((item) => item.question === faq.question) === index,
            );
        }
      } catch {
        // This field is not the JSON FAQ field; keep checking the others.
      }
    }
  }
  return [];
}

/** Parses the metaobject linked directly from a collection FAQ metafield. */
export function parseFaqMetaobject(metaobject: any): Faq[] {
  return parseFaqs({metaobjects: {nodes: metaobject ? [metaobject] : []}});
}

/**
 * Parses a product's `custom.ai_faq` metafield. It is authored as schema.org
 * FAQPage JSON-LD, but tolerate the looser shapes too — the metafield is
 * populated by tooling, not a validated form.
 */
export function parseFaqMetafield(value?: string | null): Faq[] | null {
  if (!value) return null;
  try {
    const parsed: any = JSON.parse(value);
    const list =
      parsed?.mainEntity ?? (Array.isArray(parsed) ? parsed : parsed?.faqs);
    if (!Array.isArray(list)) return null;
    const faqs = list
      .map((faq: any) => ({
        question: String(faq?.name ?? faq?.question ?? faq?.q ?? '').trim(),
        answer: String(
          faq?.acceptedAnswer?.text ?? faq?.answer ?? faq?.a ?? '',
        ).trim(),
      }))
      .filter((faq: Faq) => faq.question && faq.answer);
    return faqs.length ? faqs : null;
  } catch {
    return null;
  }
}

/**
 * FAQPage JSON-LD. Only ever call this with authored FAQs — marking up
 * generated filler as Q&A is what earns a manual action.
 */
export function buildFaqJsonLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {'@type': 'Answer', text: faq.answer},
    })),
  };
}

export const FAQS_QUERY = `#graphql
  query Faqs($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    metaobjects(type: "pages_faqs", first: 100) {
      nodes {
        handle
        fields {
          key
          value
        }
      }
    }
  }
` as const;

/**
 * The Q&A in a blog article's own FAQ section.
 *
 * Ten of this blog's sixteen posts end in an "FAQ" / "Frequently Asked
 * Questions" heading followed by question sub-headings and their answers —
 * authored Q&A, which is exactly what FAQPage is for. This lifts it out so the
 * article route can mark it up, the same way `parseFaqMetafield` does for the
 * FAQs authored in metafields elsewhere.
 *
 * SCOPED TO THE FAQ SECTION, deliberately. Plenty of these posts use a
 * question as an ordinary body heading ("What Does Real Gold Actually Mean?"
 * opens a chapter, it is not a FAQ entry), so collecting every heading with a
 * question mark would markup narrative prose as Q&A. The section boundary is
 * the next same-or-higher-level heading.
 *
 * ON RICH RESULTS: Google restricted FAQ rich results to authoritative
 * government and health sites in August 2023, so this will not draw an
 * accordion in Search for a jewelry store. It is emitted for AI answer engines
 * and other schema.org consumers — see the same note in howToSchema.ts.
 */
export function extractArticleFaqs(contentHtml?: string | null): Faq[] {
  if (!contentHtml) return [];

  const headings = [
    ...contentHtml.matchAll(/<(h[2-4])[^>]*>([\s\S]*?)<\/\1>/g),
  ].map((match) => ({
    level: Number(match[1][1]),
    text: htmlToText(match[2]),
    start: match.index!,
    end: match.index! + match[0].length,
  }));

  const headingIndex = headings.findIndex((heading) =>
    /^(faq|faqs|frequently asked)/i.test(heading.text),
  );
  if (headingIndex < 0) return [];
  const sectionLevel = headings[headingIndex].level;

  const faqs: Faq[] = [];
  for (let i = headingIndex + 1; i < headings.length; i++) {
    const heading = headings[i];
    // Out of the FAQ section — anything after this belongs to another chapter.
    if (heading.level <= sectionLevel) break;
    if (!heading.text.includes('?')) continue;

    // The answer runs to the next heading of any level, or the end.
    const next = headings[i + 1];
    const answer = htmlToText(
      contentHtml.slice(heading.end, next ? next.start : undefined),
    );
    if (answer) faqs.push({question: heading.text, answer});
  }

  return faqs;
}

/** Tags out, entities decoded, whitespace collapsed. */
function htmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
