// <phx-christmas>: the "Christmas Donation Take Over" page for phoenix610.org
// (Phoenix 6:10, Wix Studio): the whole page body is this one custom element,
// like dt-expert-talks. Built from the Claude design artifact "Phoenix 6:10
// Christmas Give Page Wireframe" (desktop 1440 + mobile 390 boards, plus the
// header, footer and nav boards), version 1796243052-5ffb, using its default
// "Button" give option.
//
// The element is the whole page below the site header: hero + give card, story,
// same calling, more ways to give, questions, closing CTA, footer strip. The
// header is the site-wide <phx-header> in the Wix header (its Christmas "Give
// Help" opens this page at #give). Hide the Wix site footer on this page.
//
// It renders in place: give its Studio box the full section width and let its
// height fit the content. Mobile (<= 767px) follows the mobile board, which
// shortens some copy and leaves out "Same calling" and the questions.
//
// Attributes (all optional; Velo can set them from the CMS):
//   href          donation URL for the give button (defaults to Bloomerang)
//   hero-image    hero background photo URL (Wix Media)
//   story-image   Jewel's photo URL (Wix Media)
//
// Events: "phx-give-click" when a "Give Help" is clicked, detail { source, href }:
// "christmas-hero" for the give card's button (href = donation URL),
// "christmas-cta" for the closing button (href = this page's #give). The click
// still does what it did before.
(() => {
  const TAG = "phx-christmas";
  if (customElements.get(TAG)) return;

  const DEFAULT_HREF =
    "https://crm.bloomerang.co/HostedDonation?ApiKey=pub_756bbdb3-8ccd-11ef-9e7a-0abe7fff0dfd&WidgetId=4547584";

  // The two photos, in the site's Wix Media (uploaded 2026-12-03; sources in img/).
  // The hero's blur is baked into the file, as the design wants it on the live page.
  const DEFAULT_HERO_IMAGE =
    "https://static.wixstatic.com/media/c7df91_ca8aed5d8fba49de88f0de9c88b75d9c~mv2.jpg/v1/fill/w_1920,h_1280,al_c,q_80,enc_auto/phx-christmas-hero.jpg";
  const DEFAULT_STORY_IMAGE =
    "https://static.wixstatic.com/media/c7df91_3c21bb3c922a4d60a97c2cff1b3763e6~mv2.jpg/v1/fill/w_564,h_354,al_c,q_85,enc_auto/phx-christmas-jewel.jpg";

  // Brand fonts from the site's own Wix uploads (CORS-open). Declared on the
  // document because @font-face doesn't work inside a shadow root; own family
  // names, so Wix's declarations on the page are left alone.
  const FONT_CSS = [
    ["PHX Fjalla One", 400, "5467f1_48c4f57403134de8ae17b7b591cc2ac5"],
    ["PHX Primed", 400, "62137a_436791ccaddf4032be9f69408e346a59"],
    ["PHX Inclusive Sans", 400, "af5f9e_33a87f1a87bd4886831caf46261138b8"],
    ["PHX Inclusive Sans", 600, "af5f9e_26a6a571faf7430d8082522cf73f83dd"],
  ]
    .map(
      ([family, weight, id]) =>
        `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url(${id.startsWith("https:") ? id : `https://static.wixstatic.com/ufonts/${id}/woff2/file.woff2`}) format("woff2")}`,
    )
    .join("");

  function ensureFonts() {
    if (document.querySelector("style[data-phx-fonts]")) return;
    const style = document.createElement("style");
    style.setAttribute("data-phx-fonts", "");
    style.textContent = FONT_CSS;
    document.head.append(style);
  }

  const CSS = /* css */ `
    :host {
      --blue: #8fbfe0;
      --navy: #09509a;
      --navy-dark: #063a70;
      --ink: #4d4d4d;
      --muted: #595959;
      --orange: #e58f65;
      --orange-dark: #d97d50;
      --paper: #f9f9f9;
      --lime: #cae789;
      --line: #e3e3e3;
      /* Not "--display": Wix registers @property --display { inherits: false } on every page. */
      --phx-display: "PHX Fjalla One", "Fjalla One", Impact, sans-serif;
      --script: "PHX Primed", "Kaushan Script", cursive;
      --sans: "PHX Inclusive Sans", "Inclusive Sans", system-ui, sans-serif;

      display: block;
      width: 100%;
      background: var(--paper);
      color: var(--ink);
      font: 400 16px/1.5 var(--sans);
      -webkit-font-smoothing: antialiased;
    }
    *, *::before, *::after { box-sizing: border-box; }
    h1, h2, h3, p, figure, blockquote { margin: 0; }
    h1, h2, h3 { font-weight: 400; text-wrap: balance; }
    p, blockquote { text-wrap: pretty; }
    a { color: var(--navy); }
    a:hover { color: var(--navy-dark); }
    :focus-visible { outline: 3px solid var(--navy); outline-offset: 3px; }
    .hero :focus-visible, .closing :focus-visible { outline-color: #fff; }
    svg { display: block; flex: none; }
    .sm { display: none; }

    .eyebrow { font-size: 15px; letter-spacing: 3px; text-transform: uppercase; color: var(--navy); }
    .script { font-family: var(--script); font-weight: 400; letter-spacing: 1px; }
    .caps { font-family: var(--sans); text-transform: uppercase; letter-spacing: 1px; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center;
      background: var(--orange); color: #fff; text-decoration: none; text-align: center;
      font-weight: 600; border-radius: 12px; transition: background-color 0.2s ease;
    }
    .btn:hover { background: var(--orange-dark); color: #fff; }

    /* 02 Hero + give card */
    .hero { position: relative; color: #fff; overflow: hidden; }
    .photo {
      background: linear-gradient(rgba(45, 45, 45, 0.66), rgba(45, 45, 45, 0.66)), var(--hero-image, none) center / cover no-repeat, var(--ink);
    }
    .hero > .photo { position: absolute; inset: 0; }
    .hero-inner {
      position: relative; max-width: 1280px; margin: 0 auto; padding: 56px 32px 72px;
      display: flex; flex-wrap: wrap; gap: 48px; align-items: flex-start;
    }
    .copy { flex: 999 1 560px; min-width: 0; }
    .hero .eyebrow { color: #fff; }
    h1 { margin-top: 8px; font-family: var(--phx-display); font-size: 72px; line-height: 1; }
    h1 .script { font-size: 78px; color: var(--orange); }
    figure { margin-top: 22px; max-width: 620px; }
    blockquote { font-family: var(--script); font-size: 25px; letter-spacing: 1px; line-height: 1.45; color: var(--lime); }
    figcaption { margin-top: 6px; font-size: 13px; letter-spacing: 2px; color: var(--lime); }
    .lead { margin-top: 20px; max-width: 620px; font-size: 19px; line-height: 1.55; }
    .lead em, .closing em { color: var(--lime); }
    .thanks { margin-top: 10px; max-width: 620px; color: #e2e2e2; }

    .impact { margin-top: 28px; background: #fff; color: var(--ink); border-radius: 18px; overflow: hidden; }
    .impact-head {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px;
      padding: 12px 24px; background: var(--blue); color: #fff;
    }
    .impact-title { font-family: var(--phx-display); font-size: 22px; letter-spacing: 2px; }
    .impact-date { font-size: 13px; letter-spacing: 1px; text-transform: uppercase; }
    .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; padding: 18px 24px 8px; text-align: center; }
    .stats svg { margin: 0 auto; height: 26px; width: auto; }
    .num { font-family: var(--phx-display); font-size: 40px; line-height: 1.1; color: var(--orange); }
    .stat-label { font-size: 14px; line-height: 1.35; }
    .impact-note { padding: 4px 24px 16px; font-size: 12px; color: var(--muted); text-align: center; }

    .give {
      flex: 1 1 420px; min-width: 0; scroll-margin-top: 24px;
      background: #fff; color: var(--ink); border-radius: 18px; padding: 24px;
      box-shadow: 0 0 0 6px var(--blue);
    }
    /* One line: needs ~367px at 26px, hence the 420px card. */
    .give h2 { font-size: 26px; margin-bottom: 4px; white-space: nowrap; }
    .give-intro { margin-bottom: 16px; font-size: 14px; line-height: 1.5; }
    /* Year End Goal meter (only when "Raised so far" is filled in, see goalOf) */
    .goal { margin: 0 0 18px; padding: 16px 18px; background: var(--paper); border-radius: 14px; }
    .goal-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .goal-label { font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--navy); }
    .goal-pct { font-family: var(--phx-display); font-size: 20px; letter-spacing: 1px; color: var(--navy); }
    .goal-bar { height: 14px; margin: 10px 0; border-radius: 999px; background: var(--line); overflow: hidden; }
    .goal-fill { height: 100%; border-radius: 999px; background: var(--orange); }
    .goal-sum { font-size: 14px; }
    .goal-sum strong { margin-right: 4px; font-family: var(--phx-display); font-weight: 400; font-size: 24px; letter-spacing: 1px; color: var(--navy); }
    .checks { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; font-size: 14px; }
    .checks li { display: flex; gap: 10px; align-items: center; }
    .give .btn { display: flex; width: 100%; margin-top: 18px; padding: 16px; font-size: 20px; }
    .give-note { margin-top: 10px; font-size: 12px; color: var(--muted); text-align: center; }

    /* 03 Story */
    .wrap { max-width: 1180px; margin: 0 auto; padding-inline: 32px; }
    .story { padding-top: 72px; padding-bottom: 24px; }
    .story-head { text-align: center; }
    .story-head h2 { margin-top: 8px; font-size: 36px; letter-spacing: 1.5px; }
    .story-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 56px; align-items: center; margin-top: 44px; }
    .polaroid {
      display: block; width: 100%; height: 430px; padding: 14px 14px 56px;
      object-fit: cover; object-position: 50% 50%;
      background: #fff; border: 1px solid #e6e6e6; border-radius: 3px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06), 0 8px 20px rgba(0, 0, 0, 0.08);
    }
    .polaroid.empty { background: linear-gradient(#ddd, #ddd) 14px 14px / calc(100% - 28px) calc(100% - 70px) no-repeat, #fff; }
    .people { display: flex; flex-direction: column; gap: 36px; }
    .people h3 { font-size: 32px; color: var(--ink); }
    .people p { margin-top: 8px; line-height: 1.6; }
    .quote { display: flex; gap: 8px; align-items: flex-start; margin-top: 14px; }
    .quote p { margin: 0; font-family: var(--phx-display); font-size: 22px; line-height: 1.3; text-wrap: balance; }

    /* 04 Same calling */
    .calling { padding-top: 48px; padding-bottom: 48px; }
    .calling-card {
      display: flex; flex-wrap: wrap; gap: 32px; align-items: center;
      padding: 36px 40px; background: #fff; border: 1px solid var(--line); border-radius: 18px;
    }
    .calling-card > * { flex: 1 1 360px; }
    .calling-card p { margin-top: 10px; line-height: 1.6; }
    .pills { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; font-size: 15px; }
    .pills div { padding: 14px; background: var(--paper); border-top: 4px solid var(--blue); border-radius: 8px; }

    /* 05 More ways to give */
    .ways { padding-top: 24px; padding-bottom: 48px; }
    .ways > .eyebrow { text-align: center; }
    .cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 20px; }
    .card { padding: 20px; background: #fff; border: 1px solid var(--line); border-radius: 14px; }
    .card svg { margin-bottom: 10px; }
    .card h3 { font-size: 26px; }
    .card p { margin: 8px 0 12px; font-size: 14px; line-height: 1.5; }
    .card a { font-size: 14px; }
    .rows { display: none; }

    /* 06 Questions */
    .faq { max-width: 860px; padding-bottom: 56px; }
    .faq .eyebrow { margin-bottom: 12px; }
    details { border-top: 1px solid #ddd; }
    details:last-of-type { border-bottom: 1px solid #ddd; }
    summary {
      display: flex; justify-content: space-between; align-items: center; gap: 16px;
      padding: 16px 0; cursor: pointer; list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: "+"; flex: none; font-size: 20px; line-height: 1; transition: transform 0.2s ease; }
    details[open] summary::after { transform: rotate(45deg); }
    details p { padding-bottom: 16px; line-height: 1.6; }

    /* 07 Closing call to action */
    .closing { padding: 56px 32px; background: var(--ink); color: #fff; text-align: center; }
    .closing .script { font-size: 40px; color: var(--lime); }
    .closing h2 { max-width: 820px; margin: 12px auto 0; font-size: 28px; line-height: 1.3; }
    .closing .btn { margin-top: 24px; padding: 14px 40px; font-size: 18px; }
    .tagline { margin-top: 22px; font-size: 14px; letter-spacing: 2px; color: #e2e2e2; }

    /* 08 Footer */
    .site-foot { padding: 18px; background: var(--blue); color: #1f2f4a; font-size: 15px; font-style: italic; text-align: center; }

    /* Tablet: the hero wraps (give card under the copy) by itself below ~1072px. */
    @media (max-width: 1099px) {
      .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .story-grid { gap: 40px; }
    }

    /* Mobile board (390px) */
    @media (max-width: 767px) {
      :host { background: #fff; }
      .lg { display: none; }
      .sm { display: revert; }

      .site-foot { padding: 14px; font-size: 13px; }

      .hero { overflow: visible; }
      .hero > .photo { display: none; }
      .hero-inner { display: block; padding: 0; }
      .copy {
        padding: 24px 20px 35px; text-align: center;
        background: linear-gradient(rgba(45, 45, 45, 0.66), rgba(45, 45, 45, 0.66)), var(--hero-image, none) 60% center / cover no-repeat, var(--ink);
      }
      .hero .eyebrow { font-size: 13px; }
      h1 { margin-top: 4px; font-size: 44px; }
      h1 .script { font-size: 50px; letter-spacing: 0; }
      figure { margin-top: 14px; max-width: none; }
      blockquote { max-width: 291px; margin: 0 auto; font-size: 19px; letter-spacing: 0; }
      figcaption { margin-top: 4px; font-size: 12px; }
      .lead { margin-top: 12px; font-size: 16px; line-height: 1.5; }
      .thanks { display: none; }

      .impact { margin-top: 18px; padding: 16px; border-radius: 14px; text-align: left; }
      .impact-head { display: block; padding: 0; background: none; color: var(--navy); }
      .impact-title { font-size: 16px; }
      .impact-date { margin-left: 4px; font-size: 12px; letter-spacing: 0; text-transform: none; color: var(--muted); }
      .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 12px; padding: 0; text-align: left; }
      .stats svg { display: none; }
      .num { font-size: 30px; line-height: 1; }
      .stat-label { margin-top: 4px; font-size: 13px; line-height: 1.35; }
      .impact-note { padding: 0; margin-top: 10px; font-size: 11px; text-align: left; }

      .give { margin: -6px 14px 0; padding: 18px; border-radius: 14px; box-shadow: 0 0 0 5px var(--blue); scroll-margin-top: 16px; }
      /* Scales down below ~375px so it stays on one line (about 14.3px of width per px of type). */
      .give h2 { font-size: min(21px, calc(6.9vw - 4.5px)); }
      .give-intro, .checks { font-size: 13px; }
      .give-intro, .goal { margin-bottom: 14px; }
      .goal { padding: 14px; border-radius: 12px; }
      .goal-label { font-size: 12px; }
      .goal-pct { font-size: 18px; }
      .goal-bar { height: 12px; margin: 8px 0; }
      .goal-sum { font-size: 13px; }
      .goal-sum strong { font-size: 21px; }

      .wrap { padding-inline: 20px; }
      .story { padding-top: 32px; padding-bottom: 0; }
      .story .eyebrow { display: none; }
      .story-head h2 { margin-top: 0; font-size: 23px; letter-spacing: 1px; line-height: 1.3; }
      .story-grid { display: block; margin-top: 20px; }
      .polaroid { max-width: 320px; height: 262px; margin: 0 auto; padding: 10px 10px 40px; }
      .polaroid.empty { background-position: 10px 10px; background-size: calc(100% - 20px) calc(100% - 50px); }
      .people { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 22px; align-items: start; }
      .people h3 { font-size: 24px; }
      .people p { margin-top: 4px; font-size: 14px; line-height: 1.5; }
      .quote { margin-top: 6px; }
      .quote svg { display: none; }
      .quote p { font-size: 18px; color: var(--orange); }

      .calling, .faq { display: none; }

      .ways { padding-top: 28px; padding-bottom: 0; }
      .ways > .eyebrow, .cards { display: none; }
      .rows { display: block; }
      .rows h2 { font-size: 21px; }
      .rows ul { margin: 10px 0 0; padding: 0; list-style: none; border-bottom: 1px solid #ddd; }
      .rows li { border-top: 1px solid #ddd; font-size: 15px; }
      .rows a, .rows summary { display: flex; justify-content: space-between; align-items: center; padding: 14px 0; color: var(--ink); text-decoration: none; }
      .rows details { border: 0; }
      .rows summary::after { content: "\\203A"; font-size: 20px; }
      .rows details[open] summary::after { transform: rotate(90deg); }
      .rows a::after { content: "\\203A"; font-size: 20px; line-height: 1; }
      .rows details p { padding: 0 0 14px; font-size: 14px; }

      .closing { margin-top: 28px; padding: 30px 20px; }
      .closing .script { font-size: 30px; letter-spacing: 0; color: var(--orange); }
      .closing h2.sm { display: block; margin-top: 8px; font-family: var(--phx-display); font-size: 22px; text-transform: none; letter-spacing: 0; }
      .closing .btn { margin-top: 16px; padding: 12px 30px; }
      .tagline { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
    }
  `;

  const CHECK = `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="#CAE789"/><path d="M5 9.5 L8 12 L13 6" stroke="#4D4D4D" stroke-width="2" fill="none"/></svg>`;

  const ICONS = {
    people: `<svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true"><circle cx="17" cy="6" r="5" fill="#8FBFE0"/><circle cx="6" cy="9" r="4" fill="#8FBFE0"/><circle cx="28" cy="9" r="4" fill="#8FBFE0"/><path d="M9 26 a8 8 0 0 1 16 0 Z M0 26 a6 6 0 0 1 11 -3 L11 26 Z M34 26 a6 6 0 0 0 -11 -3 L23 26 Z" fill="#8FBFE0"/></svg>`,
    family: `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="10" cy="5" r="4.5" fill="#8FBFE0"/><path d="M3 26 C3 15 6 11 10 11 C14 11 16 14 16 17 L16 26 Z" fill="#8FBFE0"/><circle cx="19.5" cy="15" r="3.5" fill="#8FBFE0"/><path d="M15 26 a4.5 5 0 0 1 9 0 Z" fill="#8FBFE0"/></svg>`,
    house: `<svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true"><path d="M14 1 L27 12 L23 12 L23 26 L17 26 L17 18 L11 18 L11 26 L5 26 L5 12 L1 12 Z" fill="#8FBFE0"/></svg>`,
    arrow: `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 1 L25 14 L18 14 L18 26 L8 26 L8 14 L1 14 Z" fill="#8FBFE0"/></svg>`,
    quote: `<svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true"><path d="M0 9 a6 6 0 1 1 11 3 C9 17 6 20 2 22 C5 18 6 16 5 14 A6 6 0 0 1 0 9 Z M14 9 a6 6 0 1 1 11 3 C23 17 20 20 16 22 C19 18 20 16 19 14 A6 6 0 0 1 14 9 Z" fill="#E58F65"/></svg>`,
    calendar: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="7" y="1" width="3" height="7" rx="1.5" fill="#8FBFE0"/><rect x="20" y="1" width="3" height="7" rx="1.5" fill="#8FBFE0"/><path d="M2 8 a3 3 0 0 1 3 -3 H25 a3 3 0 0 1 3 3 V26 a3 3 0 0 1 -3 3 H5 a3 3 0 0 1 -3 -3 Z" fill="#8FBFE0"/><rect x="2" y="11" width="26" height="2" fill="#fff"/><path d="M15 26 C11 23 9 21 9 19 A3 3 0 0 1 15 18 A3 3 0 0 1 21 19 C21 21 19 23 15 26 Z" fill="#fff"/></svg>`,
    tax: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M5 1 H18 L25 8 V29 H5 Z" fill="#8FBFE0"/><path d="M18 1 V8 H25 Z" fill="#fff" opacity=".55"/><path d="M15 13v12M18 15.5c-.6-.9-1.7-1.4-3-1.4-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3.2-1.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    mail: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="6" width="28" height="19" rx="2.5" fill="#8FBFE0"/><path d="M3 8.5 L15 17 L27 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
    gift: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 9 C11 9 7 7.5 8.5 4.5 C10 2 13.5 4.5 15 9 C16.5 4.5 20 2 21.5 4.5 C23 7.5 19 9 15 9 Z" fill="#8FBFE0"/><rect x="2" y="9" width="26" height="6" rx="1" fill="#8FBFE0"/><rect x="4" y="16.5" width="22" height="12.5" rx="1" fill="#8FBFE0"/><rect x="13.5" y="9" width="3" height="20" fill="#fff"/></svg>`,
  };

  const TAX_URL = "https://www.phoenix610.org/az-tax-credit";
  const NEEDS_URL = "https://www.phoenix610.org/in-kind-donations";

  // The page's copy. Each key is a field of the CMS item "Christmas Page"
  // (ChristmasPage collection), which wix/christmas.page.js passes in as the
  // "content" attribute. An empty field there falls back to the text here; an
  // empty "...Mobile" field shows the CMS desktop text when that's filled in.
  // In the text, *words* turn lime green (lead, closing), **words** are bold,
  // [words](https://...) is a link, and a line break is kept.
  const DEFAULTS = {
    eyebrow: "Christmas at Phoenix 6:10",
    titleLead: "Welcome",
    titleScript: "Home",
    verse: '"She wrapped him in bands of cloth, and laid him in a feeding trough, because there was no room for them in the inn."',
    verseRef: "LUKE 2:7",
    lead: "This Christmas, someone will arrive at our door with a baby and a backpack. Your generosity helps us open that door with two simple but meaningful words: *Welcome home.*",
    leadMobile: "This Christmas, someone will arrive at our door with a baby and a backpack. Your gift helps make room for them, and helps us say two words: *Welcome home.*",
    thanks: "Whether this is your first gift or you have given for years, thank you for helping open the door.",

    impactTitle: "OUR IMPACT",
    impactDates: "January 1 to October 31, 2026",
    impactDatesMobile: "Jan 1 to Oct 31, 2026",
    stat1Number: "305",
    stat1Label: "people received housing and Christ-centered support",
    stat1LabelMobile: "people served",
    stat2Number: "167",
    stat2Label: "mothers and children served",
    stat2LabelMobile: "mothers and children",
    stat3Number: "91,500",
    stat3Label: "resident-days of housing and support",
    stat3LabelMobile: "resident-days of support",
    stat4Number: "76%",
    stat4Label: "moved into stable housing*",
    stat4LabelMobile: "",
    impactNote: "*Of residents who stayed at least six months this year, not counting those still enrolled.",
    impactNoteMobile: "*Of residents who stayed 6+ months, not counting those still enrolled.",

    giveTitle: "Give before December 31",
    giveIntro: 'Help make room for the next "Welcome home." First gift or fiftieth, you are welcome here.',
    goalLabel: "Year End Goal",
    giveCheck1: "Give once or every month",
    giveCheck2: "Secure giving through Bloomerang",
    giveCheck3: "Every gift helps someone rebuild",
    giveButton: "Give Help",
    giveNote: "Opens our secure giving page in a new tab.",

    storyEyebrow: "What your gift makes possible",
    storyTitle: "A baby. A backpack. A new beginning.",
    storyImageAlt: "Jewel smiling and holding her baby daughter outside on a sunny day",
    person1Name: "Jewel",
    person1Story: "Jewel lost her job, then her apartment. She came to us with her baby and a backpack. Through Bible study, parenting classes and a steady job, she rebuilt. Eight months later, she and her daughter moved into a home of their own.",
    person1StoryMobile: "Jewel came with her baby and a backpack. Eight months later, they moved into a home of their own.",
    person2Name: "Pedro",
    person2Story: "Addiction cost Pedro his job and his home. He got clean and found structure and people to walk with him here. Today he has graduated, works steadily, bought a car and has a place of his own.",
    person2StoryMobile: "Pedro rebuilt after addiction cost him everything. Today he works, drives his own car and has a place of his own.",
    person2Quote: "They gave me a chance.",

    callingEyebrow: "Same calling, new name",
    callingText: "House of Refuge Sunnyslope is now Phoenix 6:10, with the same mission: **Love, House, and Equip people experiencing homelessness.** Every journey begins with: **“Welcome home.”** Through shelter, case management, life skills, and biblical teaching, we build hope.",
    callingPill1: "Safe housing",
    callingPill2: "Case management",
    callingPill3: "Life skills",
    callingPill4: "Biblical teaching",

    waysTitle: "More ways to give",
    monthlyTitle: "Give monthly",
    monthlyText: "Steady support residents can count on all year.",
    monthlyLink: "Choose Monthly above",
    taxTitle: "AZ Tax Credit",
    taxText: "Your gift may lower your Arizona state taxes dollar for dollar.",
    taxLink: "Learn more",
    mailTitle: "Mail a check",
    mailAddress: "House of Refuge Sunnyslope, Inc. (dba Phoenix 6:10)\n9844 N 7th Place\nPhoenix, AZ 85020",
    essentialsTitle: "Give essentials",
    essentialsText: "Drop off everyday items Monday to Friday, 9am to 1pm.",
    essentialsLink: "See current needs",

    faqTitle: "Questions",

    closingScript: "Welcome home.",
    closingTitle: 'Please give before December 31 and help make the next "Welcome home" possible.',
    closingTitleMobile: "Help make the next one possible.",
    closingButton: "Give Help",
    closingTagline: "A PLACE TO REBUILD, RESTORE, AND RISE",

    footerText: "Formerly House of Refuge Sunnyslope",
  };

  // The questions: the ChristmasFaq collection (question, answer, sortOrder).
  const DEFAULT_FAQ = [
    { question: "Where does my gift go?", answer: "Your donations support the overall operations of the ministry or you can designate to a specific campaign." },
    { question: "Can I give to a specific resident?", answer: "No, but you can give to our resident needs fund, which covers things like medical and dental care, career prep and car repair." },
    { question: "Do you accept in-kind donations?", answer: `Yes, Monday through Friday, 9am to 1pm. See [our current needs](${NEEDS_URL}) for the items we're looking for.` },
  ];

  // Where the last CMS copy is kept, so a returning visitor sees it straight away
  // instead of the built-in copy changing under them once Velo has run.
  const CACHE_KEY = "phx-christmas-content";

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  // CMS text to HTML: escaped first, then [link](url), **bold**, *lime* and line breaks.
  // Links only to https:// addresses or site paths, opened in the whole window.
  const rich = (s) =>
    esc(s)
      .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2" target="_top">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/\r?\n/g, "<br>");

  // The copy to show: the CMS item (raw) over the defaults. Wix leaves empty fields
  // out of an item, so a missing field and an empty one are the same here.
  // A "...Mobile" field: the CMS mobile text, else the CMS desktop text (so an edit
  // to the desktop text isn't left behind on phones), else the built-in mobile text.
  function resolve(raw) {
    const get = (k) => (raw && typeof raw[k] === "string" ? raw[k].trim() : "");
    const c = {};
    for (const [k, def] of Object.entries(DEFAULTS)) {
      c[k] = k.endsWith("Mobile") ? get(k) || get(k.slice(0, -6)) || def : get(k) || def;
    }
    const ok = (f) => f && typeof f.question === "string" && f.question.trim() && typeof f.answer === "string" && f.answer.trim();
    const faq = raw && Array.isArray(raw.faq) ? raw.faq.filter(ok) : [];
    c.faq = faq.length ? faq : DEFAULT_FAQ;
    c.goal = goalOf(raw);
    return c;
  }

  // The Year End Goal meter from the CMS numbers "goalRaised" (Raised so far) and
  // "goalAmount" (Goal amount, $175,000 when empty), or null to leave it out:
  // it stays hidden until someone fills in "Raised so far".
  const GOAL_AMOUNT = 175000;
  const num = (v) => {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v.replace(/[$,\s]/g, "")) : NaN;
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  function goalOf(raw) {
    const raised = num(raw && raw.goalRaised);
    const amount = num(raw && raw.goalAmount) || GOAL_AMOUNT;
    if (raised === null) return null;
    const share = (raised / amount) * 100;
    // Rounded down, so it only says 100% once the goal is really met.
    return { raised, amount, pct: Math.floor(share), width: Math.min(100, share) };
  }
  // Whole dollars, rounded down so the meter never shows more than was raised.
  const money = (n) => "$" + Math.floor(n).toLocaleString("en-US");

  const goalMeter = (c) => {
    const g = c.goal;
    if (!g) return "";
    const text = `${money(g.raised)} raised of ${money(g.amount)}`;
    return /* html */ `
          <div class="goal">
            <div class="goal-head"><span class="goal-label">${esc(c.goalLabel)}</span><span class="goal-pct">${g.pct}%</span></div>
            <div class="goal-bar" role="progressbar" aria-label="${esc(c.goalLabel)}" aria-valuemin="0" aria-valuemax="${g.amount}" aria-valuenow="${Math.min(g.raised, g.amount)}" aria-valuetext="${esc(text)}"><div class="goal-fill" style="width: ${g.width.toFixed(2)}%"></div></div>
            <p class="goal-sum"><strong>${money(g.raised)}</strong> raised of ${money(g.amount)}</p>
          </div>`;
  };

  // Desktop and mobile copy side by side (.lg / .sm); once when they're the same.
  const pair = (c, key, fmt = rich) => {
    const lg = fmt(c[key]);
    const sm = c[key + "Mobile"] ? fmt(c[key + "Mobile"]) : lg;
    return lg === sm ? lg : `<span class="lg">${lg}</span><span class="sm">${sm}</span>`;
  };

  const stat = (c, icon, n) =>
    `<div>${ICONS[icon]}<div class="num">${esc(c[`stat${n}Number`])}</div><div class="stat-label">${pair(c, `stat${n}Label`)}</div></div>`;

  const html = (c) => /* html */ `
    <main>
    <section class="hero" aria-labelledby="phx-xmas-title">
      <div class="photo" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="copy">
          <p class="eyebrow">${esc(c.eyebrow)}</p>
          <h1 id="phx-xmas-title">${esc(c.titleLead)} <span class="script">${esc(c.titleScript)}</span></h1>
          <figure>
            <blockquote>${esc(c.verse)}</blockquote>
            <figcaption>${esc(c.verseRef)}</figcaption>
          </figure>
          <p class="lead">${pair(c, "lead")}</p>
          <p class="thanks">${rich(c.thanks)}</p>

          <div class="impact">
            <div class="impact-head">
              <span class="impact-title">${esc(c.impactTitle)}</span>
              <span class="impact-date">${pair(c, "impactDates", esc)}</span>
            </div>
            <div class="stats">
              ${stat(c, "people", 1)}
              ${stat(c, "family", 2)}
              ${stat(c, "house", 3)}
              ${stat(c, "arrow", 4)}
            </div>
            <p class="impact-note">${pair(c, "impactNote")}</p>
          </div>
        </div>

        <div class="give" id="give">
          <h2 class="caps">${esc(c.giveTitle)}</h2>
          <p class="give-intro">${rich(c.giveIntro)}</p>${goalMeter(c)}
          <ul class="checks">
            <li>${CHECK}${esc(c.giveCheck1)}</li>
            <li>${CHECK}${esc(c.giveCheck2)}</li>
            <li>${CHECK}${esc(c.giveCheck3)}</li>
          </ul>
          <a class="btn" data-give data-give-source="christmas-hero" target="_blank" rel="noopener noreferrer">${esc(c.giveButton)}</a>
          <p class="give-note">${esc(c.giveNote)}</p>
        </div>
      </div>
    </section>

    <section class="story wrap">
      <div class="story-head">
        <p class="eyebrow">${esc(c.storyEyebrow)}</p>
        <h2 class="caps">${esc(c.storyTitle)}</h2>
      </div>
      <div class="story-grid">
        <img class="polaroid" alt="${esc(c.storyImageAlt)}" loading="lazy" decoding="async">
        <div class="people">
          <div>
            <h3 class="script">${esc(c.person1Name)}</h3>
            <p>${pair(c, "person1Story")}</p>
          </div>
          <div>
            <h3 class="script">${esc(c.person2Name)}</h3>
            <p>${pair(c, "person2Story")}</p>
            <div class="quote">${ICONS.quote}<p><span class="lg">${esc(c.person2Quote)}</span><span class="sm">"${esc(c.person2Quote)}"</span></p></div>
          </div>
        </div>
      </div>
    </section>

    <section class="calling wrap">
      <div class="calling-card">
        <div>
          <p class="eyebrow">${esc(c.callingEyebrow)}</p>
          <p>${rich(c.callingText)}</p>
        </div>
        <div class="pills">
          <div>${esc(c.callingPill1)}</div>
          <div>${esc(c.callingPill2)}</div>
          <div>${esc(c.callingPill3)}</div>
          <div>${esc(c.callingPill4)}</div>
        </div>
      </div>
    </section>

    <section class="ways wrap">
      <p class="eyebrow">${esc(c.waysTitle)}</p>
      <div class="cards">
        <div class="card">${ICONS.calendar}<h3 class="script">${esc(c.monthlyTitle)}</h3><p>${rich(c.monthlyText)}</p><a href="#give" data-to-give>${esc(c.monthlyLink)}</a></div>
        <div class="card">${ICONS.tax}<h3 class="script">${esc(c.taxTitle)}</h3><p>${rich(c.taxText)}</p><a href="${TAX_URL}" target="_top">${esc(c.taxLink)}</a></div>
        <div class="card">${ICONS.mail}<h3 class="script">${esc(c.mailTitle)}</h3><p>${rich(c.mailAddress)}</p></div>
        <div class="card">${ICONS.gift}<h3 class="script">${esc(c.essentialsTitle)}</h3><p>${rich(c.essentialsText)}</p><a href="${NEEDS_URL}" target="_top">${esc(c.essentialsLink)}</a></div>
      </div>
      <div class="rows">
        <h2 class="caps">${esc(c.waysTitle)}</h2>
        <ul>
          <li><a href="${TAX_URL}" target="_top">${esc(c.taxTitle)}</a></li>
          <li><details><summary>${esc(c.mailTitle)}</summary><p>${rich(c.mailAddress)}</p></details></li>
          <li><a href="${NEEDS_URL}" target="_top">${esc(c.essentialsTitle)}</a></li>
        </ul>
      </div>
    </section>

    <section class="faq wrap">
      <p class="eyebrow">${esc(c.faqTitle)}</p>
      ${c.faq.map((f) => `<details><summary>${esc(f.question.trim())}</summary><p>${rich(f.answer.trim())}</p></details>`).join("\n      ")}
    </section>

    <section class="closing">
      <p class="script">${esc(c.closingScript)}</p>
      <h2 class="caps lg">${rich(c.closingTitle)}</h2>
      <h2 class="sm">${rich(c.closingTitleMobile || c.closingTitle)}</h2>
      <a class="btn" href="#give" data-to-give data-give-source="christmas-cta">${esc(c.closingButton)}</a>
      <p class="tagline">${esc(c.closingTagline)}</p>
    </section>
    </main>
    <footer class="site-foot">${esc(c.footerText)}</footer>
  `;

  // The "content" attribute as an object, or null when it's missing or not valid JSON.
  const parse = (json) => {
    if (!json) return null;
    try {
      const v = JSON.parse(json);
      return v && typeof v === "object" && !Array.isArray(v) ? v : null;
    } catch {
      return null;
    }
  };

  class PhxChristmas extends HTMLElement {
    static get observedAttributes() {
      return ["href", "hero-image", "story-image", "content"];
    }

    connectedCallback() {
      if (this.shadowRoot) {
        // Reattached after a disconnect: put back the listeners it removed.
        addEventListener("hashchange", this.onHash);
        return;
      }
      ensureFonts();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style><div class="page"></div>`;
      // Arriving with #give in the address (e.g. the site-wide "Give Help" button
      // linking to this page's #give) or changing to it later: scroll to the card.
      // On arrival, wait for the fonts so the layout has settled first.
      this.onHash = () => location.hash === "#give" && this.goToGive(true);
      addEventListener("hashchange", this.onHash);
      this.build();
      if (location.hash === "#give") {
        const settle = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
        settle.then(() => requestAnimationFrame(() => this.goToGive(false)));
      }
    }

    disconnectedCallback() {
      // Wix navigates between pages without reloading: drop the page-level listeners.
      removeEventListener("hashchange", this.onHash);
    }

    // The copy: the "content" attribute once Velo has set it (remembered for the
    // next visit), else what this visitor saw last time, else the defaults.
    content() {
      const json = this.getAttribute("content");
      const attr = parse(json);
      if (attr) {
        try {
          localStorage.setItem(CACHE_KEY, json);
        } catch {}
        return attr;
      }
      try {
        return parse(localStorage.getItem(CACHE_KEY));
      } catch {
        return null;
      }
    }

    // (Re)draw the page from the copy, then wire up its links. Skipped when the copy hasn't changed.
    build() {
      const c = resolve(this.content());
      const key = JSON.stringify(c);
      if (key === this.built) return;
      this.built = key;
      const page = this.shadowRoot.querySelector(".page");
      page.innerHTML = html(c);
      // "#give" links can't reach into a shadow root by themselves.
      page.querySelectorAll("[data-to-give]").forEach((a) =>
        a.addEventListener("click", (e) => {
          e.preventDefault();
          this.goToGive(true);
        }),
      );
      // "Give Help" clicks (give card and closing CTA) are announced as
      // "phx-give-click" for Velo to report to analytics. The link still opens as usual.
      page.querySelectorAll("[data-give-source]").forEach((a) =>
        a.addEventListener("click", () =>
          this.dispatchEvent(new CustomEvent("phx-give-click", { detail: { source: a.dataset.giveSource, href: a.href } })),
        ),
      );
      this.render();
    }

    // Scroll to the give card. Focus its button too when a visitor clicked a link,
    // so keyboard users land on it; not on arrival, which shouldn't move focus.
    // If Wix keeps the site header pinned at the top, stop below it.
    goToGive(fromClick) {
      const card = this.shadowRoot.getElementById("give");
      const smooth = fromClick && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const header = document.getElementById("SITE_HEADER") || document.querySelector("header");
      const hb = header && header.getBoundingClientRect();
      const pinned = hb && hb.bottom > 0 && hb.top <= 0 && /fixed|sticky/.test(getComputedStyle(header).position);
      const top = card.getBoundingClientRect().top + scrollY - (pinned ? hb.bottom : 0) - (matchMedia("(max-width: 767px)").matches ? 16 : 24);
      scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
      if (fromClick) setTimeout(() => card.querySelector("[data-give]").focus({ preventScroll: true }), smooth ? 600 : 0);
    }

    attributeChangedCallback(name) {
      if (!this.shadowRoot) return;
      if (name === "content") this.build();
      else this.render();
    }

    // The give link and the two photos, which come from their own attributes.
    render() {
      const root = this.shadowRoot;
      root.querySelector("[data-give]").href = this.getAttribute("href") || DEFAULT_HREF;

      const hero = this.getAttribute("hero-image") || DEFAULT_HERO_IMAGE;
      if (hero) this.style.setProperty("--hero-image", `url("${hero.replace(/"/g, "%22")}")`);
      else this.style.removeProperty("--hero-image");

      const story = this.getAttribute("story-image") || DEFAULT_STORY_IMAGE;
      const img = root.querySelector(".polaroid");
      img.classList.toggle("empty", !story);
      // An empty frame until the photo is set, rather than broken-image alt text.
      img.src = story || "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
    }
  }

  customElements.define(TAG, PhxChristmas);
})();
