"use strict";
/* Does the page still work? Opens it in Chromium and uses it, on a desktop and a phone screen.

       npm install --no-save playwright@1.63.0 && npx playwright install chromium
       node --test tests/browser/*.test.js

   Card data comes from docs/data/catalog.json, so this also catches a catalog that no longer loads.
   Any script error, missing file or lost page counter fails the test that saw it. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { chromium } = require("playwright");

const SITE = path.join(__dirname, "..", "..", "docs");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
                ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

let server, base, browser;
before(async () => {
  server = http.createServer((req, res) => {
    let { pathname } = new URL(req.url, "http://x");
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.join(SITE, path.normalize(pathname));
    if (!file.startsWith(SITE) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "text/plain" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

const SCREENS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
function pageTest(name, body, file = "") {
  for (const [screen, viewport] of Object.entries(SCREENS)) {
    test(`${name} (${screen})`, async () => {
      const context = await browser.newContext({ viewport, locale: "en-US" });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(10_000);
        const problems = [];
        let counted = 0;
        page.on("pageerror", e => problems.push(e.message));
        page.on("response", r => {
          if (r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith("/favicon.ico")) {
            problems.push(`${r.status()} ${r.url()}`);
          }
        });
        // Nothing here depends on another site being up, or is counted as a visit.
        await page.route(url => !url.href.startsWith(base) && /^https?:/.test(url.href), route => {
          const url = route.request().url();
          if (url.includes("gc.zgo.at")) counted++;
          return route.fulfill({ contentType: "text/javascript", body: "" });
        });
        await page.goto(base + file);
        await body(page, screen);
        assert.deepEqual(problems, [], "the page raised errors");
        assert.equal(counted, 1, "the page counter should load exactly once");
        const spill = await page.evaluate(() =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(spill <= 1, `the page is ${spill}px wider than the screen`);
      } finally { await context.close(); }
    });
  }
}

const ready = page => page.waitForFunction(() =>
  !/loading/i.test(document.getElementById("catstat").textContent));

pageTest("each kind of collection can be built", async page => {
  await ready(page);
  for (const type of ["pokemon", "artist", "set"]) {
    await page.click(`.ex[data-type="${type}"]`);
    await page.waitForFunction(() => document.querySelectorAll("#view table.cards tbody tr").length > 5);
  }
});

pageTest("the binder grid opens, and a bad name says so", async page => {
  await ready(page);
  await page.click('.ex[data-type="pokemon"]');
  await page.waitForSelector("#view table.cards");
  await page.getByRole("button", { name: "Binder grid" }).click();
  await page.waitForFunction(() => !document.querySelector("#view table.cards"));
  await page.fill("#target", "Not A Real Pokemon");
  await page.getByRole("button", { name: "Generate" }).click();
  await page.waitForFunction(() => document.getElementById("status").textContent.trim());
});
