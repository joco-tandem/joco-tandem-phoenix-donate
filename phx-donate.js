// <phx-donate>: the floating "Donate" tab for phoenix610.org (House Of Refuge, Wix Studio).
//
// Place one instance on each page that should show the tab (Home, Our Story).
// The tab is rendered into <body> with position:fixed, so no page section can
// clip or cover it (the old per-page tab was absolutely positioned inside a
// section and disappeared behind grid sections without set widths). It is
// removed again when Wix navigates to another page.
//
// The tab stays hidden while the hero (the page's first section) is on screen
// and slides in once the hero has scrolled above it, so it never covers the
// hero image.
//
// Attributes (all optional):
//   href   donation URL (defaults to the Bloomerang hosted donation form)
//   label  button text (defaults to "Donate")
//   after  CSS selector of the section to wait for (defaults to the hero, see hero())
//
// Events: "phx-give-click" on the element when the tab is clicked, detail
// { source: "donate-tab", href }. The link still opens as usual; Velo can
// listen with $w("#phxDonate").on("phx-give-click", ...) to report it.
(() => {
  const TAG = "phx-donate";
  if (customElements.get(TAG)) return;

  const DEFAULT_HREF =
    "https://crm.bloomerang.co/HostedDonation?ApiKey=pub_756bbdb3-8ccd-11ef-9e7a-0abe7fff0dfd&WidgetId=4547584";

  // Measured from the live tab at 1920px: 28px text, 40px icon, ~77px tall.
  const CSS = `
    :host { all: initial; }
    a {
      position: fixed;
      right: env(safe-area-inset-right, 0px);
      bottom: calc(clamp(16px, 3.75vw, 72px) + env(safe-area-inset-bottom, 0px));
      /* Live page layers top out at 55; Wix menus and lightboxes start at 1005. */
      z-index: 1000;
      display: inline-flex;
      align-items: center;
      gap: clamp(8px, 0.73vw, 15px);
      box-sizing: border-box;
      min-height: clamp(48px, 4vw, 80px);
      padding: 0 clamp(16px, 3.3vw, 64px) 0 clamp(16px, 3.6vw, 70px);
      border-radius: clamp(6px, 0.5vw, 10px) 0 0 clamp(6px, 0.5vw, 10px);
      background: #e58f65;
      color: #fff;
      font-family: wfont_20910e_c370ecc518da4d789cb5320dc29bb436, wf_c370ecc518da4d789cb5320dc,
        orig_montserrat_semibold, Montserrat, system-ui, sans-serif;
      font-weight: 600;
      font-size: clamp(16px, 1.46vw, 30px);
      line-height: 1;
      text-decoration: none;
      white-space: nowrap;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
      transform: translateX(110%);
      visibility: hidden;
      transition: transform 0.35s ease, visibility 0s linear 0.35s, background-color 0.2s ease,
        padding-right 0.2s ease;
      -webkit-tap-highlight-color: transparent;
    }
    a.shown {
      transform: none;
      visibility: visible;
      transition: transform 0.35s ease, visibility 0s, background-color 0.2s ease, padding-right 0.2s ease;
    }
    a:hover { background: #d97d50; padding-right: calc(clamp(16px, 3.3vw, 64px) + 6px); }
    a:focus-visible { outline: 3px solid #0d4a9c; outline-offset: 3px; }
    svg { flex: none; width: clamp(24px, 2.08vw, 42px); height: auto; }
    @media (prefers-reduced-motion: reduce) { a { transition: none; } }
    @media print { a { display: none; } }
  `;

  // Same circle-arrow icon as the live tab.
  const ICON = `<svg viewBox="128 128 1536 1536" aria-hidden="true" focusable="false"><path fill="#fff" d="M1413 896q0-27-18-45l-91-91-362-362q-18-18-45-18t-45 18l-91 91q-18 18-18 45t18 45l189 189H448q-26 0-45 19t-19 45v128q0 26 19 45t45 19h502l-189 189q-19 19-19 45t19 45l91 91q18 18 45 18t45-18l362-362 91-91q18-18 18-45m251 0q0 209-103 385.5T1281.5 1561 896 1664t-385.5-103T231 1281.5 128 896t103-385.5T510.5 231 896 128t385.5 103T1561 510.5 1664 896"/></svg>`;

  // Only one tab on screen, even if the element is placed more than once.
  let owner = null;
  let portal = null;

  class PhxDonate extends HTMLElement {
    static get observedAttributes() {
      return ["href", "label", "after"];
    }

    connectedCallback() {
      // The element's own box in Studio stays empty and click-through.
      this.style.pointerEvents = "none";
      if (owner) return;
      owner = this;
      portal = document.createElement("div");
      portal.setAttribute("data-phx-donate", "");
      const root = portal.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style><a target="_blank" rel="noopener noreferrer">${ICON}<span></span></a>`;
      document.body.appendChild(portal);
      root.querySelector("a").addEventListener("click", (e) => {
        if (owner) owner.dispatchEvent(new CustomEvent("phx-give-click", { detail: { source: "donate-tab", href: e.currentTarget.href } }));
      });
      this.render();

      let queued = false;
      this.onScroll = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          this.update();
        });
      };
      addEventListener("scroll", this.onScroll, { passive: true });
      addEventListener("resize", this.onScroll, { passive: true });
      // Wix can still be laying out sections when the element connects.
      this.timer = setInterval(this.onScroll, 1000);
      this.update();
    }

    disconnectedCallback() {
      if (owner !== this) return;
      removeEventListener("scroll", this.onScroll);
      removeEventListener("resize", this.onScroll);
      clearInterval(this.timer);
      portal.remove();
      owner = portal = null;
    }

    hero() {
      const sel = this.getAttribute("after");
      if (sel) return document.querySelector(sel);
      // First section that belongs to the page itself. Skips the header/footer
      // and site-wide shared sections (Wix ids contain "_r_"), such as the green
      // "new name" banner that sits above the hero on every page.
      const sections = [...document.querySelectorAll("section")].filter((s) => !s.closest("header, footer"));
      return sections.find((s) => !s.id.includes("_r_")) || sections[0];
    }

    update() {
      if (owner !== this) return;
      const a = portal.shadowRoot.querySelector("a");
      const hero = this.hero();
      // Show once the hero's bottom edge is above the tab's top edge.
      const tabTop = innerHeight - a.offsetHeight - parseFloat(getComputedStyle(a).bottom);
      a.classList.toggle("shown", !hero || hero.getBoundingClientRect().bottom <= tabTop);
    }

    attributeChangedCallback() {
      if (owner === this) this.render();
    }

    render() {
      const a = portal.shadowRoot.querySelector("a");
      a.href = this.getAttribute("href") || DEFAULT_HREF;
      a.querySelector("span").textContent = this.getAttribute("label") || "Donate";
    }
  }

  customElements.define(TAG, PhxDonate);
})();
