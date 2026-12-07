import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Keeps the file name (for example "2026-03-01-lucys-farm-barns") as the entry id,
 * because the date and the URL slug both come from it.
 */
const fileNameAsId = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '');

/**
 * A development. One Markdown file in src/content/projects, named YYYY-MM-DD-slug.md.
 */
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects', generateId: fileNameAsId }),
  schema: z.object({
    title: z.string(),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
    completed: z.boolean().default(false),
    images: z.number().int().min(0).optional(),
    address: z.string(),
    sold_status: z.string().optional(),
  }),
});

/**
 * A news post on the Updates page. One Markdown file in src/content/updates, named YYYY-MM-DD-Title.md.
 */
const updates = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/updates', generateId: fileNameAsId }),
  schema: z.object({
    title: z.string(),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
    project: z.string().optional(),
    image: z.string(),
    strapline: z.string().optional(),
  }),
});

export const collections = { projects, updates };
