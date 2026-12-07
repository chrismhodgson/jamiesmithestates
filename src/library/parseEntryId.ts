/**
 * The date and URL slug held in a content file name.
 */
export interface ParsedEntryId {
  /**
   * The date at the start of the file name, at midnight UTC.
   */
  date: Date;
  /**
   * The rest of the file name, for example "lucys-farm-barns".
   */
  slug: string;
}

/**
 * Splits a Jekyll-style file name such as "2026-03-01-lucys-farm-barns" into its date and slug.
 * Throws when the name does not start with a YYYY-MM-DD date, so a badly named file fails the build.
 */
export function parseEntryId(entryId: string): ParsedEntryId {
  const match = /^(\d{4})-(\d{2})-(\d{2})-(.+)$/.exec(entryId);
  if (!match) {
    throw new Error(`Content file "${entryId}" must be named YYYY-MM-DD-name.md`);
  }
  const [, year, month, day, slug] = match;
  return {
    date: new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))),
    slug,
  };
}
