// Velo page code for the pages with the floating Donate tab <phx-donate>:
// Home, Our Story and Volunteer. Paste it as each page's code, in place of the
// Donate-tab code that's there now. Change #customElement1 to the tab element's
// ID on that page (on the live site it is customElement1 on all three).
//
// - Link and text from the CMS (SiteSettings, its one item):
//     donateUrl    the donation link (same one the Christmas page uses); may
//                  carry UTM parameters. Empty = the tab's Bloomerang default
//     donateLabel  "Donate Button Text". Empty = "Donate"
// - Tab clicks are reported to the site's analytics (public/give-tracking.js,
//   needs the @wix/site package; only reports on the published site).
import wixData from "wix-data";
import { trackGiveClick } from "public/give-tracking";

$w.onReady(async () => {
  const tab = $w("#customElement1");
  tab.on("phx-give-click", trackGiveClick);
  try {
    const { items } = await wixData.query("SiteSettings").limit(1).find();
    const s = items[0] || {};
    if (s.donateUrl) tab.setAttribute("href", s.donateUrl);
    if (s.donateLabel) tab.setAttribute("label", s.donateLabel);
  } catch (err) {
    console.error("phx-donate settings", err);
  }
});
