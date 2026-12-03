// Wix site code (masterPage.js, "Global" page code in Studio): runs on every page.
// Feeds the site header <phx-header> from the CMS and reports its "Give Help"
// clicks to the site's analytics.
//
// Element ID in Studio:
//   #phxHeader  the <phx-header> custom element in the site header
//
// The floating Donate tab is NOT handled here: it sits on single pages, so its
// code is page code (wix/donate-tab.page.js on Home, Our Story and Volunteer),
// the same way it has run on the live site since v1.0.0.
//
// CMS collection "Site Settings" (SiteSettings), its one item:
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

// The header element, or null if it isn't there (so a page without it doesn't throw).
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
  if (!header) return;

  // The header's links to the site's own pages open the Wix way (no full reload).
  header.on("phx-navigate", (event) => wixLocationFrontend.to(event.detail.url));
  header.setAttribute("spa", "");
  header.on("phx-give-click", trackGiveClick);

  try {
    const { items } = await wixData.query("SiteSettings").limit(1).find();
    const s = items[0] || {};
    header.setAttribute("christmas-url", s.christmasPageUrl || "");
    header.setAttribute("christmas-until", ymd(s.christmasUntil));
    // Set last: "mode" is what tells the header its settings have arrived.
    header.setAttribute("mode", s.christmasHeader ? "christmas" : "standard");
  } catch (err) {
    console.error(err);
    header.setAttribute("mode", "standard");
  }
});
