# phoenix-donate

Wix Studio custom elements for phoenix610.org (Phoenix 6:10), all served from this repo by jsDelivr:

| File | Tag | What it is | Status |
|---|---|---|---|
| `phx-donate.js` | `phx-donate` | floating Donate tab | live, `v1.0.0` |
| `phx-christmas.js` | `phx-christmas` | the "Christmas Donation Take Over" page | built, not yet released |
| `phx-header.js` | `phx-header` | the site-wide header, Christmas or standard "Give Help" from the CMS | built, not yet released |

Each Studio element pins its own tag, so releasing a new tag for one file never changes the others on the live site until that element's URL is updated.

## Release checklist (Wix Studio)

Code in `wix/` is pasted into Studio by hand; the elements load from jsDelivr. For a release:

1. **Tag** the commit (e.g. `v1.1.0`) and push the tag. In each element's settings, change `@<old tag>` in the Server URL to the new tag.
2. **Packages & public file** (once): Code > Packages & Apps > install `@wix/site`; Code > Public > add `give-tracking.js` with the contents of `wix/public/give-tracking.js`. Every page code below imports it, so without it that code doesn't run at all.
3. **Global code:** masterPage.js = `wix/masterPage.js` (header).
4. **Christmas Give page code** = `wix/christmas.page.js` (CMS copy, donate link, tracking). Replace what's there.
5. **Home, Our Story, Volunteer page code** = `wix/donate-tab.page.js` (Donate tab link/text, tracking). Replace the old Donate-tab code.
6. In each page code, set the element ID (`#customElement1` by default) to the element's ID on that page.
7. **Check in Preview, then publish:** change a field in the Christmas Page CMS item (e.g. Stat 1 number) and see it on the page, then clear it and see the built-in text come back; change `donateLabel` in Site Settings and see the Donate tab's text change. In the console, `document.querySelector("phx-christmas").getAttribute("content")` shows the CMS copy the page received.

## phx-donate

`<phx-donate>`: the floating orange "Donate" tab for phoenix610.org (House Of Refuge, Wix Studio). It links to the Bloomerang hosted donation form.

## Use in Wix Studio

On **Home** and **Our Story**, delete the old Donate box (icon + "Donate" text in the hero section), then add a **Custom Element** anywhere on the page, set its source to **Server URL**, and enter:

- **Server URL:** `https://cdn.jsdelivr.net/gh/joco-tandem/joco-tandem-phoenix-donate@<tag>/phx-donate.js`
- **Tag name:** `phx-donate`

Where the element sits on the page and how big its box is don't matter: the tab is drawn into `<body>` with `position: fixed`, pinned bottom-right, so sections can't clip or cover it. Make the box small and leave it empty.

Pin a tag (for example `v1.0.0`) so a change only goes live when the URL in Studio is updated.

The tab is on **Home**, **Our Story** and **Volunteer**. On each of those pages, the page code is `wix/donate-tab.page.js` (replace the Donate-tab code that's there; change `#customElement1` if the element has another ID). It sets the tab's link and text from the CMS (`SiteSettings.donateUrl`, `donateLabel` "Donate Button Text"; empty = the defaults) and reports its clicks. It is page code, not global code, because the tab is a page element, not a header or footer one.

## Behaviour

- Hidden while the hero (the first section that belongs to the page, skipping the shared green banner) is on screen; slides in from the right once the hero has scrolled above it, so it never covers the hero image.
- Sizes scale with the viewport: 293×77 with 28px text at 1920px (matching the original), down to 125×48 with 16px text on phones. Respects safe-area insets and reduced motion.
- `z-index: 1000`: above page sections and the header (the site's highest is 55), below Wix menus and lightboxes (1005+).
- Removed when Wix navigates to a page without the element.

## Attributes

| Attribute | Default |
|---|---|
| `href` | the Bloomerang form (`crm.bloomerang.co/HostedDonation?…WidgetId=4547584`) |
| `label` | `Donate` (Velo sets it from `SiteSettings.donateLabel`) |
| `after` | the first page section outside the header that isn't a site-wide shared section (Wix id without `_r_`); any CSS selector to wait for a different section |

The donation link for every page comes from the CMS (`donateUrl`, see **Shared**). `DEFAULT_HREF` in `phx-donate.js` is only the fallback when that field is empty or the CMS can't be read.

## phx-header

The site-wide header: the blue "Same mission. New name." strip from the design (with "Learn more" to the name-change post), then the logo, the live site's menu with its full-width dropdowns (photo, script title, link groups, in the live header's fonts, Montserrat and Madefor Display), "Get Help", and "Give Help". Below 1200px the menu moves behind a menu button; under 768px it follows the design's mobile header (stacked logo, small buttons kept outside the menu).

- **Server URL:** `https://cdn.jsdelivr.net/gh/joco-tandem/joco-tandem-phoenix-donate@<tag>/phx-header.js`, **Tag name:** `phx-header`
- In Studio, empty the site header (hide its old contents first, delete them once the new one is checked) and put the element inside it, stretched to the full width. Give it the ID `phxHeader`. Heights: desktop 134px, tablet 118px, mobile 100px (the strip is 38/38/40px of that). Dropdowns and the phone menu open below it, over the page.
- The strip replaces the site's green "new name" banner section: hide that banner site-wide, or add the attribute `no-announcement` to drop the strip (heights then 96/80/60px).
- Global code: `wix/masterPage.js` as the site's masterPage.js (Code > Page Code > Global). It only feeds the header; the Donate tab has its own page code (see phx-donate). It needs `public/give-tracking.js` (see Shared).
- **CMS control** (Site Settings collection, its one item):
  - `christmasHeader` (Christmas header on): on = red candy-cane "Give Help" with tree, star and pulse, linking to the Christmas page's give card (`#give`); off = plain navy "Give Help" to `/give`.
  - `christmasPageUrl` (Christmas page URL): the Christmas page. Christmas mode needs it.
  - `christmasUntil` (Christmas header until, last day): optional. After that day (Phoenix time) the header shows standard by itself, even with the switch still on.
- Until the CMS answers, "Give Help" keeps its space but stays hidden, so it never changes style in front of a visitor; later pages show the last answer straight away (cached in the browser).
- With Velo listening (`spa` attribute), menu links to the site's own pages open the Wix way, without a full page reload. Links to other sites open in a new tab.
- The menu is a copy of the live Wix header menu (`MENU` in the file, copied 2026-12-03). If a page is added to or renamed in the menu, update `MENU` and release a new tag.
- `header-preview.html` shows it with buttons that do what the CMS switch does.

## phx-christmas

The "Christmas Donation Take Over" page, built from the Claude design artifact "Phoenix 6:10 Christmas Give Page Wireframe" (version `1796241727-b80b`, the default "Button" give option). The element is the whole page below the site header, rendered in place like `dt-expert-talks`: the page sections and the "Formerly House of Refuge Sunnyslope" footer strip. The header is the site-wide `phx-header`. **Keep the Wix site header and footer on this page**: the footer shows below the strip (Christine's call, 2026-12-04).

- **Server URL:** `https://cdn.jsdelivr.net/gh/joco-tandem/joco-tandem-phoenix-donate@<tag>/phx-christmas.js`, **Tag name:** `phx-christmas`
- In Studio, put it in a full-width section on the page with height fitting its content. Delete the page's other sections.
- Sections: hero (Welcome Home, impact stats, give card `#give`), story (Jewel, Pedro), same calling, more ways to give, questions, closing CTA. "#give" links, and arriving at the page with `#give` (what the Christmas "Give Help" in the header does), scroll to the give card, below the site header if Wix keeps it pinned.
- Mobile (767px and under) follows the mobile board: shorter copy (`.sm` spans next to the `.lg` ones), stats as a 2x2 grid, give card under the hero, "More ways" as rows, and no "Same calling" or questions.
- Page code: `wix/christmas.page.js` (change `#customElement1` to the element's ID).
- **CMS copy:** the page's text, stats and photos come from the CMS so the team can edit them in Wix. Collection `ChristmasPage` ("Christmas Page", one item; read Anyone, write Admin) has one Text field per key of `DEFAULTS` in `phx-christmas.js` (same names, e.g. `lead`, `stat1Number`, `giveTitle`) plus Image fields `heroImage` and `storyImage`. Collection `ChristmasFaq` ("Christmas FAQ") has `question`, `answer` (Text) and `sortOrder` (Number). The page code passes them to the element as the `content` attribute (JSON) and the photos as `hero-image` / `story-image`.
  - **Year End Goal meter** (in the give card, above the checklist): Text `goalLabel` ("Year End Goal" when empty), Number `goalAmount` ($175,000 when empty) and Number `goalRaised` ("Raised so far"). The meter stays hidden until `goalRaised` has a value. Amounts show as whole dollars rounded down; the percentage is rounded down and the bar stops at full past 100%. To update it, change `goalRaised` in the CMS; no publish needed.
  - An empty field shows the built-in text. An empty `...Mobile` field shows the CMS desktop text when that's filled in, so editing only the desktop text doesn't leave old copy on phones.
  - In text fields, `*words*` turn lime green (intro and closing), `**words**` are bold, `[words](https://…)` is a link (https or a site path like `/give` only), and line breaks are kept. Everything else shows as typed; no HTML.
  - `giveTitle` stays on one line on the card: keep it about as short as "Give before December 31".
  - The last copy a visitor saw is kept in their browser (`localStorage`), so returning visitors don't see the built-in text switch to the CMS text.
- Attributes: `href` (the Give Help button; `wix/christmas.page.js` sets it from `SiteSettings.donateUrl`), `hero-image`, `story-image` (photo URLs; the defaults, `DEFAULT_HERO_IMAGE` / `DEFAULT_STORY_IMAGE`, are the two photos in the site's Wix Media). The source files are in `img/`; the hero's blur is baked into the file.
- Versions up to `b6f329f` drew their own header (and need the Wix header hidden); later ones rely on `phx-header`.

## Shared

- Brand fonts (Fjalla One, Primed, Inclusive Sans) load from the site's own Wix uploads as `PHX …` families; colours are the brand palette (`#8FBFE0`, `#09509A`, `#4D4D4D`, `#E58F65`, `#F9F9F9`, `#CAE789`).
- **One donate link for the site:** the CMS field `donateUrl` (Site Settings) drives every Give button that goes to the donation form: the Donate tab (via `donate-tab.page.js`) and the Christmas page's give card (via `christmas.page.js`). It can carry UTM parameters, e.g. `…&WidgetId=4547584&utm_source=website&utm_campaign=christmas2026`. Empty, or if the CMS can't be read, each button keeps its built-in default: the Bloomerang hosted form (WidgetId 4547584), the same link the live /give page uses.
- **Click tracking:** each element fires a `phx-give-click` event on itself when a give button is clicked, with `detail: { source, href }`. The click still opens the link as before. Sources:

  | `source` | Button | `href` |
  |---|---|---|
  | `header` | header "Give Help" (detail also has `mode`: `christmas` or `standard`) | its link |
  | `donate-tab` | floating Donate tab | donation link |
  | `christmas-hero` | Christmas page give card "Give Help" | donation link |
  | `christmas-cta` | Christmas page closing "Give Help" (scrolls to the card) | `…#give` |

  The Velo code listens with `$w("#id").on("phx-give-click", …)` and calls `trackGiveClick` in `wix/public/give-tracking.js`, which sends `analytics.trackEvent("CustomEvent", { eventCategory: "Donate", eventAction: "Give Help click", eventLabel: source, source, href })` from `@wix/site` to the tools connected under Marketing Integrations (Google Analytics, Google Tag Manager, Facebook Pixel). It needs the `@wix/site` package installed in Studio (Code > Packages & Apps), only reports on the published site (not in Preview), and never blocks the click. No tracking script or ID is in the elements.

## Develop

- Open `header-preview.html` for the header (with Christmas / standard buttons) and `christmas-preview.html` for the Christmas page under it.
- `node shoot-page.cjs christmas-preview.html 375,1366` saves screenshots to `shots/`; widths under 768 use iPhone emulation, since Wix picks mobile layouts from the user agent.
- Open `preview.html` to view the Donate tab.
- `node shoot.cjs 375,768,1366,1920` saves screenshots to `shots/` (at the top of the page and past the hero) and prints whether the tab is visible, over the hero, and on top.
