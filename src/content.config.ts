import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guide = defineCollection({
  loader: glob({ base: './src/content/guide', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    // عنوان أقصر لوسم <title> في نتائج البحث (حتى ~52 حرفاً). الـH1 يبقى title.
    seoTitle: z.string().optional(),
    description: z.string(),
    keyword: z.string(),
    category: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tool: z.string().optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
  }),
});

export const collections = { guide };
