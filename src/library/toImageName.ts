/**
 * Turns a project title into the image file prefix the site uses, for example
 * "Lucys Farm Barns" becomes "Lucys-Farm-Barns".
 */
export function toImageName(title: string): string {
  return title.replace(/ /g, '-');
}
