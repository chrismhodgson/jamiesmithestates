import type { APIContext } from 'astro';
import { getUpdates } from '../library/getUpdates';
import { escapeXml } from '../library/escapeXml';

/**
 * Builds the Atom feed of update posts, newest first, at /atom.xml.
 */
export async function GET(context: APIContext): Promise<Response> {
  const siteUrl = String(context.site).replace(/\/$/, '');
  const updatesNewestFirst = (await getUpdates()).reverse();
  const entries = updatesNewestFirst.map((update) => `
  <entry>
    <title>${escapeXml(update.entry.data.title)}</title>
    <link href="${siteUrl}${update.url}"/>
    <updated>${update.date.toISOString()}</updated>
    <id>${siteUrl}${update.url}</id>
    <content type="html">${escapeXml(update.entry.rendered?.html ?? '')}</content>
  </entry>`);
  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Jamie Smith Estates</title>
  <link href="${siteUrl}/atom.xml" rel="self"/>
  <link href="${siteUrl}/"/>
  <updated>${new Date().toISOString()}</updated>
  <id>${siteUrl}/</id>
  <author>
    <name>Jamie Smith Estates</name>
  </author>${entries.join('')}
</feed>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
