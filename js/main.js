/* NODIFS – shared page furniture: fixed logo + menu button, full-screen menu, footer,
   smooth anchor links, simple reveals and the demo forms. Styles: css/theme.css */
(() => {
  const path = location.pathname.split("/").pop() || "index.html";

  /* Menu: [page, translation key, sub-links]. Sub-links are [url, translation key, English text]. */
  const nav = [
    ["index.html", "nav.home", null],
    ["about.html", "nav.about", [["about.html", "nav.about", "About"], ["our-teams.html", "nav.ourTeams", "Our Teams"], ["gallery.html", "nav.gallery", "Gallery"], ["contact.html#contact-form", "nav.partnerships", "Collaboration & Partnerships"]]],
    ["academics.html", "nav.academics", [["academics.html#pathways", "acad.pathEyebrow", "Learning pathways"], ["academics.html#approach", "acad.approachEyebrow", "Our approach"], ["academics.html#languages", "acad.langEyebrow", "A multilingual community"]]],
    ["admissions.html", "nav.admissions", [["admissions.html#process", "adm.procEyebrow", "The process"], ["admissions.html#documents", "adm.prepEyebrow", "Before you apply"], ["admissions.html#admissions-form", "adm.formTitle", "Request admissions information"]]],
    ["news.html", "nav.news", null],
    ["contact.html", "nav.contact", null]
  ];
  const L = { "nav.home": "Home", "nav.about": "About", "nav.academics": "Academics", "nav.admissions": "Admissions", "nav.news": "News & Events", "nav.contact": "Contact" };
  const arrow = '<svg class="x-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const isActive = ([url, , children]) => path === url || (children || []).some(c => c[0] === path);
  let current = nav.findIndex(isActive);
  if (current < 0) current = 0;
  const pad = n => String(n + 1).padStart(2, "0");

  const social = window.NODIFSsocial;
  const GLOBE_ICON = '<svg class="inline-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>';
  const MAIL_ICON = '<svg class="inline-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';

  /* ---------- Fixed bar + full-screen menu ---------- */
  const header = document.querySelector("#site-header");
  if (header) header.innerHTML =
    `<div class="x-bar">` +
      `<a class="x-logo" href="index.html" aria-label="NODIFS home" data-i18n-aria="brand.home"><img src="images/logo/nodifs-crest.svg" alt=""></a>` +
      `<div class="x-tools">` +
        (social ? social.headerBar() : "") +
        `<div class="language"><button type="button" id="language-toggle" class="language-toggle" aria-expanded="false" aria-haspopup="true">${GLOBE_ICON}<span id="language-current">English</span></button><div id="language-menu" class="language-menu" role="menu"></div></div>` +
        `<button type="button" class="x-pill" id="nav-toggle" aria-expanded="false" aria-controls="x-menu" aria-label="Open navigation" data-i18n-aria="nav.open"><span>NODIFS</span><i aria-hidden="true"><b></b><b></b></i></button>` +
      `</div>` +
    `</div>` +
    `<div class="x-menu" id="x-menu" aria-hidden="true"><div class="x-menu-inner">` +
      `<div class="x-menu-nav"><p class="x-label" data-i18n="nav.main">Main navigation</p>` +
        `<nav class="x-nav" id="main-nav" aria-label="Main navigation" data-i18n-aria="nav.main">` +
          nav.map((item, k) => {
            const [url, key, children] = item;
            return `<div class="x-nav-item" style="--n:${k}"><a class="x-nav-link${isActive(item) ? " active" : ""}" href="${url}" data-k="${k}"><span data-i18n="${key}">${L[key]}</span></a>` +
              (children ? `<div class="x-nav-kids">${children.map(([u, kk, fb]) => `<a href="${u}" data-i18n="${kk}">${fb}</a>`).join("")}</div>` : "") + `</div>`;
          }).join("") +
        `</nav>` +
        (social ? social.menuRow() : "") +
        `<div class="x-menu-small"><strong>Nova Dhech International</strong><span data-i18n="top.tagline">A bilingual education for a connected world</span><a href="mailto:novadhech@gmail.com">${MAIL_ICON}novadhech@gmail.com</a><span data-i18n="footer.location">Kizungu Road, Kampala, Uganda · near Latitude 0°</span></div>` +
      `</div>` +
      `<div class="x-menu-side"><p class="x-label" data-i18n="footer.explore">Explore</p>` +
        nav.map(([url, key, children], k) =>
          `<div class="x-sub${k === current ? " is-on" : ""}" data-for="${k}">` +
          (children || [[url, key, L[key]]]).map(([u, kk, fb], n) =>
            `<a class="x-sub-row" href="${u}" style="--n:${n}"><i class="x-tile">${pad(n)}</i><b data-i18n="${kk}">${fb}</b>${arrow}</a>`).join("") +
          `</div>`).join("") +
        `<a class="btn btn-red x-menu-apply" href="admissions.html" data-i18n="nav.apply">Apply Now</a>` +
      `</div>` +
    `</div></div>`;

  const menu = document.querySelector("#x-menu");
  const pill = document.querySelector("#nav-toggle");
  function setMenu(open) {
    if (!menu || !pill) return;
    document.documentElement.classList.toggle("x-menu-open", open);
    document.body.classList.toggle("no-scroll", open);
    menu.setAttribute("aria-hidden", String(!open));
    pill.setAttribute("aria-expanded", String(open));
  }
  pill?.addEventListener("click", () => setMenu(!document.documentElement.classList.contains("x-menu-open")));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  menu?.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  const showSub = k => menu?.querySelectorAll(".x-sub").forEach(s => s.classList.toggle("is-on", s.dataset.for === String(k)));
  menu?.querySelectorAll(".x-nav-link").forEach(link => {
    link.addEventListener("pointerenter", () => showSub(link.dataset.k));
    link.addEventListener("focus", () => showSub(link.dataset.k));
  });

  /* ---------- Footer ---------- */
  const footer = document.querySelector("#site-footer");
  if (footer) footer.innerHTML =
    `<footer class="site-footer"><div class="container footer-grid">` +
      `<div class="footer-brand"><a class="x-logo" href="index.html" aria-label="NODIFS home"><img src="images/logo/nodifs-crest.svg" alt=""></a><p data-i18n="footer.blurb">A bilingual French–English school community in Kampala, preparing learners for a world of possibility.</p></div>` +
      `<div class="footer-col"><h3 data-i18n="footer.explore">Explore</h3><a href="about.html" data-i18n="nav.about">About</a><a href="academics.html" data-i18n="nav.academics">Academics</a><a href="admissions.html" data-i18n="nav.admissions">Admissions</a><a href="news.html" data-i18n="nav.news">News & Events</a></div>` +
      `<div class="footer-col"><h3 data-i18n="footer.contact">Contact us</h3><a href="mailto:novadhech@gmail.com">${MAIL_ICON}novadhech@gmail.com</a><p data-i18n="footer.location">Kizungu Road, Kampala, Uganda · near Latitude 0°</p><a href="contact.html" data-i18n="nav.contact">Contact</a></div>` +
      `<div class="footer-col"><h3 data-i18n="footer.social">Stay connected</h3><p data-i18n="footer.updates">Updates from our school community.</p><a href="news.html" data-i18n="footer.newsLink">News & events →</a></div>` +
    `</div>` +
    (social ? `<div class="container">${social.footerSection()}</div>` : "") +
    `<div class="footer-bottom"><div class="container"><span>© <span id="year"></span> NODIFS. <span data-i18n="footer.rights">All rights reserved.</span></span><span data-i18n="footer.motto">Learn · Connect · Grow</span></div></div>` +
    `<div class="x-wordmark" aria-hidden="true">NODIFS</div></footer>`;
  document.querySelector("#year")?.replaceChildren(document.createTextNode(String(new Date().getFullYear())));

  /* ---------- Smooth scrolling for on-page links ---------- */
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const target = document.querySelector(a.getAttribute("href"));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  /* ---------- Simple fade-in for .reveal blocks ---------- */
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
  } else document.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));

  /* ---------- Admissions form: emails the enquiry to the school (js/enquiry.js) ---------- */
  const T = (key, fallback) => (window.NODIFSi18n ? window.NODIFSi18n.t(key, fallback) : fallback) || fallback;
  document.querySelectorAll("form#admissions-form").forEach(form => form.addEventListener("submit", async e => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    const button = form.querySelector('button[type="submit"]');
    const say = (text, state) => { if (status) { status.textContent = text; status.dataset.state = state; } };
    if (!window.NODIFSenquiry) return say(T("form.failed", "Sorry, your enquiry could not be sent. Please try again, or contact the school by WhatsApp or email."), "error");
    const f = new FormData(form);
    if (button) button.disabled = true;
    say(T("form.sending", "Sending your enquiry…"), "sending");
    const ok = await window.NODIFSenquiry.send({ name: f.get("name"), email: f.get("email"), grade: f.get("grade"), message: f.get("message"), source: "Admissions form" });
    if (button) button.disabled = false;
    if (ok) { form.reset(); say(T("form.sent", "Thank you. Your enquiry has been sent to the school. We will reply to the email address you gave."), "ok"); }
    else say(T("form.failed", "Sorry, your enquiry could not be sent. Please try again, or contact the school by WhatsApp or email."), "error");
  }));

  /* ---------- Contact form: emails the message to the school (js/enquiry.js) ---------- */
  document.querySelectorAll("form#contact-form").forEach(form => form.addEventListener("submit", async e => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    const button = form.querySelector('button[type="submit"]');
    const say = (text, state) => { if (status) { status.textContent = text; status.dataset.state = state; } };
    if (!window.NODIFSenquiry) return say(T("form.contactFailed", "Sorry, your message could not be sent. Please try again, or contact the school by WhatsApp or email."), "error");
    const f = new FormData(form);
    if (button) button.disabled = true;
    say(T("form.contactSending", "Sending your message…"), "sending");
    const ok = await window.NODIFSenquiry.send({ name: f.get("name"), email: f.get("email"), topic: f.get("topic"), message: f.get("message"), source: "Contact form" });
    if (button) button.disabled = false;
    if (ok) { form.reset(); say(T("form.contactSent", "Thank you. Your message has been sent to the school. We will reply to the email address you gave."), "ok"); }
    else say(T("form.contactFailed", "Sorry, your message could not be sent. Please try again, or contact the school by WhatsApp or email."), "error");
  }));
})();
