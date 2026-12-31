/* NODIFS – Interactive 3D Photo Globe + Fullscreen Lightbox with Download.
   Turns <div class="photo-globe" data-photo-globe><img>…</div> into a draggable
   3D Fibonacci sphere of photos. Tapping any photo (on the globe or the strip below)
   opens a fullscreen viewer with swipe/keyboard navigation and one-tap download. */
(() => {
  const globeRoot = document.querySelector("[data-photo-globe]");
  if (!globeRoot) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = (key, fallback, vars) => {
    if (window.NODIFSi18n && window.NODIFSi18n.t) return window.NODIFSi18n.t(key, fallback, vars);
    if (!vars) return fallback;
    return fallback.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  };

  const ICONS = {
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  // Collect unique photos from [data-photo-globe]
  const seen = new Set();
  const photos = [];
  globeRoot.querySelectorAll("img").forEach(img => {
    const src = img.getAttribute("src");
    if (!src || seen.has(src)) return;
    seen.add(src);
    photos.push({ src, alt: img.getAttribute("alt") || "" });
  });
  if (!photos.length) return;

  /* ---------- Build Globe DOM ---------- */
  const stage = document.createElement("div");
  stage.className = "photo-globe-stage";
  stage.tabIndex = 0;

  const core = document.createElement("div");
  core.className = "photo-globe-core";
  core.setAttribute("aria-hidden", "true");
  core.innerHTML =
    '<svg viewBox="0 0 200 200">' +
      '<circle cx="100" cy="100" r="96"/>' +
      '<ellipse cx="100" cy="100" rx="96" ry="34"/>' +
      '<ellipse cx="100" cy="100" rx="96" ry="66"/>' +
      '<ellipse cx="100" cy="100" rx="36" ry="96"/>' +
      '<ellipse cx="100" cy="100" rx="68" ry="96"/>' +
      '<line x1="4" y1="100" x2="196" y2="100"/>' +
      '<line x1="100" y1="4" x2="100" y2="196"/>' +
    '</svg>';

  const itemsWrap = document.createElement("div");
  itemsWrap.className = "photo-globe-items";

  const golden = Math.PI * (3 - Math.sqrt(5));
  const tiles = photos.map((photo, i) => {
    const y = 1 - ((i + 0.5) / photos.length) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const ux = Math.cos(theta) * r;
    const uy = y;
    const uz = Math.sin(theta) * r;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "globe-tile";
    btn.dataset.idx = String(i);
    btn.setAttribute("aria-label", T("gallery.viewPhoto", "View photo {n}", { n: i + 1 }));

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    btn.appendChild(img);
    itemsWrap.appendChild(btn);

    return { btn, ux, uy, uz };
  });

  stage.append(core, itemsWrap);

  const bar = document.createElement("div");
  bar.className = "photo-globe-bar";
  const hint = document.createElement("p");
  hint.className = "photo-globe-hint";
  hint.dataset.i18n = "gallery.hint";
  hint.textContent = T("gallery.hint", "Drag to spin the globe · Tap any photo to view & download");

  const spinBtn = document.createElement("button");
  spinBtn.type = "button";
  spinBtn.className = "globe-spin-btn";
  bar.append(hint, spinBtn);

  globeRoot.replaceChildren(stage, bar);

  /* ---------- Fullscreen Lightbox Viewer with Download ---------- */
  const lb = document.createElement("div");
  lb.className = "gallery-lightbox";
  lb.id = "gallery-lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-hidden", "true");
  lb.innerHTML =
    `<div class="lb-bar">` +
      `<span class="lb-count" aria-live="polite"></span>` +
      `<div class="lb-actions">` +
        `<a class="lb-btn lb-download" href="#" download>${ICONS.download}<span data-i18n="gallery.download">Download</span></a>` +
        `<button type="button" class="lb-btn lb-close" aria-label="Close viewer">${ICONS.close}</button>` +
      `</div>` +
    `</div>` +
    `<div class="lb-stage">` +
      `<button type="button" class="lb-nav lb-prev" aria-label="Previous photo">${ICONS.prev}</button>` +
      `<img class="lb-img" src="" alt="">` +
      `<button type="button" class="lb-nav lb-next" aria-label="Next photo">${ICONS.next}</button>` +
    `</div>`;
  document.body.appendChild(lb);

  const lbCount = lb.querySelector(".lb-count");
  const lbDownload = lb.querySelector(".lb-download");
  const lbClose = lb.querySelector(".lb-close");
  const lbStage = lb.querySelector(".lb-stage");
  const lbImg = lb.querySelector(".lb-img");
  const lbPrev = lb.querySelector(".lb-prev");
  const lbNext = lb.querySelector(".lb-next");

  let lbIndex = 0;
  let lastTrigger = null;

  const fileNameFor = (src, idx) => {
    const extMatch = src.match(/\.([a-zA-Z0-9]+)(?:\?.*)?$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
    return `NODIFS-photo-${String(idx + 1).padStart(2, "0")}.${ext}`;
  };

  function showSlide(idx) {
    lbIndex = (idx + photos.length) % photos.length;
    const item = photos[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt || T("gallery.viewPhoto", "View photo {n}", { n: lbIndex + 1 });
    lbCount.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
    lbDownload.href = item.src;
    lbDownload.setAttribute("download", fileNameFor(item.src, lbIndex));
  }

  function openLightbox(idx, triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    showSlide(idx);
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lb.classList.contains("open")) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastTrigger && lastTrigger.isConnected && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  // Reliable Blob download (with native link fallback)
  lbDownload.addEventListener("click", async e => {
    const item = photos[lbIndex];
    if (!item) return;
    const filename = fileNameFor(item.src, lbIndex);
    if (!window.fetch || !window.URL || !URL.createObjectURL) return;
    e.preventDefault();
    try {
      const resp = await fetch(item.src);
      if (!resp.ok) throw new Error("download failed");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (_) {
      window.open(item.src, "_blank", "noopener");
    }
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", e => { e.stopPropagation(); showSlide(lbIndex - 1); });
  lbNext.addEventListener("click", e => { e.stopPropagation(); showSlide(lbIndex + 1); });
  lb.addEventListener("click", e => {
    if (e.target === lb || e.target === lbStage) closeLightbox();
  });

  // Swipe inside lightbox
  let lbTouchX = null;
  lbStage.addEventListener("touchstart", e => { lbTouchX = e.touches[0].clientX; }, { passive: true });
  lbStage.addEventListener("touchend", e => {
    if (lbTouchX === null) return;
    const dx = e.changedTouches[0].clientX - lbTouchX;
    lbTouchX = null;
    if (Math.abs(dx) > 48) showSlide(lbIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showSlide(lbIndex - 1);
    else if (e.key === "ArrowRight") showSlide(lbIndex + 1);
  });

  // Also make the scrolling photo strip below clickable
  document.querySelectorAll(".x-strip img").forEach(img => {
    const src = img.getAttribute("src");
    const idx = photos.findIndex(p => p.src === src);
    if (idx < 0) return;
    img.addEventListener("click", () => openLightbox(idx, img));
  });

  /* ---------- Globe Physics & Interaction ---------- */
  let rotX = -0.18, rotY = 0;
  let velX = 0, velY = 0;
  let paused = reduceMotion;
  let hoveringTile = false;
  let dragging = false;
  let moved = 0;
  let startX = 0, startY = 0, lastX = 0, lastY = 0;
  let radius = 220;

  function measure() {
    radius = Math.min(stage.clientWidth || 320, stage.clientHeight || 320) * 0.37;
  }
  new ResizeObserver(() => { measure(); render(); }).observe(stage);
  measure();

  function updateSpinButton() {
    const label = paused ? T("gallery.play", "Resume rotation") : T("gallery.pause", "Pause rotation");
    spinBtn.innerHTML = `${paused ? ICONS.play : ICONS.pause}<span>${label}</span>`;
    spinBtn.setAttribute("aria-pressed", String(paused));
  }
  spinBtn.addEventListener("click", () => {
    paused = !paused;
    updateSpinButton();
  });

  function render() {
    const sinY = Math.sin(rotY), cosY = Math.cos(rotY);
    const sinX = Math.sin(rotX), cosX = Math.cos(rotX);

    tiles.forEach(({ btn, ux, uy, uz }) => {
      // Rotate around Y then X
      const x1 = ux * cosY + uz * sinY;
      const z1 = -ux * sinY + uz * cosY;
      const y2 = uy * cosX - z1 * sinX;
      const z2 = uy * sinX + z1 * cosX;

      const depth = (z2 + 1) / 2;
      const scale = 0.56 + 0.52 * depth;
      const tx = (x1 * radius).toFixed(1);
      const ty = (y2 * radius).toFixed(1);
      const ry = (x1 * 18).toFixed(1);
      const rx = (-y2 * 12).toFixed(1);

      btn.style.transform = `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, 0) scale(${scale.toFixed(3)}) rotateY(${ry}deg) rotateX(${rx}deg)`;
      btn.style.zIndex = String(Math.round(depth * 100));
      btn.style.opacity = (0.18 + 0.82 * Math.pow(depth, 1.35)).toFixed(3);
      btn.style.pointerEvents = depth > 0.36 ? "auto" : "none";
    });
  }

  // Pointer drag-to-spin on stage (works with mouse, touch, and stylus)
  stage.addEventListener("pointerdown", e => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    moved = 0;
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
    velX = 0; velY = 0;
    stage.classList.add("is-dragging");
  });

  addEventListener("pointermove", e => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved = Math.hypot(e.clientX - startX, e.clientY - startY);
    rotY += dx * 0.0055;
    rotX = Math.max(-1.05, Math.min(1.05, rotX + dy * 0.005));
    velY = dx * 0.0009;
    velX = dy * 0.0008;
    render();
  }, { passive: true });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
  };
  addEventListener("pointerup", endDrag);
  addEventListener("pointercancel", endDrag);

  tiles.forEach(({ btn }, idx) => {
    btn.addEventListener("pointerenter", () => { hoveringTile = true; });
    btn.addEventListener("pointerleave", () => { hoveringTile = false; });
    btn.addEventListener("click", () => {
      if (moved >= 9) return;
      openLightbox(idx, btn);
    });
  });

  stage.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") velY -= 0.015;
    else if (e.key === "ArrowRight") velY += 0.015;
    else if (e.key === "ArrowUp") velX -= 0.012;
    else if (e.key === "ArrowDown") velX += 0.012;
  });

  // Animation loop with IntersectionObserver + tab visibility pause
  let visible = false, raf = 0, lastTs = 0;
  function tick(ts) {
    if (!visible || document.hidden) { raf = 0; return; }
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;

    if (!dragging) {
      if (!paused && !hoveringTile && Math.abs(velY) < 0.0015) {
        rotY += dt * 0.22;
      } else {
        rotY += velY;
        rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
        velY *= 0.93;
        velX *= 0.93;
      }
      render();
    }
    raf = requestAnimationFrame(tick);
  }
  const syncLoop = () => {
    if (visible && !document.hidden && !raf) {
      lastTs = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncLoop();
  }, { threshold: 0.08 }).observe(stage);
  document.addEventListener("visibilitychange", syncLoop);

  /* ---------- Language Refresh ---------- */
  function applyLanguage() {
    hint.textContent = T("gallery.hint", "Drag to spin the globe · Tap any photo to view & download");
    updateSpinButton();
    tiles.forEach(({ btn }, i) => {
      btn.setAttribute("aria-label", T("gallery.viewPhoto", "View photo {n}", { n: i + 1 }));
    });
    lbClose.setAttribute("aria-label", T("gallery.close", "Close viewer"));
    lbPrev.setAttribute("aria-label", T("about.prev", "Previous photo"));
    lbNext.setAttribute("aria-label", T("about.next", "Next photo"));
    const dlText = lbDownload.querySelector("span");
    if (dlText) dlText.textContent = T("gallery.download", "Download");
  }
  window.addEventListener("nodifs:language", applyLanguage);

  applyLanguage();
  render();
})();
