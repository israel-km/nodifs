/* NODIFS – photo book. Turns <div data-book><img>…</div> into a book whose pages turn:
   by themselves, with the arrows, by clicking a page, or with the keyboard arrows.
   To change the photos, edit the <img> list in gallery.html. Styles: css/theme.css */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = (key, fallback) => (window.NODIFSi18n ? window.NODIFSi18n.t(key, fallback) : fallback);

  document.querySelectorAll("[data-book]").forEach(book => {
    const photos = [...book.querySelectorAll("img")];
    if (!photos.length) return;
    if (photos.length % 2) photos.push(photos[0].cloneNode());          /* pages come in pairs */

    const face = (cls, content) => {
      const f = document.createElement("div");
      f.className = "x-face " + cls;
      if (typeof content === "string") f.innerHTML = content; else f.appendChild(content);
      return f;
    };
    const crest = '<img class="x-cover-crest" src="images/logo/nodifs-crest.svg" alt="">';
    const cover = `<div class="x-cover">${crest}<b>NODIFS</b><span>Nova Dhech International French School</span></div>`;
    const back = `<div class="x-cover">${crest}<span data-i18n="footer.motto">${T("footer.motto", "Learn · Connect · Grow")}</span></div>`;

    /* leaf 0: cover / photo 1 — middle leaves: photo / photo — last leaf: photo / back cover */
    const sides = [cover, ...photos, back];
    const leaves = [];
    for (let k = 0; k < sides.length; k += 2) {
      const leaf = document.createElement("div");
      leaf.className = "x-leaf";
      leaf.append(face("x-front", sides[k]), face("x-back", sides[k + 1]));
      leaves.push(leaf);
    }
    const body = document.createElement("div");
    body.className = "x-book-body";
    body.append(...leaves);
    const controls = document.createElement("div");
    controls.className = "x-book-controls";
    controls.innerHTML =
      `<button type="button" class="sl-btn x-book-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>` +
      `<span class="x-book-count" aria-live="polite"></span>` +
      `<button type="button" class="sl-btn x-book-next" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`;
    book.replaceChildren(body, controls);
    book.classList.add("is-built");
    book.tabIndex = 0;

    const count = controls.querySelector(".x-book-count");
    let turned = 0;                                   /* how many leaves lie on the left */
    function render() {
      leaves.forEach((leaf, k) => {
        const flipped = k < turned;
        leaf.classList.toggle("is-turned", flipped);
        leaf.style.zIndex = flipped ? k + 1 : leaves.length - k;
      });
      book.classList.toggle("is-closed", turned === 0);
      book.classList.toggle("is-ended", turned === leaves.length);
      count.textContent = `${String(turned).padStart(2, "0")} / ${String(leaves.length).padStart(2, "0")}`;
    }
    const go = n => { turned = Math.min(Math.max(n, 0), leaves.length); render(); };

    let hovering = false, visible = false, timer = null;
    const stop = () => { clearInterval(timer); timer = null; };
    function start() {
      if (reduce || timer) return;
      timer = setInterval(() => {
        if (hovering || !visible || document.hidden) return;
        go(turned >= leaves.length ? 0 : turned + 1);
      }, 3600);
    }
    const manual = n => { stop(); go(n); setTimeout(start, 9000); };

    controls.querySelector(".x-book-prev").addEventListener("click", () => manual(turned - 1));
    controls.querySelector(".x-book-next").addEventListener("click", () => manual(turned + 1));
    body.addEventListener("click", e => {
      const r = body.getBoundingClientRect();
      manual(e.clientX > r.left + r.width / 2 ? turned + 1 : turned - 1);
    });
    book.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") manual(turned + 1);
      if (e.key === "ArrowLeft") manual(turned - 1);
    });
    book.addEventListener("pointerenter", () => { hovering = true; });
    book.addEventListener("pointerleave", () => { hovering = false; });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 }).observe(book);

    const labels = () => {
      controls.querySelector(".x-book-prev").setAttribute("aria-label", T("about.prev", "Previous photo"));
      controls.querySelector(".x-book-next").setAttribute("aria-label", T("about.next", "Next photo"));
    };
    addEventListener("nodifs:language", labels);
    render();
    start();
  });
})();
