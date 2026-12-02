# phoenix-donate

Wix Studio custom elements for phoenix610.org (Phoenix 6:10), all served from this repo by jsDelivr:

| File | Tag | What it is | Status |
|---|---|---|---|
| `phx-donate.js` | `phx-donate` | floating Donate tab | live, `v1.0.0` |
| `phx-christmas.js` | `phx-christmas` | the "Christmas Donation Take Over" page | built, not yet released |

Each Studio element pins its own tag, so releasing a new tag for one file never changes the others on the live site until that element's URL is updated.

## phx-donate

`<phx-donate>`: the floating orange "Donate" tab for phoenix610.org (House Of Refuge, Wix Studio). It links to the Bloomerang hosted donation form.

## Use in Wix Studio

On **Home** and **Our Story**, delete the old Donate box (icon + "Donate" text in the hero section), then add a **Custom Element** anywhere on the page, set its source to **Server URL**, and enter:

- **Server URL:** `https://cdn.jsdelivr.net/gh/joco-tandem/joco-tandem-phoenix-donate@<tag>/phx-donate.js`
- **Tag name:** `phx-donate`

Where the element sits on the page and how big its box is don't matter: the tab is drawn into `<body>` with `position: fixed`, pinned bottom-right, so sections can't clip or cover it. Make the box small and leave it empty.

Pin a tag (for example `v1.0.0`) so a change only goes live when the URL in Studio is updated.

## Behaviour

- Hidden while the hero (the first section that belongs to the page, skipping the shared green banner) is on screen; slides in from the right once the hero has scrolled above it, so it never covers the hero image.
- Sizes scale with the viewport: 293×77 with 28px text at 1920px (matching the original), down to 125×48 with 16px text on phones. Respects safe-area insets and reduced motion.
- `z-index: 1000`: above page sections and the header (the site's highest is 55), below Wix menus and lightboxes (1005+).
- Removed when Wix navigates to a page without the element.

## Attributes

| Attribute | Default |
|---|---|
| `href` | the Bloomerang form (`crm.bloomerang.co/HostedDonation?…WidgetId=4547584`) |
| `label` | `Donate` |
| `after` | the first page section outside the header that isn't a site-wide shared section (Wix id without `_r_`); any CSS selector to wait for a different section |

To change the donation link for every page, change `DEFAULT_HREF` in `phx-donate.js` and release a new tag.

## phx-christmas

The "Christmas Donation Take Over" page, built from the Claude design artifact "Phoenix 6:10 Christmas Give Page Wireframe" (version `1796241727-b80b`, the default "Button" give option). The whole page is this one element, rendered in place like `dt-expert-talks`, header and footer included: announcement bar, header (site logo, the live site's menu with dropdowns, Get Help, the festive candy-cane "Give Help"), the page sections, and the "Formerly House of Refuge Sunnyslope" footer strip. **Hide the Wix site header and footer on this page in Studio.** Below 1200px the menu moves behind a menu button; under 768px the header follows the mobile board (stacked logo, small buttons).

- **Server URL:** `https://cdn.jsdelivr.net/gh/joco-tandem/joco-tandem-phoenix-donate@<tag>/phx-christmas.js`, **Tag name:** `phx-christmas`
- In Studio, put it in a full-width section on the page with height fitting its content. Delete the page's other sections.
- The menu is a copy of the live Wix header menu (`MENU` in the file, copied 2026-12-03), including its full-width dropdowns: photo, script title and link groups, in the live header's fonts (Montserrat, Madefor Display). If a page is added to or renamed in the site menu, update `MENU` too.
- Sections: hero (Welcome Home, impact stats, give card `#give`), story (Jewel, Pedro), same calling, more ways to give, questions, closing CTA. "#give" links scroll to the give card from inside the element.
- Mobile (767px and under) follows the mobile board: shorter copy (`.sm` spans next to the `.lg` ones), stats as a 2x2 grid, give card under the hero, "More ways" as rows, and no "Same calling" or questions.
- Attributes: `href` (the Give Help button; `wix/christmas.page.js` sets it from `SiteSettings.donateUrl`), `hero-image`, `story-image` (photo URLs; the defaults, `DEFAULT_HERO_IMAGE` / `DEFAULT_STORY_IMAGE`, are the two photos in the site's Wix Media). The source files are in `img/`; the hero's blur is baked into the file.

## Shared

- Brand fonts (Fjalla One, Primed, Inclusive Sans) load from the site's own Wix uploads as `PHX …` families; colours are the brand palette (`#8FBFE0`, `#09509A`, `#4D4D4D`, `#E58F65`, `#F9F9F9`, `#CAE789`).
- Every Give button defaults to the Bloomerang hosted form (WidgetId 4547584), the same link the live /give page uses.

## Develop

- `node shoot-page.cjs christmas-preview.html 375,1366` saves screenshots to `shots/`; widths under 768 use iPhone emulation, since Wix picks mobile layouts from the user agent.
- Open `preview.html` to view the Donate tab.
- `node shoot.cjs 375,768,1366,1920` saves screenshots to `shots/` (at the top of the page and past the hero) and prints whether the tab is visible, over the hero, and on top.
