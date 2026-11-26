/* NODIFS GPT – on-page assistant.
   Works in all five site languages: the interface, the answers and the keyword matching.
   Answers are put together from the site's own translated text (lang/*.json) and the news list
   (data/news.json), so they always say what the pages say. Each answer comes with buttons that
   open the right page, and with suggestions for what to ask next.
   Set CONFIG.apiEndpoint to use the optional Node backend (server.js); the chosen language is sent along. */
(() => {
  const CONFIG = { apiEndpoint: null };
  const SCHOOL = { email: "novadhech@gmail.com", phone: "+256 757 925173", whatsapp: "256757925173" };
  const AVATAR = "images/logo/nodifs-crest.svg";
  const VOICE = { en: "en-US", fr: "fr-FR", sw: "sw-KE", ln: "fr-FR", lg: "en-UG" };   /* browsers have no Lingala/Luganda voices */

  /* suggestion buttons: [topic, translation key of the label, English label] */
  const QUICK = [
    ["apply", "chat.apply", "How do I apply?"], ["programs", "chat.programs", "What programs do you offer?"],
    ["location", "chat.location", "Where are you located?"], ["fees", "chat.fees", "Tuition fees?"],
    ["facilities", "fac.eyebrow", "Our Facilities"], ["contact", "footer.contact", "Contact us"],
    ["news", "news.eyebrow", "Latest News"], ["languages", "acad.langEyebrow", "A multilingual community"],
    ["values", "about.valuesTitle", "Our values"]
  ];

  /* topics, with keywords in English, French, Kiswahili, Lingala and Luganda (accents are ignored when matching) */
  const TOPICS = [
    { id: "apply", keys: ["apply", "admission", "enquir", "inquir", "demande", "enrol", "enroll", "register", "application", "document", "requirement", "postul", "inscri", "candidat", "dossier", "omba", "ombi", "uandikishaji", "jiunge", "nyaraka", "kosenga", "bosengi", "kokota", "saba", "okwewandiisa", "okwewandiika"] },
    { id: "programs", keys: ["program", "grade", "level", "class", "maternelle", "primaire", "college", "lycee", "primary", "secondary", "nursery", "curriculum", "academics", "niveau", "classe", "cours", "enseignement", "masomo", "darasa", "mtaala", "programu", "mateya", "kelasi", "ebyenjigiriza", "ebisomesebwa"] },
    { id: "fees", keys: ["fee", "tuition", "price", "cost", "payment", "how much", "frais", "scolarite", "tarif", "prix", "cout", "combien", "paiement", "ada", "bei", "gharama", "malipo", "mbongo", "talo", "kofuta", "ssente", "omuwendo", "okusasula"] },
    { id: "location", keys: ["where", "location", "address", "located", "direction", "kampala", "map", "ou est", "ou se trouve", "adresse", "emplacement", "situe", "carte", "localisation", "wapi", "anwani", "mahali", "ramani", "esika", "adrese", "karte", "musangibwa", "ekifo", "endagiriro", "maapu"] },
    { id: "languages", keys: ["language", "french", "english", "bilingual", "lingala", "swahili", "luganda", "langue", "francais", "anglais", "bilingue", "lugha", "kifaransa", "kiingereza", "kiswahili", "monoko", "minoko", "lifalanse", "olulimi", "ennimi", "oluganda", "oluffaransa", "olungereza"] },
    { id: "contact", keys: ["contact", "email", "e-mail", "mail", "phone", "number", "whatsapp", "call", "reach", "courriel", "telephone", "numero", "appeler", "joindre", "mawasiliano", "simu", "namba", "barua pepe", "boyokani", "telefone", "imeli", "tukwasagane", "essimu", "okukwatagana"] },
    { id: "news", keys: ["news", "event", "announcement", "calendar", "latest", "actualite", "evenement", "annonce", "nouvelles", "habari", "matukio", "tangazo", "sango", "milulu", "molulu", "amawulire", "emikolo", "ekirango"] },
    { id: "facilities", keys: ["facilit", "library", "computer", "science", "laborator", "equipment", "campus", "building", "bibliotheque", "ordinateur", "informatique", "laboratoire", "installation", "batiment", "maktaba", "kompyuta", "maabara", "majengo", "biblioteke", "ordinatere", "etterekero", "kompyuta"] },
    { id: "values", keys: ["value", "respect", "excellence", "curiosity", "believe", "valeur", "curiosite", "maadili", "heshima", "motema", "empisa"] },
    { id: "about", keys: ["about", "mission", "story", "history", "who are you", "what is nodifs", "vision", "a propos", "histoire", "qui etes", "c'est quoi", "kuhusu", "historia", "dhamira", "lisolo", "ebikwata ku"] },
    { id: "hours", keys: ["hour", "opening", "open", "close", "when", "horaire", "heure", "ouvert", "ferme", "quand", "saa", "lini", "ngonga", "ssaawa", "ddi"] },
    { id: "hello", keys: ["hello", "hi", "hey", "bonjour", "bonsoir", "salut", "mbote", "good morning", "good afternoon", "good evening", "hujambo", "jambo", "habari yako", "salamu", "mambo", "wangi", "gyebale", "oli otya", "osiibye", "wasuze", "agandi"] }
  ];
  const DOMAIN = /nodifs|school|ecole|shule|eskoli|essomero|student|eleve|mwanafunzi|eyekoli|muyizi|kelasi|child|enfant|mtoto|mwana|parent|teacher|enseignant|mwalimu/;

  let history = [], voiceOn = false, recognition = null, listening = false, news = null;
  const asked = new Set();
  const lang = () => document.documentElement.lang || "en";
  const T = (key, fallback) => (window.NODIFSi18n ? window.NODIFSi18n.t(key, fallback) : fallback) || fallback || "";
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const hasKey = (q, k) => k.length <= 3 ? new RegExp(`(^|[^\\p{L}])${k}($|[^\\p{L}])`, "u").test(q) : q.includes(k);
  const range = n => Array.from({ length: n }, (_, k) => k + 1);

  /* the topic with the most matching keywords wins; a greeting only counts when nothing else matches */
  function detectTopic(text) {
    const q = norm(text);
    let best = null, bestScore = 0;
    TOPICS.forEach(topic => {
      let score = topic.keys.filter(k => hasKey(q, k)).length;
      if (topic.id === "hello" && score) score = 0.5;
      if (score > bestScore) { best = topic; bestScore = score; }
    });
    return best;
  }

  /* each answer: the text, plus buttons [url, translation key, English label] */
  const page = (url, key, en) => [url, key, en];
  const whatsappLink = () => [`https://api.whatsapp.com/send?phone=${SCHOOL.whatsapp}&text=${encodeURIComponent(T("wa.msg", "Hello NODIFS, I would like to know more about the school."))}`, null, "WhatsApp"];
  const ANSWERS = {
    apply: () => ({
      text: [T("chat.r.apply"), "",
        ...range(4).map(n => `${n}. ${T(`adm.s${n}t`)} — ${T(`adm.s${n}d`)}`), "",
        T("adm.prepTitle"), ...range(5).map(n => `• ${T(`adm.r${n}`)}`)].join("\n"),
      links: [["#enquiry", "chat.enquire", "Send an enquiry here"], page("admissions.html#admissions-form", "nav.admissions", "Admissions"), whatsappLink()]
    }),
    programs: () => ({
      text: [T("chat.r.programs"), "",
        ...[["Maternelle", 1], ["Primaire", 2], ["Collège", 3], ["Lycée", 4]].map(([name, n]) => `• ${name} (${T(`acad.lvl${n}`)}) — ${T(`acad.d${n}`)}`)].join("\n"),
      links: [page("academics.html", "nav.academics", "Academics")]
    }),
    fees: () => ({
      text: [T("chat.r.fees"), "", `${T("con.email", "Email")}: ${SCHOOL.email}`, `${T("con.phone", "Phone")}: ${SCHOOL.phone}`].join("\n"),
      links: [whatsappLink(), page("contact.html", "nav.contact", "Contact")]
    }),
    location: () => ({
      text: [T("chat.r.location"), "", `${T("con.address", "Address")}: ${T("con.addressVal")}`].join("\n"),
      links: [page("contact.html", "nav.contact", "Contact")]
    }),
    languages: () => ({ text: [T("chat.r.languages"), "", T("acad.langCopy")].join("\n"), links: [page("academics.html#languages", "acad.langEyebrow", "Languages")] }),
    contact: () => ({
      text: [`${T("con.email", "Email")}: ${SCHOOL.email}`, `${T("con.phone", "Phone")}: ${SCHOOL.phone}`, `WhatsApp: ${SCHOOL.phone}`,
        `${T("con.address", "Address")}: ${T("con.addressVal")}`, `${T("con.hours", "Office hours")}: ${T("con.hoursVal")}`].join("\n"),
      links: [whatsappLink(), [`mailto:${SCHOOL.email}`, "con.email", "Email"], page("contact.html", "nav.contact", "Contact")]
    }),
    hours: () => ({
      text: [`${T("con.hours", "Office hours")}: ${T("con.hoursVal")}`, "", `${T("con.phone", "Phone")}: ${SCHOOL.phone}`, `${T("con.email", "Email")}: ${SCHOOL.email}`].join("\n"),
      links: [whatsappLink(), page("contact.html", "nav.contact", "Contact")]
    }),
    facilities: () => ({
      text: [T("fac.copy"), "", ...[["libTitle", "libCopy"], ["compTitle", "compCopy"], ["sciTitle", "sciCopy"]].map(([a, b]) => `• ${T("fac." + a)} — ${T("fac." + b)}`)].join("\n"),
      links: [page("index.html#facilities", "fac.eyebrow", "Our Facilities"), page("gallery.html", "nav.gallery", "Gallery")]
    }),
    values: () => ({
      text: range(4).map(n => `• ${T(`about.v${n}t`)} — ${T(`about.v${n}d`)}`).join("\n"),
      links: [page("about.html", "nav.about", "About")]
    }),
    about: () => ({
      text: [T("mission.title"), "", T("mission.copy"), "", T("about.story1")].filter((line, k, all) => line || all[k - 1]).join("\n"),
      links: [page("about.html", "nav.about", "About"), page("our-teams.html", "nav.ourTeams", "Our Teams")]
    }),
    news: () => {
      const latest = (news || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3)
        .map(a => Object.assign({}, a, (a.translations && a.translations[lang()]) || {}));
      return {
        text: [T("chat.r.news"), ...(latest.length ? ["", ...latest.map(a => `• ${a.title} (${a.dateLabel || a.date})`)] : [])].join("\n"),
        links: [page("news.html", "nav.news", "News & Events")]
      };
    },
    hello: () => ({ text: T("chat.welcome"), links: [] })
  };
  function localAnswer(text, topicId) {
    const topic = topicId ? TOPICS.find(t => t.id === topicId) : detectTopic(text);
    if (topic && ANSWERS[topic.id]) return Object.assign({ topic: topic.id }, ANSWERS[topic.id]());
    if (DOMAIN.test(norm(text))) return { text: T("chat.generic"), links: [whatsappLink(), page("contact.html", "nav.contact", "Contact")] };
    return { text: T("chat.offtopic"), links: [] };
  }

  function setup() {
    const stack = window.NODIFSfabStack || document.querySelector(".fab-stack");
    if (!stack) { setTimeout(setup, 80); return; }
    fetch("data/news.json").then(r => (r.ok ? r.json() : [])).then(list => { news = Array.isArray(list) ? list : []; }).catch(() => { news = []; });

    const button = document.createElement("button");
    button.className = "fab fab-chat";
    button.type = "button";
    button.setAttribute("data-i18n-aria", "chat.open");
    button.setAttribute("aria-label", "Open NODIFS GPT chat");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = `<img src="${AVATAR}" alt=""><span class="fab-badge">1</span>`;
    stack.prepend(button);

    const panel = document.createElement("section");
    panel.className = "chat-panel";
    panel.setAttribute("data-i18n-aria", "chat.panelAria");
    panel.setAttribute("aria-label", "NODIFS GPT assistant");
    panel.innerHTML =
      `<header class="chat-head"><div class="chat-avatar"><img src="${AVATAR}" alt=""></div><div class="chat-head-copy"><strong>NODIFS GPT</strong><small data-i18n="chat.status">Online · Ask me anything</small></div>` +
      `<button class="voice-btn" id="chat-voice" data-i18n-aria="chat.voice" data-i18n-title="chat.voice" aria-label="Toggle voice replies" title="Toggle voice replies">🔇</button>` +
      `<button id="chat-close" data-i18n-aria="chat.close" aria-label="Close chat">×</button></header>` +
      `<div class="chat-messages" id="chat-messages" aria-live="polite"></div>` +
      `<div class="quick-replies" id="quick-replies"></div>` +
      `<div class="chat-error" id="chat-error" hidden></div>` +
      `<div class="chat-input-area"><div class="listening-pill" id="listening-pill" data-i18n="chat.listening">● Listening…</div>` +
      `<div class="chat-input-row"><button class="mic-btn" id="chat-mic" type="button" data-i18n-aria="chat.mic" aria-label="Speak your question">🎙</button>` +
      `<textarea id="chat-input" rows="1" data-i18n-placeholder="chat.placeholder" data-i18n-aria="chat.inputAria" placeholder="Ask a question about NODIFS…" aria-label="Your message"></textarea>` +
      `<button class="send-btn" id="chat-send" type="button" data-i18n-aria="chat.send" aria-label="Send message">➤</button></div>` +
      `<p class="chat-disclaimer" data-i18n="chat.disclaimer">NODIFS GPT can make mistakes. Confirm important details with the school office.</p></div>`;
    document.body.appendChild(panel);

    const messages = panel.querySelector("#chat-messages");
    const input = panel.querySelector("#chat-input");
    const quickEl = panel.querySelector("#quick-replies");
    const error = panel.querySelector("#chat-error");
    const sendBtn = panel.querySelector("#chat-send");
    const mic = panel.querySelector("#chat-mic");
    let welcomeEl = null;

    /* up to four suggestions the visitor has not used yet */
    function showSuggestions() {
      const next = QUICK.filter(([id]) => !asked.has(id)).slice(0, 4);
      quickEl.innerHTML = next.map(([id, k, en]) => `<button type="button" data-quick="${id}" data-i18n="${k}">${T(k, en)}</button>`).join("");
      quickEl.hidden = !next.length;
    }

    function addMessage(role, text, links) {
      const el = document.createElement("div");
      el.className = `chat-message ${role}`;
      const body = document.createElement("span");
      body.textContent = text;
      el.appendChild(body);
      if (links && links.length) {
        const row = document.createElement("div");
        row.className = "chat-links";
        links.forEach(([url, key, en]) => {
          const a = document.createElement("a");
          a.href = url;
          if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
          if (key) a.setAttribute("data-i18n", key);
          a.textContent = key ? T(key, en) : en;
          row.appendChild(a);
        });
        el.appendChild(row);
      }
      messages.appendChild(el);
      messages.scrollTop = messages.scrollHeight;
      return el;
    }
    const showError = text => { error.hidden = false; error.textContent = text; };

    /* ----- enquiry inside the chat: name → email → school level → message → confirm → emailed to the school ----- */
    const LEVELS = ["Maternelle", "Primaire", "Collège", "Lycée"];
    let flow = null;
    const chips = list => {
      quickEl.innerHTML = list.map(([value, label]) => `<button type="button" data-flow="${value}">${label}</button>`).join("");
      quickEl.hidden = !list.length;
    };
    const ask = (key, fallback, extra) => addMessage("bot", (extra ? extra + "\n\n" : "") + T(key, fallback) + "?");
    function startEnquiry() {
      flow = { step: "name", data: {} };
      chips([]);
      ask("adm.fName", "Parent or guardian name", T("adm.formTitle", "Request admissions information"));
      input.focus();
    }
    async function enquiryStep(text, chip) {
      const d = flow.data;
      if (flow.step === "name") { d.name = text; flow.step = "email"; ask("adm.fEmail", "Email address"); }
      else if (flow.step === "email") {
        if (!window.NODIFSenquiry || !window.NODIFSenquiry.validEmail(text)) { addMessage("bot", T("chat.badEmail", "That email address does not look right. Please type it again.")); return; }
        d.email = text; flow.step = "grade";
        ask("adm.fGrade", "Grade of interest");
        chips(LEVELS.map(l => [l, l]));
      }
      else if (flow.step === "grade") { d.grade = text; flow.step = "message"; chips([]); ask("adm.fMessage", "Message", T("adm.phMessage", "Tell us how we can help")); }
      else if (flow.step === "message") {
        d.message = text; flow.step = "confirm";
        addMessage("bot", [`${T("adm.fName", "Name")}: ${d.name}`, `${T("adm.fEmail", "Email")}: ${d.email}`, `${T("adm.fGrade", "Grade")}: ${d.grade}`, `${T("adm.fMessage", "Message")}: ${d.message}`, "", T("chat.confirm", "Shall I send this to the school?")].join("\n"));
        chips([["yes", T("chat.yes", "Yes, send it")], ["no", T("chat.no", "Cancel")]]);
      }
      else if (flow.step === "confirm") {
        const yes = chip === "yes" || /^(yes|y|ok|okay|send|oui|ndiyo|ee|iyo|yee)\b/.test(norm(text));
        const data = flow.data;
        flow = null;
        chips([]);
        if (!yes) { addMessage("bot", T("chat.cancelled", "No problem, nothing was sent.")); showSuggestions(); return; }
        const wait = addMessage("bot", T("form.sending", "Sending your enquiry…"));
        const ok = await window.NODIFSenquiry.send(Object.assign({ source: "Chat assistant" }, data));
        wait.remove();
        if (ok) addMessage("bot", T("form.sent", "Thank you. Your enquiry has been sent to the school. We will reply to the email address you gave."));
        else addMessage("bot", T("form.failed", "Sorry, your enquiry could not be sent. Please try again, or contact the school by WhatsApp or email."), [whatsappLink(), [`mailto:${SCHOOL.email}`, "con.email", "Email"]]);
        showSuggestions();
      }
    }
    messages.addEventListener("click", e => {
      if (!e.target.closest('a[href="#enquiry"]')) return;
      e.preventDefault();
      startEnquiry();
    });

    function openChat() {
      panel.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.querySelector(".fab-badge")?.remove();
      if (!messages.children.length) {
        welcomeEl = addMessage("bot", T("chat.welcome", "Hello! I’m NODIFS GPT, the school’s virtual assistant."));
        showSuggestions();
      }
      if (matchMedia("(hover: hover)").matches) input.focus();          /* do not pop the keyboard up on phones */
    }
    function closeChat() {
      panel.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      stopListening();
    }
    button.addEventListener("click", () => (panel.classList.contains("open") ? closeChat() : openChat()));
    panel.querySelector("#chat-close").addEventListener("click", closeChat);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && panel.classList.contains("open")) { closeChat(); button.focus(); } });
    panel.querySelector("#chat-voice").addEventListener("click", e => {
      voiceOn = !voiceOn;
      e.currentTarget.textContent = voiceOn ? "🔊" : "🔇";
      if (!voiceOn && "speechSynthesis" in window) speechSynthesis.cancel();
    });
    sendBtn.addEventListener("click", () => send());
    input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
    input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 110) + "px"; });
    quickEl.addEventListener("click", e => {
      const b = e.target.closest("[data-quick],[data-flow]");
      if (!b) return;
      input.value = b.textContent;
      send(b.dataset.quick, b.dataset.flow);
    });

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      recognition = new SR();
      recognition.lang = VOICE[lang()] || "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = e => { input.value = e.results[0][0].transcript; send(); };
      recognition.onerror = () => showError(T("chat.voiceUnavail", "Voice input was unavailable. Please type your question instead."));
      recognition.onend = () => stopListening();
      mic.addEventListener("click", () => {
        if (listening) { stopListening(); return; }
        try {
          recognition.lang = VOICE[lang()] || "en-US";
          recognition.start();
          listening = true;
          panel.querySelector("#listening-pill").classList.add("active");
          mic.textContent = "■";
        } catch (_) { showError(T("chat.voiceStart", "Voice input could not start. Please type your question instead.")); }
      });
    } else mic.hidden = true;

    async function send(topicId, chip) {
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      input.style.height = "38px";
      quickEl.hidden = true;
      error.hidden = true;
      addMessage("user", text);
      if (flow) { await enquiryStep(text, chip); return; }
      history.push({ role: "user", content: text });
      history = history.slice(-8);
      const typing = document.createElement("div");
      typing.className = "typing";
      typing.innerHTML = "<i></i><i></i><i></i>";
      messages.appendChild(typing);
      messages.scrollTop = messages.scrollHeight;
      sendBtn.disabled = true;
      let answer;
      try {
        if (CONFIG.apiEndpoint) {
          const response = await fetch(CONFIG.apiEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, lang: lang(), history: history.slice(-8, -1) }) });
          if (!response.ok) throw new Error("API unavailable");
          const data = await response.json();
          answer = { text: data.reply || T("chat.noAnswer", "Sorry, I couldn't find an answer. Please contact the school office."), links: [] };
        } else {
          answer = localAnswer(text, topicId);
          await new Promise(done => setTimeout(done, 350 + Math.min(answer.text.length * 2, 550)));   /* a short, natural pause */
        }
      } catch (_) {
        answer = { text: T("chat.trouble", "I'm having trouble reaching the assistant service right now."), links: [] };
        showError(T("chat.svcUnavail", "Assistant service temporarily unavailable."));
      } finally { typing.remove(); sendBtn.disabled = false; }
      const bubble = addMessage("bot", answer.text, answer.links);
      bubble.scrollIntoView({ block: "start", behavior: "smooth" });      /* long answers start at their first line */
      if (answer.topic) asked.add(answer.topic);
      showSuggestions();
      history.push({ role: "assistant", content: answer.text });
      history = history.slice(-8);
      if (voiceOn && "speechSynthesis" in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(answer.text);
        utterance.lang = VOICE[lang()] || "en-US";
        speechSynthesis.speak(utterance);
      }
    }

    function stopListening() {
      if (!listening) return;
      listening = false;
      try { recognition?.stop(); } catch (_) { /* already stopped */ }
      panel.querySelector("#listening-pill").classList.remove("active");
      mic.textContent = "🎙";
    }

    /* the visitor switched language: relabel the panel and refresh the greeting if it is still the only message */
    const relabel = () => {
      if (window.NODIFSi18n) window.NODIFSi18n.apply(panel);
      if (welcomeEl && messages.children.length === 1) welcomeEl.firstChild.textContent = T("chat.welcome", welcomeEl.textContent);
      error.hidden = true;
    };
    window.addEventListener("nodifs:language", relabel);
    relabel();
  }

  document.addEventListener("DOMContentLoaded", setup);
})();
