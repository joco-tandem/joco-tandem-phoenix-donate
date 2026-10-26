const { chromium } = require("C:/projects/work/tandem/dtprototype-3d65b675/node_modules/playwright");
const path = require("path");
(async () => {
  const widths = (process.argv[2] || "1366").split(",").map(Number);
  const browser = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1140/chrome-win/chrome.exe" });
  const state = () => {
    const a = document.querySelector("[data-phx-donate]").shadowRoot.querySelector("a");
    const r = a.getBoundingClientRect();
    const hero = document.querySelector(".hero").getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      shown: getComputedStyle(a).visibility === "visible",
      overHero: r.top < hero.bottom && r.bottom > hero.top,
      onTop: !!top && top.hasAttribute("data-phx-donate"),
      box: `${Math.round(r.width)}x${Math.round(r.height)}`,
      font: getComputedStyle(a).fontSize,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  };
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: w < 768 ? 740 : 900 } });
    await page.goto(require("url").pathToFileURL(path.resolve("preview.html")).href);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const atTop = await page.evaluate(state);
    await page.screenshot({ path: `shots/w${w}-top.png` });
    // Scroll so the tab sits over the "clip" section, past the hero.
    await page.evaluate(() => document.querySelector(".clip").scrollIntoView());
    await page.waitForTimeout(600);
    const past = await page.evaluate(state);
    await page.screenshot({ path: `shots/w${w}.png` });
    console.log(w, "top:", JSON.stringify(atTop), "\n     past hero:", JSON.stringify(past));
  }
  await browser.close();
})();
