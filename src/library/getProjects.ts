import { getCollection, type CollectionEntry } from 'astro:content';
import { parseEntryId } from './parseEntryId';
import { toImageName } from './toImageName';

/**
 * A project with the values the pages need, worked out once.
 */
export interface Project {
  /**
   * The content entry, for its front matter and body.
   */
  entry: CollectionEntry<'projects'>;
  /**
   * The completion date (or the expected one), from the file name.
   */
  date: Date;
  /**
   * The URL slug, from the file name.
   */
  slug: string;
  /**
   * The page URL, for example "/projects/lucys-farm-barns/".
   */
  url: string;
  /**
   * The image file prefix, for example "Lucys-Farm-Barns".
   */
  imageName: string;
}

/**
 * Returns every project, oldest first. Projects with the same date sort by file name, as in Jekyll.
 */
export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('projects');
  return entries
    .sort((first, second) => first.id.localeCompare(second.id))
    .map((entry) => {
      const { date, slug } = parseEntryId(entry.id);
      return {
        entry,
        date,
        slug,
        url: `/projects/${slug}/`,
        imageName: toImageName(entry.data.title),
      };
    });
}
