import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    cluster: z.string().default('Radiologi Digital'),
    cluster_number: z.number().default(1),
    article_number: z.number().default(1),
    focus_keyword: z.string().default('pacs rumah sakit'),
    secondary_keywords: z.array(z.string()).default([]),
    date: z.coerce.string(),
    dateModified: z.coerce.string().optional(),
    author: z.string().default('Tim Kontributor Artikel'),
    reviewer: z.string().default('dr. G. Bimantoro & Tim Medis Senalogy'),
    reading_time: z.string().default('7 Menit'),
    geo_scope: z.string().default('Indonesia'),
    meta_description: z.string(),
    cover_image: z.string().optional(),
    funnel_stage: z.enum(['TOFU', 'MOFU', 'BOFU']).default('MOFU'),
    money_page: z.string().default('/solusi/cloud-pacs/'),
  }),
});

export const collections = { blog };
