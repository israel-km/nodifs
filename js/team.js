/* NODIFS – Team section: builds ordered, grouped cards from data/team.json
   matching the hierarchical Our Teams layout, with a centered profile modal
   for "Read More" and full EN / FR / ZH language switching. */
(() => {
  const grid = document.querySelector("#team-grid");
  const studentGovernmentGrid = document.querySelector("#student-government-grid");
  if (!grid) return;

  const GROUPS = [
    { id: "executive", key: "team.group.executive", fallback: "Executive Leadership" },
    { id: "leadership", key: "team.group.leadership", fallback: "School Leadership & Administration" },
    { id: "faculty", key: "team.group.faculty", fallback: "Faculty & Teaching Staff" },
    { id: "student-government", key: "team.group.studentGovernment", fallback: "Student Government" }
  ];
  const GROUP_IDS = new Set(GROUPS.map(g => g.id));
  const STUDENT_LEVELS = [
    { id: "maternelle", key: "team.level.maternelle", fallback: "Maternelle" },
    { id: "primary", key: "team.level.primary", fallback: "Primary" },
    { id: "secondary", key: "team.level.secondary", fallback: "Secondary" }
  ];
  const STUDENT_TIERS = [
    { id: "president", key: "team.rank.president", fallback: "President" },
    { id: "vice-presidents", key: "team.rank.vicePresidents", fallback: "Vice-Presidents" },
    { id: "secretariat", key: "team.rank.secretariat", fallback: "Secretariat" },
    { id: "ministers", key: "team.rank.ministers", fallback: "Ministers" },
    { id: "deputy-ministers", key: "team.rank.deputyMinisters", fallback: "Deputy Ministers" },
    { id: "members", key: "team.group.studentGovernment", fallback: "Student Government" }
  ];

  const T = (key, fallback) => (window.NODIFSi18n && window.NODIFSi18n.t && window.NODIFSi18n.t(key)) || fallback;
  const lang = () => document.documentElement.lang || "en";
  const pick = (obj, code) => (obj && (obj[code] || obj.en)) || "";
  const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const arrowSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const studentHierarchyRank = person => {
    const role = person.role && person.role.en ? person.role.en : "";
    if (/First Vice-President/.test(role)) return 20;
    if (/Second Vice-President/.test(role)) return 30;
    if (/Vice-President/.test(role)) return 40;
    if (/President/.test(role)) return 10;
    if (/Secretary General/.test(role)) return 50;
    if (/Deputy Secretary/.test(role)) return 60;
    if (/Deputy Minister/.test(role) || /Vice-Minister/.test(role)) return 80;
    if (/Minister/.test(role)) return 70;
    return 90;
  };
  const studentHierarchyTier = person => {
    const r = studentHierarchyRank(person);
    if (r === 10) return "president";
    if (r >= 20 && r <= 40) return "vice-presidents";
    if (r === 50 || r === 60) return "secretariat";
    if (r === 70) return "ministers";
    if (r === 80) return "deputy-ministers";
    return "members";
  };

  let entries = [];
  let sectionHeads = [];
  let studentLevelHeads = [];
  let studentTierHeads = [];
  let activeEntry = null;
  let lastTrigger = null;

  /* ---------- Centered Profile Modal ---------- */
  const backdrop = document.createElement("div");
  backdrop.className = "staff-modal-backdrop";
  backdrop.id = "staff-modal-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.innerHTML =
    `<div class="staff-modal" role="dialog" aria-modal="true" aria-labelledby="staff-modal-name">` +
      `<button type="button" class="staff-modal-close" aria-label="Close profile">&times;</button>` +
      `<div class="staff-modal-header">` +
        `<div class="staff-modal-photo"></div>` +
        `<div class="staff-modal-info">` +
          `<span class="staff-modal-group"></span>` +
          `<h3 id="staff-modal-name"></h3>` +
          `<p class="staff-modal-role"></p>` +
        `</div>` +
      `</div>` +
      `<div class="staff-modal-divider" aria-hidden="true"></div>` +
      `<div class="staff-modal-body"><p class="staff-modal-bio"></p></div>` +
    `</div>`;
  document.body.appendChild(backdrop);

  const modalCloseBtn = backdrop.querySelector(".staff-modal-close");
  const modalPhoto = backdrop.querySelector(".staff-modal-photo");
  const modalGroup = backdrop.querySelector(".staff-modal-group");
  const modalName = backdrop.querySelector("#staff-modal-name");
  const modalRole = backdrop.querySelector(".staff-modal-role");
  const modalBio = backdrop.querySelector(".staff-modal-bio");

  function renderPhoto(container, person) {
    container.replaceChildren();
    container.classList.remove("no-photo");
    const showInitials = () => {
      container.classList.add("no-photo");
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      span.textContent = initials(person.name);
      container.replaceChildren(span);
    };
    if (person.photo) {
      const img = new Image();
      img.alt = person.name;
      img.loading = "lazy";
      img.decoding = "async";
      if (person.photoPosition) img.style.objectPosition = person.photoPosition;
      img.addEventListener("error", showInitials);
      img.src = person.photo;
      container.appendChild(img);
    } else {
      showInitials();
    }
  }

  function populateModal(entry) {
    const code = lang();
    const { person, groupDef } = entry;
    renderPhoto(modalPhoto, person);
    modalGroup.textContent = T(groupDef.key, groupDef.fallback);
    modalName.textContent = person.name;
    modalRole.textContent = pick(person.role, code);
    modalBio.textContent = pick(person.bio, code);
    modalCloseBtn.setAttribute("aria-label", T("team.closeModal", "Close profile"));
  }

  function openModal(entry, triggerEl) {
    activeEntry = entry;
    lastTrigger = triggerEl || document.activeElement;
    populateModal(entry);
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (!backdrop.classList.contains("open")) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    activeEntry = null;
    if (lastTrigger && lastTrigger.isConnected && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  modalCloseBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", e => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && backdrop.classList.contains("open")) closeModal();
  });

  /* ---------- Build Grouped Cards ---------- */
  function buildCard(person, groupDef, indexInGroup) {
    const card = document.createElement("article");
    card.className = "team-card";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-haspopup", "dialog");
    card.dataset.anim = "zoom";
    card.style.setProperty("--d", indexInGroup % 3);

    const photo = document.createElement("div");
    photo.className = "team-photo";
    renderPhoto(photo, person);

    const body = document.createElement("div");
    body.className = "team-body";
    body.innerHTML =
      `<h4></h4><p class="team-role"></p>` +
      `<div class="bio is-clamped"><p></p></div>` +
      `<button type="button" class="bio-toggle"><span></span>${arrowSvg}</button>`;
    body.querySelector("h4").textContent = person.name;

    card.append(photo, body);
    const entry = {
      person,
      groupDef,
      card,
      roleEl: body.querySelector(".team-role"),
      bioText: body.querySelector(".bio p"),
      btn: body.querySelector(".bio-toggle")
    };

    entry.btn.addEventListener("click", e => {
      e.stopPropagation();
      openModal(entry, entry.btn);
    });
    card.addEventListener("click", () => openModal(entry, card));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(entry, card);
      }
    });

    return entry;
  }

  function applyLanguage() {
    const code = lang();
    const readMoreLabel = T("about.readMore", "Read More");
    sectionHeads.forEach(({ def, titleEl }) => {
      titleEl.textContent = T(def.key, def.fallback);
    });
    studentLevelHeads.forEach(({ def, titleEl }) => {
      titleEl.textContent = T(def.key, def.fallback);
    });
    studentTierHeads.forEach(({ def, labelEl }) => {
      labelEl.textContent = T(def.key, def.fallback);
    });
    entries.forEach(entry => {
      const role = pick(entry.person.role, code);
      entry.roleEl.textContent = role;
      entry.bioText.textContent = pick(entry.person.bio, code);
      entry.btn.firstElementChild.textContent = readMoreLabel;
      entry.card.setAttribute("aria-label", `${entry.person.name} — ${role}`);
    });
    modalCloseBtn.setAttribute("aria-label", T("team.closeModal", "Close profile"));
    if (activeEntry) populateModal(activeEntry);
  }

  function renderStudentGovernmentLevels(members, groupDef) {
    const sgFragments = [];
    STUDENT_LEVELS.forEach(level => {
      const levelMembers = members
        .filter(person => person.level === level.id)
        .slice()
        .sort((a, b) => studentHierarchyRank(a) - studentHierarchyRank(b) || a.name.localeCompare(b.name));
      if (!levelMembers.length) return;

      const levelSection = document.createElement("section");
      levelSection.className = "team-section sg-level-section";
      levelSection.dataset.level = level.id;

      const header = document.createElement("header");
      header.className = "team-section-header";
      const titleEl = document.createElement("h3");
      titleEl.className = "team-section-title";
      titleEl.textContent = T(level.key, level.fallback);
      studentLevelHeads.push({ def: level, titleEl });
      const accent = document.createElement("div");
      accent.className = "title-accent";
      accent.setAttribute("aria-hidden", "true");
      header.append(titleEl, accent);
      levelSection.appendChild(header);

      const tiersWrap = document.createElement("div");
      tiersWrap.className = "sg-tiers";

      let cardIndex = 0;
      STUDENT_TIERS.forEach(tier => {
        const tierMembers = levelMembers.filter(person => studentHierarchyTier(person) === tier.id);
        if (!tierMembers.length) return;

        const tierEl = document.createElement("div");
        tierEl.className = "sg-tier";
        tierEl.dataset.tier = tier.id;

        const labelEl = document.createElement("p");
        labelEl.className = "sg-tier-label";
        labelEl.textContent = T(tier.key, tier.fallback);
        studentTierHeads.push({ def: tier, labelEl });

        const cardsGrid = document.createElement("div");
        cardsGrid.className = "team-cards-grid sg-tier-grid";
        cardsGrid.dataset.count = String(Math.min(tierMembers.length, 3));
        tierMembers.forEach(person => {
          const entry = buildCard(person, groupDef, cardIndex++);
          entries.push(entry);
          cardsGrid.appendChild(entry.card);
        });

        tierEl.append(labelEl, cardsGrid);
        tiersWrap.appendChild(tierEl);
      });

      levelSection.appendChild(tiersWrap);
      sgFragments.push(levelSection);
    });
    return sgFragments;
  }

  fetch("data/team.json?v=20270102b")
    .then(r => { if (!r.ok) throw new Error("team.json"); return r.json(); })
    .then(people => {
      grid.classList.add("has-sections");
      const buckets = new Map(GROUPS.map(g => [g.id, []]));
      people.forEach(person => {
        const gid = GROUP_IDS.has(person.group) ? person.group : "faculty";
        buckets.get(gid).push(person);
      });

      entries = [];
      sectionHeads = [];
      studentLevelHeads = [];
      studentTierHeads = [];
      const fragments = [];

      GROUPS.forEach(def => {
        const members = buckets.get(def.id);
        if (!members || !members.length) return;

        if (def.id === "student-government") {
          const sgFragments = renderStudentGovernmentLevels(members, def);
          if (studentGovernmentGrid) {
            studentGovernmentGrid.classList.add("has-sections");
            studentGovernmentGrid.replaceChildren(...sgFragments);
          } else {
            const sgWrapper = document.createElement("section");
            sgWrapper.className = "team-section sg-wrapper";
            sgWrapper.dataset.group = def.id;
            const sgHeader = document.createElement("header");
            sgHeader.className = "team-section-header";
            const sgTitle = document.createElement("h3");
            sgTitle.className = "team-section-title";
            const sgAccent = document.createElement("div");
            sgAccent.className = "title-accent";
            sgAccent.setAttribute("aria-hidden", "true");
            sgHeader.append(sgTitle, sgAccent);
            sectionHeads.push({ def, titleEl: sgTitle });
            const sgInner = document.createElement("div");
            sgInner.className = "team-grid has-sections";
            sgInner.append(...sgFragments);
            sgWrapper.append(sgHeader, sgInner);
            fragments.push(sgWrapper);
          }
          return;
        }

        const section = document.createElement("section");
        section.className = "team-section";
        section.dataset.group = def.id;

        const header = document.createElement("header");
        header.className = "team-section-header";
        const titleEl = document.createElement("h3");
        titleEl.className = "team-section-title";
        const accent = document.createElement("div");
        accent.className = "title-accent";
        accent.setAttribute("aria-hidden", "true");
        header.append(titleEl, accent);
        sectionHeads.push({ def, titleEl });

        const cardsGrid = document.createElement("div");
        cardsGrid.className = "team-cards-grid";
        members.forEach((person, idx) => {
          const entry = buildCard(person, def, idx);
          entries.push(entry);
          cardsGrid.appendChild(entry.card);
        });

        section.append(header, cardsGrid);
        fragments.push(section);
      });

      grid.replaceChildren(...fragments);
      applyLanguage();
      if (window.NODIFSMotion) entries.forEach(e => window.NODIFSMotion.reveal(e.card));
    })
    .catch(() => {
      const msg = document.createElement("p");
      msg.className = "empty-news";
      msg.textContent = T("about.teamError", "The team could not be loaded. Please open the site through a web server (see README).");
      grid.replaceChildren(msg);
    });

  window.addEventListener("nodifs:language", applyLanguage);
})();
