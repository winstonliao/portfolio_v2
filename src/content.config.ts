/**
 * Content collections.
 *
 * work: one Markdown file per work section in src/content/work/. The file name is the entry
 * id and must match a work nav id in src/config/nav.ts (mobi, valdera, client-work), which
 * also sets the order, label and brand color. The Markdown body is the description, and
 * `callout` an optional lead-in above it. Set `underConstruction: true` to show just the
 * heading and an "Under construction" note.
 *
 * about: one file, src/content/about/about.md. The Markdown body is the bio.
 *
 * education: one Markdown file per item in src/content/education/, shown in `order`. A
 * `school` item is a heading (logo and name) for the degrees and internships after it; a
 * `degree` or `internship` item's Markdown body is its description.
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
      /** Show the section heading and "Under construction" in place of the rest */
      underConstruction: z.boolean().default(false),
      title: z.string(),
      role: z.string().optional(),
      link: z.object({ label: z.string(), url: z.url() }).optional(),
      /** A short lead-in shown larger, beside a rule, above the description */
      callout: z.string().optional(),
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

const about = defineCollection({
  loader: glob({ pattern: 'about.md', base: './src/content/about' }),
  schema: ({ image }) =>
    z.object({
      /** Shown in the accent color in the greeting */
      name: z.string(),
      portrait: z.object({ image: image(), alt: z.string() }),
      /** File name of the resume PDF in src/assets/docs/ */
      resume: z.string().optional(),
    }),
});

const education = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/education' }),
  schema: ({ image }) =>
    z.discriminatedUnion('kind', [
      z.object({
        kind: z.literal('school'),
        order: z.number(),
        name: z.string(),
        /** Shown beside the name, so it's decorative; trim any transparent padding */
        logo: image().optional(),
      }),
      z.object({
        kind: z.literal('degree'),
        order: z.number(),
        dates: z.object({ start: z.number().int(), end: z.number().int().optional() }),
        /** "M.S. Mechanical Engineering" */
        title: z.string(),
        /** Italic line under the title, e.g. the depth or concentration */
        focus: z.string().optional(),
      }),
      z.object({
        kind: z.literal('internship'),
        order: z.number(),
        company: z.string(),
        /** "Summer 2019" */
        period: z.string(),
        role: z.string(),
        /** The company's site, shown under the role */
        link: z.object({ label: z.string(), url: z.url() }).optional(),
      }),
    ]),
});

export const collections = { work, about, education };
