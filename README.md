# igorwood.github.io

个人博客，基于 [Astro](https://astro.build) 构建，托管在 GitHub Pages。

线上地址：<https://igorwood.github.io>

## 目录结构

```
.
├── .github/workflows/deploy.yml   # 推送即自动构建部署
├── public/                        # 静态资源，原样复制到站点根目录
├── src/
│   ├── components/                # 页头、页脚、日期等小组件
│   ├── content/posts/             # ★ 所有文章（Markdown）放这里
│   ├── layouts/                   # 页面骨架
│   ├── pages/                     # 路由：文件路径 = URL 路径
│   ├── styles/global.css          # 全站样式（含深浅色变量）
│   ├── utils/posts.ts             # 取文章、排序、标签汇总
│   ├── consts.ts                  # 站点标题、描述、导航
│   └── content.config.ts          # frontmatter 字段校验
└── astro.config.mjs               # 站点地址、集成、代码高亮
```

## 写一篇新文章

1. 在 `src/content/posts/` 下新建 `my-post.md`（文件名即 URL：`/posts/my-post/`）
2. 写好 frontmatter：

```yaml
---
title: '文章标题'
description: '一句话摘要，出现在列表、SEO 和 RSS 里'
pubDate: 2026-11-14
tags: ['标签一', '标签二']
draft: false          # 可选，true 时只在本地可见
updatedDate: 2026-12-01   # 可选
---
```

3. 正文用 Markdown 写。代码块会自动高亮，支持深浅色自动切换。

## 本地开发

```bash
npm install     # 首次
npm run dev     # http://localhost:4321 ，改文件自动刷新
npm run build   # 构建到 dist/，发布前自查用
```

## 发布

```bash
git add -A
git commit -m "post: 文章标题"
git push
```

推送到 `main` 后，GitHub Actions 会自动构建并部署，约 1 分钟生效。
进度见仓库的 **Actions** 标签页。

## 常见改动位置

| 想改什么 | 改哪里 |
| --- | --- |
| 站点标题 / 描述 / 导航 | `src/consts.ts` |
| 首页自我介绍 | `src/pages/index.astro` |
| 关于页 | `src/pages/about.astro` |
| 配色、字体、间距 | `src/styles/global.css` 顶部的 CSS 变量 |
| 文章字段（加封面图等） | `src/content.config.ts` |
| 站点域名 | `astro.config.mjs` 的 `site` |

## 绑定自定义域名

1. 仓库 Settings → Pages → Custom domain 填入域名并保存
2. DNS 配置：
   - 二级域名（`blog.example.com`）：CNAME 指向 `igorwood.github.io`
   - 顶级域名（`example.com`）：A 记录指向 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
3. 生效后勾选 **Enforce HTTPS**
4. **记得同步修改** `astro.config.mjs` 里的 `site`

> 顺序很重要：先在仓库里填域名，再去 DNS 配记录，避免子域被他人抢注。

## 备注

- 仓库必须是 public——GitHub Free 计划下 Pages 只对公开仓库开放。
- 站点完全公开，不要把密钥写进源码；需要保密的配置放仓库 Secrets。
- 构建失败时先看 Actions 日志；本地 `npm run build` 能复现大部分问题。
