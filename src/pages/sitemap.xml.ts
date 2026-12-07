import type { APIContext } from 'astro';
import { getProjects } from '../library/getProjects';
import { getUpdates } from '../library/getUpdates';

/**
 * The fixed pages listed in the sitemap, with the dates and priorities the Jekyll site used.
 */
const staticPages = [
  { path: '/', changeFrequency: 'daily', priority: '1.0' },
  { path: '/projects/', changeFrequency: 'weekly', priority: '0.9' },
  { path: '/updates/', changeFrequency: 'weekly', priority: '0.9' },
  { path: '/about/', changeFrequency: 'weekly', priority: '0.9' },
  { path: '/contact/', changeFrequency: 'weekly', priority: '0.9' },
];
const staticPagesDate = new Date(Date.UTC(2018, 6, 2));

/**
 * Builds one sitemap url element.
 */
const toUrlElement = (location: string, lastModified: Date, changeFrequency: string, priority: string) => `
  <url>
    <loc>${location}</loc>
    <lastmod>${lastModified.toISOString()}</lastmod>
    <changefreq>${changeFrequency}</changefreq>
    <priority>${priority}</priority>
  </url>`;

/**
 * Builds the XML sitemap at /sitemap.xml.
 */
export async function GET(context: APIContext): Promise<Response> {
  const siteUrl = String(context.site).replace(/\/$/, '');
  const projectElements = (await getProjects()).map((project) =>
    toUrlElement(`${siteUrl}${project.url}`, project.date, 'weekly', '0.8'));
  const updateElements = (await getUpdates()).map((update) =>
    toUrlElement(`${siteUrl}${update.url}`, update.date, 'weekly', '0.8'));
  const pageElements = staticPages.map((page) =>
    toUrlElement(`${siteUrl}${page.path}`, staticPagesDate, page.changeFrequency, page.priority));
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...projectElements, ...updateElements, ...pageElements].join('')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
