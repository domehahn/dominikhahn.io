import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { blogCategoryKeys, projectCategoryKeys, projectStatusKeys } from '~/config/taxonomy';

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase kebab-case (a-z, 0-9, -)');

const seoSchema = z
  .object({
    title: z.string().max(70).optional(),
    description: z.string().max(170).optional(),
    noindex: z.boolean().default(false),
  })
  .default({ noindex: false });

const language = z.enum(['de', 'en']);

/** Entry ids keep the language folder ("de/my-post") so the same slug can exist per language. */
const generateId = ({ entry }: { entry: string }) => entry.replace(/\.(md|mdx)$/, '');

const blog = defineCollection({
  loader: glob({ pattern: ['**/*.{md,mdx}', '!**/_*'], base: './src/content/blog', generateId }),
  schema: ({ image }: SchemaContext) =>
    z
      .object({
        title: z.string().min(3).max(120),
        slug: slugSchema,
        description: z.string().min(20).max(200),
        excerpt: z.string().max(400).optional(),
        publishedAt: z.coerce.date(),
        updatedAt: z.coerce.date().optional(),
        author: z.string().default('Dominik Hahn'),
        category: z.enum(blogCategoryKeys),
        tags: z.array(z.string().min(1)).default([]),
        series: z.string().optional(),
        seriesOrder: z.number().int().positive().optional(),
        relatedProjects: z.array(slugSchema).default([]),
        /** Required on purpose: every entry states explicitly whether it is publishable. */
        draft: z.boolean(),
        featured: z.boolean().default(false),
        coverImage: image().optional(),
        coverImageAlt: z.string().optional(),
        canonicalUrl: z.url().optional(),
        language,
        /** Shared key linking translations of the same article across languages. */
        translationKey: z.string().optional(),
        seo: seoSchema,
      })
      .refine((d) => !d.coverImage || (d.coverImageAlt && d.coverImageAlt.length > 0), {
        message: 'coverImageAlt is required when coverImage is set',
        path: ['coverImageAlt'],
      })
      .refine((d) => !d.series || d.seriesOrder !== undefined, {
        message: 'seriesOrder is required when series is set',
        path: ['seriesOrder'],
      })
      .refine((d) => !d.updatedAt || d.updatedAt >= d.publishedAt, {
        message: 'updatedAt must not be before publishedAt',
        path: ['updatedAt'],
      }),
});

const projects = defineCollection({
  loader: glob({ pattern: ['**/*.{md,mdx}', '!**/_*'], base: './src/content/projects', generateId }),
  schema: ({ image }: SchemaContext) =>
    z
      .object({
        title: z.string().min(2).max(80),
        slug: slugSchema,
        subtitle: z.string().max(140).optional(),
        description: z.string().min(20).max(200),
        summary: z.string().max(600).optional(),
        status: z.enum(projectStatusKeys),
        /** `private` entries are never rendered — keep confidential details out of the repository anyway. */
        visibility: z.enum(['public', 'private']).default('public'),
        featured: z.boolean().default(false),
        /** Sort weight on overview pages (lower first). */
        order: z.number().int().default(100),
        category: z.enum(projectCategoryKeys),
        technologies: z.array(z.string().min(1)).default([]),
        /** Short, verified key points shown in overview/spotlight cards. */
        highlights: z.array(z.object({ title: z.string(), text: z.string().optional() })).default([]),
        logo: image().optional(),
        logoAlt: z.string().optional(),
        coverImage: image().optional(),
        coverImageAlt: z.string().optional(),
        gallery: z.array(z.object({ src: image(), alt: z.string().min(3), caption: z.string().optional() })).default([]),
        websiteUrl: z.url().optional(),
        repositoryUrl: z.url().optional(),
        documentationUrl: z.url().optional(),
        startDate: z.coerce.date().optional(),
        lastUpdated: z.coerce.date().optional(),
        version: z.string().optional(),
        relatedArticles: z.array(slugSchema).default([]),
        /** Products with their own corporate identity (e.g. SQUORA) are shown without DH branding. */
        independentBrand: z.boolean().default(false),
        draft: z.boolean(),
        language,
        translationKey: z.string().optional(),
        seo: seoSchema,
      })
      .refine((d) => !d.logo || (d.logoAlt && d.logoAlt.length > 0), {
        message: 'logoAlt is required when logo is set',
        path: ['logoAlt'],
      })
      .refine((d) => !d.coverImage || (d.coverImageAlt && d.coverImageAlt.length > 0), {
        message: 'coverImageAlt is required when coverImage is set',
        path: ['coverImageAlt'],
      }),
});

export const collections = { blog, projects };
