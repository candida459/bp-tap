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
// ONLY="layout" runs just the matching tests, SKIP="layout" the rest: run both at once to save time
const { ONLY, SKIP } = process.env, queue = [], test = (name, fn) => { if ((!ONLY || RegExp(ONLY).test(name) || /^no script/.test(name)) && !(SKIP && RegExp(SKIP).test(name))) queue.push([name, fn]); };
const runOne = async ([name, fn]) => { n++; try { await fn(); console.log("ok   " + name); } catch (e) { failed++; console.log("FAIL " + name + "\n     " + e.message.split("\n").slice(0, 6).join("\n     ")); } };

server.listen(0, async () => {
  const URL = `http://localhost:${server.address().port}/bp-tap/`, browser = await chromium.launch(), errors = [], outside = [];
  const open = async (size = [390, 844], init, opt = {}) => {
    const c = await browser.newContext({ viewport: { width: size[0], height: size[1] } }), p = await c.newPage();
    p.setDefaultTimeout(5000);
    p.on("pageerror", e => errors.push(e.message)); p.on("request", r => { if (!/^(http:\/\/localhost|data:|mailto:)/.test(r.url())) outside.push(r.url()); });
    if (init) await p.addInitScript(init);
    await p.goto(URL); await p.waitForSelector("#setup"); if (opt.firstTap) return p;
    await p.fill("#su-name", "Test Person"); await p.fill("#su-birth", "01/31/1950"); await p.check("#agree"); await p.click("#setup .big"); await p.waitForSelector("#top"); return p;
  };
  const type = async (p, a, b, c = "") => { await p.fill("#top", String(a)); await p.fill("#bottom", String(b)); await p.fill("#pulse", String(c)); await p.click("#log .big"); };
  const main = p => p.innerText("main");

  /* ---- every range, at its edges ---- */
  const R = [[119, 79, "normal", "good"], [90, 60, "normal", "good"], [120, 79, "elevated", "okay"], [129, 79, "elevated", "okay"], [130, 79, "above", "okay"], [119, 80, "above", "okay"], [139, 89, "above", "okay"],
    [140, 89, "high", "bad"], [139, 90, "high", "bad"], [180, 120, "high", "bad"], [181, 80, "veryHigh", "bad"], [181, 55, "veryHigh", "bad"], [150, 121, "veryHigh", "bad"],
    [89, 60, "low", "bad"], [89, 45, "low", "bad"], [110, 59, "lowBottom", "okay"], [110, 50, "lowBottom", "okay"], [110, 49, "low", "bad"], [150, 45, "wide", "bad"], [130, 59, "wide", "okay"], [150, 55, "wide", "bad"]];
  R.forEach(([a, b, id, tone]) => test(`${a}/${b} is ${id}, ${tone}`, async () => {
    const p = await open(); await type(p, a, b); await p.waitForSelector(`.m-${id}.tone-${tone}`);
    const s = await main(p); assert(!/[{}]|undefined/.test(s)); if (["high", "veryHigh", "low", "wide"].includes(id)) assert(/911/.test(s) && /Call the clinic: \(555\)/.test(s)); assert(s.includes("Normal range") && s.includes(`${a}/${b}`));
    assert(!/(change|stop|skip|increase|take more|take less).{0,20}(medicine|medication|dose|pill)/i.test(s));
    if (id === "veryHigh") {
      assert(s.includes("Call 911 now")); assert(s.indexOf("Call 911 now") < s.indexOf("check again. If"));
      const y = await p.evaluate(() => document.querySelector(".urgent h2").getBoundingClientRect().bottom); assert(y < 844, "911 advice is off screen");
    }
    await p.context().close();
  }));

  /* ---- first tap and later taps ---- */
  test("first tap sets up once, later taps go straight to logging", async () => {
    const p = await open(undefined, undefined, { firstTap: true });
    await p.evaluate(() => location.hash = "doctor"); await p.waitForTimeout(100); assert(await p.isVisible("#setup"), "setup can be skipped");
    await p.click("#setup .big"); assert(/check the box[^]*/.test(await main(p)) && /type a name/.test(await main(p))); assert.equal(await p.evaluate(() => document.activeElement.id), "su-name");
    await p.fill("#su-name", "x"); await p.check("#agree"); for (const d of ["02/31/1950", "01/01/2090", "1950", "13/01/1950"]) { await p.fill("#su-birth", d); await p.click("#setup .big"); assert(/like this/.test(await p.innerText("#su-birth-err")), d); }
    await p.fill("#su-birth", ""); await p.locator("#su-birth").pressSequentially("01311950"); assert.equal(await p.inputValue("#su-birth"), "01/31/1950"); await p.press("#su-birth", "Backspace"); assert.equal(await p.inputValue("#su-birth"), "01/31/195");
    await p.fill("#su-name", "Test Person"); await p.fill("#su-birth", "01/31/1950"); await p.check("#agree"); await p.click("#setup .big"); await p.waitForSelector("#top"); assert(/card is ready/.test(await main(p)));
    const again = await p.context().newPage(); await again.goto(URL); await again.waitForSelector("#top"); assert(!/card is ready/.test(await main(again)));
    await again.evaluate(() => location.hash = "doctor"); await again.waitForSelector(".doc"); assert(/Test Person, born 01\/31\/1950/.test(await main(again))); await again.click("#reset"); await again.waitForSelector("#setup"); assert(!/Test Person/.test(await again.evaluate(() => JSON.stringify(localStorage)))); await again.fill("#su-name", "<i>A</i>"); await again.fill("#su-birth", "1/5/1950"); await again.check("#agree"); await again.click("#setup .big"); await again.waitForSelector("#top"); await again.evaluate(() => location.hash = "doctor"); await again.waitForSelector(".doc"); assert(/<i>A<\/i>, born/.test(await main(again))); await again.evaluate(() => location.hash = "setup"); await again.waitForTimeout(100); assert(await again.isVisible("#top"));
  });

  /* ---- test form connection (made-up link) ---- */
  const FORM = "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=FAKE&ra=Pat%20Test%20&rb=01%2F31%2F1950&rc=128&rd=78&re=72";
  test("a connected phone opens the form filled in with this reading", async () => {
    const p = await open(); await type(p, 118, 76); await p.waitForSelector(".msg"); assert.equal(await p.locator("#send").count(), 0);
    await p.evaluate(f => location.hash = "connect=" + encodeURIComponent(f), FORM); await p.waitForSelector("#top"); assert(/now connected/.test(await p.innerText("#status"))); assert(!p.url().includes("FAKE"));
    await p.evaluate(() => { const s = JSON.parse(localStorage["bp-tap-demo"]); s.who.name = "A & B=C#"; localStorage["bp-tap-demo"] = JSON.stringify(s); }); await p.reload();
    await type(p, 187, 101); await p.waitForSelector("#send"); const s = await main(p); assert(s.indexOf("Call 911 now") < s.indexOf("Send to my clinic"));
    const q = new globalThis.URL(await p.getAttribute("#send", "href")); assert.equal(q.host, "forms.cloud.microsoft"); assert.deepEqual([...q.searchParams], [["id", "FAKE"], ["ra", "A & B=C#"], ["rb", "01/31/1950"], ["rc", "187"], ["rd", "101"]]);
    await p.context().route("https://forms.cloud.microsoft/**", x => x.fulfill({ body: "ok" })); await p.waitForTimeout(700); const [f] = await Promise.all([p.context().waitForEvent("page"), p.click("#send")]); await f.waitForLoadState(); assert(/rc=187/.test(f.url())); assert(/Did you tap Submit/.test(await main(p))); await p.reload(); assert(/Did you tap Submit/.test(await main(p)));
    for (const bad of ["https://example.com/?id=1", "nonsense", FORM.replace("https", "http"), FORM.replace("&rc=128", "")]) { await p.evaluate(f => location.hash = "connect=" + encodeURIComponent(f), bad); await p.waitForFunction(() => /did not work/.test(document.querySelector("#status").textContent)); await p.reload(); }
    await type(p, 118, 76); await p.waitForSelector("#send"); await p.evaluate(() => location.hash = "connect=off"); await p.waitForSelector("#top"); await type(p, 118, 76); await p.waitForSelector(".msg"); assert.equal(await p.locator("#send").count(), 0);
  });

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
  test("extreme low and odd pulse ask, then save", async () => { const p = await open(); await type(p, 70, 40); await p.click("dialog .big"); await p.waitForSelector(".m-low"); await p.click(".homebtn"); await type(p, 120, 70, 180); assert(/Pulse 180/.test(await p.innerText("dialog"))); await p.click("dialog .big"); await p.waitForSelector(".m-pulse"); });

  test("odd pulse is never shown as good, and is flagged", async () => { for (const pulse of [35, 180]) { const p = await open(); await type(p, 118, 76, pulse); await p.click("dialog .big"); await p.waitForSelector(".m-pulse.tone-bad"); const s = await main(p); assert(!/healthy|Nice work/.test(s) && s.includes(`pulse of ${pulse}`)); await p.click('.msg [href="#readings"]'); await p.waitForSelector(".flags"); assert((await p.innerText(".flags")).includes("Pulse " + pulse)); await p.context().close(); }
    const p = await open(); await type(p, 190, 100, 180); await p.click("dialog .big"); await p.waitForSelector(".m-veryHigh"); assert(/Call 911 now[^]*pulse of 180/.test(await main(p))); });
  test("two open tabs keep both readings", async () => {
    const a = await open(), b = await a.context().newPage(); await b.goto(URL); await type(b, 121, 71); await b.waitForSelector(".msg"); await a.waitForFunction(() => /121\/71/.test(document.querySelector("#last").textContent));
    await type(a, 133, 77); await a.click('.msg [href="#readings"]'); await a.waitForSelector(".list"); const s = await a.innerText(".list"); assert(s.includes("121/71") && s.includes("133/77"));
  });
  test("double tap on Save still shows the result", async () => { for (const w of [344, 390, 412]) { const p = await open([w, 844]); await p.fill("#top", "118"); await p.fill("#bottom", "76"); const q = await p.locator("#log .big").boundingBox(), x = q.x + q.width / 2, y = q.y + q.height / 2; await p.mouse.click(x, y); await p.waitForTimeout(150); await p.mouse.click(x, y); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => location.hash), "#saved"); await p.context().close(); } });
  test("browser Back closes the question box", async () => { const p = await open(); await p.click('a[href="#readings"]'); await p.click(".homebtn"); await type(p, 230, 130); await p.waitForSelector("dialog[open]"); await p.goBack(); await p.waitForSelector(".v-readings"); assert(!await p.locator("dialog[open]").count()); });
  test("many flags: very high first, list and chart stay short", async () => {
    const p = await open(); await p.evaluate(() => { const s = JSON.parse(localStorage["bp-tap-demo"]); s.items = s.items.map((r, i) => i === 9 ? r : { ...r, top: 85, bottom: 48 }); localStorage["bp-tap-demo"] = JSON.stringify(s); }); await p.click('a[href="#readings"]'); await p.waitForSelector(".flags");
    assert.equal(await p.locator(".flags li").count(), 4); assert(/184\/104/.test(await p.innerText(".flags li"))); assert(/And 16 more/.test(await p.innerText(".flags"))); assert(await p.locator(".barflag").count() <= 3);
  });
  test("deleting from the list keeps your place", async () => { const p = await open(); await p.evaluate(() => location.hash = "readings"); await p.waitForSelector(".list li"); await p.locator(".list [data-del]").nth(14).click(); const y = await p.evaluate(() => scrollY); await p.click("dialog .big"); await p.waitForFunction(() => document.querySelectorAll(".list li").length === 19); assert(Math.abs(await p.evaluate(() => scrollY) - y) < 100); assert(await p.evaluate(() => document.activeElement.matches("[data-del]"))); });
  test("changing a limit changes the words too", async () => { const p = await open(undefined, () => { let v; Object.defineProperty(window, "BP_SETTINGS", { get: () => v, set(x) { x.limits.goal.top = 135; v = x; } }); }); await type(p, 137, 70); await p.waitForSelector(".m-above"); assert(/below 135 over 80/.test(await main(p))); });
  test("a broken settings file says so instead of a blank page", async () => { const c = await browser.newContext(), p = await c.newPage(); await p.route("**/settings.js", x => x.fulfill({ contentType: "text/javascript", body: "window.BP_SETTINGS = { oops" })); await p.goto(URL); assert(/could not load/.test(await p.innerText("body"))); });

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
  test("reset brings back the start", async () => { const p = await open(); await type(p, 118, 76); await p.waitForSelector(".msg"); await p.click("#reset"); await p.waitForSelector("#setup"); await p.fill("#su-name", "Test Person"); await p.fill("#su-birth", "01/31/1950"); await p.check("#agree"); await p.click("#setup .big"); await p.waitForSelector("#top"); assert(/135\/82/.test(await main(p))); await p.reload(); assert(/135\/82/.test(await main(p))); });
  for (const [name, init] of [["blocked", () => Object.defineProperty(window, "localStorage", { get() { throw new Error("no"); } })], ["full", () => { Storage.prototype.setItem = () => { throw new Error("full"); }; }], ["garbled", () => localStorage.setItem("bp-tap-demo", "{oops")]])
    test(`storage ${name}: page still works`, async () => { const p = await open(undefined, init); await type(p, 118, 76); await p.waitForSelector(".m-normal"); assert.equal(await p.isVisible("#storageNote"), name !== "garbled"); await p.click('.msg [href="#readings"]'); assert(/118\/76/.test(await p.innerText(".list li"))); });

  /* ---- layout and accessibility at each size ---- */
  const axe = AXE && fs.readFileSync(AXE, "utf8");
  Object.entries(SIZES).forEach(([name, size]) => test(`layout: ${name} ${size.join("x")}`, async () => {
    const p = await open(size, undefined, { firstTap: true }), bad = [];
    const look = async s => {
      await p.evaluate(() => document.fonts.ready);
      const o = await p.evaluate(() => { const W = document.documentElement.clientWidth; return [document.documentElement.scrollWidth - W, ...[...document.querySelectorAll("a,button,input")].filter(e => e.offsetParent && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().right > W + 1)).map(e => e.outerHTML.slice(0, 60)), ...[...document.querySelectorAll(".num,b,h1,h2")].filter(e => e.offsetParent && e.getBoundingClientRect().right > W + 1).map(e => e.textContent)]; });
      if (o[0] > 0 || o.length > 1) bad.push(s + ": " + o.join(" | "));
      if (axe) { await p.evaluate(axe); (await p.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }))).violations.forEach(v => bad.push(`${s}: ${v.id} ${v.nodes[0].target}`)); }
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${size[0]}-${s}.png`, fullPage: true });
    };
    await look("setup"); await p.click("#setup .big"); await look("setup-error"); await p.fill("#su-name", "Test Person"); await p.fill("#su-birth", "01/31/1950"); await p.check("#agree"); await p.click("#setup .big"); await p.waitForSelector("#top");
    await look("home"); await p.click("#log .big"); await look("errors");
    for (const [a, b, s] of [[118, 74, "good"], [134, 84, "okay"], [150, 94, "bad"], [84, 56, "low"], [188, 122, "veryhigh"]]) { await type(p, a, b); await p.waitForSelector(".msg"); await look(s); await p.click(".homebtn"); await p.waitForSelector("#top"); }
    await type(p, 250, 140); await look("ask"); await p.click("dialog .second"); await p.evaluate(f => location.hash = "connect=" + encodeURIComponent(f), FORM); await p.waitForTimeout(100); await type(p, 118, 74); await p.waitForSelector("#send"); await look("send"); await p.click(".homebtn"); await p.waitForSelector("#top");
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
