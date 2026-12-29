const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PAGE_SLUG_REGEX = /^(?:team\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function isValidSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= 160 && SLUG_REGEX.test(slug);
}

export function isValidPageSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= 160 && PAGE_SLUG_REGEX.test(slug);
}
