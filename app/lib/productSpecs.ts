/**
 * PDP spec helpers: the structured Weight row and the merchant's own
 * "Size & Weight" copy have to agree without either swallowing the other.
 *
 * The structured row (ProductSpecsLine in products.$handle.tsx) shows ONE fact:
 * the selected variant's gold weight, and only when it is a real number above
 * zero. The merchant section, checked against the live Storefront API
 * (987 of 4,816 products), carries Length/Width and — on 87 diamond pieces —
 * center/side stone carats, total diamond weight and stone counts. None of
 * that is printed anywhere else, so none of it may be removed. The only line
 * that would repeat the structured row is a plain gold/metal weight line, and
 * only while that row is actually rendering.
 */

export const WEIGHT_UNIT_ABBR: Record<string, string> = {
  GRAMS: 'g',
  KILOGRAMS: 'kg',
  OUNCES: 'oz',
  POUNDS: 'lb',
};

export type MerchantProductSpecs = {
  stoneOriginType?: MerchantSpecMetafield | null;
  centerStoneWeight?: MerchantSpecMetafield | null;
  totalStoneWeight?: MerchantSpecMetafield | null;
  dimensions?: MerchantSpecMetafield | null;
  certificateReport?: MerchantSpecMetafield | null;
  soldAs?: MerchantSpecMetafield | null;
};

type MerchantSpecMetafield = {value?: string | null};

export type ProductSpecRow = {label: string; value: string};

const MERCHANT_SPEC_FIELDS: Array<{
  key: keyof MerchantProductSpecs;
  label: string;
}> = [
  {key: 'stoneOriginType', label: 'Stone'},
  {key: 'centerStoneWeight', label: 'Center weight'},
  {key: 'totalStoneWeight', label: 'Total weight'},
  {key: 'dimensions', label: 'Dimensions'},
  {key: 'certificateReport', label: 'Certificate / report'},
  {key: 'soldAs', label: 'Sold as'},
];

function metafieldText(field: MerchantSpecMetafield | null | undefined) {
  const value = field?.value?.trim();
  return value || null;
}

/**
 * Builds the compact PDP specification rows from merchant-entered metafields.
 * Variant values take precedence because center and total weights can change
 * with the selected stone option. Empty fields stay absent. Product titles,
 * prices, tags, and descriptions are deliberately never used as fallbacks.
 */
export function merchantProductSpecRows(
  product: MerchantProductSpecs,
  variant?: MerchantProductSpecs | null,
): ProductSpecRow[] {
  return MERCHANT_SPEC_FIELDS.flatMap(({key, label}) => {
    const value = metafieldText(variant?.[key]) ?? metafieldText(product[key]);
    return value ? [{label, value}] : [];
  });
}

/**
 * Shopify stores "no weight entered" as 0 (often in POUNDS), so 0 is never a
 * real gold weight. Returns the display label, or null when there is nothing
 * true to show.
 */
export function variantWeightLabel(
  weight?: number | null,
  weightUnit?: string | null,
): string | null {
  if (typeof weight !== 'number' || !Number.isFinite(weight) || weight <= 0) {
    return null;
  }
  const unit = WEIGHT_UNIT_ABBR[weightUnit ?? ''] ?? weightUnit ?? '';
  return `Approx. ${weight}${unit}`;
}

const SIZE_WEIGHT_SECTION =
  /(<h[1-6][^>]*>\s*size\s*(?:&amp;|&|and)\s*weight\s*<\/h[1-6]>)([\s\S]*?)(?=<h[1-6]|$)/i;

/**
 * A line whose label is the piece's gold weight and nothing more specific:
 * "Weight:", "Approx Weight:", "Gold Weight:", "Metal Weight:". Deliberately
 * NOT "Total Diamond Weight", "Center Stone Weight", "Weight of Side Stones" —
 * those are stone facts the structured row never shows.
 */
const GOLD_WEIGHT_LABEL =
  /^(?:approx(?:imate|\.)?\s+)?(?:(?:gold|metal|item|net)\s+)?weight\s*:/i;

function lineText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Removes, from the merchant's "Size & Weight" section only, the gold-weight
 * line(s) the structured Weight row already shows. Everything else in the
 * section — dimensions, stone carats, stone counts — is kept untouched. When
 * the structured row is not rendering (no weight, or zero), nothing is removed,
 * so the copy is the only place the buyer can read it.
 *
 * If removing the line leaves the heading with no content under it, the
 * heading goes too rather than rendering an empty "Size & Weight" title.
 */
export function stripDuplicatedSpecLines(
  html: string | null | undefined,
  {weightShown}: {weightShown: boolean},
): string {
  if (!html) return '';

  return html.replace(SIZE_WEIGHT_SECTION, (whole, heading: string, body: string) => {
    // 434 products carry the heading over an empty body; never render a
    // bare "Size & Weight" title.
    if (!lineText(body)) return '';
    if (!weightShown) return whole;
    // One chunk per visual line: each ends at </p>, </li> or <br>.
    const chunks = body.split(/(?<=<\/p>|<\/li>|<br\s*\/?>)/i);
    let removed = false;
    const kept = chunks.map((chunk) => {
      if (!GOLD_WEIGHT_LABEL.test(lineText(chunk))) return chunk;
      removed = true;
      // Keep any list/container opener that happens to lead the chunk.
      const opener = chunk.match(/^\s*(?:<(?:ul|ol|div)[^>]*>\s*)*/i)?.[0] ?? '';
      return opener;
    });
    if (!removed) return whole;
    const newBody = kept.join('');
    return lineText(newBody) ? heading + newBody : '';
  });
}

export type MetalTone = 'yellow' | 'white' | 'rose' | 'two-tone' | 'tri-color';
export type SpecCell = {label: string; value: string; unit?: string};

const TONE_WORD: Record<MetalTone, string> = {
  yellow: 'Yellow',
  white: 'White',
  rose: 'Rose',
  'two-tone': 'Two-Tone',
  'tri-color': 'Tri-Color',
};

function toneIn(text: string): MetalTone | null {
  if (/\b(?:tri[\s-]?colou?r|three[\s-]?tone|3[\s-]?tone)\b/i.test(text)) return 'tri-color';
  if (/\b(?:two[\s-]?tone|2[\s-]?tone)\b/i.test(text)) return 'two-tone';
  if (/\bwhite\b/i.test(text)) return 'white';
  if (/\b(?:rose|pink)\b/i.test(text)) return 'rose';
  if (/\byellow\b/i.test(text)) return 'yellow';
  return null;
}

const sentenceCase = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase();

/**
 * Description label (lowercased, "approx" dropped) → spec grid label.
 *
 * The catalogue has two description formats, both checked against the live
 * Storefront API: "Details" + "Size & Weight" (`<strong>Length:</strong> Approx
 * 16 inches<br>`, `<p><strong>Approx Center Stone Weight: </strong>2.00ct</p>`)
 * and "Specifications" (`<li>Width: 2.7mm</li>`). Only these labels are read;
 * "Style:", "Perfect for:" and the like are marketing prose, not specs.
 *
 * Diamond labels share their names with merchantProductSpecRows so a variant
 * metafield replaces the description's value instead of repeating it.
 */
const DESCRIPTION_LABELS: Record<string, string> = {
  width: 'Width',
  'link width': 'Width',
  length: 'Length',
  size: 'Size',
  weight: 'Weight',
  'gold weight': 'Weight',
  'metal weight': 'Weight',
  'gross weight': 'Weight',
  'item weight': 'Weight',
  'center stone shape': 'Shape',
  'diamond shape': 'Shape',
  'stone shape': 'Shape',
  'center stone weight': 'Center weight',
  'total diamond weight': 'Total weight',
  'diamond weight': 'Total weight',
  'diamond quality': 'Quality',
  'total diamond count': 'Stones',
  'setting style': 'Setting',
  'chain style': 'Style',
  design: 'Style',
  clasp: 'Clasp',
  'clasp type': 'Clasp',
  closure: 'Closure',
  'closure type': 'Closure',
};

/** Labels whose value describes the metal: karat, tone and build fallbacks. */
const METAL_LABELS = new Set([
  'metal',
  'material',
  'gold type',
  'metal color',
  'construction',
]);

/** Grid order. Anything else (merchant metafields) follows in its own order. */
const CELL_ORDER = [
  'Width',
  'Length',
  'Size',
  'Weight',
  'Karat',
  'Color',
  'Build',
  'Shape',
  'Center weight',
  'Total weight',
  'Quality',
  'Stones',
  'Setting',
  'Style',
  'Clasp',
  'Closure',
];

// ponytail: three rows. The full description sits right below the buy box.
const MAX_CELLS = 9;

const UNITS: Array<[RegExp, string]> = [
  [/^(?:mm|millimet(?:er|re)s?)$/i, 'mm'],
  [/^(?:inch(?:es)?|in\.?|"|”|'')$/i, 'in'],
  [/^(?:g|grams?|gr)$/i, 'g'],
  [/^(?:ct|cts|carats?|cttw|ctw)$/i, 'ct'],
];

function decodeText(html: string) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|\u00a0/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;|&rdquo;|&ldquo;|&#8221;|&#8220;/gi, '"')
    .replace(/&#39;|&rsquo;|&#8217;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every "Label: value" line in the description, label lowercased. */
export function descriptionSpecLines(html?: string | null) {
  const lines = new Map<string, string>();
  if (!html) return lines;
  for (const raw of html.split(/<\/(?:li|p|h[1-6]|div)>|<br\s*\/?>|\n/i)) {
    const match = decodeText(raw).match(
      /^([A-Za-z][A-Za-z /&()-]{0,40}?)\s*:\s*(.+)$/,
    );
    if (!match) continue;
    const label = match[1]
      .toLowerCase()
      .replace(/^approx(?:imate|\.)?\s+/, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!lines.has(label)) lines.set(label, match[2].trim());
  }
  return lines;
}

/** "Approx 16 inches" → 16 + in. Prose ("Italian Miami Cuban style, …") → null. */
function measure(raw: string): Omit<SpecCell, 'label'> | null {
  const value = raw
    .replace(/^approx(?:imately|\.)?\s*/i, '')
    .replace(/\s+(?:total|tw|t\.w\.?)$/i, '')
    .trim();
  const numeric = value.match(/^(\d+(?:\.\d+)?)\s*([A-Za-z"”'.]*)$/);
  if (numeric) {
    const unit = UNITS.find(([pattern]) => pattern.test(numeric[2]))?.[1];
    if (unit) return {value: numeric[1], unit};
    if (!numeric[2]) return {value: numeric[1]};
  }
  if (!value || value.length > 28 || value.includes(',')) return null;
  return {value};
}

/**
 * The buy box's metal line and spec grid, for every product type: chains,
 * bracelets, rings, engagement rings, pendants, earrings. Read only from what
 * the merchant actually entered: the title, the selected options, the
 * variant's weight, the description's own spec lines and the spec metafields.
 * Anything not stated stays absent; no karat, tone or build is ever assumed.
 *
 * Precedence: the variant (options, weight, metafields) beats the product,
 * because 10K and 14K of one bracelet weigh differently; the title beats the
 * description for size; the description fills whatever is left.
 *
 * Title tone beats the option tone only for multi-tone pieces: the store's
 * two-tone chains carry a lone "Metal: 10K Yellow Gold" option, which is what
 * printed "Solid 10K Yellow Gold" on them. A description value listing
 * alternatives ("White Gold/Yellow Gold") says nothing about this piece and is
 * ignored for karat and tone.
 *
 * ponytail: regex over merchant copy; move to metafields if the description
 * formats change.
 */
export function productFacts({
  title,
  selectedOptions = [],
  weight,
  weightUnit,
  descriptionHtml,
  metafieldRows = [],
}: {
  title: string;
  selectedOptions?: {name: string; value: string}[];
  weight?: number | null;
  weightUnit?: string | null;
  descriptionHtml?: string | null;
  /** merchantProductSpecRows: replaces any description value of the same label. */
  metafieldRows?: ProductSpecRow[];
}) {
  const option = (name: RegExp) =>
    selectedOptions.find((o) => name.test(o.name))?.value?.trim() || null;
  const optionText = selectedOptions.map((o) => o.value).join(' ');

  const lines = descriptionSpecLines(descriptionHtml);
  const metalText = [...lines]
    .filter(([label, value]) => METAL_LABELS.has(label) && !value.includes('/'))
    .map(([, value]) => value)
    .join(' ');

  const karatMatch = `${optionText} ${title} ${metalText}`.match(
    /\b(\d{1,2})\s?k\b/i,
  );
  const karat = karatMatch ? `${karatMatch[1]}K` : null;

  const titleTone = toneIn(title);
  const tone =
    titleTone === 'two-tone' || titleTone === 'tri-color'
      ? titleTone
      : (toneIn(optionText) ?? titleTone ?? toneIn(metalText));

  const buildText = `${title} ${metalText}`;
  const build = /\bsemi[\s-]?solid\b/i.test(buildText)
    ? 'Semi-Solid'
    : /\bhollow\b/i.test(buildText)
      ? 'Hollow'
      : /\bsolid\b/i.test(buildText)
        ? 'Solid'
        : null;

  const lengthMatch = (option(/length/i) ?? title).match(
    /(\d+(?:\.\d+)?)\s*(?:inch(?:es)?\b|in\b|"|”)/i,
  );
  const titleLength = lengthMatch?.[1] ?? null;

  // A bare "25MM" on a pendant is its size, not a width — so only chains and
  // bracelets (they state a length) and bands count.
  const widthMatch = (option(/width/i) ?? title).match(
    /(\d+(?:\.\d+)?)\s?mm\b/i,
  );
  const titleWidth =
    widthMatch && (titleLength || /\b(?:band|ring)\b/i.test(title))
      ? widthMatch[1]
      : null;

  const grams =
    typeof weight === 'number' && Number.isFinite(weight) && weight > 0
      ? weight
      : null;

  const metal = karat
    ? `${karat} ${tone ? `${TONE_WORD[tone]} ` : ''}Gold`
    : null;

  // First value set for a label wins, so add in precedence order.
  const byLabel = new Map<string, SpecCell>();
  const put = (label: string, cell: Omit<SpecCell, 'label'> | null) => {
    if (cell && !byLabel.has(label)) byLabel.set(label, {label, ...cell});
  };

  for (const row of metafieldRows) put(row.label, {value: row.value});
  if (titleWidth) put('Width', {value: titleWidth, unit: 'mm'});
  if (titleLength) put('Length', {value: titleLength, unit: 'in'});
  if (grams) {
    put('Weight', {
      value: `≈ ${grams}`,
      unit: WEIGHT_UNIT_ABBR[weightUnit ?? ''] ?? weightUnit ?? '',
    });
  }
  if (karat) put('Karat', {value: karat});
  if (tone) put('Color', {value: sentenceCase(TONE_WORD[tone])});
  if (build) put('Build', {value: sentenceCase(build)});
  for (const [raw, value] of lines) {
    const label = DESCRIPTION_LABELS[raw];
    if (!label) continue;
    const cell = measure(value);
    put(
      label,
      label === 'Weight' && cell?.unit === 'g'
        ? {...cell, value: `≈ ${cell.value}`}
        : cell,
    );
  }

  const rank = (label: string) => {
    const index = CELL_ORDER.indexOf(label);
    return index === -1 ? CELL_ORDER.length : index;
  };
  const cells = [...byLabel.values()]
    .sort((a, b) => rank(a.label) - rank(b.label))
    .slice(0, MAX_CELLS);

  return {
    tone,
    metal,
    metalLine: [build, metal].filter(Boolean).join(' · '),
    cells,
  };
}

/** UN/CEFACT codes, the unit format schema.org's QuantitativeValue expects. */
const WEIGHT_UNIT_CODES: Record<string, string> = {
  g: 'GRM',
  kg: 'KGM',
  oz: 'ONZ',
  lb: 'LBR',
};

const SIZE_UNIT_CODES: Record<string, string> = {
  mm: 'MMT',
  in: 'INH',
  ct: 'CTM',
};

type SchemaProperty = {
  '@type': 'PropertyValue';
  name: string;
  value: string | number;
  unitCode?: string;
};

export type ProductSchemaSpecs = {
  material?: string;
  color?: string;
  weight?: {'@type': 'QuantitativeValue'; value: number; unitCode: string};
  additionalProperty?: SchemaProperty[];
};

/**
 * `material`, `color`, `weight` and the rest of the spec grid (as
 * `additionalProperty`) for Product JSON-LD, from the very facts the buy box
 * prints: Google wants structured data to match the visible page.
 * Not from metafields: 139 of 4,277 products carry material or color ones and
 * none carries a weight. Anything the page does not state stays out.
 *
 * Color is "White Gold", not "White": a bare "White" would file the piece
 * under white objects. No karat, no metal to name a color of.
 */
export function productSchemaSpecs(
  facts: Pick<ReturnType<typeof productFacts>, 'tone' | 'metal' | 'cells'>,
): ProductSchemaSpecs {
  const cell = facts.cells.find(({label}) => label === 'Weight');
  const value = Number(cell?.value.replace('≈', ''));
  const unitCode = WEIGHT_UNIT_CODES[cell?.unit ?? ''];

  const additionalProperty = facts.cells
    .filter(({label}) => label !== 'Weight' && label !== 'Color')
    .map(({label, value: text, unit}): SchemaProperty => {
      const code = SIZE_UNIT_CODES[unit ?? ''];
      return {
        '@type': 'PropertyValue',
        name: label,
        ...(code
          ? {value: Number(text), unitCode: code}
          : {value: unit ? `${text} ${unit}` : text}),
      };
    });

  return {
    ...(facts.metal && {material: facts.metal}),
    ...(facts.metal &&
      facts.tone && {color: `${TONE_WORD[facts.tone]} Gold`}),
    ...(unitCode &&
      value > 0 && {
        weight: {'@type': 'QuantitativeValue' as const, value, unitCode},
      }),
    ...(additionalProperty.length > 0 && {additionalProperty}),
  };
}

/** Only the specs every variant agrees on: all a ProductGroup may claim. */
export function sharedSchemaSpecs(
  all: ProductSchemaSpecs[],
): ProductSchemaSpecs {
  const [first = {}, ...rest] = all;
  return Object.fromEntries(
    Object.entries(first).filter(([key, value]) =>
      rest.every(
        (specs) =>
          JSON.stringify(specs[key as keyof ProductSchemaSpecs]) ===
          JSON.stringify(value),
      ),
    ),
  );
}
