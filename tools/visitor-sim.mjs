// 100 simulated visitors on the local preview (node tools/serve.cjs first): node tools/visitor-sim.mjs [count] [parallel]
// Each visitor: device × language × path (scroll, FAQ, demo, beta sign-up, other pages, language switch, 404).
// The beta sign-up is answered by a mock – nothing reaches Supabase. Reports page errors, console errors, failed local
// requests, horizontal overflow, missing alt texts, broken internal links, load times and layout shift.
import { chromium, devices } from "playwright";
const BASE = "http://localhost:5180", N = +process.argv[2] || 100, PAR = +process.argv[3] || 4;
const DEV = [["iPhone 14", devices["iPhone 14"]], ["iPhone SE", devices["iPhone SE"]], ["Pixel 7", devices["Pixel 7"]], ["Galaxy S9+", devices["Galaxy S9+"]],
  ["iPad Mini", devices["iPad Mini"]], ["Desktop 1366", { viewport: { width: 1366, height: 768 } }], ["Desktop 1920", { viewport: { width: 1920, height: 1080 } }], ["Small 320", { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }]];
const PATHS = ["read", "faq", "demo", "signup", "pages", "lang", "deep", "signup-bad", "keyboard", "404"];
const PAGES = ["", "beta/", "support/", "privacy/", "terms-of-use/", "terms/", "imprint/"];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const issues = [], times = [], cls = [], seen = new Set(), links = new Set();
const note = (v, what) => { const k = what.replace(/\d+(\.\d+)?px/g, "#"); if (!seen.has(k)) { seen.add(k); issues.push(`${v}: ${what}`); } };

async function checkPage(p, v) {
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, out = { sw: document.documentElement.scrollWidth, W, wide: [], noAlt: [], links: [] };
    for (const el of document.querySelectorAll("main *, header *, footer *")) {
      const rc = el.getBoundingClientRect(); if (!rc.width || el.closest("iframe,.screens-row,.demo-view")) continue;
      if (rc.right > W + 1) out.wide.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} ${Math.round(rc.right)}px`);
    }
    for (const i of document.querySelectorAll("img")) if (!i.hasAttribute("alt")) out.noAlt.push(i.src);
    for (const a of document.querySelectorAll("a[href]")) out.links.push(a.href);
    return out;
  });
  if (r.sw > r.W + 1) note(v, `${p.url()} scrolls sideways (${r.sw} > ${r.W}): ${r.wide.slice(0, 3).join(", ")}`);
  r.noAlt.forEach(s => note(v, `img without alt: ${s}`));
  r.links.filter(h => h.startsWith(BASE)).forEach(h => links.add(h.split("#")[0]));
}

async function visitor(i) {
  const [dn, d] = DEV[i % DEV.length], lang = i % 2 ? "de" : "en", path = PATHS[Math.floor(i / 2) % PATHS.length];
  const v = `#${i} ${dn} ${lang} ${path}`;
  const ctx = await b.newContext({ ...d, locale: lang === "de" ? "de-CH" : "en-GB" });
  await ctx.route(/supabase\.co\/rest\/v1\/rpc\/beta_signup/, r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify("00000000-0000-0000-0000-000000000000") }));
  await ctx.route(/supabase\.co\/functions\/v1/, r => r.fulfill({ status: 200, body: "{}" }));
  await ctx.route(/wmts\.geo\.admin\.ch|openfreemap/, r => r.abort());
  const p = await ctx.newPage();
  p.on("pageerror", e => note(v, `page error ${e.message}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) note(v, `console ${m.text().slice(0, 140)}`); });
  p.on("requestfailed", r => { if (r.url().startsWith(BASE) && !/ERR_ABORTED/.test(r.failure()?.errorText||"")) note(v, `failed ${r.url()}`); });
  p.on("response", r => { if (r.url().startsWith(BASE) && r.status() >= 400 && !r.url().includes("does-not-exist")) note(v, `${r.status()} ${r.url()}`); });
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  const home = BASE + (lang === "de" ? "/de/" : "/");
  const t0 = Date.now(); await p.goto(home, { waitUntil: "load" }); times.push(Date.now() - t0);
  await checkPage(p, v);
  try {
    if (path === "read" || path === "deep") { for (let y = 0; y < 12000; y += 700) { await p.mouse.wheel(0, 700); await p.waitForTimeout(40); } }
    if (path === "faq") { for (const s of await p.$$(".home-faq summary")) await s.click(); await checkPage(p, v); }
    if (path === "demo" || path === "deep") {
      await p.locator("#demo").scrollIntoViewIfNeeded();
      for (const s of await p.$$("[data-demo-go]")) { await s.click(); await p.waitForTimeout(700); }
      if (!(await p.$("[data-demo-screen] iframe"))) note(v, "demo did not start");
    }
    if (path === "signup" || path === "signup-bad") {
      await p.click("[data-signup]"); await p.waitForSelector("#signup[open]", { timeout: 3000 });
      const f = p.locator("#signup form");
      if (path === "signup") {
        await f.locator('[name="first"]').fill("Test"); await f.locator('[name="last"]').fill("Pilot"); await f.locator('[name="email"]').fill(`sim${i}@example.com`);
        await f.locator('[name="source"]').selectOption({ index: 1 }); const dev = f.locator('[name="device"]'); if (await dev.count()) await dev.selectOption({ index: i % 3 });
        const c = f.locator('input[type="checkbox"]'); if (await c.count()) await c.first().check();
        await f.locator('button[type="submit"]:not([value="cancel"])').click();
        await p.waitForSelector(".signup-ok:not([hidden])", { timeout: 4000 }).catch(() => note(v, "sign-up did not finish"));
      } else {
        await f.locator('[name="email"]').fill("not-an-email");
        await f.locator('button[type="submit"]:not([value="cancel"])').click(); await p.waitForTimeout(300);
        if (await p.$(".signup-ok:not([hidden])")) note(v, "invalid sign-up was accepted");
      }
      await p.keyboard.press("Escape");
    }
    if (path === "pages" || path === "deep") for (const pg of PAGES) { await p.goto(BASE + (lang === "de" ? "/de/" : "/") + pg); await checkPage(p, v); }
    if (path === "lang") { await p.click("a.lang"); await p.waitForLoadState(); const l = await p.evaluate(() => document.documentElement.lang); if (l === lang) note(v, "language switch did not change the language"); await checkPage(p, v); }
    if (path === "keyboard") { for (let k = 0; k < 25; k++) await p.keyboard.press("Tab"); const f = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return a.tagName + "|" + s.outlineStyle + "|" + s.boxShadow; }); if (/\|none\|none$/.test(f)) note(v, `no visible focus on ${f.split("|")[0]}`); }
    if (path === "404") { const r = await p.goto(BASE + "/does-not-exist/"); if (r.status() !== 404) note(v, "404 page has status " + r.status()); await checkPage(p, v); }
  } catch (e) { note(v, "step failed: " + e.message.split("\n")[0]); }
  cls.push(await p.evaluate(() => window.__cls).catch(() => 0));
  await ctx.close();
}

let next = 0;
await Promise.all(Array.from({ length: PAR }, async () => { while (next < N) await visitor(next++); }));
// internal links found on the way
const ctx = await b.newContext(); const p = await ctx.newPage();
for (const l of links) { const r = await p.request.get(l).catch(() => null); if ((!r || r.status() >= 400) && !l.includes("does-not-exist")) issues.push(`broken link ${l} (${r ? r.status() : "no answer"})`); }
await b.close();
const avg = a => Math.round(a.reduce((s, x) => s + x, 0) / a.length), max = a => Math.max(...a);
console.log(`visitors ${N} · load avg ${avg(times)} ms, max ${max(times)} ms · layout shift avg ${(cls.reduce((s, x) => s + x, 0) / cls.length).toFixed(3)}, max ${max(cls).toFixed(3)} · internal links checked ${links.size}`);
console.log(issues.length ? `${issues.length} issues:\n` + issues.join("\n") : "no issues");
