# phoenix-donate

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

## Develop

- Open `preview.html` to view it.
- `node shoot.cjs 375,768,1366,1920` saves screenshots to `shots/` (at the top of the page and past the hero) and prints whether the tab is visible, over the hero, and on top.
