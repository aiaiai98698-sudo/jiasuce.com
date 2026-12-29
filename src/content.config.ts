import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pillars = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pillars' }),
  schema: z.object({}).passthrough(),
});

const topicsDeep = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/topics-deep' }),
  schema: z.object({}).passthrough(),
});

const articlesDeep = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles-deep' }),
  schema: z.object({}).passthrough(),
});

const clientsDeep = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/clients-deep' }),
  schema: z.object({}).passthrough(),
});

export const collections = { pillars, topicsDeep, articlesDeep, clientsDeep };
