import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * The folder that holds the site images, relative to the repository root.
 */
const imagesFolder = path.join('static', 'public', 'custom', 'images');

/**
 * Returns the image paths, relative to static/public/custom/images, that do not exist.
 * The build runs from the repository root, so the paths resolve from there.
 */
export function findMissingImages(imagePaths: string[]): string[] {
  return imagePaths.filter((imagePath) => !existsSync(path.join(process.cwd(), imagesFolder, imagePath)));
}
