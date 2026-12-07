/**
 * Content collections.
 *
 * work: one Markdown file per work section in src/content/work/. The file name is the entry
 * id and must match a work nav id in src/config/nav.ts (mobi, valdera, client-work), which
 * also sets the order, label and brand color. The Markdown body is the description.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      /** Years shown above the title; leave `end` out for a current role */
      dates: z.object({ start: z.number().int(), end: z.number().int().optional() }).optional(),
      title: z.string(),
      role: z.string().optional(),
      link: z.object({ label: z.string(), url: z.url() }).optional(),
      tags: z
        .array(z.object({ label: z.string(), icon: z.enum(['react', 'nextjs']).optional() }))
        .default([]),
      preview: z
        .object({
          /** A flat screenshot; ProjectPreview tilts it in CSS */
          image: image(),
          /** Describes the screen itself */
          alt: z.string(),
        })
        .optional(),
    }),
});

export const collections = { work };
