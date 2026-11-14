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

## 设计系统

整体取「INTJ / 蓝图」的气质：冷色深底 + 紫罗兰主色 + 青绿点缀，等宽字体承担标签、日期、编号。

| 用途 | 值（深色 / 浅色） | CSS 变量 |
| --- | --- | --- |
| 页面底色 | `#0a0b14` / `#fafafc` | `--bg` |
| 卡片/代码块底 | `#12141f` / `#ffffff` | `--surface` |
| 正文 | `#e9eaf2` / `#15162a` | `--fg` |
| 次要文字 | `#9598ae` / `#5f6379` | `--fg-muted` |
| 分隔线 | `#22253a` / `#e6e6f0` | `--border` |
| 主色（紫罗兰） | `#9b8cff` / `#5540dc` | `--accent` |
| 点缀（青绿） | `#46e0c8` / `#0d9488` | `--accent-2` |
| 暖色（强调，备用） | `#e8b75a` / `#c48b2c` | `--mark` |

- 字体：正文用系统 UI 字体（中文优先 PingFang SC / Noto Sans SC），标签与日期用等宽字体。
- 版式：正文栏宽 720px；文章列表是「等宽日期 96px + 内容」两栏；文章页标题区用 1px 分隔线与正文隔开；h2 左侧有紫→青的渐变竖线。
- 背景纹理：首页 hero 是整屏蓝色网格，用一层径向渐变（填充 `--bg`）把边缘"擦"掉，不依赖 `mask`。
- 改配色只需要动 `src/styles/global.css` 顶部的两组变量，不要散落硬编码色值。

### 品牌资源

| 文件 | 用途 |
| --- | --- |
| `public/logo.svg` | 主标志（小熊 + 眼镜），favicon 与页头共用 |
| `public/icon-512.png` | 512×512 透明底图标，用作 apple-touch-icon |
| `public/og.png` | 1200×630 社交分享卡片 |

标志的设定：一只戴圆框眼镜的小熊（沉稳、可靠、不带攻击性）+ 领口青绿菱形（结构感）。暖棕色毛皮在冷色底上形成唯一的大面积暖调，让理性里留一点温度。所有元素都在 512 画布里按网格对齐，缩小到 24px 仍能读出耳朵、眼镜和口鼻。

需要重做 `og.png` 或 `icon-512.png` 时，用无头 Chrome 截图即可（见 `AGENTS.md`）。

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
