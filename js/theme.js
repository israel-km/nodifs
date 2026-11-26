/* NODIFS – dark theme behaviour: opening loader, scroll-lit statement, sticky school stages,
   highlighted word list, sliding giant headline. Styles: css/theme.css */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

  /* ---------- Opening loader (first page of a visit only) ---------- */
  const go = () => { root.classList.remove("x-loading"); root.classList.add("x-go"); };
  if (root.classList.contains("x-loading") && !reduce) {
    const loader = document.createElement("div");
    loader.className = "x-loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML = `<img src="images/logo/nodifs-crest.svg" alt=""><div class="x-loader-line"><i></i></div><b>0%</b>`;
    document.body.appendChild(loader);
    const fill = loader.querySelector("i");
    const label = loader.querySelector("b");
    const t0 = performance.now();
    const duration = 1500;
    const tick = now => {
      const p = clamp((now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      fill.style.transform = `scaleX(${eased})`;
      label.textContent = Math.round(eased * 100) + "%";
      if (p < 1) return requestAnimationFrame(tick);
      loader.classList.add("is-done");
      go();
      setTimeout(() => loader.remove(), 900);
    };
    requestAnimationFrame(tick);
    try { sessionStorage.setItem("nodifs_seen", "1"); } catch (_) { /* private mode */ }
  } else go();

  /* ---------- Statement whose words light up as you scroll ---------- */
  const lit = [...document.querySelectorAll(".x-lit")];
  function splitLit() {
    lit.forEach(el => {
      const words = el.textContent.trim().split(/\s+/);
      el.replaceChildren();
      words.forEach((w, k) => {
        const s = document.createElement("span");
        s.textContent = w;
        el.append(s, k < words.length - 1 ? " " : "");
      });
    });
    update();
  }

  /* ---------- Sticky school stages ---------- */
  const stages = document.querySelector(".x-stages-track");
  const stageItems = stages ? [...stages.querySelectorAll(".x-stage")] : [];
  const stageShots = stages ? [...stages.querySelectorAll(".x-stage-shot")] : [];
  const stageDots = stages ? [...stages.querySelectorAll(".x-rail b")] : [];
  const railFill = stages?.querySelector(".x-rail i");

  /* ---------- Word list + giant headline ---------- */
  const words = [...document.querySelectorAll(".x-words-list li")];
  const giants = [...document.querySelectorAll(".x-giant span")];
  const bar = document.querySelector(".x-bar");

  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    bar?.classList.toggle("is-scrolled", scrollY > 40);

    lit.forEach(el => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.35));
      const spans = el.children;
      const upto = Math.round(p * spans.length);
      for (let k = 0; k < spans.length; k++) spans[k].classList.toggle("is-on", reduce || k < upto);
    });

    if (stages) {
      const r = stages.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(r.height - vh, 1));
      const active = Math.min(stageItems.length - 1, Math.floor(p * stageItems.length));
      stageItems.forEach((s, k) => s.classList.toggle("is-on", k === active));
      stageShots.forEach((s, k) => s.classList.toggle("is-on", k === active));
      stageDots.forEach((d, k) => d.classList.toggle("is-on", k <= active));
      if (railFill) railFill.style.transform = `scaleY(${p})`;
    }

    if (words.length) {
      let best = null, bestGap = Infinity;
      words.forEach(li => {
        const r = li.getBoundingClientRect();
        const gap = Math.abs(r.top + r.height / 2 - vh / 2);
        if (gap < bestGap) { bestGap = gap; best = li; }
      });
      words.forEach(li => li.classList.toggle("is-on", li === best));
    }

    if (!reduce) giants.forEach(g => {
      const r = g.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = clamp((vh - r.top) / (vh + r.height));
      g.style.transform = `translate3d(${(0.5 - p) * 18}%,0,0)`;
    });
  }
  /* ---------- 3D photo ring: spins by itself, faster with scrolling, and can be dragged ---------- */
  document.querySelectorAll("[data-ring]").forEach(stage => {
    const ring = stage.querySelector(".x-orbit-ring");
    if (!ring) return;
    let angle = 0, velocity = 0, dragging = false, lastX = 0, lastScroll = scrollY, visible = false, raf = 0;
    const paint = () => ring.style.setProperty("--spin", angle.toFixed(2) + "deg");
    const tick = () => {
      if (!dragging) {
        angle += 0.11 + velocity;
        velocity *= 0.94;
      }
      paint();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !reduce;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    }).observe(stage);
    addEventListener("scroll", () => {
      const dy = scrollY - lastScroll;
      lastScroll = scrollY;
      if (visible) velocity += clamp(dy * 0.012, -1.6, 1.6);
    }, { passive: true });
    stage.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; velocity = 0; stage.classList.add("is-dragging"); });
    addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      angle += dx * 0.25;
      velocity = dx * 0.25;
      if (reduce) paint();
    }, { passive: true });
    const release = () => { dragging = false; stage.classList.remove("is-dragging"); };
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    paint();
  });

  /* ---------- Depth: opening text and stage photos lean towards the mouse ---------- */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const leaners = [...document.querySelectorAll(".x-hero-grid,.x-hero-foot,.x-stage-shots")];
    if (leaners.length) addEventListener("pointermove", e => {
      const x = (e.clientX / innerWidth - 0.5).toFixed(3), y = (e.clientY / innerHeight - 0.5).toFixed(3);
      leaners.forEach(el => { el.style.setProperty("--px", x); el.style.setProperty("--py", y); });
    }, { passive: true });
  }

  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update, { passive: true });
  addEventListener("nodifs:language", splitLit);
  splitLit();
})();
