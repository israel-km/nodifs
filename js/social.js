/* NODIFS – Official Social Media Links & Reusable Icon/Section Builder.
   --------------------------------------------------------------------
   HOW TO CONFIGURE OFFICIAL ACCOUNTS:
   Replace each placeholder `url` below with the school's real official URL.
   Keep `enabled: true` for every active platform. */
(() => {
  const SOCIAL_CONFIG = [
    {
      id: "facebook",
      name: "Facebook",
      url: "https://www.facebook.com/YOUR-FACEBOOK-PAGE",
      color: "#1877F2",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.38-3H13.5V8.6c0-.87.24-1.46 1.49-1.46h1.59V4.46c-.28-.04-1.22-.12-2.32-.12-2.3 0-3.87 1.4-3.87 3.98v2.18H7.8v3h2.59V21h3.11Z"/></svg>'
    },
    {
      id: "instagram",
      name: "Instagram",
      url: "https://www.instagram.com/YOUR-INSTAGRAM-HANDLE",
      color: "#E4405F",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.1 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>'
    },
    {
      id: "tiktok",
      name: "TikTok",
      url: "https://www.tiktok.com/@YOUR-TIKTOK-HANDLE",
      color: "#FE2C55",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.6c.27 0 .53.04.77.12V9.77a5.73 5.73 0 0 0-.77-.05A5.73 5.73 0 0 0 4.13 15.45a5.73 5.73 0 0 0 11.45 0V9.13a7.34 7.34 0 0 0 4.29 1.38V7.42c-1.29 0-2.46-.61-3.27-1.6Z"/></svg>'
    },
    {
      id: "x",
      name: "X (Twitter)",
      url: "https://x.com/YOUR-X-HANDLE",
      color: "#ffffff",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.96 6.82H1.69l7.73-8.84L1.25 2.25h6.82l4.71 6.23 5.46-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"/></svg>'
    },
    {
      id: "youtube",
      name: "YouTube",
      url: "https://www.youtube.com/@YOUR-YOUTUBE-CHANNEL",
      color: "#FF0000",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 1.95 12a28.8 28.8 0 0 0 .47 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95c.47-1.69.47-4.81.47-4.81s0-3.12-.47-4.81ZM10 15V9l5.2 3-5.2 3Z"/></svg>'
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      url: "https://www.linkedin.com/school/YOUR-LINKEDIN-PAGE",
      color: "#0A66C2",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.94 8.5H3.56V19.5h3.38V8.5Zm-1.7-5.4a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.03-1.62-4.78-4.18-4.78-1.77 0-2.79.97-3.27 1.72V8.5H9.62c.04.96 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.9.27-.66.87-1.34 1.89-1.34 1.33 0 1.86 1.01 1.86 2.5V19.5h3.58v-6.48Z"/></svg>'
    },
    {
      id: "whatsapp-channel",
      name: "WhatsApp Channel",
      url: "https://whatsapp.com/channel/YOUR-WHATSAPP-CHANNEL-ID",
      color: "#25D366",
      featured: true,
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.92 9.92 0 0 0-8.52 15.01L2 22l5.13-1.48A9.93 9.93 0 1 0 12.04 2Zm0 18.14a8.18 8.18 0 0 1-4.18-1.15l-.3-.18-3.04.88.89-2.96-.2-.31a8.19 8.19 0 1 1 6.83 3.72Zm4.49-6.13c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.97-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.24-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.24-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.04 0 1.21.88 2.38 1 2.54.13.17 1.73 2.64 4.19 3.7.59.25 1.04.41 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.45-.59 1.66-1.17.2-.57.2-1.06.14-1.17-.06-.1-.23-.16-.47-.29Z"/></svg>'
    }
  ];

  const headerBar = () =>
    `<div class="x-social-bar" aria-label="Official social media">` +
      SOCIAL_CONFIG.map(item =>
        `<a class="social-icon-link social-${item.id}" href="${item.url}" target="_blank" rel="noopener noreferrer" ` +
        `aria-label="${item.name}" title="${item.name}" style="--brand:${item.color}">${item.icon}</a>`
      ).join("") +
    `</div>`;

  const menuRow = () =>
    `<div class="x-menu-social">` +
      `<p class="x-label" data-i18n="social.connectTitle">Connect With Us</p>` +
      `<div class="x-menu-social-row">` +
        SOCIAL_CONFIG.map(item =>
          `<a class="social-icon-link social-${item.id}" href="${item.url}" target="_blank" rel="noopener noreferrer" ` +
          `aria-label="${item.name}" title="${item.name}" style="--brand:${item.color}">${item.icon}</a>`
        ).join("") +
      `</div>` +
    `</div>`;

  const footerSection = () => {
    const platforms = SOCIAL_CONFIG.filter(item => !item.featured);
    const channel = SOCIAL_CONFIG.find(item => item.featured);
    return (
      `<section class="footer-connect" aria-labelledby="footer-connect-title">` +
        `<div class="footer-connect-copy">` +
          `<p class="footer-connect-eyebrow" data-i18n="social.eyebrow">Official Channels</p>` +
          `<h3 id="footer-connect-title" data-i18n="social.connectTitle">Connect With Us</h3>` +
          `<p data-i18n="social.connectSubtitle">Follow daily campus life, announcements, and events across our official school channels.</p>` +
        `</div>` +
        `<div class="footer-connect-actions">` +
          (channel
            ? `<a class="wa-channel-btn" href="${channel.url}" target="_blank" rel="noopener noreferrer">` +
                `<span class="wa-channel-icon">${channel.icon}</span>` +
                `<span class="wa-channel-text"><strong data-i18n="social.whatsappChannelCta">Follow Our WhatsApp Channel</strong><small data-i18n="social.whatsappChannelSub">Instant school updates & announcements</small></span>` +
                `<span class="wa-channel-arrow" aria-hidden="true">→</span>` +
              `</a>`
            : "") +
          `<div class="footer-social-grid" role="list">` +
            platforms.map(item =>
              `<a role="listitem" class="footer-social-btn social-${item.id}" href="${item.url}" target="_blank" rel="noopener noreferrer" style="--brand:${item.color}" aria-label="${item.name}">` +
                `<span class="footer-social-icon">${item.icon}</span>` +
                `<span class="footer-social-name">${item.name}</span>` +
              `</a>`
            ).join("") +
          `</div>` +
        `</div>` +
      `</section>`
    );
  };

  window.NODIFSsocial = {
    links: SOCIAL_CONFIG,
    whatsappIcon: SOCIAL_CONFIG.find(item => item.id === "whatsapp-channel")?.icon || "",
    headerBar,
    menuRow,
    footerSection
  };
})();
