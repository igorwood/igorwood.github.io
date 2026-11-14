// 站点全局配置：改标题、描述、作者、导航都在这里。
export const SITE_TITLE = 'Igor Wood';
export const SITE_DESCRIPTION = 'Igor Wood 的个人博客：记录技术、思考与生活。';
export const SITE_AUTHOR = 'Igor Wood';
export const SITE_LANG = 'zh-CN';

// 每页显示的文章数量
export const POSTS_PER_PAGE = 10;

// 标志地址带版本号：GitHub Pages 给静态资源的缓存是 10 分钟，
// 换了 logo 必须改这个数字，否则浏览器 / CDN 会继续用旧图。
export const LOGO_SRC = '/logo.svg?v=2';
export const APP_ICON = '/icon-512.png?v=2';

export const NAV_LINKS = [
	{ href: '/posts/', label: '文章' },
	{ href: '/tags/', label: '标签' },
	{ href: '/about/', label: '关于' },
];
