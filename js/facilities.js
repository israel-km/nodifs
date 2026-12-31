(() => {
  const root = document.getElementById("facilities");
  if (!root) return;
  const tabs = [...root.querySelectorAll(".fac-tab")];
  const panels = [...root.querySelectorAll(".fac-panel")];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let inView = false;

  const activeVideo = () => root.querySelector(".fac-panel.active video");
  const syncPlayback = () => {
    panels.forEach(p => {
      const v = p.querySelector("video");
      if (p.classList.contains("active") && inView && !reduceMotion) v.play().catch(() => {});
      else v.pause();
    });
  };

  function show(key) {
    tabs.forEach(t => {
      const on = t.id === "tab-" + key;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
    });
    panels.forEach(p => {
      const on = p.id === "fac-" + key;
      p.classList.toggle("active", on);
      p.hidden = !on;
    });
    syncPlayback();
  }

  tabs.forEach(t => t.addEventListener("click", () => show(t.id.replace("tab-", ""))));

  // Arrow keys move between tabs
  root.querySelector(".fac-tabs").addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = tabs.findIndex(t => t.classList.contains("active"));
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); n.click();
  });

  // Play only the visible tab's video while it is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncPlayback();
    }, { threshold: 0.35 }).observe(root.querySelector(".fac-panels"));
  }

  // Sound buttons (browsers only autoplay while muted)
  const VOL_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5ZM22 9l-6 6M16 9l6 6"/></svg>';
  const VOL_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5ZM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  root.querySelectorAll(".fac-sound").forEach(btn => {
    const v = btn.parentElement.querySelector("video");
    btn.addEventListener("click", () => {
      v.muted = !v.muted;
      btn.innerHTML = v.muted ? VOL_OFF : VOL_ON;
      btn.setAttribute("aria-pressed", String(!v.muted));
      if (!v.muted) v.play().catch(() => {});
    });
  });
})();
