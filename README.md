# 小清墨云笔记 · 产品落地页

一个零依赖、可直接双击打开的单文件产品落地页。所有样式与脚本都内联在 `index.html` 中，图标全部为内联 SVG，界面预览由纯 CSS 绘制，不加载任何外部图片、字体或 CDN 资源。

## 文件清单

| 文件 | 说明 |
| --- | --- |
| `index.html` | 完整落地页（HTML + 内联 CSS + 内联 JS），双击即可在浏览器打开 |
| `README.md` | 本说明文档 |

## 页面结构

1. **顶部导航**（`header.site-header`）
   - 品牌标识 + 5 个锚点：首页、功能亮点、价格套餐、常见问题、联系我们
   - 滚动后自动加深底色与描边（`is-scrolled`），带 `backdrop-filter` 毛玻璃效果
   - 宽度 ≤ 880px 时收合为汉堡菜单，点击链接或按 Esc 自动收起
   - 滚动时自动高亮当前所在区块的导航项
2. **首屏**（`#home`）
   - 标签胶囊、主标题、副标题、双 CTA 按钮（免费开始使用 / 查看功能亮点）、三条补充说明
   - 右侧产品界面预览：窗口顶栏、笔记本侧栏、正文骨架与引用块，加一张「已在 4 台设备同步」悬浮卡片，全部由 CSS + 内联 SVG 绘制
3. **功能亮点**（`#features`）
   - 6 张功能卡片，每张含内联 SVG 图标、标题与说明
   - 悬停时卡片上浮、描边变为浅主色、图标底色反相
4. **价格套餐**（`#pricing`）
   - 月付 / 年付分段切换，年付显示折扣单价并更新计费说明
   - 免费版 / 专业版（带「推荐」高亮标识）/ 团队版三档，桌面三列、平板及以下单列
5. **常见问题**（`#faq`）
   - 原生 `<details>` 折叠面板，无 JS 依赖也可用
6. **页脚**（`#contact`）
   - 品牌简介 + 产品 / 资源 / 公司三栏链接 + 版权信息

## 套餐数据（可自行修改）

价格与计费说明通过 `data-monthly` / `data-yearly` 属性驱动，切换时只替换文本，无需改 JS：

```html
<span class="plan-amount" data-monthly="29" data-yearly="19">29</span>
<p class="plan-note" data-monthly="按月计费，随时取消"
   data-yearly="按年计费 ¥228 / 年，省 34%">按月计费，随时取消</p>
```

| 套餐 | 月付 | 年付 | 年付合计 |
| --- | --- | --- | --- |
| 免费版 | ¥0 | ¥0 | — |
| 专业版 | ¥29 / 月 | ¥19 / 月 | ¥228 / 年（省 34%） |
| 团队版 | ¥69 / 人 / 月 | ¥49 / 人 / 月 | ¥588 / 人 / 年（省 29%） |

## 设计令牌

颜色、间距、圆角、阴影、字体统一在 `:root` 中定义，改一处即可全站生效：

- 主色：`--primary: #2f56d6`，配套 `--primary-strong` / `--primary-soft` / `--primary-line`
- 中性色：`--ink` `--ink-2` `--muted` `--muted-2` `--surface` `--border`
- 间距：`--sp-1` ~ `--sp-10`
- 圆角：`--r-sm` `--r-md` `--r-lg` `--r-xl` `--r-pill`
- 阴影：`--sh-xs` ~ `--sh-lg`、`--sh-primary`
- 布局：`--container: 1180px`、`--header-h: 68px`、`--gutter`
- 动效：`--dur`、`--ease`

## 兼容与可访问性

- 语义化标签：`header` / `nav` / `main` / `section` / `article` / `footer`
- 汉堡按钮带 `aria-expanded`、`aria-controls`、`aria-label`，键盘可操作
- 所有装饰性 SVG 标注 `aria-hidden="true"`，交互元素保留 `:focus-visible` 焦点环
- 事件全部通过 `addEventListener` 绑定，无内联事件、无 `eval`、无 `document.write`
- 支持 `prefers-reduced-motion`，关闭动效时内容直接可见
- 无横向滚动：桌面 1440px、手机 390px 均已实测

## 本地预览

直接双击 `index.html` 即可；如需通过本地服务访问：

```bash
python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/index.html
```

## 自定义建议

- 换主色：修改 `--primary` 及三处 `rgba(47,86,214,...)` 相关变量（`--primary-glow`、`--primary-line`、`--primary-soft`）即可
- 增加功能卡片：复制一个 `article.card`，替换图标 `path` 与文案，栅格自动适配
- 增加套餐档位：复制一个 `article.plan`，桌面端建议保持三列（`.plans` 为三列栅格）
- 接入真实表单：把各套餐按钮的 `href="#contact"` 换成实际注册链接即可
