import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

/**
 * The `journal` collection = the blog / journalism section.
 * Posts are MDX files in src/content/journal/, edited either by hand or via
 * Keystatic (see keystatic.config.tsx). Field names here MUST match the
 * frontmatter Keystatic writes.
 */
const journal = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/journal' }),
  schema: z.object({
    title: z.string(),
    publishedAt: z.coerce.date(),
    author: z.string().default('Housing Support Rides'),
    category: z.string().default('Client Story'),
    // Defaulted (not required) so an in-progress draft saved without an excerpt
    // doesn't crash the whole content sync. Keystatic still prompts for one.
    excerpt: z.string().default(''),
    /** Optional cover image path (in /public) — falls back to a placeholder. */
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
})

/**
 * The `gallery` collection = the photo albums on /gallery.
 * One YAML file per album in src/content/gallery/, edited in Keystatic
 * ("Gallery" in the sidebar) or created in bulk with `npm run gallery:add`.
 * Photos live in src/assets/img/gallery/<album>/photos/<n>/image.<ext>.
 *
 * `image()` turns the relative path Keystatic writes into a real image Astro
 * can resize and convert to WebP, the same optimization the gallery always had.
 * A path pointing at a missing file fails the build loudly, on purpose.
 *
 * Field names here MUST match the `gallery` collection in keystatic.config.tsx.
 */
const gallery = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/gallery' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string().default(''),
      photos: z
        .array(
          z.object({
            image: image(),
            // Empty is allowed so a bulk import still builds; the page then
            // falls back to "<album title>, photo N". The editor asks for it.
            alt: z.string().default(''),
            title: z.string().default(''),
            caption: z.string().default(''),
          }),
        )
        .default([]),
    }),
})

export const collections = { journal, gallery }
