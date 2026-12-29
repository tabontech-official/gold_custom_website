/** Preserve merchant alt text; fill empty image descriptions per product/view. */
export function productImageAlt(
  title: string,
  position = 1,
  ...existing: Array<string | null | undefined>
): string {
  const authored = existing.find(
    (value) => typeof value === 'string' && value.trim(),
  );
  if (authored) return authored;
  return position <= 1 ? title : `${title} \u2013 view ${position}`;
}
