// Wix site code (masterPage.js, "Global" page code in Studio): runs on every page.
// Feeds the site header <phx-header> from the CMS. Give the custom element in the
// site header the ID "phxHeader" (or change the ID below).
//
// CMS collection "Site Settings" (SiteSettings), its one item:
//   christmasHeader   Boolean  on = festive "Give Help" to the Christmas page
//   christmasPageUrl  URL      the Christmas page (its give card is opened at #give)
//   christmasUntil    Date     optional: last day of the Christmas look; after it
//                              the header goes back to standard by itself
import wixData from "wix-data";
import wixLocationFrontend from "wix-location-frontend";

const ymd = (d) => (typeof d === "string" ? d.slice(0, 10) : d instanceof Date ? d.toISOString().slice(0, 10) : "");

$w.onReady(async () => {
  const header = $w("#phxHeader");

  // The header's links to the site's own pages open the Wix way (no full reload).
  header.on("phx-navigate", (event) => wixLocationFrontend.to(event.detail.url));
  header.setAttribute("spa", "");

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
