// Velo for the "Christmas Donation Take Over" page's <phx-christmas>: point
// every Give button at the same link the Donate tab uses
// (SiteSettings.donateUrl), so one CMS edit moves them all, and report its
// "Give Help" clicks to the site's analytics. Change #customElement1 to the
// element's ID in Studio.
import wixData from "wix-data";
import { trackGiveClick } from "public/give-tracking";

$w.onReady(async () => {
  const el = $w("#customElement1");
  el.on("phx-give-click", trackGiveClick);
  try {
    const { items } = await wixData.query("SiteSettings").limit(1).find();
    const s = items[0] || {};
    if (s.donateUrl) el.setAttribute("href", s.donateUrl);
  } catch (err) {
    console.error("phx-christmas settings", err);
  }
});
