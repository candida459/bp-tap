/* Sticker ideas to choose from. Run: node card/ideas/make-ideas.js https://the-final-address/
   Needs the npm packages "qrcode" and "playwright". Each design is 3 x 2 inches. */
const fs = require("fs"), path = require("path"), QR = require("qrcode"), { chromium } = require("playwright");
const url = process.argv[2]; if (!/^https:\/\/.+\/$/.test(url || "")) throw new Error("Give the full address, starting with https:// and ending with /");
const typed = url.replace("https://", "").replace(/\/$/, "").replace("/", "<wbr>/");
(async () => {
  const qr = await QR.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M" });
  const font = fs.readFileSync(path.join(__dirname, "../../site/fonts/lexend.woff2")).toString("base64");
  const phone = `<rect x="6" y="6" width="40" height="72" rx="8"/><path d="M20 70h12"/>`;
  const waves = `<path d="M60 26a24 24 0 0 1 0 32M74 16a40 40 0 0 1 0 52M88 7a55 55 0 0 1 0 70"/>`;
  const A = `<article class="a"><div class="blk y"><small>Top</small><b>118</b></div><div class="blk o"><small>Bottom</small><b>76</b></div><div class="msg"><h2>Tap your phone here</h2><p>to log your blood pressure</p></div><svg class="ic" viewBox="0 0 104 84">${phone}${waves}</svg><i>Demo card</i></article>`;
  const B = `<article class="b"><h2>Blood pressure in 3 steps</h2><ol><li><b>1</b><span>Check it with your cuff</span></li><li><b>2</b><span>Tap phone on this card</span></li><li><b>3</b><span>Type your numbers</span></li></ol><i>Demo card</i></article>`;
  const C = `<article class="c"><div class="ring"><svg viewBox="0 0 104 84">${phone}${waves}</svg></div><div class="t"><h2>Tap<br>here</h2><p>to log your blood pressure</p></div><i>Demo card</i></article>`;
  const K = `<article class="k"><div class="q">${qr}<b>Scan this</b></div><div class="r"><h2>Tap not working?</h2><p>Scan the square with your camera, or type this in your browser:</p><p class="u">${typed}</p><p class="em">Emergency? Call 911.</p></div><i>Demo card</i></article>`;
  const css = `@font-face{font-family:Lexend;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:Lexend,sans-serif;color:#32103f;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
article{position:relative;width:3in;height:2in;overflow:hidden;border-radius:.1in}i{position:absolute;right:.09in;bottom:.05in;font:500 5.5pt Lexend}svg{display:block}
.ic,.ring svg{fill:none;stroke:#32103f;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
.a{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:.9in 1.1in;background:#ead6f2}.blk{padding:.08in .14in}.y{background:#ffc93c}.o{background:#ffab91}.blk small{font-size:9pt;font-weight:600;display:block}.blk b{font-size:37pt;line-height:1;font-weight:700}
.msg{grid-column:1/-1;padding:.17in .14in;width:2.1in}.a h2{font-size:15pt;line-height:1.1}.a p{font-size:10.5pt;margin-top:.05in;font-weight:500;line-height:1.2}.a .ic{position:absolute;right:.16in;bottom:.24in;width:.82in}
.b{background:#fff;border:.05in solid #32103f}.b h2{font-size:12.5pt;background:#32103f;color:#fff;padding:.05in .12in .1in}.b ol{list-style:none}.b li{display:flex;align-items:center;gap:.12in;height:.517in;padding:0 .12in;font-size:12pt;font-weight:600}.b li:nth-child(1){background:#ffc93c}.b li:nth-child(2){background:#ffab91}.b li:nth-child(3){background:#ead6f2}.b li b{font-size:21pt;width:.24in}
.c{background:#ffc93c;display:flex;align-items:center;gap:.16in;padding:0 .15in}.ring{flex:none;width:1.5in;height:1.5in;border-radius:50%;background:#fff;border:.05in solid #32103f;display:grid;place-items:center}.ring svg{width:1in;margin-left:.06in}.c h2{font-size:30pt;line-height:.98}.c p{font-size:10.5pt;font-weight:600;line-height:1.2;margin-top:.08in}
.k{background:#fff;border:.02in solid #32103f;display:grid;grid-template-columns:1.25in 1fr;align-items:center;padding:.06in .08in}.q{text-align:center;font-size:9pt}.q svg{width:1.2in;height:1.2in}.r{padding-left:.08in}.k h2{font-size:11pt;margin-bottom:.04in}.k p{font-size:8pt;line-height:1.28;font-weight:500}.k .u{font-size:9.5pt;font-weight:700;margin:.05in 0 .08in}.k .em{font-weight:700;color:#a3121b;font-size:9pt}`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 660, height: 560 }, deviceScaleFactor: 2 });
  await p.setContent(`<style>${css}body{padding:20px;display:grid;grid-template-columns:3in 3in;gap:22px 36px}h3{font-size:12pt;margin-bottom:6px}</style><div><h3>Front A: Color blocks</h3>${A}</div><div><h3>Front B: Three steps</h3>${B}</div><div><h3>Front C: Big tap</h3>${C}</div><div><h3>Back (goes with any front)</h3>${K}</div>`);
  await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => [...document.querySelectorAll("article")].map(a => a.className + " " + a.scrollWidth + "/" + a.clientWidth + " " + a.scrollHeight + "/" + a.clientHeight).join(", ")));
  await p.locator("body").screenshot({ path: path.join(__dirname, "sticker-ideas.png") });
  await b.close();
})();
