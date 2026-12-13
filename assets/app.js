/* =========================================================
   天幕漫剧 · 页面逻辑
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- 小工具 ---------- */
  const money = (n) => (n >= 1000 ? (n / 100).toFixed(1) + " 万" : n.toFixed(1) + " 万");
  const pad = (i) => String(i + 1).padStart(2, "0");
  const fmtDur = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const byId = (id) => WORKS.find((w) => w.id === id) || WORKS[0];

  /* 响应式图片：jpg 兜底 + 两档 webp */
  function pic(src, alt, sizes, extra) {
    const b = src.replace(/\.jpg$/, '');
    return `<picture>
      <source type="image/webp" srcset="${b}-640.webp 640w, ${b}-1200.webp 1200w" sizes="${sizes}">
      <img src="${src}" alt="${alt}" loading="${(extra && extra.eager) ? 'eager' : 'lazy'}" ${(extra && extra.cls) ? `class="${extra.cls}"` : ''}>
    </picture>`;
  }

  /* ---------- 追剧（localStorage） ---------- */
  const FKEY = "tieni.follow.v1";
  function getFollow() {
    try { return JSON.parse(localStorage.getItem(FKEY) || "[]"); } catch (e) { return []; }
  }
  function isFollowed(id) { return getFollow().indexOf(id) >= 0; }
  function toggleFollow(id) {
    const list = getFollow();
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.unshift(id);
    localStorage.setItem(FKEY, JSON.stringify(list.slice(0, 40)));
    return i < 0;
  }
  function followLabel(btn, on) {
    btn.classList.toggle("on", on);
    btn.innerHTML = on ? "✓ 已追剧" : "＋ 追剧";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function toast(msg) {
    let t = $(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------- 导航高亮 ---------- */
  function markNav() {
    const page = document.body.dataset.page;
    $$(".nav a").forEach((a) => {
      if (a.dataset.nav === page) a.classList.add("active");
    });
  }

  /* ---------- 卡片模板 ---------- */
  function cardHTML(w) {
    const tags = w.tags.slice(0, 2).map((t) => `<span class="tag">${t}</span>`).join("");
    return `
      <a class="card" href="work.html?id=${w.id}">
        <div class="card-poster">
          ${w.new ? '<span class="card-badge">NEW</span>' : ""}
          ${isFollowed(w.id) ? '<span class="card-follow">已追</span>' : ""}
          <span class="card-score">${w.score.toFixed(1)}</span>
          ${pic(w.cover, w.title + " 海报", "(max-width:640px) 46vw, (max-width:1080px) 30vw, 280px")}
          <div class="card-caption">
            <h3>${w.title}</h3>
            <p>${w.status} · ${w.tags[0]}</p>
          </div>
          <div class="card-hover"><span>进入剧目 →</span><span>${w.eps.length} 集</span></div>
        </div>
        <div class="card-body">
          <p>${w.cat} · ${w.score.toFixed(1)} 分 · ${w.eps.length} 集</p>
        </div>
      </a>`;
  }

  function rankHTML(w, i) {
    return `
      <a class="rank-item" href="work.html?id=${w.id}">
        <span class="rank-no">${pad(i)}</span>
        <span class="rank-thumb">${pic(w.cover, w.title, "92px")}</span>
        <span class="rank-info">
          <h3>${w.title}</h3>
          <p>${w.line}</p>
          <span class="rank-tags">
            <span class="tag tag-hot">${money(w.heat)} 热度</span>
            ${w.tags.slice(0, 2).map((t) => `<span class="tag">${t}</span>`).join("")}
          </span>
        </span>
      </a>`;
  }

  /* ---------- 首页 ---------- */
  function initHome() {
    const ranked = [...WORKS].sort((a, b) => b.heat - a.heat).slice(0, 6);
    const rankBox = $("#rankList");
    if (rankBox) rankBox.innerHTML = ranked.map(rankHTML).join("");

    const newest = [...WORKS].sort((a, b) => (b.new ? 1 : 0) - (a.new ? 1 : 0) || b.year - a.year).slice(0, 4);
    const newBox = $("#newGrid");
    if (newBox) newBox.innerHTML = newest.map(cardHTML).join("");

    const feat = WORKS.filter((w) => w.featured).slice(0, 4);
    const featBox = $("#featGrid");
    if (featBox) featBox.innerHTML = feat.map(cardHTML).join("");

    // 首屏主推
    const hero = byId((location.hash || "").replace("#", "")) || WORKS[0];
    const setTxt = (id, v) => { const el = $("#" + id); if (el) el.textContent = v; };
    setTxt("heroKicker", hero.cat + " · " + hero.year + " · " + hero.status);
    setTxt("heroLine", hero.line);
    const heroLink = $("#heroPlay");
    if (heroLink) heroLink.href = "watch.html?id=" + hero.id + "&ep=1";
    const heroInfo = $("#heroInfo");
    if (heroInfo) heroInfo.href = "work.html?id=" + hero.id;

    // 我的追剧
    const fBox = $("#followGrid");
    const fSec = $("#followSection");
    if (fBox && fSec) {
      const followed = getFollow().map((id) => WORKS.find((w) => w.id === id)).filter(Boolean);
      if (followed.length) {
        fBox.innerHTML = followed.map(cardHTML).join("");
        fSec.hidden = false;
      } else {
        fSec.hidden = true;
      }
    }

    setTxt("statWorks", WORKS.length);
    setTxt("statEps", WORKS.reduce((n, w) => n + w.eps.length, 0));
    setTxt("statScore", (WORKS.reduce((n, w) => n + w.score, 0) / WORKS.length).toFixed(1));
  }

  /* ---------- 作品墙 ---------- */
  function initWorks() {
    const grid = $("#worksGrid");
    const count = $("#resultCount");
    if (!grid) return;

    const params = new URLSearchParams(location.search);
    let cat = params.get("cat") || "全部";
    let q = params.get("q") || "";

    const chips = $("#catChips");
    if (chips) {
      chips.innerHTML = CATS.map(
        (c) => `<button class="chip${c === cat ? " on" : ""}" data-cat="${c}">${c}</button>`
      ).join("");
      chips.addEventListener("click", (e) => {
        const b = e.target.closest(".chip");
        if (!b) return;
        cat = b.dataset.cat;
        $$(".chip", chips).forEach((x) => x.classList.toggle("on", x === b));
        render();
      });
    }

    const input = $("#worksSearch");
    if (input) {
      input.value = q;
      input.addEventListener("input", () => { q = input.value.trim(); render(); });
    }

    let sortBy = "heat";
    const sortSel = $("#sortSel");
    if (sortSel) {
      sortSel.addEventListener("change", () => { sortBy = sortSel.value; render(); });
    }
    const SORTERS = {
      heat: (a, b) => b.heat - a.heat,
      score: (a, b) => b.score - a.score,
      new: (a, b) => Number(b.new) - Number(a.new) || b.year - a.year || b.heat - a.heat
    };

    function render() {
      const list = WORKS.filter((w) => {
        const okCat = cat === "全部" || w.cat === cat || w.tags.includes(cat);
        const key = q.toLowerCase();
        const okQ = !key || (w.title + w.en + w.tags.join("") + w.desc).toLowerCase().includes(key);
        return okCat && okQ;
      });
      list.sort(SORTERS[sortBy] || SORTERS.heat);
      grid.innerHTML = list.length
        ? list.map(cardHTML).join("")
        : `<div class="empty">没有找到匹配的剧目，换个关键词试试。</div>`;
      if (count) count.textContent = `共 ${list.length} 部作品`;
    }
    render();
  }

  /* ---------- 剧目详情 ---------- */
  function initWork() {
    const root = $("#workRoot");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const w = byId(id);
    document.title = `${w.title} · 天幕漫剧`;

    // 注入结构化数据，便于搜索索引
    const ld = {
      "@context": "https://schema.org",
      "@type": "TVSeries",
      name: w.title,
      alternateName: w.en,
      inLanguage: "zh-CN",
      genre: w.tags,
      numberOfEpisodes: w.eps.length,
      datePublished: String(w.year),
      image: "https://tienigpt.github.io/" + w.cover,
      url: "https://tienigpt.github.io/work.html?id=" + w.id,
      description: w.desc,
      aggregateRating: { "@type": "AggregateRating", ratingValue: w.score, bestRating: 10, ratingCount: Math.round(w.heat) },
      actor: w.chars.map((c) => ({ "@type": "Person", name: c.name })),
      episode: w.eps.map((e, i) => ({
        "@type": "TVEpisode", episodeNumber: i + 1, name: e[0],
        duration: "PT" + Math.floor(e[1] / 60) + "M" + (e[1] % 60) + "S"
      }))
    };
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);

    root.innerHTML = `
      <div class="detail-bg"><img src="${w.cover}" alt=""></div>
      <div class="wrap detail-inner">
        <div class="detail-poster">${pic(w.cover, w.title + " 海报", "280px", { eager: true })}</div>
        <div class="detail-main">
          <h1>${w.title}</h1>
          <div class="detail-en">${w.en}</div>
          <p class="detail-line">${w.line}</p>
          <div class="detail-tags">${w.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
          <div class="detail-meta">
            <span><b>${w.score.toFixed(1)}</b> 评分</span>
            <span><b>${money(w.heat)}</b> 热度</span>
            <span><b>${w.year}</b> 年份</span>
            <span><b>${w.eps.length}</b> 集</span>
            <span><b>${w.status}</b></span>
            <span><b>竖屏 1080×1920</b> · 单集 90–150 秒</span>
          </div>
          <p class="detail-desc">${w.desc}</p>
          <div class="detail-actions">
            <a class="btn btn-primary" href="watch.html?id=${w.id}&ep=1">▶ 从第 1 集开始</a>
            <button class="btn btn-ghost follow-btn" id="followBtn">＋ 追剧</button>
            <a class="btn btn-ghost" href="works.html">返回作品墙</a>
          </div>
        </div>
      </div>`;
  }

  function bindFollowBtn(workId) {
    const btn = $("#followBtn");
    if (!btn) return;
    followLabel(btn, isFollowed(workId));
    btn.addEventListener("click", () => {
      const on = toggleFollow(workId);
      followLabel(btn, on);
      toast(on ? "已加入追剧，更新时记得回来看看" : "已取消追剧");
    });
  }

  /* ---------- 角色 + 分集（详情页下半） ---------- */
  function initWorkExtra() {
    const charBox = $("#charList");
    const epBox = $("#epList");
    if (!charBox && !epBox) return;
    const w = byId(new URLSearchParams(location.search).get("id"));

    if (charBox) {
      charBox.innerHTML = w.chars
        .map(
          (c) => `<div class="char"><b>${c.name}</b><i>${c.role}</i><p>${c.desc}</p></div>`
        )
        .join("");
    }
    if (epBox) {
      epBox.innerHTML = w.eps
        .map(
          (e, i) => `<a class="ep" href="watch.html?id=${w.id}&ep=${i + 1}">
            <span class="ep-no">${pad(i)}</span>
            <span class="ep-txt"><b>${e[0]}</b><span>${fmtDur(e[1])}</span></span>
          </a>`
        )
        .join("");
    }

    // 相关推荐
    const rel = $("#relatedGrid");
    if (rel) {
      rel.innerHTML = WORKS.filter((x) => x.id !== w.id && x.cat === w.cat)
        .concat(WORKS.filter((x) => x.id !== w.id && x.cat !== w.cat))
        .slice(0, 4)
        .map(cardHTML)
        .join("");
    }
  }

  /* ---------- 播放页 ---------- */
  function initWatch() {
    const root = $("#watchRoot");
    if (!root) return;
    const p = new URLSearchParams(location.search);
    const w = byId(p.get("id"));
    let ep = parseInt(p.get("ep") || "1", 10);
    if (!ep || ep < 1) ep = 1;
    if (ep > w.eps.length) ep = w.eps.length;
    const cur = w.eps[ep - 1];
    const total = w.eps.reduce((n, e) => n + e[1], 0);
    document.title = `${w.title} 第 ${ep} 集 · ${cur[0]}`;

    const clip0 = CLIPS[w.id] || { dur: 26 };
    $("#wtTitle").textContent = `${w.title}`;
    $("#wtSub").textContent = `第 ${ep} 集 · ${cur[0]} · 本集片段 ${fmtDur(clip0.dur)} · 全 ${w.eps.length} 集`;

    /* 真实播放：按剧绑定片源 + 按集错开起播点，让每集画面不同 */
    const clip = CLIPS[w.id] || { src: "assets/video/changye.mp4", dur: 26, name: "概念片段", credit: "Blender Foundation · CC BY 3.0" };
    const v = $("#playerVideo");
    const badge = $("#clipBadge");
    const center = $("#playerCenter");
    const startAt = 0;
    if (v) {
      v.poster = `assets/img/vp-${w.id}.jpg`;
      if (clip.dur <= 10) { v.loop = true; }
      v.src = clip.src;
      const seek = () => {
        try { if (v.duration && startAt > 0 && startAt < v.duration - 3) v.currentTime = startAt; } catch (e) {}
      };
      v.addEventListener("loadedmetadata", seek, { once: true });
      v.addEventListener("play", () => { if (center) center.style.display = "none"; });
      v.addEventListener("pause", () => { if (center && v.currentTime === 0) center.style.display = ""; });
      v.addEventListener("error", () => {
        if (badge) badge.textContent = "片段加载失败 · 点击重试";
        toast("片段没加载出来，检查网络后刷新页面");
      });
      const b = $("#playBtn");
      if (b) b.addEventListener("click", () => { v.play().catch(() => toast("浏览器拦截了自动播放，点画面中间的播放键")); });
    }
    if (badge) badge.textContent = clip.real ? `AI 概念片 · ${clip.name}` : `演示片段 · ${clip.name}`;
    const credit = $("#clipCredit");
    if (credit) {
      credit.textContent = clip.real
        ? `片段来源：${clip.name}，本站 AI 图生视频生成（${clip.credit}）。`
        : `片段来源：${clip.name}（${clip.credit}）。正式正片尚未制作，此处接入开源素材以演示完整播放链路。`;
    }

    $("#sideEps").innerHTML = w.eps
      .map(
        (e, i) => `<a class="ep${i + 1 === ep ? " on" : ""}" href="watch.html?id=${w.id}&ep=${i + 1}">
          <span class="ep-no">${pad(i)}</span>
          <span class="ep-txt"><b>${e[0]}</b><span>${fmtDur(e[1])}</span></span>
        </a>`
      )
      .join("");

    const prev = $("#epPrev");
    const next = $("#epNext");
    if (prev) {
      if (ep > 1) { prev.href = `watch.html?id=${w.id}&ep=${ep - 1}`; prev.textContent = "← 上一集"; }
      else { prev.removeAttribute("href"); prev.textContent = "第一集"; prev.style.opacity = ".5"; }
    }
    if (next) {
      if (ep < w.eps.length) { next.href = `watch.html?id=${w.id}&ep=${ep + 1}`; next.textContent = "下一集 →"; }
      else { next.removeAttribute("href"); next.textContent = "最新一集"; next.style.opacity = ".5"; }
    }

    $("#watchDesc").textContent = w.desc;
  }

  /* ---------- 启动 ---------- */
  function boot() {
    markNav();
    const page = document.body.dataset.page;
    if (page === "home") initHome();
    if (page === "works") initWorks();
    if (page === "work") {
      initWork();
      initWorkExtra();
      const wid = new URLSearchParams(location.search).get("id");
      bindFollowBtn(wid);
    }
    if (page === "watch") initWatch();

    // 全站搜索框回车跳作品墙
    const gs = $("#globalSearch");
    if (gs) {
      gs.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          location.href = "works.html?q=" + encodeURIComponent(gs.value.trim());
        }
      });
    }
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
