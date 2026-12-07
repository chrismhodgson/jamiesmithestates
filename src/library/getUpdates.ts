import { getCollection, type CollectionEntry } from 'astro:content';
import { parseEntryId } from './parseEntryId';

/**
 * An update post with the values the pages need, worked out once.
 */
export interface Update {
  /**
   * The content entry, for its front matter and body.
   */
  entry: CollectionEntry<'updates'>;
  /**
   * The post date, from the file name.
   */
  date: Date;
  /**
   * The URL slug, from the file name, with its case kept.
   */
  slug: string;
  /**
   * The page URL in the Jekyll format, for example "/2025/10/04/Lucys-Farm-Barns/".
   */
  url: string;
}

/**
 * Returns every update post, oldest first.
 */
export async function getUpdates(): Promise<Update[]> {
  const entries = await getCollection('updates');
  return entries
    .sort((first, second) => first.id.localeCompare(second.id))
    .map((entry) => {
      const { date, slug } = parseEntryId(entry.id);
      const [year, month, day] = entry.id.split('-');
      return {
        entry,
        date,
        slug,
        url: `/${year}/${month}/${day}/${slug}/`,
      };
    });
}
