// Public Velo file (Studio: Code > Public > give-tracking.js), shared by
// masterPage.js and the Christmas page code.
//
// Reports a "phx-give-click" from phx-header, phx-donate or phx-christmas to the
// analytics tools connected to the site (Marketing Integrations: Google
// Analytics, Google Tag Manager, Facebook Pixel), as a custom event:
//   eventCategory "Donate", eventAction "Give Help click",
//   eventLabel = source ("header" | "donate-tab" | "christmas-hero" | "christmas-cta"),
//   plus source and href.
// Needs the @wix/site package (Code > Packages & Apps > npm). trackEvent only
// runs on the published site, not in Preview. Tracking never blocks the click.
import { analytics } from "@wix/site";

export function trackGiveClick(event) {
  try {
    const { source = "", href = "" } = (event && event.detail) || {};
    analytics.trackEvent("CustomEvent", {
      eventCategory: "Donate",
      eventAction: "Give Help click",
      eventLabel: source,
      source,
      href,
    });
  } catch (err) {
    console.error("phx-give-click tracking", err);
  }
}
