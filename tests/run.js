/* Checks the demo in a simulated phone browser. Run: node tests/run.js
   Needs Playwright. Set AXE=/path/to/axe.min.js to add accessibility checks, SHOTS=/folder to save pictures. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "../site"), { AXE, SHOTS } = process.env;
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2" };
const server = http.createServer((q, s) => {
  let p = path.join(root, q.url.split("?")[0].replace(/^\/bp-tap/, "")); if (p.endsWith("/")) p += "index.html";
  fs.readFile(p, (e, b) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader("content-type", types[path.extname(p)] || "text/plain"); s.end(b); });
});
const SIZES = { "Fold 1 folded": [280, 653], "small iPhone": [320, 568], "Fold folded": [344, 882], Android: [360, 780], iPhone: [390, 844], "Fold open": [673, 841], "Fold open wide": [884, 1104], sideways: [667, 375] };
let n = 0, failed = 0;
const queue = [], test = (name, fn) => queue.push([name, fn]);
const runOne = async ([name, fn]) => { n++; try { await fn(); console.log("ok   " + name); } catch (e) { failed++; console.log("FAIL " + name + "\n     " + e.message.split("\n").slice(0, 6).join("\n     ")); } };

server.listen(0, async () => {
  const URL = `http://localhost:${server.address().port}/bp-tap/`, browser = await chromium.launch(), errors = [], outside = [];
  const open = async (size = [390, 844], init, opt = {}) => {
    const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, ...opt }), p = await c.newPage();
    p.setDefaultTimeout(5000);
    p.on("pageerror", e => errors.push(e.message)); p.on("request", r => { if (!/^(http:\/\/localhost|data:|mailto:)/.test(r.url())) outside.push(r.url()); });
    if (init) await p.addInitScript(init);
    await p.goto(URL); await p.waitForSelector("#top"); return p;
  };
  const type = async (p, a, b, c = "") => { await p.fill("#top", String(a)); await p.fill("#bottom", String(b)); await p.fill("#pulse", String(c)); await p.click("#log .big"); };
  const main = p => p.innerText("main");

  /* ---- every range, at its edges ---- */
  const R = [[119, 79, "normal", "good"], [90, 60, "normal", "good"], [120, 79, "elevated", "okay"], [129, 79, "elevated", "okay"], [130, 79, "above", "okay"], [119, 80, "above", "okay"], [139, 89, "above", "okay"],
    [140, 89, "high", "bad"], [139, 90, "high", "bad"], [180, 120, "high", "bad"], [181, 80, "veryHigh", "bad"], [181, 55, "veryHigh", "bad"], [150, 121, "veryHigh", "bad"],
    [89, 60, "low", "bad"], [110, 59, "low", "okay"], [130, 59, "wide", "okay"], [150, 55, "wide", "bad"]];
  R.forEach(([a, b, id, tone]) => test(`${a}/${b} is ${id}, ${tone}`, async () => {
    const p = await open(); await type(p, a, b); await p.waitForSelector(`.m-${id}.tone-${tone}`);
    const s = await main(p); assert(s.includes("Normal range") && s.includes(`${a}/${b}`));
    assert(!/(change|stop|skip|increase|take more|take less).{0,20}(medicine|medication|dose|pill)/i.test(s));
    if (id === "veryHigh") {
      assert(s.includes("Call 911 now")); assert(s.indexOf("Call 911 now") < s.indexOf("check again. If"));
      const y = await p.evaluate(() => document.querySelector(".urgent h2").getBoundingClientRect().bottom); assert(y < 844, "911 advice is off screen");
    }
    await p.context().close();
  }));

  /* ---- entry checks ---- */
  test("empty boxes explain what is missing", async () => { const p = await open(); await p.click("#log .big"); assert.equal(await p.innerText("#top-err"), "Please fill in this number."); assert.equal(await p.evaluate(() => document.activeElement.id), "top"); });
  test("switched and equal numbers are caught", async () => { const p = await open(); for (const [a, b] of [[80, 120], [100, 100]]) { await type(p, a, b); assert(/bigger than/.test(await p.innerText("#formErr"))); } });
  test("obvious typos are caught", async () => { const p = await open(); await type(p, 12, 80); assert(/check this number/.test(await p.innerText("#top-err"))); await type(p, 999, 80); assert(/check this number/.test(await p.innerText("#top-err"))); });
  test("letters are removed, keypad is numeric", async () => { const p = await open(); await p.locator("#top").pressSequentially("1a2b8"); assert.equal(await p.inputValue("#top"), "128"); assert.equal(await p.getAttribute("#top", "inputmode"), "numeric"); });
  test("extreme reading: asks, shows 911, can fix, can save", async () => {
    const p = await open(); await type(p, 260, 140); assert(/Is this right[^]*Call 911 now/.test(await p.innerText("dialog")));
    await p.click("dialog .second"); await p.waitForSelector("dialog", { state: "hidden" }); assert.equal(await p.inputValue("#top"), "260");
    await p.click("#log .big"); await p.click("dialog .big"); await p.waitForSelector(".m-veryHigh");
  });
  test("extreme low and odd pulse ask, then save", async () => { const p = await open(); await type(p, 70, 40); await p.click("dialog .big"); await p.waitForSelector(".m-low"); await p.click(".homebtn"); await type(p, 120, 70, 180); assert(/Pulse 180/.test(await p.innerText("dialog"))); await p.click("dialog .big"); await p.waitForSelector(".m-elevated"); });

  /* ---- history, delete, doctor view ---- */
  test("20 sample readings, newest is yesterday, one is flagged", async () => { const p = await open(); assert(/Last one: 135\/82, Yesterday/.test(await main(p))); await p.click('a[href="#readings"]'); await p.waitForSelector(".list li"); assert.equal(await p.locator(".list li").count(), 20); assert.equal(await p.locator(".flags li").count(), 1); assert.equal(await p.locator(".bar").count(), 20); });
  test("sample dates move with the calendar", async () => { const p = await open(undefined, () => { const D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(2031, 2, 3, 9, 0); } static now() { return new D(2031, 2, 3, 9, 0).getTime(); } }; }); await p.click('a[href="#readings"]'); assert(/Feb 4 – Mar 2/.test(await p.innerText(".sum")), await p.innerText(".sum")); });
  test("save survives refresh; delete from result and list", async () => {
    const p = await open(); await type(p, 118, 76, 66); await p.waitForSelector(".m-normal"); await p.reload(); await p.waitForSelector(".m-normal");
    await p.click('.msg a[href="#readings"]'); assert(/118\/76/.test(await p.innerText(".list li"))); assert.equal(await p.locator(".list li").count(), 20);
    await p.click(".list li:first-child button"); await p.click("dialog .second"); await p.waitForSelector("dialog", { state: "hidden" }); assert(/118\/76/.test(await p.innerText(".list li")));
    await p.click(".list li:first-child button"); await p.click("dialog .big"); await p.waitForFunction(() => !/118/.test(document.querySelector(".list li").innerText));
    await p.click(".homebtn"); await type(p, 117, 75); await p.click(".msg [data-del]"); await p.click("dialog .big"); await p.waitForSelector("#top"); assert(/135\/82/.test(await main(p)));
  });
  test("deleting everything leaves a friendly empty page", async () => { const p = await open(); await p.evaluate(() => location.hash = "readings"); for (let i = 20; i; i--) { await p.waitForFunction(i => document.querySelectorAll(".list li").length === i, i); await p.click(".list li:first-child button"); await p.click("dialog .big"); } await p.waitForFunction(() => /no readings yet/.test(document.querySelector("main").innerText)); await p.evaluate(() => location.hash = "doctor"); await p.waitForSelector("#top"); await type(p, 120, 70); await p.click('.msg a[href="#readings"]'); await p.waitForSelector(".sum"); assert(/Only 1 reading/i.test(await main(p))); });
  test("doctor view: average, count, dates, flags", async () => {
    const p = await open(); await type(p, 192, 118); await p.click('.msg [href="#readings"]'); await p.click('a[href="#doctor"]'); await p.waitForSelector(".doc"); const s = await main(p);
    const want = await p.evaluate(() => { const r = BP_SETTINGS.sampleReadings.slice(1).map(x => [x[2], x[3]]).concat([[192, 118]]), a = i => Math.round(r.reduce((s, x) => s + x[i], 0) / r.length); return a(0) + "/" + a(1); });
    assert(s.includes("Average of 20 readings") && s.includes(want), want); assert.equal(await p.locator(".flags li").count(), 2); assert.equal(await p.locator("tbody tr").count(), 20);
  });
  test("tapping a chart bar shows its numbers", async () => { const p = await open(); await p.click('a[href="#readings"]'); await p.locator(".bar .hit").nth(9).click(); assert(/184\/104/.test(await p.innerText("#chartSay"))); });

  /* ---- home, refill, reset ---- */
  test("Home works from every screen", async () => { for (const h of ["readings", "doctor", "refill"]) for (const b of [".homebtn", ".clinic"]) { const p = await open(); await p.evaluate(h => location.hash = h, h); await p.waitForSelector(".v-" + h); await p.click(b); await p.waitForSelector("#top"); await p.context().close(); } });
  test("refill opens a drafted email and a help screen", async () => {
    const p = await open(undefined, () => addEventListener("click", e => { const a = e.target.closest?.("[data-mail]"); if (a) { window.mail = a.href; e.preventDefault(); } }, true));
    await p.click(".refill"); await p.waitForSelector(".v-refill"); const m = await p.evaluate(() => window.mail);
    assert(m.startsWith("mailto:refills@example.com?subject=Refill%20request&body=")); const b = decodeURIComponent(m.split("body=")[1]);
    assert(b.includes("My name is (insert your name).") && b.includes("(insert your medicine)") && b.includes("\r\n")); assert(/Not for emergencies/.test(await main(p)));
  });
  test("reset brings back the start", async () => { const p = await open(); await type(p, 118, 76); await p.waitForSelector(".msg"); await p.click("#reset"); await p.waitForSelector("#top"); assert(/135\/82/.test(await main(p))); await p.reload(); assert(/135\/82/.test(await main(p))); });
  for (const [name, init] of [["blocked", () => Object.defineProperty(window, "localStorage", { get() { throw new Error("no"); } })], ["full", () => { Storage.prototype.setItem = () => { throw new Error("full"); }; }], ["garbled", () => localStorage.setItem("bp-tap-demo", "{oops")]])
    test(`storage ${name}: page still works`, async () => { const p = await open(undefined, init); await type(p, 118, 76); await p.waitForSelector(".m-normal"); assert.equal(await p.isVisible("#storageNote"), name !== "garbled"); await p.click('.msg [href="#readings"]'); assert(/118\/76/.test(await p.innerText(".list li"))); });

  /* ---- layout and accessibility at each size ---- */
  const axe = AXE && fs.readFileSync(AXE, "utf8");
  Object.entries(SIZES).forEach(([name, size]) => test(`layout: ${name} ${size.join("x")}`, async () => {
    const p = await open(size), bad = [];
    const look = async s => {
      await p.evaluate(() => document.fonts.ready);
      const o = await p.evaluate(() => { const W = document.documentElement.clientWidth; return [document.documentElement.scrollWidth - W, ...[...document.querySelectorAll("a,button,input")].filter(e => e.offsetParent && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().right > W + 1)).map(e => e.outerHTML.slice(0, 60)), ...[...document.querySelectorAll(".num,b,h1,h2")].filter(e => e.offsetParent && e.getBoundingClientRect().right > W + 1).map(e => e.textContent)]; });
      if (o[0] > 0 || o.length > 1) bad.push(s + ": " + o.join(" | "));
      if (axe) { await p.evaluate(axe); (await p.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }))).violations.forEach(v => bad.push(`${s}: ${v.id} ${v.nodes[0].target}`)); }
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${size[0]}-${s}.png`, fullPage: true });
    };
    await look("home"); await p.click("#log .big"); await look("errors");
    for (const [a, b, s] of [[118, 74, "good"], [134, 84, "okay"], [150, 94, "bad"], [84, 56, "low"], [188, 122, "veryhigh"]]) { await type(p, a, b); await p.waitForSelector(".msg"); await look(s); await p.click(".homebtn"); await p.waitForSelector("#top"); }
    await type(p, 250, 140); await look("ask"); await p.click("dialog .second"); await p.fill("#top", ""); await p.fill("#bottom", "");
    for (const h of ["readings", "doctor", "refill"]) { await p.evaluate(h => location.hash = h, h); await p.waitForSelector(".v-" + h); await look(h); }
    assert(!bad.length, bad.join("\n"));
  }));
  test("text at 200% does not run off the side", async () => { const p = await open([390, 844]); await p.addStyleTag({ content: "html{font-size:200%}" }); for (const h of ["", "readings", "doctor", "refill"]) { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(80); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) throw new Error(`${h || "home"} by ${o}: ` + await p.evaluate(() => [...document.querySelectorAll("body *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.outerHTML.slice(0, 80)).slice(-3).join("\n"))); } });
  test("right-to-left layout holds", async () => { const p = await open([390, 844]); await p.evaluate(() => document.documentElement.dir = "rtl"); for (const h of ["", "readings", "doctor", "refill"]) { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(80); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(o <= 0, h + o); } });
  // six at a time, then the check that depends on all of them
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await runOne(queue.shift()); }));
  test("no script errors, nothing loaded from other sites", async () => { assert.deepEqual(errors, []); assert.deepEqual(outside, []); });
  await runOne(queue.shift());
  console.log(`\n${n - failed} of ${n} passed`); await browser.close(); server.close(); process.exit(failed ? 1 : 0);
});
