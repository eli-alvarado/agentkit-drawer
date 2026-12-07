#!/usr/bin/env node
// Headless checks: no Starter One-File upsell, kit-page next step, wtb-cta beacon.
// Never fetches buy.stripe.com.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

async function loadChromium() {
  try {
    return (await import("playwright")).chromium;
  } catch (err) {
    const found = spawnSync(
      "bash",
      ["-lc", 'ls -d "$HOME"/.npm/_npx/*/node_modules/playwright/index.mjs 2>/dev/null | head -1'],
      { encoding: "utf8" }
    ).stdout.trim();
    if (!found) throw err;
    return (await import(pathToFileURL(found).href)).chromium;
  }
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const WTB = "/packs/?src=wtb-cta";
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

function fail(msg) {
  throw new Error(msg);
}

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    let file = path.join(DOCS, urlPath === "/" ? "index.html" : urlPath);
    if (!file.startsWith(DOCS)) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

function walkHtml(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walkHtml(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

function staticHtmlParses() {
  const files = walkHtml(DOCS);
  const py = `
import html.parser, pathlib, sys
class P(html.parser.HTMLParser):
    def error(self, message):
        raise RuntimeError(message)
root = pathlib.Path(sys.argv[1])
for p in sys.argv[2:]:
    t = pathlib.Path(p).read_text(encoding="utf-8")
    P().feed(t)
print("html.parser ok", len(sys.argv)-2)
`;
  const r = spawnSync("python3", ["-c", py, DOCS, ...files], { encoding: "utf8" });
  if (r.status !== 0) {
    fail(`html.parser: ${r.stderr || r.stdout}`);
    return;
  }
  console.log((r.stdout || "").trim());
}

async function clickStarterDownload(form) {
  await form.evaluate((f) => {
    const a = f.querySelector(".news-dl a.btn");
    if (a) a.addEventListener("click", (e) => e.preventDefault(), true);
  });
  await form.locator(".news-dl a.btn").click();
}

async function overflow(page, label) {
  const r = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    bw: document.body.scrollWidth,
  }));
  if (r.sw > r.cw + 1 || r.bw > r.cw + 1) {
    fail(`${label}: horizontal overflow scrollWidth=${r.sw} body=${r.bw} clientWidth=${r.cw}`);
  } else {
    console.log(`overflow ok ${label}: ${r.cw}px`);
  }
}

async function main() {
  staticHtmlParses();
  const { server, port } = await startServer();
  const origin = `http://127.0.0.1:${port}`;
  const chromium = await loadChromium();
  const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on("popup", (p) => p.close().catch(() => {}));

  await page.route("https://buy.stripe.com/**", (route) => route.abort());
  await page.route("https://dl.agentkitdrawer.com/**", (route) => {
    const u = route.request().url();
    if (u.includes("/c")) {
      return route.fulfill({ status: 204, body: "" });
    }
    if (u.includes("/subscribe")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, sent: true }),
      });
    }
    // Cross-origin <a download> navigates; abort so the page JS success path stays visible.
    return route.abort();
  });
  await page.route("https://static.cloudflareinsights.com/**", (route) => route.abort());

  const beacons = [];
  await page.exposeFunction("akdCaptureBeacon", (url, body) => {
    beacons.push({ url, body });
  });
  await page.addInitScript(() => {
    const orig = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => {
      let body = "";
      if (typeof data === "string") body = data;
      else if (data && data.text) {
        /* Blob */
      }
      try {
        if (data instanceof Blob) {
          data.text().then((t) => window.akdCaptureBeacon(String(url), t));
        } else {
          window.akdCaptureBeacon(String(url), body);
        }
      } catch (e) {}
      return orig(url, data);
    };
  });

  // Download-click success path on the homepage hero form: no One-File upsell.
  await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("form.news-f .news-dl a.btn");
  const hero = page.locator("form.news-f").first();
  await clickStarterDownload(hero);
  await hero.locator(".news-dl .mono").filter({ hasText: "Downloading" }).waitFor();
  if (await hero.locator(".news-up").count()) fail("home hero: unexpected .news-up upsell");
  if (await hero.locator('a[href*="buy.stripe.com/"]').count()) fail("home hero: unexpected Stripe upsell");
  console.log("home download path ok (no upsell)");

  // Email success path on a fresh page (no download click).
  await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("form.news-f .news-m");
  await page.evaluate(() => {
    document.querySelectorAll("form.news-f .news-m")[1].textContent =
      "Sent! Check your inbox for AGENTS.md (and spam, just in case).";
  });
  const freeForm = page.locator("#free form.news-f");
  await page.waitForTimeout(200);
  if (await freeForm.locator(".news-up").count()) fail("home #free: unexpected .news-up upsell");
  console.log("home email success path ok (no upsell)");

  // Guide with a kit ctabox: only the in-page kit next step (no Stripe upsell).
  await page.goto(origin + "/cursor-rules-nextjs-supabase/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("form.news-f .news-dl a.btn");
  await clickStarterDownload(page.locator("form.news-f"));
  await page.locator("form.news-f .news-up").waitFor();
  const guide = await page.locator("form.news-f .news-up").evaluate((el) => {
    const as = [...el.querySelectorAll("a")];
    return {
      hrefs: as.map((a) => a.getAttribute("href")),
      btn: as.map((a) => a.classList.contains("btn")),
      texts: as.map((a) => a.textContent),
      text: el.textContent,
      stripeCount: el.querySelectorAll('a[href*="buy.stripe.com/"]').length,
    };
  });
  if (guide.stripeCount !== 0) fail(`guide: ${guide.stripeCount} Stripe links in next step`);
  if (guide.hrefs.length !== 1) fail(`guide: expected one link, got ${guide.hrefs}`);
  if (guide.hrefs[0] !== "#drw-06-kit") fail(`guide: kit href ${guide.hrefs[0]}`);
  if (guide.btn[0]) fail("guide: kit link should be plain text, not .btn");
  if (guide.texts[0] !== "See what's in it") fail(`guide: kit link text ${guide.texts[0]}`);
  if (!/Next step for this page: Supabase \+ Next\.js Kit \(\$19\)/.test(guide.text)) {
    fail(`guide: missing kit line: ${guide.text}`);
  }
  console.log("guide kit page next step ok");

  // Existing kit buy button still beacons from client_reference_id.
  beacons.length = 0;
  await page.locator("#drw-06-kit a.btn:not(.ghost)").click({ modifiers: ["Alt"] });
  await page.waitForTimeout(200);
  const buyHit = beacons.find((b) => {
    try {
      const d = JSON.parse(b.body);
      return d.p === "drw-06" && d.pg === "cursor-rules-nextjs-supabase";
    } catch (e) {
      return false;
    }
  });
  if (!buyHit) fail(`buy-click beacon missing or wrong: ${JSON.stringify(beacons)}`);
  else console.log("buy-click beacon ok");

  // Where-to-buy above-the-fold packs CTA beacons wtb-cta_packs.
  await page.goto(origin + "/where-to-buy-cursor-rules/", { waitUntil: "domcontentloaded" });
  const cta = page.locator('main a[href*="/packs/?src=wtb-cta"]');
  if ((await cta.count()) !== 1) fail(`wtb cta count ${await cta.count()}`);
  const ctaBox = await cta.evaluate((a) => ({
    href: a.getAttribute("href"),
    text: (a.textContent || "").trim(),
    btn: a.classList.contains("btn"),
  }));
  if (ctaBox.href !== WTB) fail(`wtb cta href ${ctaBox.href}`);
  if (!ctaBox.btn) fail("wtb cta: not .btn");
  if (!/Browse the AgentKit packs/.test(ctaBox.text)) fail(`wtb cta text ${ctaBox.text}`);
  await page.setViewportSize({ width: 1366, height: 800 });
  const foldTop = await cta.evaluate((a) => a.getBoundingClientRect().top);
  if (foldTop > 700) fail(`wtb cta not above the fold at 1366: top=${foldTop}`);
  beacons.length = 0;
  await cta.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault(), true));
  await cta.click();
  await page.waitForTimeout(200);
  const ctaHit = beacons.find((b) => {
    try {
      const d = JSON.parse(b.body);
      return d.p === "wtb-cta" && d.pg === "packs" && d.cr === "wtb-cta_packs";
    } catch (e) {
      return false;
    }
  });
  if (!ctaHit) fail(`wtb-cta beacon missing or wrong: ${JSON.stringify(beacons)}`);
  else console.log("wtb-cta beacon ok");

  for (const w of [320, 390, 1366]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("form.news-f .news-dl a.btn");
    await clickStarterDownload(page.locator("form.news-f").first());
    await page.locator("form.news-f").first().locator(".news-dl .mono").filter({ hasText: "Downloading" }).waitFor();
    await overflow(page, `home@${w}`);
    await page.goto(origin + "/cursor-rules-nextjs-supabase/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("form.news-f .news-dl a.btn");
    await clickStarterDownload(page.locator("form.news-f"));
    await page.locator("form.news-f .news-up").waitFor();
    await overflow(page, `guide@${w}`);
    await page.goto(origin + "/where-to-buy-cursor-rules/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('main a[href*="/packs/?src=wtb-cta"]');
    await overflow(page, `wtb@${w}`);
  }

  await browser.close();
  server.close();
  if (process.exitCode) process.exit(process.exitCode);
  console.log("all starter-upsell checks passed");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
