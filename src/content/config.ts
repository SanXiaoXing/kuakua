import { defineCollection, z } from 'astro:content';

const kuakuaCollection = defineCollection({
  type: 'content',
  schema: z.object({
    date: z.string().optional(),
  }),
});

export const collections = {
  'kuakua': kuakuaCollection,
};
