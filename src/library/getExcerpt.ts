/**
 * Returns the first paragraph of rendered HTML, like Jekyll's post.excerpt.
 */
export function getExcerpt(html: string): string {
  const endIndex = html.indexOf('</p>');
  return endIndex === -1 ? html : html.slice(0, endIndex + '</p>'.length);
}
