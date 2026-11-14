import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 文章集合：所有 Markdown 放在 src/content/posts/ 下
const posts = defineCollection({
	loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		tags: z.array(z.string()).default([]),
		// draft: true 的文章只在本地 dev 时可见，不会发布到线上
		draft: z.boolean().default(false),
	}),
});

export const collections = { posts };
