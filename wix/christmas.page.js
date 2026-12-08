// Velo for the "Christmas Donation Take Over" page's <phx-christmas>. Change
// #customElement1 to the element's ID in Studio.
//
// - The page's copy, stats and photos come from the CMS item "Christmas Page"
//   (ChristmasPage collection, one item) and the questions from "Christmas FAQ"
//   (ChristmasFaq: question, answer, sortOrder). An empty field keeps the
//   element's built-in text; an empty "(mobile)" field shows the desktop text
//   from the CMS when that's filled in.
// - Every Give button points at the same link as the Donate tab
//   (SiteSettings.donateUrl), so one CMS edit moves them all.
// - "Give Help" clicks are reported to the site's analytics.
//
// Each read is on its own: if one fails, the others still apply and the element
// keeps its defaults for the rest.
import wixData from "wix-data";
import { trackGiveClick } from "public/give-tracking";

// A CMS Image field holds "wix:image://v1/<media id>/<file name>#..."; the element
// needs a normal URL. Already-normal https URLs pass through.
function imageUrl(value, maxWidth) {
  if (!value || typeof value !== "string") return "";
  if (value.startsWith("https://")) return value;
  const m = value.match(/^wix:image:\/\/v1\/([^/]+)\/([^#]*)/);
  if (!m) return "";
  const name = encodeURIComponent(decodeURIComponent(m[2] || "image.jpg"));
  return `https://static.wixstatic.com/media/${m[1]}/v1/fit/w_${maxWidth},h_${maxWidth},q_85,enc_auto/${name}`;
}

const first = (collection) =>
  wixData
    .query(collection)
    .limit(1)
    .find()
    .then((r) => r.items[0] || null);

$w.onReady(async () => {
  const el = $w("#customElement1");
  el.on("phx-give-click", trackGiveClick);

  const [settings, page, faq] = await Promise.all([
    first("SiteSettings").catch((err) => console.error("phx-christmas SiteSettings", err)),
    first("ChristmasPage").catch((err) => console.error("phx-christmas ChristmasPage", err)),
    wixData
      .query("ChristmasFaq")
      .ascending("sortOrder")
      .limit(50)
      .find()
      .then((r) => r.items)
      .catch((err) => console.error("phx-christmas ChristmasFaq", err)),
  ]);

  if (settings && settings.donateUrl) el.setAttribute("href", settings.donateUrl);

  if (page) {
    const hero = imageUrl(page.heroImage, 1920);
    const story = imageUrl(page.storyImage, 1200);
    if (hero) el.setAttribute("hero-image", hero);
    if (story) el.setAttribute("story-image", story);
  }

  if (page || (faq && faq.length)) {
    // Only the text and number fields (numbers: the Year End Goal's goalAmount and
    // goalRaised); the element ignores anything it doesn't know.
    const content = {};
    for (const [key, value] of Object.entries(page || {})) {
      const usable = typeof value === "string" || (typeof value === "number" && Number.isFinite(value));
      if (usable && !key.startsWith("_") && !key.endsWith("Image")) content[key] = value;
    }
    content.faq = (faq || []).map((f) => ({ question: f.question || "", answer: f.answer || "" }));
    el.setAttribute("content", JSON.stringify(content));
  }
});
