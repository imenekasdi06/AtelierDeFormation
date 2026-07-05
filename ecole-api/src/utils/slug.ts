/**
 * Converts a string to a URL-safe slug.
 * Handles Latin characters, Arabic, and other Unicode by normalizing and removing non-slug chars.
 *
 * Examples:
 *   "Développement Web" → "developpement-web"
 *   "  Hello World  " → "hello-world"
 *   "Web--Development" → "web-development"
 */
export function generateSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars except spaces and hyphens
    .replace(/[\s_]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/-+/g, '-') // Collapse consecutive hyphens
    .replace(/^-|-$/g, ''); // Trim leading/trailing hyphens
}

/**
 * Validates that a slug matches the allowed pattern.
 * A valid slug: lowercase, alphanumeric, hyphens only, no leading/trailing hyphens.
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/**
 * Generates a unique slug by appending a numeric suffix if the base slug is taken.
 * Pass an `exists` function that returns true if the slug is already in use.
 */
export async function generateUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const baseSlug = generateSlug(base);
  let slug = baseSlug;
  let counter = 1;

  while (await exists(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
    if (counter > 999) {
      throw new Error(`Unable to generate a unique slug for base: ${base}`);
    }
  }

  return slug;
}
