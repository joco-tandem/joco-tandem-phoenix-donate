// <phx-christmas>: the "Christmas Donation Take Over" page for phoenix610.org
// (Phoenix 6:10, Wix Studio): the whole page body is this one custom element,
// like dt-expert-talks. Built from the Claude design artifact "Phoenix 6:10
// Christmas Give Page Wireframe" (desktop 1440 + mobile 390 boards, plus the
// header, footer and nav boards), version 1796243052-5ffb, using its default
// "Button" give option.
//
// The element is the whole page, header and footer included: announcement bar,
// header (logo, menu, Get Help, the festive "Give Help"), hero + give card,
// story, same calling, more ways to give, questions, closing CTA, footer strip.
// Hide the Wix site header and footer on this page in Studio.
//
// It renders in place: give its Studio box the full section width and let its
// height fit the content. Mobile (<= 767px) follows the mobile board, which
// shortens some copy and leaves out "Same calling" and the questions.
//
// Attributes (all optional; Velo can set them from the CMS):
//   href          donation URL for the give button (defaults to Bloomerang)
//   hero-image    hero background photo URL (Wix Media)
//   story-image   Jewel's photo URL (Wix Media)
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
      --display: "PHX Fjalla One", "Fjalla One", Impact, sans-serif;
      --script: "PHX Primed", "Kaushan Script", cursive;
      --sans: "PHX Inclusive Sans", "Inclusive Sans", system-ui, sans-serif;
      --menu: "PHX Montserrat", Montserrat, system-ui, sans-serif;
      --menu-text: "PHX Montserrat Text", Montserrat, system-ui, sans-serif;
      --menu-head: "PHX Madefor Display", "PHX Montserrat", system-ui, sans-serif;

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
    h1 { margin-top: 8px; font-family: var(--display); font-size: 72px; line-height: 1; }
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
    .impact-title { font-family: var(--display); font-size: 22px; letter-spacing: 2px; }
    .impact-date { font-size: 13px; letter-spacing: 1px; text-transform: uppercase; }
    .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; padding: 18px 24px 8px; text-align: center; }
    .stats svg { margin: 0 auto; height: 26px; width: auto; }
    .num { font-family: var(--display); font-size: 40px; line-height: 1.1; color: var(--orange); }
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
    .quote p { margin: 0; font-family: var(--display); font-size: 22px; line-height: 1.3; text-wrap: balance; }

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

    /* 01 Header: announcement bar + nav */
    .announce { padding: 9px 16px; background: var(--navy); color: #fff; font-size: 14px; text-align: center; text-wrap: balance; }
    .announce a { color: #fff; text-decoration: underline; }
    .announce a:hover { color: var(--lime); }
    header.site { position: relative; z-index: 2; background: #fff; border-bottom: 1px solid #e6e6e6; }
    .bar { max-width: 1280px; min-height: 96px; margin: 0 auto; padding: 0 32px; display: flex; align-items: center; gap: 32px; }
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
    /* Dropdowns are full-width panels like the live site's: photo, script title, link groups. */
    .mega {
      position: absolute; top: 100%; left: 0; right: 0; z-index: 5; display: none;
      background: #fff; border-top: 1px solid #e6e6e6; box-shadow: 0 16px 24px -12px rgba(0, 0, 0, 0.18);
      white-space: normal; font: 400 18px / 1.6 var(--menu-text); color: #000;
    }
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
    .get-help, .give-xmas {
      display: inline-flex; align-items: center; min-height: 46px;
      border-radius: 12px; font-size: 17px; font-weight: 600; text-decoration: none; white-space: nowrap;
    }
    .get-help { padding: 10px 20px; background: #fff; color: var(--navy); border: 2px solid var(--navy); }
    .get-help:hover { background: #eaf2f9; color: var(--navy); }
    /* Candy-cane "Give Help" from the nav board: red with soft white stripes, tree, star, gentle pulse. */
    .give-xmas {
      position: relative; gap: 10px; padding: 10px 20px 10px 14px; color: #fff;
      background: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0) 0 12px, rgba(255, 255, 255, 0.3) 12px 17px), #c62828;
      border: 2px solid #c62828;
      text-shadow: 0 1px 2px rgba(80, 0, 0, 0.9), 0 0 3px rgba(80, 0, 0, 0.7);
      animation: give-pulse 2.8s ease-in-out infinite;
    }
    .give-xmas:hover { color: #fff; }
    .give-xmas .star { position: absolute; top: -5px; right: 8px; }
    @keyframes give-pulse {
      0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(198, 40, 40, 0.45); }
      50% { transform: scale(1.04); }
      70% { box-shadow: 0 0 0 10px rgba(198, 40, 40, 0); }
      100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(198, 40, 40, 0); }
    }
    .burger { display: none; padding: 4px; border: 0; background: none; cursor: pointer; line-height: 0; }
    .panel { border-top: 1px solid #e6e6e6; }
    .panel ul { margin: 0; padding: 0; list-style: none; }
    .panel > ul { max-width: 1280px; margin: 0 auto; padding: 8px 32px 16px; }
    .panel > ul > li { border-bottom: 1px solid #eee; }
    .panel a, .panel summary { display: flex; justify-content: space-between; align-items: center; padding: 14px 0; color: var(--ink); text-decoration: none; font-size: 16px; }
    .panel details { border: 0; }
    .panel details ul { padding: 0 0 10px 16px; }
    .panel details a { padding: 9px 0; font-size: 15px; }
    .panel .group { padding: 10px 0 2px; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--navy); }
    .panel .group a { padding: 0; font-size: inherit; color: inherit; }

    /* 08 Footer */
    .site-foot { padding: 18px; background: var(--blue); color: #1f2f4a; font-size: 15px; font-style: italic; text-align: center; }

    /* Below 1200px the menu no longer fits beside the buttons: it moves behind the menu button. */
    @media (max-width: 1199px) {
      .menu { display: none; }
      .bar { justify-content: space-between; min-height: 80px; }
      .burger { display: block; }
    }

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

      .announce { padding: 7px 12px; font-size: 12px; }
      .bar { min-height: 0; gap: 8px; padding: 10px 12px; }
      .logo-full { display: none; }
      .logo-mark { display: block; }
      .logo img.logo-mark { height: 40px; }
      .ctas { gap: 8px; }
      .get-help, .give-xmas { min-height: 0; font-size: 14px; border-radius: 10px; }
      .get-help { padding: 7px 10px; }
      .give-xmas { gap: 5px; padding: 7px 8px; }
      .give-xmas .tree { width: 13px; height: 15px; }
      .give-xmas .star { display: none; }
      .panel > ul { padding: 4px 20px 12px; }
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
      .closing h2.sm { display: block; margin-top: 8px; font-family: var(--display); font-size: 22px; text-transform: none; letter-spacing: 0; }
      .closing .btn { margin-top: 16px; padding: 12px 30px; }
      .tagline { display: none; }
    }
    @media (max-width: 359px) {
      .get-help { padding: 7px 8px; }
      .give-xmas .tree { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
      .give-xmas { animation: none; }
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

  const SITE = "https://www.phoenix610.org";
  const PRESS_URL = `${SITE}/post/house-of-refuge-sunnyslope-is-now-phoenix-6-10`;
  const GET_HELP_URL = `${SITE}/request-housing`;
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

  const HEADER = /* html */ `
    <div class="announce">
      <span class="lg">Same mission. New name. House of Refuge Sunnyslope is now Phoenix 6:10. <a href="${PRESS_URL}">Learn more</a></span>
      <span class="sm">Same mission. New name. Formerly House of Refuge Sunnyslope.</span>
    </div>
    <header class="site">
      <div class="bar">
        <a class="logo" href="${SITE}/" aria-label="Phoenix 6:10 home">
          <img class="logo-full" src="${LOGO}" alt="" width="214" height="48">
          <img class="logo-mark" src="${MARK}" alt="" width="64" height="40">
        </a>
        <nav class="menu" aria-label="Main">${navDesktop}</nav>
        <div class="ctas">
          <a class="get-help" href="${GET_HELP_URL}">Get Help</a>
          <a class="give-xmas" href="#give" data-to-give>${TREE}Give Help${STAR}</a>
          <button class="burger" type="button" aria-expanded="false" aria-controls="panel" aria-label="Menu">
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="#4D4D4D" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>
      <nav class="panel" id="panel" aria-label="Main menu" hidden><ul>${navPanel}</ul></nav>
    </header>
  `;

  const FOOTER = `<footer class="site-foot">Formerly House of Refuge Sunnyslope</footer>`;

  const ADDRESS = `House of Refuge Sunnyslope, Inc. (dba Phoenix 6:10)<br>9844 N 7th Place<br>Phoenix, AZ 85020`;
  const TAX_URL = "https://www.phoenix610.org/az-tax-credit";
  const NEEDS_URL = "https://www.phoenix610.org/in-kind-donations";

  // Short-copy variants for mobile sit next to the long ones (.lg / .sm).
  const stat = (icon, num, long, short) =>
    `<div>${ICONS[icon]}<div class="num">${num}</div><div class="stat-label"><span class="lg">${long}</span><span class="sm">${short}</span></div></div>`;

  const HTML = /* html */ `
    ${HEADER}
    <main>
    <section class="hero" aria-labelledby="phx-xmas-title">
      <div class="photo" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="copy">
          <p class="eyebrow">Christmas at Phoenix 6:10</p>
          <h1 id="phx-xmas-title">Welcome <span class="script">Home</span></h1>
          <figure>
            <blockquote>"She wrapped him in bands of cloth, and laid him in a feeding trough, because there was no room for them in the inn."</blockquote>
            <figcaption>LUKE 2:7</figcaption>
          </figure>
          <p class="lead">
            <span class="lg">This Christmas, someone will arrive at our door with a baby and a backpack. Your generosity helps us open that door with two simple but meaningful words: <em>Welcome home.</em></span>
            <span class="sm">This Christmas, someone will arrive at our door with a baby and a backpack. Your gift helps make room for them, and helps us say two words: <em>Welcome home.</em></span>
          </p>
          <p class="thanks">Whether this is your first gift or you have given for years, thank you for helping open the door.</p>

          <div class="impact">
            <div class="impact-head">
              <span class="impact-title">OUR IMPACT</span>
              <span class="impact-date"><span class="lg">January 1 to October 31, 2026</span><span class="sm">Jan 1 to Oct 31, 2026</span></span>
            </div>
            <div class="stats">
              ${stat("people", "305", "people received housing and Christ-centered support", "people served")}
              ${stat("family", "167", "mothers and children served", "mothers and children")}
              ${stat("house", "91,500", "resident-days of housing and support", "resident-days of support")}
              ${stat("arrow", "76%", "moved into stable housing*", "moved into stable housing*")}
            </div>
            <p class="impact-note"><span class="lg">*Of residents who stayed at least six months this year, not counting those still enrolled.</span><span class="sm">*Of residents who stayed 6+ months, not counting those still enrolled.</span></p>
          </div>
        </div>

        <div class="give" id="give">
          <h2 class="caps">Give before December 31</h2>
          <p class="give-intro">Help make room for the next "Welcome home." First gift or fiftieth, you are welcome here.</p>
          <ul class="checks">
            <li>${CHECK}Give once or every month</li>
            <li>${CHECK}Secure giving through Bloomerang</li>
            <li>${CHECK}Every gift helps someone rebuild</li>
          </ul>
          <a class="btn" data-give target="_blank" rel="noopener noreferrer">Give Help</a>
          <p class="give-note">Opens our secure giving page in a new tab.</p>
        </div>
      </div>
    </section>

    <section class="story wrap">
      <div class="story-head">
        <p class="eyebrow">What your gift makes possible</p>
        <h2 class="caps">A baby. A backpack. A new beginning.</h2>
      </div>
      <div class="story-grid">
        <img class="polaroid" alt="Jewel smiling and holding her baby daughter outside on a sunny day" loading="lazy" decoding="async">
        <div class="people">
          <div>
            <h3 class="script">Jewel</h3>
            <p><span class="lg">Jewel lost her job, then her apartment. She came to us with her baby and a backpack. Through Bible study, parenting classes and a steady job, she rebuilt. Eight months later, she and her daughter moved into a home of their own.</span><span class="sm">Jewel came with her baby and a backpack. Eight months later, they moved into a home of their own.</span></p>
          </div>
          <div>
            <h3 class="script">Pedro</h3>
            <p><span class="lg">Addiction cost Pedro his job and his home. He got clean and found structure and people to walk with him here. Today he has graduated, works steadily, bought a car and has a place of his own.</span><span class="sm">Pedro rebuilt after addiction cost him everything. Today he works, drives his own car and has a place of his own.</span></p>
            <div class="quote">${ICONS.quote}<p><span class="lg">They gave me a chance.</span><span class="sm">"They gave me a chance."</span></p></div>
          </div>
        </div>
      </div>
    </section>

    <section class="calling wrap">
      <div class="calling-card">
        <div>
          <p class="eyebrow">Same calling, new name</p>
          <p>House of Refuge Sunnyslope is now Phoenix 6:10, with the same mission: <strong>Love, House, and Equip people experiencing homelessness.</strong> Every journey begins with: <strong>“Welcome home.”</strong> Through shelter, case management, life skills, and biblical teaching, we build hope.</p>
        </div>
        <div class="pills">
          <div>Safe housing</div>
          <div>Case management</div>
          <div>Life skills</div>
          <div>Biblical teaching</div>
        </div>
      </div>
    </section>

    <section class="ways wrap">
      <p class="eyebrow">More ways to give</p>
      <div class="cards">
        <div class="card">${ICONS.calendar}<h3 class="script">Give monthly</h3><p>Steady support residents can count on all year.</p><a href="#give" data-to-give>Choose Monthly above</a></div>
        <div class="card">${ICONS.tax}<h3 class="script">AZ Tax Credit</h3><p>Your gift may lower your Arizona state taxes dollar for dollar.</p><a href="${TAX_URL}" target="_top">Learn more</a></div>
        <div class="card">${ICONS.mail}<h3 class="script">Mail a check</h3><p>${ADDRESS}</p></div>
        <div class="card">${ICONS.gift}<h3 class="script">Give essentials</h3><p>Drop off everyday items Monday to Friday, 9am to 1pm.</p><a href="${NEEDS_URL}" target="_top">See current needs</a></div>
      </div>
      <div class="rows">
        <h2 class="caps">More ways to give</h2>
        <ul>
          <li><a href="${TAX_URL}" target="_top">AZ Tax Credit</a></li>
          <li><details><summary>Mail a check</summary><p>${ADDRESS}</p></details></li>
          <li><a href="${NEEDS_URL}" target="_top">Give essentials</a></li>
        </ul>
      </div>
    </section>

    <section class="faq wrap">
      <p class="eyebrow">Questions</p>
      <details><summary>Where does my gift go?</summary><p>Your donations support the overall operations of the ministry or you can designate to a specific campaign.</p></details>
      <details><summary>Can I give to a specific resident?</summary><p>No, but you can give to our resident needs fund, which covers things like medical and dental care, career prep and car repair.</p></details>
      <details><summary>Do you accept in-kind donations?</summary><p>Yes, Monday through Friday, 9am to 1pm. See <a href="${NEEDS_URL}" target="_top">our current needs</a> for the items we're looking for.</p></details>
    </section>

    <section class="closing">
      <p class="script">Welcome home.</p>
      <h2 class="caps lg">Please give before December 31 and help make the next "Welcome home" possible.</h2>
      <h2 class="sm">Help make the next one possible.</h2>
      <a class="btn" href="#give" data-to-give>Give Help</a>
      <p class="tagline">A PLACE TO REBUILD, RESTORE, AND RISE</p>
    </section>
    </main>
    ${FOOTER}
  `;

  class PhxChristmas extends HTMLElement {
    static get observedAttributes() {
      return ["href", "hero-image", "story-image"];
    }

    connectedCallback() {
      if (this.shadowRoot) {
        // Reattached after a disconnect: put back the listeners it removed.
        addEventListener("hashchange", this.onHash);
        document.addEventListener("click", this.onDocClick);
        return;
      }
      ensureFonts();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style>${HTML}`;
      // "#give" links can't reach into a shadow root by themselves.
      root.querySelectorAll("[data-to-give]").forEach((a) =>
        a.addEventListener("click", (e) => {
          e.preventDefault();
          this.goToGive(true);
        }),
      );
      // Arriving with #give in the address (e.g. the site-wide "Give Help" button
      // linking to this page's #give) or changing to it later: scroll to the card.
      // On arrival, wait for the fonts so the layout has settled first.
      this.onHash = () => location.hash === "#give" && this.goToGive(true);
      addEventListener("hashchange", this.onHash);
      if (location.hash === "#give") {
        const settle = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
        settle.then(() => requestAnimationFrame(() => this.goToGive(false)));
      }
      this.setupMenus(root);
      this.render();
    }

    disconnectedCallback() {
      // Wix navigates between pages without reloading: drop the page-level listeners.
      removeEventListener("hashchange", this.onHash);
      document.removeEventListener("click", this.onDocClick);
    }

    // Scroll to the give card. Focus its button too when a visitor clicked a link,
    // so keyboard users land on it; not on arrival, which shouldn't move focus.
    goToGive(fromClick) {
      const card = this.shadowRoot.getElementById("give");
      const smooth = fromClick && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      if (fromClick) setTimeout(() => card.querySelector("[data-give]").focus({ preventScroll: true }), smooth ? 600 : 0);
    }

    setupMenus(root) {
      const dds = [...root.querySelectorAll(".dd")];
      const closeAll = (except) =>
        dds.forEach((dd) => {
          if (dd === except) return;
          dd.classList.remove("open");
          dd.querySelector(".top").setAttribute("aria-expanded", "false");
        });
      dds.forEach((dd) => {
        const btn = dd.querySelector(".top");
        btn.addEventListener("click", () => {
          const open = !dd.classList.contains("open");
          closeAll(dd);
          dd.classList.toggle("open", open);
          btn.setAttribute("aria-expanded", String(open));
        });
        dd.addEventListener("focusout", (e) => {
          if (!dd.contains(e.relatedTarget)) closeAll();
        });
        // Hovering another dropdown closes one that was opened by click, so two never overlap.
        dd.addEventListener("mouseenter", () => closeAll(dd));
      });
      // Menu photos load lazily (hidden until a panel opens); fetch them once the page has settled.
      setTimeout(() => root.querySelectorAll(".mega-photo").forEach((img) => (img.loading = "eager")), 2500);

      const burger = root.querySelector(".burger");
      const panel = root.getElementById("panel");
      const setPanel = (open) => {
        panel.hidden = !open;
        burger.setAttribute("aria-expanded", String(open));
      };
      burger.addEventListener("click", () => setPanel(panel.hidden));
      // The panel only exists below 1200px; close it if the window grows past that.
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
      // A click anywhere outside an open dropdown closes it.
      this.onDocClick = (e) => {
        if (!e.composedPath().some((n) => n instanceof Element && n.classList.contains("dd"))) closeAll();
      };
      document.addEventListener("click", this.onDocClick);
      // Jumping to the give card from the header closes the menu panel.
      root.querySelectorAll("[data-to-give]").forEach((a) => a.addEventListener("click", () => setPanel(false)));
    }

    attributeChangedCallback() {
      if (this.shadowRoot) this.render();
    }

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
