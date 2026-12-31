/* NODIFS – sends admission enquiries to the school's inbox.
   The site is static (no server of its own), so enquiries go through FormSubmit (formsubmit.co),
   a free form-to-email service: it emails the enquiry to SCHOOL_INBOX and sends the visitor a
   confirmation. Replying to the email in Gmail answers the parent directly.

   FIRST USE: the very first enquiry makes FormSubmit send an "Activate Form" email to the inbox.
   Click the link in it once; from then on every enquiry is delivered.

   Used by the Admissions form (js/main.js), the Contact form (js/main.js), and the chat assistant (js/chat.js):
     NODIFSenquiry.send({ name, email, grade, topic, message, source }) -> Promise<true | false> */
(() => {
  const SCHOOL_INBOX = "israelmbabazi24@gmail.com";
  const ENDPOINT = "https://formsubmit.co/ajax/" + SCHOOL_INBOX;
  const T = (key, fallback) => (window.NODIFSi18n ? window.NODIFSi18n.t(key, fallback) : fallback) || fallback;
  const clean = (value, max) => String(value || "").trim().slice(0, max);
  const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());

  async function send(data) {
    const name = clean(data.name, 120), email = clean(data.email, 160);
    if (!name || !validEmail(email)) return false;
    const isContact = Boolean(data.topic) || clean(data.source, 60) === "Contact form";
    const body = isContact
      ? (() => {
          const topic = clean(data.topic, 80) || "General enquiry";
          return {
            _subject: "NODIFS contact message – " + name + " (" + topic + ")",
            _template: "table",
            _replyto: email,
            _autoresponse: T("form.contactSent", "Thank you. Your message has been sent to the school. We will reply to the email address you gave.") +
              "\n\nNODIFS – Nova Dhech International French School\nnovadhech@gmail.com · +256 757 925173",
            Name: name,
            email,
            Topic: topic,
            Message: clean(data.message, 3000) || "-",
            "Sent from": "Contact form",
            Language: document.documentElement.lang || "en"
          };
        })()
      : {
          _subject: "NODIFS admission enquiry – " + name,
          _template: "table",
          _replyto: email,
          _autoresponse: T("form.sent", "Thank you. Your enquiry has been sent to the school. We will reply to the email address you gave.") +
            "\n\nNODIFS – Nova Dhech International French School\nnovadhech@gmail.com · +256 757 925173",
          Name: name,
          email,
          "Grade of interest": clean(data.grade, 60) || "-",
          Message: clean(data.message, 3000) || "-",
          "Sent from": clean(data.source, 60) || "Admissions form",
          Language: document.documentElement.lang || "en"
        };
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      });
      const result = await response.json().catch(() => ({}));
      return response.ok && String(result.success) === "true";
    } catch (_) { return false; }
  }

  window.NODIFSenquiry = { send, validEmail };
})();
