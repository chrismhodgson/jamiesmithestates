import { getCollection, type CollectionEntry } from 'astro:content';
import { parseEntryId } from './parseEntryId';
import { toImageName } from './toImageName';
import { findMissingImages } from './findMissingImages';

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
 * Throws when a project is missing its banner, listing tile or one of its gallery images,
 * so a mistake fails the build instead of showing a broken page.
 */
const assertImagesExist = (project: Project) => {
  const galleryImages = Array.from({ length: project.entry.data.images ?? 0 }, (_, index) => `projects/${project.imageName}-${index + 1}.jpg`);
  const missingImages = findMissingImages([
    `projects/${project.imageName}-single.jpg`,
    `projects/${project.imageName}-listing.jpg`,
    ...galleryImages,
  ]);
  if (missingImages.length > 0) {
    throw new Error(`Project "${project.entry.id}" is missing these images in static/public/custom/images: ${missingImages.join(', ')}`);
  }
};

/**
 * Returns every project, oldest first. Projects with the same date sort by file name, as in Jekyll.
 */
export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('projects');
  return entries
    .sort((first, second) => first.id.localeCompare(second.id))
    .map((entry) => {
      const { date, slug } = parseEntryId(entry.id);
      const project = {
        entry,
        date,
        slug,
        url: `/projects/${slug}/`,
        imageName: toImageName(entry.data.title),
      };
      assertImagesExist(project);
      return project;
    });
}
