(() => {
  // The school's WhatsApp number: country code first, no +, no spaces. (+256 757 925173)
  const NODIFS_WHATSAPP = "256757925173";
  const T = (key, fallback) => (window.NODIFSi18n ? window.NODIFSi18n.t(key, fallback) : fallback);
  document.addEventListener("DOMContentLoaded", () => {
    const stack = document.createElement("div");
    stack.className = "fab-stack";
    const a = document.createElement("a");
    a.className = "fab fab-whatsapp";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.innerHTML =
      (window.NODIFSsocial && window.NODIFSsocial.whatsappIcon) ||
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.92 9.92 0 0 0-8.52 15.01L2 22l5.13-1.48A9.93 9.93 0 1 0 12.04 2Zm0 18.14a8.18 8.18 0 0 1-4.18-1.15l-.3-.18-3.04.88.89-2.96-.2-.31a8.19 8.19 0 1 1 6.83 3.72Zm4.49-6.13c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.97-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.24-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.24-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.04 0 1.21.88 2.38 1 2.54.13.17 1.73 2.64 4.19 3.7.59.25 1.04.41 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.45-.59 1.66-1.17.2-.57.2-1.06.14-1.17-.06-.1-.23-.16-.47-.29Z"/></svg>';
    const refresh = () => {
      const label = T("wa.aria", "Contact NODIFS on WhatsApp");
      a.href = `https://api.whatsapp.com/send?phone=${NODIFS_WHATSAPP}&text=${encodeURIComponent(T("wa.msg", "Hello NODIFS, I would like to know more about the school."))}`;
      a.setAttribute("aria-label", label);
      a.setAttribute("title", label);
    };
    refresh();
    window.addEventListener("nodifs:language", refresh);   /* greeting + label follow the chosen language */
    stack.appendChild(a);
    document.body.appendChild(stack);
    window.NODIFSfabStack = stack;
  });
})();
