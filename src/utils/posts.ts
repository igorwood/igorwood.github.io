import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/**
 * 取出全部文章并按发布日期倒序排列。
 * 开发环境下草稿（draft: true）可见，生产构建时自动隐藏。
 */
export async function getSortedPosts(): Promise<Post[]> {
	const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function postUrl(post: Post): string {
	return `/posts/${post.id}/`;
}

/** 汇总所有标签及其文章数，按数量倒序 */
export function collectTags(posts: Post[]): { tag: string; count: number }[] {
	const map = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.data.tags) {
			map.set(tag, (map.get(tag) ?? 0) + 1);
		}
	}
	return [...map.entries()]
		.map(([tag, count]) => ({ tag, count }))
		.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh'));
}
