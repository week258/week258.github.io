# 周隆鑫 · 个人网站

纯静态个人站，不需要后端、数据库和登录。

## 在线访问

- 长期地址：<https://week258.github.io/>
- GitHub 仓库：<https://github.com/week258/week258.github.io>
- 托管方式：GitHub Pages，`main` 分支根目录自动部署，已启用 HTTPS

## 更新发布

修改网站文件后，在项目目录提交并推送到 `main`：

```bash
git add .
git commit -m "更新作品集内容"
git push origin main
```

GitHub Pages 会自动重新构建，通常在 30–90 秒内同步到长期地址；CDN 缓存最多约 10 分钟。
`dist/`、`_archive_v1/`、ZIP 发布包和本地双击启动器不会进入公开仓库，由 `.gitignore` 排除。

## 目录结构

```
index.html              个人主页（山高万仞 / 只登一步）
works.html              作品集
works/flowcrew.html     作品详情：FlowCrew数据处理平台
demo/flowcrew.html      交互演示（不连接后端）
works/relyth.html       作品详情：Relyth 数据质检 Agent
demo/relyth.html        交互演示（ReAct 取证循环）
assets/site.css         主页、作品集、详情页样式
assets/demo.css         交互演示样式
assets/relyth-demo.css  Relyth 交互演示样式
assets/relyth-shark.js  全屏像素鲨鱼背景（源自原 Agent Studio）
assets/products.js      作品数据（新增作品改这里）
assets/ocean/           ASCII 海洋渲染引擎
```

导航路径固定为：**主页 → 作品集 → 作品详情 → 交互演示**。主页不直接跳到演示。

## 本地预览

```bash
cd "/Users/zhihu/Desktop/周隆鑫个人网站"
python3 -m http.server 8899 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8899/index.html>。

不能直接双击 HTML，页面使用 ES Module，必须通过 HTTP 访问。

## 新增一个作品

1. 在 `assets/products.js` 的 `PRODUCTS` 里加一个对象：

```js
{
  id: "next-product",
  index: "02",
  title: "作品名称",
  subtitle: "NAME / CATEGORY",
  summary: "两句话说清它解决了什么问题。",
  tags: ["标签一", "标签二"],
  href: "works/next-product.html",
  status: "CASE STUDY",
  cta: "查看作品"
}
```

2. 复制 `works/flowcrew.html` 改文案，得到 `works/next-product.html`。
3. 需要演示的话，复制 `demo/flowcrew.html`，改标题与脚本。
4. `highlights` 里填这个作品自己的三个板块（标题 + 一句话）。

主页和作品集都会自动出现新卡片，不需要改布局。

### 主页轮播规则

- 主页一次展示一个作品，下方三个板块跟随当前作品。
- 作品数量 ≥ 2 时自动轮播，每 5.2 秒切换一次。
- 鼠标移入作品区域时停止轮播；移入底部轨道上的某个作品会立即切换。
- 当前有两个作品，页面会自动轮播；在 `products.js` 里继续追加作品即可自动纳入。

## 修改个人介绍

- 主页：`index.html` 的 `.hero-intro` 与 `#about`
- 联系方式：`assets/products.js` 里的 `SITE.email` 和 `SITE.links`

## 分享封面

`assets/og-cover.png` 是分享预览图。修改 `tools/make_og.py` 后重新生成：

```bash
python3 tools/make_og.py
```

正式上线后，把 `index.html`、`works.html`、`works/flowcrew.html` 里的 `og:image` 改成完整网址。

## 发布渠道

| 渠道 | 费用 | 国内访问 | 说明 |
| --- | --- | --- | --- |
| Cloudflare Pages | 免费 | 一般 | 拖拽上传，推荐先用 |
| Vercel | 免费 | 不稳定 | 上传最快 |
| GitHub Pages | 免费 | 一般 | 需要有仓库 |
| 阿里云 OSS / 腾讯云 COS | 约 ¥20–50/月 | 好 | 国内面试更稳 |

### Cloudflare Pages

1. <https://pages.cloudflare.com> → Create a project → Direct upload
2. 上传本文件夹（或先打 ZIP）
3. 得到 `xxx.pages.dev` 链接，放进简历
4. 需要自定义域名时在 Custom domains 绑定

### 阿里云 OSS

1. 新建 Bucket，读写权限设为公共读
2. 上传全部文件，保持目录结构
3. 基础设置 → 静态页面 → 默认首页 `index.html`
4. 用外网域名访问；绑定自定义域名需备案

## 上线前检查

- [ ] 页面没有真实数据、Skill、密码、密钥
- [ ] `SITE.email` 已填写或删除邮件按钮
- [ ] `og:image` 已换成绝对网址
- [ ] 手机打开一次，确认没有横向滚动
- [ ] 按「主页 → 作品集 → 作品 → 演示」走一遍
- [ ] 演示页点开始，确认能跑完并出现 Attention 重试
