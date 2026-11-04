import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Biggify content contract (README.md). The build fails on any file that breaks it, so a bad file never goes live.

const imagePath = z.string().regex(/^\/images\/[a-z0-9/_.-]+\.(jpg|jpeg|png|webp)$/, 'Images live in public/images and are referenced as /images/name.jpg');
const faq = z.object({ question: z.string().min(3), answer: z.string().min(5) });
const seo = { title: z.string().min(10).max(70), description: z.string().min(50).max(170) };
const media = { image: imagePath.optional(), imageAlt: z.string().min(3).optional() };
const photo = z.object({ photo: imagePath, alt: z.string().min(3), caption: z.string().max(60).optional() });
const requiresAlt = (d: { image?: string; imageAlt?: string }) => !d.image || Boolean(d.imageAlt);
const altMessage = { message: 'imageAlt is required when image is set', path: ['imageAlt'] };

const blog = defineCollection({
  loader: glob({ base: './content/blog', pattern: '*.md' }),
  schema: z
    .object({ ...seo, ...media, date: z.coerce.date(), updatedAt: z.coerce.date().optional(), category: z.string().optional(), author: z.string().optional(), faqs: z.array(faq).default([]), draft: z.boolean().default(false) })
    .refine(requiresAlt, altMessage),
});

const landing = {
  ...seo,
  ...media,
  name: z.string().min(2).max(60),
  navLabel: z.string().max(40).optional(),
  heading: z.string().min(3).max(90),
  kicker: z.string().max(60).optional(),
  summary: z.string().min(20).max(200),
  order: z.number().int().default(100),
  updatedAt: z.coerce.date().optional(),
  faqs: z.array(faq).default([]),
  gallery: z.array(photo).default([]),
  draft: z.boolean().default(false),
  inNav: z.boolean().default(true),
};

const services = defineCollection({
  loader: glob({ base: './content/services', pattern: '*.md' }),
  schema: z
    .object({
      ...landing,
      // Which branch of the power-path drawing this page lights up. Pages without job photos lead with the drawing.
      diagram: z.enum(['panel', 'service', 'generator', 'ev', 'circuits']),
      heroMode: z.enum(['photo', 'diagram']).default('photo'),
      highlights: z.array(z.object({ title: z.string().min(2).max(40), text: z.string().min(10).max(160) })).max(4).default([]),
      // Not shown on the site: what real photos this page still needs (the owner asks the client for them).
      photosWanted: z.string().optional(),
    })
    .refine(requiresAlt, altMessage),
});

const locations = defineCollection({
  loader: glob({ base: './content/locations', pattern: '*.md' }),
  schema: z
    .object({ ...landing, city: z.string().min(2), region: z.string().length(2), county: z.string().min(3), population: z.string().max(30).optional(), nearby: z.array(z.string()).max(3).default([]) })
    .refine(requiresAlt, altMessage),
});

const pages = defineCollection({
  loader: glob({ base: './content/pages', pattern: '*.md' }),
  schema: z
    .object({
      ...seo,
      ...media,
      heading: z.string().min(3),
      kicker: z.string().max(60).optional(),
      intro: z.string().optional(),
      path: z.string().regex(/^\/[a-z0-9/-]*$/),
      layout: z.enum(['home', 'about', 'reviews', 'contact', 'legal', 'thanks']).default('legal'),
      noindex: z.boolean().default(false),
      updatedAt: z.coerce.date().optional(),
      faqs: z.array(faq).default([]),
      gallery: z.array(photo).default([]),
    })
    .refine(requiresAlt, altMessage),
});

export const collections = { blog, services, locations, pages };
