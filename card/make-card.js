/* Makes card/card.html and card/card.pdf: 4 sets of front and back stickers on one letter page, each 3 x 2 inches.
   Run: node card/make-card.js https://the-final-address/
   The QR code and the typed address both come from that one address, so they always match.
   Needs the npm packages "qrcode" and "playwright". */
const fs = require("fs"), path = require("path"), QR = require("qrcode"), { chromium } = require("playwright");
const url = process.argv[2]; if (!/^https:\/\/.+\/$/.test(url || "")) throw new Error("Give the full address, starting with https:// and ending with /");
const typed = url.replace("https://", "").replace(/\/$/, "").replace("/", "<wbr>/");
(async () => {
  const qr = (await QR.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M" })).replace("<svg", '<svg aria-label="QR code"');
  const font = fs.readFileSync(path.join(__dirname, "../site/fonts/lexend.woff2")).toString("base64");
  const front = `<article class="b"><h2>Blood pressure in 3 steps</h2><ol><li><b>1</b><span>Check it with your cuff</span></li><li><b>2</b><span>Tap phone on this card</span></li><li><b>3</b><span>Type your numbers</span></li></ol><i>Demo card</i></article>`;
  const back = `<article class="k"><div class="q">${qr}<b>Scan this</b></div><div class="r"><h2>Tap not working?</h2><p>Scan the square with your camera, or type this in your browser:</p><p class="u">${typed}</p><p class="em">Emergency? Call 911.</p></div><i>Demo card</i></article>`;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Card stickers</title><style>
@font-face{font-family:Lexend;src:url(data:font/woff2;base64,${font});font-weight:100 900}
@page{size:letter;margin:.5in}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Lexend,sans-serif;color:#32103f;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.how{font-size:9pt;line-height:1.35;margin-bottom:.2in}.sheet{display:grid;grid-template-columns:3in 3in;gap:.3in .4in}
article{position:relative;width:3in;height:2in;overflow:hidden}i{position:absolute;right:.09in;bottom:.06in;font:500 5.5pt Lexend}svg{display:block}
.b{border:.05in solid #32103f}.b h2{font-size:12.5pt;line-height:.35in;height:.35in;background:#32103f;color:#fff;padding:0 .12in}.b ol{list-style:none}
.b li{display:flex;align-items:center;gap:.12in;height:.517in;padding:0 .12in;font-size:12pt;font-weight:600}.b li:nth-child(1){background:#ffc93c}.b li:nth-child(2){background:#ffab91}.b li:nth-child(3){background:#ead6f2}.b li b{font-size:21pt;width:.24in}
.k{border:.02in solid #32103f;display:grid;grid-template-columns:1.25in 1fr;align-items:center;padding:.06in .08in}.q{text-align:center;font-size:9pt}.q svg{width:1.2in;height:1.2in}.r{padding-left:.08in}.k h2{font-size:11pt;margin-bottom:.04in}.k p{font-size:8pt;line-height:1.28;font-weight:500}.k .u{font-size:9.5pt;font-weight:700;margin:.05in 0 .08in}.k .em{font-weight:700;color:#a3121b;font-size:9pt}
</style></head><body><p class="how"><b>Print in color at 100% ("actual size"), not "fit to page."</b> Each sticker should measure 3 inches wide. Cut along the outer edges. Left: front of the card. Right: back.</p><div class="sheet">${(front + back).repeat(4)}</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, "card.html"), html);
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(__dirname, "card.pdf"), preferCSSPageSize: true, printBackground: true }); await b.close();
})();
