// Full-page screenshots of a preview page at several widths.
//   node shoot-page.cjs christmas-preview.html 375,768,1366,1920
// Widths under 768 use iPhone emulation (touch, mobile UA, DPR 3), because
// Wix widgets pick their mobile layout from the user agent, not the width.
const { chromium, devices } = require("C:/projects/work/tandem/dtprototype-3d65b675/node_modules/playwright");
const path = require("path");
const url = require("url");
(async () => {
  const file = process.argv[2] || "christmas-preview.html";
  const widths = (process.argv[3] || "375,768,1366,1920").split(",").map(Number);
  const name = path.basename(file, ".html");
  const browser = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1140/chrome-win/chrome.exe" });
  for (const w of widths) {
    const ctx = await browser.newContext(
      w < 768 ? { ...devices["iPhone 12"], viewport: { width: w, height: 760 } } : { viewport: { width: w, height: 900 } },
    );
    const page = await ctx.newPage();
    await page.goto(url.pathToFileURL(path.resolve(file)).href);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const out = `shots/${name}-w${w}.png`;
    await page.screenshot({ path: out, fullPage: true });
    console.log(w, out, overflow > 0 ? `HORIZONTAL OVERFLOW ${overflow}px` : "no overflow");
    await ctx.close();
  }
  await browser.close();
})();
