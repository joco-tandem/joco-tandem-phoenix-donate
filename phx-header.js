// <phx-header>: the site-wide header for phoenix610.org (Phoenix 6:10, Wix
// Studio). Place it once inside the Wix site header, stretched to the full
// width, so every page gets it. It replaces the header's contents: the blue
// "Same mission. New name." strip, then logo, the live site's menu with its
// full-width dropdowns, "Get Help", and "Give Help".
//
// "Give Help" has two looks, from the design's nav board:
//   christmas  red candy-cane button with a tree, star and gentle pulse,
//              linking to the Christmas giving page's give card (#give)
//   standard   plain navy button linking to /give
// Velo site code (wix/masterPage.js) sets the mode from the CMS (SiteSettings).
//
// Attributes (Velo sets them; all optional):
//   mode             "christmas" or "standard" (anything else = standard)
//   christmas-url    the Christmas page; without it christmas mode shows standard
//   christmas-until  YYYY-MM-DD: the last day of christmas mode (Phoenix time)
//   give-url         standard "Give Help" link (default /give)
//   get-help-url     "Get Help" link (default /request-housing)
//   no-announcement  leave out the blue "Same mission. New name." strip
//   spa              set by Velo once it handles the "phx-navigate" event: links
//                    to the site's own pages then open without a full page reload
//
// Events: "phx-navigate" (see spa) and "phx-give-click" when "Give Help" is
// clicked, detail { source: "header", href, mode }. The link still opens as usual.
//
// Element heights for Studio: desktop 134px, tablet (768-1199px) 118px, mobile 100px
// (strip 38/38/40 + header 96/80/60); without the strip, the header heights alone.
// Dropdowns and the phone menu open below the header, over the page.
(() => {
  const TAG = "phx-header";
  if (customElements.get(TAG)) return;

  const SITE = "https://www.phoenix610.org";
  const PRESS_URL = `${SITE}/post/house-of-refuge-sunnyslope-is-now-phoenix-6-10`;
  const DEFAULT_GIVE_URL = "/give";
  const DEFAULT_GET_HELP_URL = "/request-housing";
  const CACHE_KEY = "phx-header";

  // Brand fonts from the site's own Wix uploads and Wix's font CDN (both CORS-open).
  // Declared on the document because @font-face doesn't work inside a shadow root;
  // own family names, so Wix's declarations on the page are left alone.
  const FONT_CSS = [
    ["PHX Primed", 400, "62137a_436791ccaddf4032be9f69408e346a59"],
    ["PHX Inclusive Sans", 600, "af5f9e_26a6a571faf7430d8082522cf73f83dd"],
    // The live header's menu fonts: Montserrat SemiBold (top items), Montserrat
    // Regular (menu links; Wix shows them synthetic-bold, hence a family with only
    // the regular face), and Wix's Madefor Display Bold (menu group headings).
    ["PHX Montserrat", 600, "20910e_c370ecc518da4d789cb5320dc29bb436"],
    ["PHX Montserrat Text", 400, "20910e_89cc2f982e6e46bd800dbfb0a7e9703d"],
    ["PHX Madefor Display", 700, "https://static.parastorage.com/fonts/v2/f7531dde-c39a-485c-a204-c09154e8d163/v1/madefor-display-bold.woff2"],
  ]
    .map(
      ([family, weight, id]) =>
        `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url(${id.startsWith("https:") ? id : `https://static.wixstatic.com/ufonts/${id}/woff2/file.woff2`}) format("woff2")}`,
    )
    .join("");

  function ensureFonts() {
    if (document.querySelector("style[data-phx-header-fonts]")) return;
    const style = document.createElement("style");
    style.setAttribute("data-phx-header-fonts", "");
    style.textContent = FONT_CSS;
    document.head.append(style);
  }

  const CSS = /* css */ `
    :host {
      --blue: #8fbfe0;
      --navy: #09509a;
      --navy-dark: #063a70;
      --ink: #4d4d4d;
      --orange: #e58f65;
      --paper: #f9f9f9;
      --script: "PHX Primed", "Kaushan Script", cursive;
      --sans: "PHX Inclusive Sans", "Inclusive Sans", system-ui, sans-serif;
      --menu: "PHX Montserrat", Montserrat, system-ui, sans-serif;
      --menu-text: "PHX Montserrat Text", Montserrat, system-ui, sans-serif;
      --menu-head: "PHX Madefor Display", "PHX Montserrat", system-ui, sans-serif;

      display: block;
      width: 100%;
      color: var(--ink);
      font: 400 16px/1.5 var(--sans);
      -webkit-font-smoothing: antialiased;
    }
    *, *::before, *::after { box-sizing: border-box; }
    p { margin: 0; }
    /* The blue "new name" strip from the design, one fixed height so the Studio box can match. */
    .announce {
      display: flex; align-items: center; justify-content: center; height: 38px; padding: 0 16px;
      background: var(--navy); color: #fff; font-size: 14px; line-height: 1.3; text-align: center; text-wrap: balance;
    }
    .announce a { color: #fff; text-decoration: underline; }
    .announce a:hover { color: #cae789; }
    .announce .sm { display: none; }
    :host([no-announcement]) .announce { display: none; }
    header { position: relative; background: #fff; }
    .bar { max-width: 1280px; min-height: 95px; margin: 0 auto; padding: 0 32px; display: flex; align-items: center; gap: 32px; }
    .logo { display: block; flex: none; line-height: 0; }
    .logo img { height: 56px; width: auto; }
    .logo-mark { display: none; }

    /* Top menu as on the live header: Montserrat SemiBold, navy, orange when hovered or open.
       The menu stretches to the bar's full height so the pointer can travel down into a panel. */
    .menu {
      display: flex; flex: 1; align-self: stretch; justify-content: flex-end; gap: clamp(24px, 3vw, 48px);
      font: 600 clamp(17px, 1.4vw, 20px) / 1.2 var(--menu); white-space: nowrap;
    }
    .menu > a.top, .dd { display: flex; align-items: center; }
    .top { padding: 0; border: 0; background: none; cursor: pointer; font: inherit; color: var(--navy); text-decoration: none; }
    .top:hover, .top:focus-visible, .dd:hover .top, .top[aria-expanded="true"] { color: var(--orange); }

    /* Dropdowns are full-width panels like the live site's: photo, script title, link groups.
       Fixed to the viewport (placed under the header by script), so the Wix box around the
       element can't clip them. */
    .mega, .panel {
      position: fixed; top: var(--drop-top, 96px); left: var(--drop-left, 0px); z-index: 50; width: var(--drop-width, 100vw);
      background: #fff; border-top: 1px solid #e6e6e6; box-shadow: 0 16px 24px -12px rgba(0, 0, 0, 0.18);
    }
    .mega { display: none; white-space: normal; font: 400 18px / 1.6 var(--menu-text); color: #000; }
    .dd:hover .mega, .dd.open .mega { display: block; }
    .mega-in { max-width: 1440px; margin: 0 auto; padding: 40px 32px 48px; display: flex; gap: clamp(40px, 4vw, 64px); align-items: center; }
    .mega-photo { flex: none; width: clamp(300px, 28vw, 460px); aspect-ratio: 4 / 3; object-fit: cover; border-radius: 20px; background: var(--paper); }
    .mega-title { font: 400 clamp(52px, 4.4vw, 62px) / 1.3 var(--script); color: var(--navy); }
    /* Groups always sit side by side (About has three, the address being the widest). */
    .mega-cols { display: flex; gap: clamp(32px, 4vw, 88px); margin-top: 8px; }
    .mega-h { display: block; margin-bottom: 6px; font: 700 22px / 1.4 var(--menu-head); color: var(--navy); text-decoration: none; }
    a.mega-h:hover { color: var(--orange); }
    .mega ul { margin: 0; padding: 0; list-style: none; }
    .mega li { padding: 3px 0; }
    .mega li a, .mega b { font-weight: 700; color: #000; text-decoration: none; }
    .mega li a:hover { color: var(--orange); }
    .contact li > a { font-weight: 400; text-decoration: underline; }
    .follow { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
    .follow a { display: inline-flex; line-height: 0; }
    .follow .subscribe { gap: 12px; align-items: center; margin-right: 16px; font: 600 16px / 1 var(--menu); color: var(--orange); text-decoration: none; line-height: 1; }
    .follow .subscribe:hover { color: var(--navy); }

    .ctas { display: flex; align-items: center; gap: 12px; flex: none; }
    .get-help, .give {
      display: inline-flex; align-items: center; min-height: 46px;
      border-radius: 12px; font: 600 17px / 1.2 var(--sans); text-decoration: none; white-space: nowrap;
    }
    .get-help { padding: 10px 20px; background: #fff; color: var(--navy); border: 2px solid var(--navy); }
    .get-help:hover { background: #eaf2f9; }
    /* Hidden (space kept) until the mode is known, so it never flips style after the page shows. */
    .give { position: relative; gap: 10px; padding: 10px 24px; color: #fff; background: var(--navy); border: 2px solid var(--navy); }
    :host(:not([data-ready])) .give { visibility: hidden; }
    .give:hover { background: var(--navy-dark); border-color: var(--navy-dark); }
    .give .tree, .give .star { display: none; }
    /* Christmas: candy-cane red with soft white stripes, tree, star, gentle pulse (design nav board). */
    :host([data-mode="christmas"]) .give {
      padding: 10px 20px 10px 14px;
      background: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0) 0 12px, rgba(255, 255, 255, 0.3) 12px 17px), #c62828;
      border-color: #c62828;
      text-shadow: 0 1px 2px rgba(80, 0, 0, 0.9), 0 0 3px rgba(80, 0, 0, 0.7);
      animation: give-pulse 2.8s ease-in-out infinite;
    }
    :host([data-mode="christmas"]) .give .tree { display: block; }
    :host([data-mode="christmas"]) .give .star { display: block; position: absolute; top: -5px; right: 8px; }
    @keyframes give-pulse {
      0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(198, 40, 40, 0.45); }
      50% { transform: scale(1.04); }
      70% { box-shadow: 0 0 0 10px rgba(198, 40, 40, 0); }
      100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(198, 40, 40, 0); }
    }

    .burger { display: none; padding: 4px; border: 0; background: none; cursor: pointer; line-height: 0; }
    .panel { max-height: calc(100dvh - var(--drop-top, 96px)); overflow-y: auto; overscroll-behavior: contain; }
    .panel[hidden] { display: none; }
    .panel ul { margin: 0; padding: 0; list-style: none; }
    .panel > ul { max-width: 1280px; margin: 0 auto; padding: 8px 32px 16px; }
    .panel > ul > li { border-bottom: 1px solid #eee; }
    .panel a, .panel summary { display: flex; justify-content: space-between; align-items: center; padding: 14px 0; color: var(--ink); text-decoration: none; font-size: 16px; }
    .panel summary { cursor: pointer; list-style: none; }
    .panel summary::-webkit-details-marker { display: none; }
    .panel summary::after { content: "+"; flex: none; font-size: 20px; line-height: 1; transition: transform 0.2s ease; }
    .panel details[open] summary::after { transform: rotate(45deg); }
    .panel details ul { padding: 0 0 10px 16px; }
    .panel details a { padding: 9px 0; font-size: 15px; }
    .panel .group { padding: 10px 0 2px; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--navy); }
    .panel .group a { padding: 0; font-size: inherit; color: inherit; }

    /* Below 1200px the menu no longer fits beside the buttons: it moves behind the menu button. */
    @media (max-width: 1199px) {
      .menu { display: none; }
      .bar { justify-content: space-between; min-height: 79px; }
      .burger { display: block; }
    }
    /* Phones: the stacked logo mark and small buttons, both kept outside the menu (nav board). */
    @media (max-width: 767px) {
      .announce { height: 40px; padding: 0 12px; font-size: 12px; }
      .announce .lg { display: none; }
      .announce .sm { display: inline; }
      .bar { min-height: 59px; gap: 8px; padding: 0 12px; }
      .logo-full { display: none; }
      .logo-mark { display: block; }
      .logo img.logo-mark { height: 40px; }
      .ctas { gap: 8px; }
      .get-help, .give { min-height: 0; font-size: 14px; border-radius: 10px; }
      .get-help { padding: 7px 10px; }
      .give { padding: 7px 10px; }
      :host([data-mode="christmas"]) .give { gap: 5px; padding: 7px 8px; }
      .give .tree { width: 13px; height: 15px; }
      :host([data-mode="christmas"]) .give .star { display: none; }
      .panel > ul { padding: 4px 20px 12px; }
    }
    @media (max-width: 359px) {
      .get-help { padding: 7px 8px; }
      :host([data-mode="christmas"]) .give .tree { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
      :host([data-mode="christmas"]) .give { animation: none; }
    }
  `;

  // Logos from the site's Wix Media, cropped and sized by Wix's image service.
  const LOGO =
    "https://static.wixstatic.com/media/739bab_65e684f123eb4d3ba830272e7af842ec~mv2.png/v1/crop/x_600,y_800,w_3800,h_855/fill/w_640,h_144,al_c,q_90,enc_auto/phoenix-610-logo.png";
  const MARK =
    "https://static.wixstatic.com/media/739bab_006396f7e2f94b3c8532b7ffbd3ace91~mv2.png/v1/crop/x_590,y_1092,w_3820,h_2382/fill/w_128,h_80,al_c,q_90,enc_auto/phoenix-610-mark.png";

  // The live site's menu, copied from its Wix header (2026-12-03): each dropdown is
  // a photo, a script title and link groups. A group heading with a URL is a link,
  // as on the live site. "contact" is the Stay Connected block.
  const media = (id, crop) =>
    `https://static.wixstatic.com/media/${id}~mv2.jpg/v1/fill/w_920,h_690,${crop},q_80,enc_auto/phx-menu.jpg`;
  const EMAIL = "info@refugesunnyslope.com";
  const PHONE = "(602) 678-0223";
  const SUBSCRIBE_URL = "http://eepurl.com/dhe9CX";
  const INSTAGRAM_URL = "https://www.instagram.com/refugesunnyslope/";
  const FACEBOOK_URL = "https://www.facebook.com/House.of.Refuge.Sunnyslope";
  const MENU = [
    { label: "Home", url: "/" },
    {
      label: "About",
      photo: media("d62baa_c32e1aa16a7341adba3d4ec3cdd1d29e", "fp_0.51_0.37"),
      groups: [
        ["Our Story", "/our-story", [["Mission", "/our-story"], ["Vision", "/our-story"], ["History", "/our-story"]]],
        ["About Us", null, [["Leadership", "/leadership"], ["Stories", "/stories"], ["Annual Impact", "/god-at-work"]]],
        ["Stay Connected", null, "contact"],
      ],
    },
    {
      label: "Get Involved",
      photo: media("739bab_4190310740fc4f25b73e68b9f9ae4660", "fp_0.49_0.25"),
      groups: [
        ["Volunteer", "/volunteer", [["Ways to Volunteer", "/volunteer"], ["Apply to Volunteer", "/volunteer-application"], ["Current Needs", "/volunteer"]]],
        ["Donate", null, [["Give", "/give"], ["AZ Tax Credit", "/az-tax-credit"], ["Fundraising", "/fundraising"]]],
        ["Community", null, [
          ["Upcoming Events", "/events"], ["Prayer List", "/prayers"],
          ["Amazon Wishlist", "https://www.amazon.com/registries/gl/guest-view/2F017XP2LRQP2"],
          ["In-Kind Donations", "/in-kind-donations"], ["Partners", "/partners"], ["Latest News & Needs", "/news"],
        ]],
      ],
    },
    {
      label: "Housing",
      photo: media("d62baa_283c06e237014d22a4d5ace7762f5957", "al_c"),
      groups: [
        ["Programs", null, [["Women", "/women"], ["Women with Children", "/families"], ["Men", "/men"], ["Request Housing", "/request-housing"]]],
      ],
    },
  ];
  const abs = (u) => (u.startsWith("/") ? SITE + u : u);
  const ext = (u) => (/^https?:/.test(u) && !u.startsWith(SITE) ? ' target="_blank" rel="noopener noreferrer"' : "");
  const amp = (t) => t.replace(/&/g, "&amp;");
  const link = ([l, u], cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${abs(u)}"${ext(u)}>${amp(l)}</a>`;

  const SOCIAL = {
    mail: `<svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true"><rect x="1" y="1" width="28" height="22" rx="2" fill="none" stroke="#E58F65" stroke-width="1.6"/><path d="M2 3 L15 13 L28 3" fill="none" stroke="#E58F65" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    instagram: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="15"/><rect x="8" y="8" width="14" height="14" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="15" cy="15" r="3.3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="19.4" cy="10.6" r="1" fill="#fff"/></svg>`,
    facebook: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="15"/><path d="M16.4 30 V18.6 H20 L20.6 14.4 H16.4 V11.9 C16.4 10.7 16.8 9.9 18.5 9.9 H20.7 V6.2 C20.3 6.1 19 6 17.6 6 C14.4 6 12.3 7.9 12.3 11.5 V14.4 H8.8 V18.6 H12.3 V30 Z" fill="#fff"/></svg>`,
  };
  const CONTACT = /* html */ `
    <ul class="contact">
      <li><b>Mailing Address:</b><br>9844 N 7th Place, Phoenix, AZ 85020</li>
      <li><b>Email:</b> <a href="mailto:${EMAIL}">${EMAIL}</a></li>
      <li><b>Phone:</b> <a href="tel:+16026780223" style="text-decoration:none">${PHONE}</a></li>
    </ul>
    <div class="follow">
      <a class="subscribe" href="${SUBSCRIBE_URL}"${ext(SUBSCRIBE_URL)}>${SOCIAL.mail}Subscribe</a>
      <a href="${INSTAGRAM_URL}"${ext(INSTAGRAM_URL)} aria-label="Instagram">${SOCIAL.instagram}</a>
      <a href="${FACEBOOK_URL}"${ext(FACEBOOK_URL)} aria-label="Facebook">${SOCIAL.facebook}</a>
    </div>`;

  const navDesktop = MENU.map((m, i) =>
    m.groups
      ? `<div class="dd"><button class="top" type="button" aria-expanded="false" aria-controls="mega${i}">${amp(m.label)}</button>
          <div class="mega" id="mega${i}"><div class="mega-in">
            <img class="mega-photo" src="${m.photo}" alt="" loading="lazy">
            <div><p class="mega-title">${amp(m.label)}</p><div class="mega-cols">${m.groups
              .map(([h, u, items]) => `<div>${u ? link([h, u], "mega-h") : `<p class="mega-h">${amp(h)}</p>`}${
                items === "contact" ? CONTACT : `<ul>${items.map((it) => `<li>${link(it)}</li>`).join("")}</ul>`
              }</div>`)
              .join("")}</div></div>
          </div></div></div>`
      : `<a class="top" href="${abs(m.url)}">${amp(m.label)}</a>`,
  ).join("");

  // Phone menu: one expandable item per dropdown, its groups as small headings.
  const CONTACT_LINKS = [
    [`Email ${EMAIL}`, `mailto:${EMAIL}`], [`Call ${PHONE}`, "tel:+16026780223"],
    ["Subscribe", SUBSCRIBE_URL], ["Instagram", INSTAGRAM_URL], ["Facebook", FACEBOOK_URL],
  ];
  const navPanel = MENU.map((m) =>
    m.groups
      ? `<li><details><summary>${amp(m.label)}</summary><ul>${m.groups
          .map(([h, u, items]) =>
            `<li class="group">${u ? link([h, u]) : amp(h)}</li>${(items === "contact" ? CONTACT_LINKS : items)
              .map((it) => `<li>${link(it)}</li>`).join("")}`)
          .join("")}</ul></details></li>`
      : `<li>${link([m.label, m.url])}</li>`,
  ).join("");

  const TREE = `<svg class="tree" width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M11 1 L16 8 H13.5 L18 14 H15 L20 20 H2 L7 14 H4 L8.5 8 H6 Z" fill="#fff" stroke="#7A1010" stroke-width="1" stroke-linejoin="round"/><rect x="9" y="20" width="4" height="3.5" fill="#fff" stroke="#7A1010" stroke-width="1"/></svg>`;
  const STAR = `<svg class="star" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#CAE789"/></svg>`;

  const HTML = /* html */ `
    <div class="announce">
      <span class="lg">Same mission. New name. House of Refuge Sunnyslope is now Phoenix 6:10. <a href="${PRESS_URL}">Learn more</a></span>
      <span class="sm">Same mission. New name. Formerly House of Refuge Sunnyslope. <a href="${PRESS_URL}">Learn more</a></span>
    </div>
    <header>
      <div class="bar">
        <a class="logo" href="${SITE}/" aria-label="Phoenix 6:10 home">
          <img class="logo-full" src="${LOGO}" alt="" width="249" height="56">
          <img class="logo-mark" src="${MARK}" alt="" width="64" height="40">
        </a>
        <nav class="menu" aria-label="Main">${navDesktop}</nav>
        <div class="ctas">
          <a class="get-help" href="${abs(DEFAULT_GET_HELP_URL)}">Get Help</a>
          <a class="give" href="${abs(DEFAULT_GIVE_URL)}">${TREE}Give Help${STAR}</a>
          <button class="burger" type="button" aria-expanded="false" aria-controls="panel" aria-label="Menu">
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="#4D4D4D" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>
      <nav class="panel" id="panel" aria-label="Main menu" hidden><ul>${navPanel}</ul></nav>
    </header>
  `;

  const ATTRS = ["mode", "christmas-url", "christmas-until", "give-url", "get-help-url"];
  const phoenixToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Phoenix" });
  const sameSite = (u) => {
    try {
      const url = new URL(u, location.href);
      return /(^|\.)phoenix610\.org$/.test(url.hostname) || url.origin === location.origin;
    } catch {
      return false;
    }
  };
  const pathOf = (u) => {
    const url = new URL(u, location.href);
    return url.pathname.replace(/\/$/, "") || "/";
  };

  class PhxHeader extends HTMLElement {
    static get observedAttributes() {
      return ATTRS;
    }

    connectedCallback() {
      if (this.shadowRoot) {
        // Reattached after a disconnect: put back the listeners it removed.
        this.listen(true);
        return;
      }
      ensureFonts();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style>${HTML}`;
      this.setupMenus(root);
      root.addEventListener("click", (e) => this.onLinkClick(e));
      this.listen(true);

      // Show the last mode this visitor saw straight away (no waiting for Velo on
      // later pages); with none, keep "Give Help" hidden until Velo answers, or
      // 3 seconds, whichever comes first.
      this.render();
      if (!this.dataset.ready) setTimeout(() => this.render(true), 3000);
    }

    disconnectedCallback() {
      this.listen(false);
    }

    attributeChangedCallback() {
      if (this.shadowRoot) this.render();
    }

    listen(on) {
      const m = on ? "addEventListener" : "removeEventListener";
      document[m]("click", this.onDocClick);
      window[m]("scroll", this.onScroll, { passive: true });
      window[m]("resize", this.onScroll, { passive: true });
    }

    // Settings from the attributes, falling back to the copy cached from the last page.
    settings() {
      const fromAttrs = this.hasAttribute("mode");
      let s = {};
      if (fromAttrs) {
        for (const a of ATTRS) s[a] = this.getAttribute(a) || "";
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(s));
        } catch {}
      } else {
        try {
          s = JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
        } catch {}
      }
      return { s, known: fromAttrs || "mode" in s };
    }

    render(timedOut = false) {
      const root = this.shadowRoot;
      const { s, known } = this.settings();
      const christmas =
        s.mode === "christmas" && !!s["christmas-url"] && !(s["christmas-until"] && phoenixToday() > s["christmas-until"].slice(0, 10));
      this.dataset.mode = christmas ? "christmas" : "standard";

      const give = root.querySelector(".give");
      give.href = christmas
        ? `${abs(s["christmas-url"]).split("#")[0]}#give`
        : abs(s["give-url"] || DEFAULT_GIVE_URL);
      root.querySelector(".get-help").href = abs(s["get-help-url"] || DEFAULT_GET_HELP_URL);

      if (known || timedOut) this.dataset.ready = "";
    }

    // Links: the Christmas "Give Help" on the Christmas page itself jumps to the
    // give card; with Velo listening ("spa"), the site's own pages open without
    // a full reload, like Wix's own menu.
    onLinkClick(e) {
      const a = e.composedPath().find((n) => n instanceof HTMLAnchorElement);
      // "Give Help" clicks are announced as "phx-give-click" for Velo to report to analytics.
      if (a && a.classList.contains("give"))
        this.dispatchEvent(new CustomEvent("phx-give-click", { detail: { source: "header", href: a.href, mode: this.dataset.mode } }));
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank" || !/^(https?|file):/.test(a.href) || !sameSite(a.href)) return;
      this.closeMenus();
      const url = new URL(a.href);
      if (url.hash && pathOf(a.href) === pathOf(location.href)) {
        // Same page, e.g. "#give" while on the Christmas page: re-trigger the jump.
        e.preventDefault();
        if (location.hash === url.hash) history.replaceState(null, "", location.pathname + location.search);
        location.hash = url.hash;
        return;
      }
      if (this.hasAttribute("spa")) {
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("phx-navigate", { detail: { url: url.pathname + url.search + url.hash } }));
      }
    }

    // Put the fixed dropdowns and phone menu right under the header, wherever Wix
    // puts the element. A Wix ancestor with a transform makes "fixed" relative to
    // it, so measure where a panel actually lands and correct for the difference.
    place() {
      const root = this.shadowRoot;
      const shown = [...root.querySelectorAll(".mega, .panel")].find((p) => getComputedStyle(p).display !== "none");
      if (!shown) return;
      const bottom = Math.round(root.querySelector("header").getBoundingClientRect().bottom);
      this.style.setProperty("--drop-top", `${bottom}px`);
      this.style.setProperty("--drop-left", "0px");
      // Full width without the page's scrollbar.
      this.style.setProperty("--drop-width", `${document.documentElement.clientWidth}px`);
      const r = shown.getBoundingClientRect();
      if (Math.abs(r.top - bottom) > 1 || Math.abs(r.left) > 1) {
        this.style.setProperty("--drop-top", `${2 * bottom - Math.round(r.top)}px`);
        this.style.setProperty("--drop-left", `${-Math.round(r.left)}px`);
      }
    }

    setupMenus(root) {
      const dds = [...root.querySelectorAll(".dd")];
      const burger = root.querySelector(".burger");
      const panel = root.getElementById("panel");
      const closeAll = (except) =>
        dds.forEach((dd) => {
          if (dd === except) return;
          dd.classList.remove("open");
          dd.querySelector(".top").setAttribute("aria-expanded", "false");
        });
      const setPanel = (open) => {
        panel.hidden = !open;
        burger.setAttribute("aria-expanded", String(open));
        if (open) this.place();
      };
      this.closeMenus = () => {
        closeAll();
        setPanel(false);
      };

      dds.forEach((dd) => {
        const btn = dd.querySelector(".top");
        btn.addEventListener("click", () => {
          const open = !dd.classList.contains("open");
          closeAll(dd);
          dd.classList.toggle("open", open);
          btn.setAttribute("aria-expanded", String(open));
          this.place();
        });
        dd.addEventListener("focusout", (e) => {
          if (!dd.contains(e.relatedTarget)) closeAll();
        });
        // Hovering another dropdown closes one that was opened by click, so two never overlap.
        dd.addEventListener("mouseenter", () => {
          closeAll(dd);
          this.place();
        });
      });
      // Menu photos load lazily (hidden until a panel opens); fetch them once the page has settled.
      setTimeout(() => root.querySelectorAll(".mega-photo").forEach((img) => (img.loading = "eager")), 2500);

      burger.addEventListener("click", () => setPanel(panel.hidden));
      // The phone menu only exists below 1200px; close it if the window grows past that.
      matchMedia("(min-width: 1200px)").addEventListener("change", (e) => e.matches && setPanel(false));

      root.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const open = dds.find((dd) => dd.classList.contains("open"));
        if (open) {
          closeAll();
          open.querySelector(".top").focus();
        } else if (!panel.hidden) {
          setPanel(false);
          burger.focus();
        }
      });
      // A click anywhere outside the header closes what's open.
      this.onDocClick = (e) => {
        if (!e.composedPath().includes(this)) this.closeMenus();
      };
      // Keep open panels attached to the header while the page scrolls or resizes.
      let ticking = false;
      this.onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          this.place();
        });
      };
    }
  }

  customElements.define(TAG, PhxHeader);
})();
