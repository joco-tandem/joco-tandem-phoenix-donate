// Wix site code (masterPage.js, "Global" page code in Studio): runs on every page.
// Feeds the site header <phx-header> and the floating Donate tab <phx-donate>
// from the CMS, and reports "Give Help" clicks to the site's analytics.
//
// Element IDs in Studio:
//   #phxHeader  the <phx-header> custom element in the site header
//   #phxDonate  the <phx-donate> custom element, on the pages that have the tab
//               (Home, Our Story)
// Both are optional: whatever isn't on the page is skipped, the rest still runs.
//
// CMS collection "Site Settings" (SiteSettings), its one item:
//   donateUrl         URL      the donation link for every Give button (Donate tab,
//                              Christmas page); may carry UTM parameters. Empty =
//                              each element keeps its built-in Bloomerang link
//   donateLabel       Text     "Donate Button Text": the Donate tab's text.
//                              Empty = the tab's default ("Donate")
//   christmasHeader   Boolean  on = festive "Give Help" to the Christmas page
//   christmasPageUrl  URL      the Christmas page (its give card is opened at #give)
//   christmasUntil    Date     optional: last day of the Christmas look; after it
//                              the header goes back to standard by itself
//
// Analytics: "Give Help" clicks go through public/give-tracking.js (needs the
// @wix/site package; only reports on the published site).
import wixData from "wix-data";
import wixLocationFrontend from "wix-location-frontend";
import { trackGiveClick } from "public/give-tracking";

const ymd = (d) => (typeof d === "string" ? d.slice(0, 10) : d instanceof Date ? d.toISOString().slice(0, 10) : "");

// A Wix element by ID, or null when it isn't on this page (the Donate tab is
// only on some pages).
const optional = (id) => {
  try {
    const el = $w(id);
    return el && el.id && typeof el.on === "function" ? el : null;
  } catch {
    return null;
  }
};

$w.onReady(async () => {
  const header = optional("#phxHeader");
  const donate = optional("#phxDonate");
  if (!header && !donate) return;

  if (header) {
    // The header's links to the site's own pages open the Wix way (no full reload).
    header.on("phx-navigate", (event) => wixLocationFrontend.to(event.detail.url));
    header.setAttribute("spa", "");
    header.on("phx-give-click", trackGiveClick);
  }
  if (donate) donate.on("phx-give-click", trackGiveClick);

  try {
    const { items } = await wixData.query("SiteSettings").limit(1).find();
    const s = items[0] || {};
    if (donate && s.donateUrl) donate.setAttribute("href", s.donateUrl);
    if (donate && s.donateLabel) donate.setAttribute("label", s.donateLabel);
    if (header) {
      header.setAttribute("christmas-url", s.christmasPageUrl || "");
      header.setAttribute("christmas-until", ymd(s.christmasUntil));
      // Set last: "mode" is what tells the header its settings have arrived.
      header.setAttribute("mode", s.christmasHeader ? "christmas" : "standard");
    }
  } catch (err) {
    console.error(err);
    if (header) header.setAttribute("mode", "standard");
  }
});
