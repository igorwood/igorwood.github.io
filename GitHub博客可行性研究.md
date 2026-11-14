# 在 GitHub 上建自己的博客：可行性研究

> 调研时间：2026-11-14 ｜ 依据：GitHub 官方文档（Pages / Actions / Billing）、官方 starter-workflows、npm 与 GitHub Releases 实际版本号

## 一、结论（先看这个）

**可以，而且完全免费。** GitHub Pages 就是官方提供的静态站点托管服务，个人博客是它最典型的用途之一，已经存在十几年，至今仍在维护（当前内置 Jekyll 3.10.0、Actions 部署链路为 2026 年版本）。

需要接受的三个前提：

1. **只能托管静态站点**——纯 HTML/CSS/JS 或构建产物。没有数据库、没有后端代码、不能跑 PHP/Node 服务。
2. **必须用公开仓库**——GitHub Free 计划下 Pages 只对 public 仓库开放；私有仓库 + Pages 需要 Pro/Team/Enterprise。而且**即使仓库私有，站点本身也是公网可见的**（官方原文明确警告）。
3. **不能当"免费主机"做商业站**——官方条款禁止把它当免费 web hosting 跑电商、SaaS 或主要面向商业交易的站点。个人博客、技术笔记、作品集完全没问题。

## 二、你的站点会长什么样

GitHub Pages 有两种站点，URL 形态不同：

| | 用户/组织站点 | 项目站点 |
|---|---|---|
| 仓库名 | **必须**是 `<你的用户名>.github.io` | 任意名字，如 `blog` |
| 访问地址 | `https://<用户名>.github.io` | `https://<用户名>.github.io/blog` |
| 数量限制 | 每个账号 1 个 | 每个仓库 1 个 |
| 源文件位置 | 仓库根目录 | 仓库内某个文件夹 |

个人博客建议直接用 **`<用户名>.github.io`** 这种，URL 最干净，以后换框架也不用改地址。
如果暂时不想占用这个仓库名，先用项目站试水也行，后期把仓库改名即可无缝切换。

## 三、官方硬性限制（会踩到的数字）

| 项目 | 限制 |
|---|---|
| 源仓库体积 | 建议 ≤ 1 GB |
| 发布出的站点体积 | ≤ 1 GB |
| 单次部署耗时 | ≤ 10 分钟（超时失败） |
| 带宽 | 软限制 100 GB/月 |
| 构建频率 | 软限制 10 次/小时（**用自定义 Actions 工作流不受此限**） |
| 每账号用户站 | 1 个 |
| 符号链接 | 分支发布不支持，必须改用 Actions |
| 自定义 404 / HTTPS | 支持，免费 |

对个人博客来说，100 GB/月 = 每月约几万到十几万次访问，正常写作根本用不到。真撞上了，官方建议前面套一层 CDN。

## 四、三种落地方式

### 方式 A：Deploy from a branch（最省事）
在仓库 Settings → Pages 里选分支和文件夹，GitHub 自动发布。
- 适合：纯手写 HTML，或者 Jekyll 站点。
- **注意**：这条路径的服务端构建固定使用 **Jekyll 3.10.0（2019 年的版本）**，插件只能用它白名单里那几个。想用新版 Jekyll、Hugo、Astro、Hexo，这条路走不通。

### 方式 B：本地构建 + 推送产物分支（`gh-pages`）
在自己电脑上跑 `hugo` / `astro build`，把生成的 `public/` 推到 `gh-pages` 分支，Pages 指向该分支。
- 适合：不想碰 CI、机器上环境齐全。
- 缺点：每次发文都要本地构建再推，换台电脑就得重装环境。

### 方式 C：GitHub Actions 构建并部署（**推荐**）
仓库里放一个 workflow，push 即自动构建 + 部署。官方提供现成模板（Actions → New workflow → Pages 分类），Astro / Hugo / Next.js / Jekyll / 纯静态都有。
- 这是当前官方主推的方式，构建不吃 10 次/小时的限制，版本完全自己控。
- 公开仓库的标准 runner **免费且不计入 Actions 额度**（官方 Billing 文档明确说明）。

一个最小可用的纯静态版本长这样（`.github/workflows/pages.yml`）：

```yaml
name: Deploy static content to Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: "pages"
  cancel-in-progress: false
jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v4
        with:
          path: '.'
      - id: deployment
        uses: actions/deploy-pages@v5
```

> 三个 action 的当前版本：`configure-pages@v5`、`upload-pages-artifact@v4`、`deploy-pages@v5`。
> 官方模板里写的是 `actions/checkout@v4`、`branches: [$default-branch]`——**`$default-branch` 是占位符，必须改成你的真实分支名（通常是 `main`）**，这是新手最容易踩的坑。

## 五、框架怎么选（附 2026-11 实际版本）

| 框架 | 当前版本 | 语言/依赖 | 构建速度 | 一句话 |
|---|---|---|---|---|
| **Hugo** | 0.170.0 | Go 单二进制 | 极快（毫秒级） | 装一个二进制就够，主题多，最稳 |
| **Astro** | 7.4.12 | Node | 中等 | 现代前端，组件化，以后想加交互最顺 |
| **Hexo** | 8.1.2 | Node | 中等 | 中文社区资料最多，老牌 |
| **VitePress** | 1.6.4 | Node | 快 | 文档站首选，博客勉强 |
| **Eleventy** | 3.1.8 | Node | 快 | 极简，自己掌控一切 |
| Jekyll | 内置 3.10.0（老） | Ruby | 慢 | 不推荐新项目，除非就想用 GitHub 原生构建 |

**给你的建议：**

- **只想尽快写第一篇文章、不想折腾环境** → **Hugo + PaperMod 主题**。零 Node 依赖，本地和 CI 里都是下载一个二进制，构建 1 秒内完成。
- **以后想加交互组件（动画、搜索、暗色模式切换都要自定义）** → **Astro**。它是现在前端圈的主流选择，生态和主题质量都高。
- **想抄中文教程、主题好看** → **Hexo**（但要注意它依赖 Node 版本，CI 里偶尔要锁版本）。

三者都能在 GitHub Pages 上跑，迁移成本也不高，**不用纠结太久，选 Hugo 先上线**。

## 六、能力边界（Pages 做不到的事 + 免费补法）

| 需求 | Pages 支持吗 | 替代方案（都免费） |
|---|---|---|
| 评论 | ❌ | **Giscus**（基于 GitHub Discussions，零后端）/ utterances / Waline |
| 站内搜索 | ❌ | **Pagefind**（构建时生成静态索引，纯前端） |
| 访问统计 | ❌ | GoatCounter / Umami Cloud（免费额度）/ 自建 |
| 301 重定向 | ❌ | 生成静态跳转页，或换 Cloudflare Pages / Netlify |
| 自定义 HTTP 头 | ❌ | 同上 |
| 密码保护 | ❌ | 无解，需换平台 |
| 在线写文章（Web 端） | 间接 | GitHub 网页版直接编辑 + 自动部署；或接 **Decap CMS**（原 Netlify CMS） |

## 七、自定义域名与 HTTPS

- 完全支持，**HTTPS 由 GitHub 自动签发 Let's Encrypt 证书，免费**。
- 二级域名（`blog.example.com`）：加一条 `CNAME` 指向 `<用户名>.github.io`。
- 顶级域名（`example.com`）：加 4 条 A 记录指向：
  `185.199.108.153` / `185.199.109.153` / `185.199.110.153` / `185.199.111.153`
  （IPv6 可选：`2606:50c0:8000::153` ~ `8003::153`）
- 官方强烈建议**先在仓库里填好域名，再去 DNS 配记录**，否则可能被人抢注子域。
- 域名年费约 ¥60–100（`.com`/`.me` 等），**这是唯一可能的开销**。不买域名 = 全程 0 元。

## 八、建议的上线路径（约 30 分钟）

1. **建仓库**：`gh repo create <用户名>.github.io --public --clone`（你机器上已有 `gh` 2.102.0 且已安装 `git`）
2. **初始化站点**：Hugo 用 `hugo new site . && git submodule add <主题仓库> themes/<主题>`；Astro 用 `npm create astro@latest`
3. **写第一篇**：`hugo new content posts/hello.md`，正文用 Markdown
4. **加 workflow**：Actions → New workflow → 搜 "Pages" → 选对应框架模板，把里面的版本号/分支名改对
5. **开启 Pages**：Settings → Pages → Source 选 **GitHub Actions**
6. **push**：等 1 分钟左右，访问 `https://<用户名>.github.io`
7. （可选）**绑域名**：仓库里填 custom domain → 配 DNS → 勾选 Enforce HTTPS

## 九、已知的坑（提前避）

1. **`baseURL` 写错**：项目站点必须带上 `/仓库名/` 前缀，否则 CSS 全部 404、页面裸奔。用 `<用户名>.github.io` 仓库就没这问题——这也是推荐它的原因。
2. **`$default-branch` 占位符**：官方模板里的这个变量不会自动替换，直接 push 会构建失败。
3. **用 `GITHUB_TOKEN` 推送的 commit 不触发 Pages 构建**（官方文档明确说明），别在 workflow 里再推一次来"触发部署"。
4. **私有仓库 + Free 计划 = 没有 Pages**，需要 Pro（$4/月）。个人博客用公开仓库就好。
5. **站点永远公开**，即便仓库是私有的——别往仓库里塞密钥，workflow 里的 Secrets 没问题，源码里硬编码的 API key 不行。
6. **国内访问 `github.io` 时常不稳**：绑一个自己的域名、前面套 Cloudflare 免费 CDN 会明显改善。
7. **构建超过 10 分钟会被杀**：文章上千篇又没做增量构建时才会遇到，个人博客基本无感。

## 十、什么时候该换平台

Pages 够用很久，但出现这些需求时就该考虑 Cloudflare Pages / Netlify / Vercel（都有免费额度）：

- 需要 301 重定向、自定义响应头、边缘函数
- 需要密码保护的页面
- 需要团队成员协作预览（PR 预览环境）
- 构建量远超免费额度（Pages 其实没有构建次数硬限制，主要是 10 分钟超时）

**但别一开始就上这些**。先跑通 GitHub Pages，写出 10 篇再说。迁移一个静态站点的成本，远低于一开始选型纠结的成本。

---

### 一句话回答你的问题

> 能在 GitHub 建自己的博客吗？
> **能。公开仓库 + GitHub Pages + 一个静态站点生成器（推荐 Hugo 或 Astro），零成本，30 分钟上线，支持自定义域名和免费 HTTPS。唯一需要付出的是一点 Markdown 写作时间。**
