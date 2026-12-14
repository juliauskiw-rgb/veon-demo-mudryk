// Key scenario checks for the demo homepage (Playwright from ~/.veon/tools, nothing installed in the project).
// Usage: node tests/e2e.mjs [url]   (default http://localhost:4321/)
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
const require = createRequire(path.join(os.homedir(), ".veon", "tools", "package.json"));
const { chromium } = require("playwright");
const URL = process.argv[2] || "http://localhost:4321/";
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) fails++; };

let envChrome = null;
try { envChrome = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".veon", "env.json"), "utf8")).chrome_path; } catch {}
const tries = [process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }, envChrome && { executablePath: envChrome }, { channel: "chrome" }, {}].filter(Boolean);
let browser;
for (const t of tries) { try { browser = await chromium.launch({ headless: true, ...t }); break; } catch {} }
if (!browser) { console.error("No browser available"); process.exit(2); }
try {
  // 1. no horizontal scroll and header fully on screen, 320..1440
  for (const w of [320, 375, 390, 768, 1024, 1280, 1440]) {
    const page = await browser.newPage({ viewport: { width: w, height: 800 } });
    await page.goto(URL, { waitUntil: "networkidle" });
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const call = r(".header__call"), act = r(".header__actions");
      const wide = [...document.querySelectorAll("body *")].filter((el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.right > innerWidth + 1 && getComputedStyle(el).position !== "fixed"; }).map((el) => el.className).slice(0, 3);
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, callRight: call?.right, actRight: act?.right, wide };
    });
    ok(m.sw <= m.cw, `${w}px: no horizontal scroll (${m.sw}/${m.cw})`);
    ok(m.actRight <= w && m.callRight <= w, `${w}px: header call button inside the screen`);
    ok(m.wide.length === 0, `${w}px: nothing past the right edge ${m.wide.join(", ")}`);
    await page.close();
  }

  // 2. content and links (1440)
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: "networkidle" });
  const facts = await page.evaluate(() => ({
    h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
    lang: document.documentElement.lang,
    robots: document.querySelector('meta[name="robots"]')?.content,
    ids: [...document.querySelectorAll("main > section")].map((s) => s.id),
    hrefs: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
    future: [...document.querySelectorAll(".future-link")].map((f) => ({ href: f.hasAttribute("href"), dis: f.getAttribute("aria-disabled") })),
    recs: [...new Set([...document.querySelectorAll("[data-rec]")].flatMap((e) => e.dataset.rec.split(",")))].sort(),
  }));
  ok(facts.h1.length === 1 && facts.h1[0] === "Центри розвитку, садочки й початкові школи для дітей від 1 року", "one H1, text from concept");
  ok(facts.lang === "uk" && facts.robots === "noindex", "lang uk, noindex kept");
  ok(facts.ids.join(",") === "top,marshrut,de-my,probne,dovira,franshyza,kontakty", `sections in concept order: ${facts.ids.join(",")}`);
  const bad = facts.hrefs.filter((h) => /mudryk\.com\.ua|weblium|^#$|^$/.test(h) || !(/^(#|tel:|https:\/\/(www\.)?(instagram|facebook|youtube)\.com\/)/.test(h)));
  ok(bad.length === 0, `only anchors, tel: and confirmed socials ${bad.join(" ")}`);
  const anchors = facts.hrefs.filter((h) => h.startsWith("#"));
  const missing = await page.evaluate((a) => a.filter((h) => !document.querySelector(h)), anchors);
  ok(missing.length === 0, `every anchor has a target ${missing.join(" ")}`);
  ok(facts.future.length >= 10 && facts.future.every((f) => !f.href && f.dis === "true"), `FutureLink without href, aria-disabled (${facts.future.length})`);
  ok(facts.hrefs.includes("tel:+380673460872") && facts.hrefs.includes("tel:+380673769623"), "tel: for enrolment and franchise");
  console.log("      data-rec:", facts.recs.join(" "));

  // 3. FutureLink tooltip on focus
  await page.locator(".chapter .future-link").first().focus();
  await page.waitForTimeout(400);
  const tip = await page.locator(".chapter .future-link .future-link__note").first().evaluate((e) => getComputedStyle(e).opacity);
  ok(Number(tip) > 0, "FutureLink shows «Розділ у розробці» on focus");

  // 4. region chips
  await page.locator('button[data-region="Львівська"]').click();
  ok((await page.locator("[data-region-text]").textContent()).includes("Львівській області"), "chip Lviv: sentence with the region");
  ok(await page.locator("[data-region-vynnyky]").isVisible(), "chip Lviv: Vynnyky address shown");
  ok((await page.locator('button[data-region="Львівська"]').getAttribute("aria-pressed")) === "true", "chip Lviv: aria-pressed");
  await page.locator('button[data-region="Польща"]').click();
  ok((await page.locator("[data-region-text]").textContent()).includes("Польщі") && !(await page.locator("[data-region-vynnyky]").isVisible()), "chip Poland: I’m Smart sentence, Vynnyky hidden");

  // 5. hero franchise link goes to the table
  await page.locator(".hero__franchise").click();
  await page.waitForTimeout(900);
  ok(await page.locator(".ftable").isVisible(), "hero franchise link: table on screen at 1440");
  await page.close();

  // 6. mobile 390: menu, tabs, call in header
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await m.goto(URL, { waitUntil: "networkidle" });
  const fold = await m.evaluate(() => {
    const b = (s) => document.querySelector(s).getBoundingClientRect();
    return { primary: b(".hero__primary").bottom, fr: b(".hero__franchise").bottom, call: getComputedStyle(document.querySelector(".header__call")).display };
  });
  ok(fold.primary < 844 && fold.fr < 844, `390: primary button and franchise link on the first screen (${Math.round(fold.primary)}, ${Math.round(fold.fr)})`);
  ok(fold.call !== "none", "390: call button in header");
  await m.locator("[data-burger]").click();
  ok(await m.locator("#site-nav").isVisible(), "390: menu opens");
  ok((await m.locator("[data-burger]").getAttribute("aria-expanded")) === "true", "390: aria-expanded true");
  await m.locator('#site-nav a[href="#franshyza"]').click();
  await m.waitForTimeout(900);
  ok(!(await m.locator("#site-nav").isVisible()), "390: menu closes after a link");
  await m.locator("#ftab-sadochok").click();
  ok(await m.locator("#fpanel-sadochok").isVisible() && !(await m.locator("#fpanel-tsentr").isVisible()), "390: franchise tab switches the format");
  ok((await m.locator("#fpanel-sadochok").textContent()).includes("$10 000"), "390: kindergarten panel shows its fee");
  await m.close();

  // 7. reduced motion and no scripts: content visible
  const rm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await rm.goto(URL, { waitUntil: "networkidle" });
  const op = await rm.evaluate(() => getComputedStyle(document.querySelector(".door")).animationName);
  ok(op === "none", "reduced motion: doors do not animate");
  const clip = await rm.evaluate(() => { document.querySelector("#marshrut-shkola").scrollIntoView(); return getComputedStyle(document.querySelector("#marshrut-shkola .frame")).clipPath; });
  ok(clip === "none", "reduced motion: chapter photo not clipped");
  await rm.close();
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const nj = await ctx.newPage();
  await nj.goto(URL, { waitUntil: "networkidle" });
  const nojs = await nj.evaluate(() => ({
    clip: getComputedStyle(document.querySelector("#marshrut-tsentr .frame")).clipPath,
    panels: [...document.querySelectorAll("[data-fpanel]")].filter((p) => p.offsetHeight > 0).length,
    links: getComputedStyle(document.querySelector(".header__nav")).display,
  }));
  ok(nojs.clip === "none" && nojs.panels === 4 && nojs.links !== "none", "no JS: photos, all franchise formats and menu links visible");
  await ctx.close();
} finally {
  await browser.close();
}
console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
process.exit(fails ? 1 : 0);
