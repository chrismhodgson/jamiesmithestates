import { getCollection, type CollectionEntry } from 'astro:content';
import { parseEntryId } from './parseEntryId';
import { getProjects } from './getProjects';
import { findMissingImages } from './findMissingImages';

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
 * Returns every update post, oldest first. Throws when a post links to a project that does not exist
 * or its image is missing, so a mistake fails the build instead of showing a broken page.
 */
export async function getUpdates(): Promise<Update[]> {
  const entries = await getCollection('updates');
  const projectSlugs = new Set((await getProjects()).map((project) => project.slug));
  for (const entry of entries) {
    if (entry.data.project && !projectSlugs.has(entry.data.project)) {
      throw new Error(`Update "${entry.id}" links to project "${entry.data.project}", which does not exist. Use one of: ${[...projectSlugs].join(', ')}`);
    }
    if (findMissingImages([`blog/${entry.data.image}`]).length > 0) {
      throw new Error(`Update "${entry.id}" is missing its image static/public/custom/images/blog/${entry.data.image}`);
    }
  }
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
