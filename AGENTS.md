# 协作约定（给 AI 助手 / 未来的自己）

这个仓库是 Igor 的个人博客（<https://igorwood.github.io>），由 Igor 与 AI 助手共同维护。
在这里工作时，请遵循下面的约定。

## 技术栈固定

- Astro 静态站点，输出到 `dist/`，由 GitHub Actions 部署到 GitHub Pages。
- 不引入后端、数据库、SSR 适配器。需要评论/搜索等能力时，走纯前端方案（Giscus、Pagefind）。
- 不接入第三方追踪脚本（Google Analytics 等）。需要统计时优先 GoatCounter / Umami。
- `site` 配置与仓库名绑定为 `igorwood.github.io`，改域名需要同时改 `astro.config.mjs` 与 Pages 设置。

## 写作风格

- 中文，第一人称，平实叙述，不用营销腔和"赋能/闭环/抓手"这类词。
- 少用感叹号，不写"希望对你有帮助"式结尾。
- 代码块必须标注语言；命令与路径用行内代码。
- 一篇文章只讲一件事，标题不加书名号和 emoji。

## 新增文章

1. 在 `src/content/posts/` 新建 `kebab-case.md`，文件名即 URL。
2. frontmatter 必填 `title`、`description`、`pubDate`；`tags` 可选但鼓励填。
3. 未完成的文章设 `draft: true`，只在 `npm run dev` 时可见，不会被构建进线上站点。

## 提交规范

- 前缀：`post:` 新增文章、`fix:` 修复、`feat:` 新功能、`style:` 纯样式、`docs:` 文档、`chore:` 杂项。
- 提交身份统一用 `igorwood@users.noreply.github.com`（本机全局 Git 邮箱是微信邮箱，非本人 GitHub 身份，不要用它提交）：

```bash
git -c user.name="Igor" -c user.email="igorwood@users.noreply.github.com" commit -m "post: 标题"
```

- 直接提交到 `main`，推送即自动部署。改动较大时先本地 `npm run build` 验证。

## 发布后自查

```bash
gh run list --repo igorwood/igorwood.github.io --limit 3
curl -s -o /dev/null -w "%{http_code}" https://igorwood.github.io/
```

构建失败时先看 Actions 日志，本地 `npm run build` 能复现绝大多数问题。
本地构建需加 `ASTRO_TELEMETRY_DISABLED=1`，否则在受限沙箱里会因写 `~/Library/Preferences/astro` 报 EPERM。

## 环境注意

- `npm` 缓存需指向工作目录内（`NPM_CONFIG_CACHE=$PWD/.npm-cache`），默认位置可能不可写。
- 远程用 SSH（`git@github.com:igorwood/igorwood.github.io.git`）；HTTPS 令牌缺少 `workflow` scope，推不改动 `.github/workflows/` 之外的提交也会被拒。
