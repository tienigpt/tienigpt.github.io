# 天幕漫剧 · TIENI THEATER

竖屏 AI 漫剧作品站（静态站，托管于 GitHub Pages）。

## 结构

```
index.html      首页：首屏 / 热播榜 / 新剧 / 题材 / 精选 / 制作管线
works.html      作品墙：分类筛选 + 站内搜索
work.html       剧目详情：?id=changye
watch.html      播放页：?id=changye&ep=1
about.html      关于与制作管线
assets/data.js  剧目数据（8 部示例作品，含角色与分集）
assets/app.js   页面渲染与交互
assets/style.css
assets/img/     主视觉与海报
```

## 改内容

剧目全部在 `assets/data.js` 的 `WORKS` 数组里，新增一部就复制一个对象改字段。播放器目前是占位组件，接入真实视频时把 `watch.html` 的 `.player` 换成 `<video>` 即可。

## 已实现的前端能力

- 作品墙：题材筛选 + 关键词搜索 + 排序（热度 / 评分 / 最新）
- 追剧：详情页「＋ 追剧」写入 localStorage，首页自动出现「我的追剧」区块，卡片显示已追标记
- 图片：每张海报提供 640 / 1200 两档 WebP，`<picture>` 按屏幕宽度选档
- SEO：canonical / og:url / twitter card，首页与作品墙带 JSON-LD，详情页运行时注入 TVSeries 结构化数据

## 本地预览

```bash
python3 -m http.server 8080
# 打开 http://localhost:8080
```
