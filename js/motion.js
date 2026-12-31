/* NODIFS – site-wide motion: hero entrance, scroll reveals, counting numbers,
   tilting cards, magnetic buttons, reading progress bar. Styles live in css/motion.css.
   Visitors who ask their device to reduce motion get the plain, still site. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];

  /* ---------- Header shadow + reading progress bar (always on) ---------- */
  const header = document.querySelector(".site-header");
  let bar = document.querySelector(".scroll-progress");          /* the About pages already add one */
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "m-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
  } else bar = null;
  const heroArt = reduce ? null : document.querySelector(".hero-art");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    header?.classList.toggle("is-scrolled", y > 30);
    if (bar) {
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    }
    if (heroArt && y < innerHeight) heroArt.style.translate = `0 ${Math.min(y * 0.12, 30)}px`;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();

  if (reduce) { root.classList.remove("m-js"); return; }
  root.classList.add("m-js");

  /* ---------- Home hero: plays videos/home-logo.mp4 (the logo animation) over the still image when that file exists ---------- */
  const heroPhoto = document.querySelector(".hero > .hero-art");
  if (heroPhoto) {
    const v = document.createElement("video");
    v.className = "hero-video";
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.addEventListener("loadeddata", () => { v.classList.add("is-on"); v.play().catch(() => {}); }, { once: true });
    const film = heroPhoto.dataset.film, [from, to] = (heroPhoto.dataset.clip || "").split(",").map(Number);
    let triedFilm = false;
    v.addEventListener("error", () => {
      if (triedFilm || !film) return v.remove();
      triedFilm = true;
      if (to > from) v.addEventListener("timeupdate", () => { if (v.currentTime >= to) v.currentTime = from; });
      v.src = film + "#t=" + (from || 0);
    });
    v.src = "videos/home-logo.mp4";
    heroPhoto.after(v);
    new IntersectionObserver(([entry]) => { entry.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  }

  /* ---------- Hero entrance: lines rise, headline words slide up one by one ---------- */
  const intro = document.querySelector(".hero-content") ||
    document.querySelector("main > .page-hero:first-child:not(.hero-slideshow) .container");
  const headline = intro?.querySelector("h1");

  function splitWords(el, animate) {
    const words = el.textContent.trim().split(/\s+/);
    el.replaceChildren();
    words.forEach((word, k) => {
      const mask = document.createElement("span");
      mask.className = "m-w";
      const inner = document.createElement("span");
      inner.style.setProperty("--w", k);
      inner.textContent = word;
      mask.appendChild(inner);
      el.append(mask, k < words.length - 1 ? " " : "");
    });
    el.classList.add("m-split");
    el.classList.toggle("m-static", !animate);
  }

  if (intro) {
    [...intro.children].forEach((child, k) => child.style.setProperty("--i", k));
    const hero = intro.closest(".page-hero");
    if (hero && !hero.classList.contains("page-hero-video") && !hero.classList.contains("page-hero-3d")) {
      const ring = document.createElement("span");
      ring.className = "m-ring";
      ring.setAttribute("aria-hidden", "true");
      hero.prepend(ring);
    }
    const bgVideo = hero?.querySelector(".page-hero-bg");
    if (bgVideo) {
      new IntersectionObserver(([entry]) => { entry.isIntersecting ? bgVideo.play().catch(() => {}) : bgVideo.pause(); }).observe(bgVideo);
    }
  }
  let started = false;
  function startIntro() {
    if (started) return;
    started = true;
    if (headline) splitWords(headline, true);
    root.classList.add("m-ready");
  }
  /* wait for the translated text so the headline animates once, in the right language */
  addEventListener("nodifs:language", () => {
    if (!started) startIntro();
    else if (headline) splitWords(headline, false);
  });
  setTimeout(startIntro, 1500);

  /* ---------- Scroll reveals ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("m-in");
    io.unobserve(entry.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  function tag(el, type, index) {
    if (el.dataset.m || el.matches("[data-anim],.anim") || el.parentElement?.matches("[data-stagger]")) return;
    el.classList.remove("reveal", "visible");                    /* this file takes over from the simple fade */
    el.dataset.m = type;
    if (index) el.style.setProperty("--i", index);
    io.observe(el);
  }
  const group = (selector, type) => $$(selector).forEach(parent =>
    [...parent.children].forEach((child, k) => tag(child, type, k)));
  const each = (selector, type) => $$(selector).forEach(el => tag(el, type, 0));

  group(".stats-grid", "zoom");
  group(".program-grid", "up");
  group(".steps-grid", "up");
  group(".checklist", "right");
  group(".requirements", "left");
  group(".language-chips", "pop");
  group(".filter-row", "pop");
  group(".footer-grid", "up");
  group(".cta-inner", "up");
  $$(".language-offer").forEach(box => [...box.children].forEach((child, k) => {
    if (!child.matches(".language-chips")) tag(child, "up", k);
  }));
  $$(".contact-detail").forEach((el, k) => tag(el, "left", k));
  each(".map-placeholder", "zoom");
  each(".form-card", "right");
  each(".section-heading:not(.reveal)", "up");
  each(".section-title-row", "up");
  $$(".split-content").forEach(row => {
    const [first, second] = row.children;
    if (first) tag(first, "left", 0);
    if (second && !second.matches(".checklist")) tag(second, "right", 0);
  });

  /* news cards on the home page arrive later (and again when the language changes) */
  const homeNews = document.querySelector("#home-news");
  if (homeNews) {
    const tagNews = () => $$(".news-card", homeNews).forEach((card, k) => tag(card, "up", k));
    new MutationObserver(tagNews).observe(homeNews, { childList: true });
    tagNews();
  }

  /* ---------- Numbers count up when they come into view ---------- */
  const counters = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    counters.unobserve(entry.target);
    const el = entry.target;
    const match = el.textContent.trim().match(/^(\D*)([\d,]+)(.*)$/);
    if (!match) return;
    const [, before, digits, after] = match;
    const target = parseInt(digits.replace(/,/g, ""), 10);
    const grouped = digits.includes(",");
    const duration = 1700;
    const t0 = performance.now();
    const frame = now => {
      const p = Math.min((now - t0) / duration, 1);
      const value = Math.round(target * (1 - Math.pow(1 - p, 4)));
      el.textContent = before + (grouped ? value.toLocaleString("en-US") : value) + after;
      if (p < 1) requestAnimationFrame(frame);
    };
    el.textContent = before + "0" + after;
    requestAnimationFrame(frame);
  }), { threshold: 0.6 });
  $$(".stat-card strong").forEach(el => counters.observe(el));

  /* ---------- Pointer effects (mouse only) ---------- */
  if (!finePointer) return;

  /* cards lean towards the pointer and carry a soft spotlight */
  const TILT = ".building,.stat-card,.program-card,.steps-grid article,.news-card";
  let tilted = null;
  document.addEventListener("pointermove", e => {
    const card = e.target.closest?.(TILT) || null;
    if (tilted && tilted !== card) {
      tilted.style.removeProperty("--rx");
      tilted.style.removeProperty("--ry");
    }
    tilted = card;
    if (!card) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    card.style.setProperty("--rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
  }, { passive: true });

  /* main buttons are gently pulled towards the pointer */
  $$(".hero-actions .btn,.cta-inner .btn,.main-nav .nav-apply,.form-card .btn").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.translate = `${(dx * 0.22).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.translate = ""; });
  });
})();
