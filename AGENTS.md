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

## 视觉规范

- 颜色只用 `src/styles/global.css` 里的 CSS 变量（`--bg` `--fg` `--accent` `--accent-2` `--border` `--mark`），不要在组件里写死色值。
- 主色是紫罗兰（`--accent`），青绿（`--accent-2`）只做点缀。暖黄（`--mark`）是保留的强调色，标志的暖棕不取自这里。
- 字体只允许两套：`--font-sans`（正文）与 `--font-mono`（日期、标签、编号、页脚）。不要引入 Web Font。
- 正文栏宽固定 `--max-width: 720px`；列表沿用「96px 等宽日期 + 内容」的栅格。
- 标志 `public/logo.svg` 是单一 SVG（512 画布、圆角 116），页头以 26px 引用；改动后要检查 24px 下是否还认得出。
- **换标志必须同时改版本号**：`src/consts.ts` 里的 `LOGO_SRC` / `APP_ICON` 带 `?v=N`。GitHub Pages 给静态资源 10 分钟缓存，不改版本号的话，浏览器和 CDN 会继续显示旧图。

## 重新生成品牌图片

`og.png`（1200×630）和 `icon-512.png`（512×512，透明底）都是用无头 Chrome 截图生成的：

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-sandbox \
  --user-data-dir=/tmp/chrome-prof --window-size=1200,630 --force-device-scale-factor=1 \
  --screenshot=public/og.png "file://$PWD/design/og.html"
```

图标额外加 `--default-background-color=00000000` 保留透明通道。对应的 HTML 版式在仓库历史里，按上面的色彩变量重画即可。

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
