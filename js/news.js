/* NODIFS – news feed (home preview, ticker, news page, article panel).
   Articles live in data/news.json. Each article has English text at the top level and optional
   "translations": { fr: {title, excerpt, body, ticker}, sw: {...}, ... }.  Missing languages fall back to English. */
(() => {
  let articles = [];
  let filter = "All";
  let openId = null;

  const lang = () => document.documentElement.lang || "en";
  const T = (key, fallback) => (window.NODIFSi18n ? window.NODIFSi18n.t(key, fallback) : fallback);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    campus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 20 7H4l8-5Z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>',
    science: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2v7.31L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45L14 9.31V2M8.5 2h7M7 16h10"/></svg>',
    award: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    community: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
  };
  const renderIcon = a => `<span class="news-icon-badge" aria-hidden="true">${ICONS[a.icon] || ICONS.campus}</span>`;

  /* article text in the visitor's language (English if that translation is missing) */
  const loc = a => Object.assign({}, a, (a.translations && a.translations[lang()]) || {});

  const categoryLabel = c => (c === "Academics" ? T("nav.academics", c) : T("cat." + c, c));

  function dateLabel(a) {
    try {
      const code = lang();
      const d = new Date(a.date + "T00:00:00");
      const locale = Intl.DateTimeFormat.supportedLocalesOf([code]).length ? code : "en";
      return new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" }).format(d);
    } catch (_) { return a.dateLabel; }
  }

  const meta = a => `<div class="news-meta"><span class="category">${esc(categoryLabel(a.category))}</span><span>•</span><time datetime="${esc(a.date)}">${esc(dateLabel(a))}</time></div>`;
  const readMore = () => esc(T("news.read", "Read more →"));

  async function load() {
    try {
      const r = await fetch("data/news.json");
      if (!r.ok) throw new Error("Could not load news");
      articles = await r.json();
    } catch (_) {
      articles = [];
      document.querySelectorAll("#home-news,#news-list,#news-ticker").forEach(el => {
        el.innerHTML = `<p class="quiet-note">${esc(T("np.unavailable", "News is temporarily unavailable. Please refresh or try again later."))}</p>`;
      });
      return;
    }
    renderAll();
    const id = new URLSearchParams(location.search).get("id");
    if (id) openArticle(id, false);
  }

  function renderAll() { renderHome(); renderTicker(); renderList(); if (openId) openArticle(openId, false); }

  function renderTicker() {
    const el = document.querySelector("#news-ticker");
    if (!el || !articles.length) return;
    const lines = articles.map(a => `<span>${esc(loc(a).ticker || loc(a).title)}</span>`);
    el.innerHTML = lines.concat(lines).join("");
    const length = lines.join("").length;
    el.style.animationDuration = Math.max(28, Math.min(85, length * 0.075)) + "s";
  }

  function renderHome() {
    const el = document.querySelector("#home-news");
    if (!el) return;
    el.innerHTML = articles.slice(0, 3).map(raw => {
      const a = loc(raw);
      return `<article class="news-card reveal visible"><div class="news-thumb" aria-hidden="true">${renderIcon(a)}</div><div class="news-card-body">${meta(a)}<h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p><a class="text-link" href="news.html?id=${encodeURIComponent(a.id)}">${readMore()}</a></div></article>`;
    }).join("");
  }

  function renderList() {
    const el = document.querySelector("#news-list");
    if (!el) return;
    const list = filter === "All" ? articles : articles.filter(a => a.category === filter);
    if (!list.length) {
      el.innerHTML = `<div class="empty-news">${esc(T("np.empty", "No news items are available in this category yet."))}</div>`;
      return;
    }
    el.innerHTML = list.map(raw => {
      const a = loc(raw);
      return `<article class="news-row" role="button" tabindex="0" data-id="${esc(a.id)}" aria-label="${esc(a.title)}"><div class="news-row-thumb" aria-hidden="true">${renderIcon(a)}</div><div class="news-row-content">${meta(a)}<h2>${esc(a.title)}</h2><p>${esc(a.excerpt)}</p><span class="text-link">${readMore()}</span></div></article>`;
    }).join("");
    el.querySelectorAll(".news-row").forEach(row => {
      row.addEventListener("click", () => openArticle(row.dataset.id));
      row.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openArticle(row.dataset.id); } });
    });
  }

  function openArticle(id, update = true) {
    const raw = articles.find(x => x.id === id);
    if (!raw) return;
    const a = loc(raw);
    const panel = document.querySelector("#article-panel");
    const backdrop = document.querySelector("#article-backdrop");
    const content = document.querySelector("#article-content");
    if (!panel || !content) return;
    openId = id;
    content.className = "article-content";
    content.innerHTML = `<div class="article-emoji">${renderIcon(a)}</div>${meta(a)}<h1>${esc(a.title)}</h1><p class="article-body">${esc(a.body)}</p>`;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    backdrop?.classList.add("open");
    document.body.classList.add("no-scroll");
    if (update) history.replaceState(null, "", `news.html?id=${encodeURIComponent(a.id)}`);
  }

  function closeArticle() {
    openId = null;
    const panel = document.querySelector("#article-panel");
    const backdrop = document.querySelector("#article-backdrop");
    panel?.classList.remove("open");
    panel?.setAttribute("aria-hidden", "true");
    backdrop?.classList.remove("open");
    document.body.classList.remove("no-scroll");
    if (location.pathname.endsWith("news.html") && new URLSearchParams(location.search).has("id")) history.replaceState(null, "", "news.html");
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#news-filters")?.addEventListener("click", e => {
      const b = e.target.closest("[data-filter]");
      if (!b) return;
      filter = b.dataset.filter;
      document.querySelectorAll(".filter-chip").forEach(x => x.classList.toggle("active", x === b));
      renderList();
    });
    document.querySelector("#article-close")?.addEventListener("click", closeArticle);
    document.querySelector("#article-backdrop")?.addEventListener("click", closeArticle);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeArticle(); });
    load();
  });

  /* re-render everything in the new language when the visitor switches */
  window.addEventListener("nodifs:language", () => { if (articles.length) renderAll(); });
})();
