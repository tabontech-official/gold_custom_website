import {CacheCustom, type WithCache} from '@shopify/hydrogen';

/**
 * Width and height for the images inside article HTML.
 *
 * Shopify's editor writes `<img>` with no dimensions, so each one starts at
 * zero height and shoves the text down when it lands (Search Console: CLS 0.14
 * on the group led by a blog article). The shapes run from 2:3 to 16:9, so no
 * single CSS ratio fits, and the API does not return their sizes. The file
 * header does: 32 bytes of it, once per image per cache period.
 */
const HEADER_BYTES = 32;
const DAY = 24 * 60 * 60;

type Size = {width: number; height: number};

/** Pixel size from the first 32 bytes of a WebP or PNG, else null. */
export function imageSize(bytes: Uint8Array): Size | null {
  if (bytes.length < HEADER_BYTES) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = (at: number) =>
    String.fromCharCode(...bytes.subarray(at, at + 4));
  let width = 0;
  let height = 0;

  if (text(0) === '\x89PNG') {
    width = view.getUint32(16);
    height = view.getUint32(20);
  } else if (text(0) === 'RIFF' && text(8) === 'WEBP') {
    const kind = text(12);
    if (kind === 'VP8 ') {
      width = view.getUint16(26, true) & 0x3fff;
      height = view.getUint16(28, true) & 0x3fff;
    } else if (kind === 'VP8L') {
      const bits = view.getUint32(21, true);
      width = (bits & 0x3fff) + 1;
      height = ((bits >>> 14) & 0x3fff) + 1;
    } else if (kind === 'VP8X') {
      width = (view.getUint32(24, true) & 0xffffff) + 1;
      height = (view.getUint32(26, true) >>> 8) + 1;
    }
  }
  return width && height ? {width, height} : null;
}

const IMG = /<img\b[^>]*>/gi;
const SRC = /\ssrc=["']((?:https:)?\/\/cdn\.shopify\.com\/[^"']+)["']/i;

/**
 * The same HTML with `width`/`height` on every Shopify-hosted image. CSS still
 * decides how big it is drawn; the attributes only give the browser the shape.
 * An image that cannot be measured is left exactly as it was.
 */
export async function sizeArticleImages(
  html: string,
  measure: (url: string) => Promise<Size | null>,
): Promise<string> {
  const sizes = new Map<string, Size | null>();
  const source = (tag: string) =>
    /\s(?:width|height)=/i.test(tag) ? undefined : SRC.exec(tag)?.[1];

  await Promise.all(
    [...new Set((html.match(IMG) ?? []).map(source))].map(async (src) => {
      if (!src) return;
      const url = src.replace(/^\/\//, 'https://').replace(/&amp;/g, '&');
      sizes.set(src, await measure(url).catch(() => null));
    }),
  );

  return html.replace(IMG, (tag) => {
    const size = sizes.get(source(tag) ?? '');
    return size
      ? `<img width="${size.width}" height="${size.height}"${tag.slice(4)}`
      : tag;
  });
}

/** Measures one CDN image. Cached for a month: the URL carries its version. */
export function cdnImageMeasurer(withCache: WithCache) {
  return (url: string) =>
    withCache.run<Size | null>(
      {
        cacheKey: ['article-image-size', url],
        cacheStrategy: CacheCustom({
          mode: 'public',
          maxAge: 30 * DAY,
          staleWhileRevalidate: 30 * DAY,
        }),
        shouldCacheResult: (size) => size !== null,
      },
      async () => {
        // WebP, so a JPEG source arrives in a format with its size up front.
        const response = await fetch(
          `${url}${url.includes('?') ? '&' : '?'}format=webp`,
          {
            headers: {
              Accept: 'image/webp',
              Range: `bytes=0-${HEADER_BYTES - 1}`,
            },
            // Never hold the article up for a slow image.
            signal: AbortSignal.timeout(1500),
          },
        );
        // Anything but a partial answer is the whole file: don't download it.
        if (response.status !== 206) {
          await response.body?.cancel();
          return null;
        }
        return imageSize(new Uint8Array(await response.arrayBuffer()));
      },
    );
}
