/* Makes card/card.html and card/card.pdf. Run: node card/make-card.js https://the-final-address/
   Needs the npm packages "qrcode" and "playwright". */
const fs = require("fs"), path = require("path"), QR = require("qrcode"), { chromium } = require("playwright");
const url = process.argv[2]; if (!/^https:\/\/.+\/$/.test(url || "")) throw new Error("Give the full address, starting with https:// and ending with /");
(async () => {
  const qr = (await QR.toString(url, { type: "svg", margin: 4, errorCorrectionLevel: "M" })).replace("<svg", '<svg aria-label="QR code"');
  const font = fs.readFileSync(path.join(__dirname, "../site/fonts/lexend.woff2")).toString("base64");
  const card = `<article><div class="main"><h1>Tap with your phone to log your blood pressure</h1><svg class="tap" viewBox="0 0 90 60" aria-hidden="true"><rect x="8" y="4" width="26" height="46" rx="5"/><path d="M17 45h8M44 18a16 16 0 0 1 0 20M53 12a26 26 0 0 1 0 32M62 6a36 36 0 0 1 0 44"/></svg></div>
    <div class="side">${qr}<p>Or scan with your camera</p></div><p class="help">Hold the top of an iPhone, or the back of other phones, on this card. If a message pops up, press it.</p><p class="demo">Demo card</p></article>`;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Printable card</title><style>
@font-face{font-family:Lexend;src:url(data:font/woff2;base64,${font});font-weight:100 900}
@page{size:letter;margin:.5in}*{box-sizing:border-box;margin:0}body{font-family:Lexend,sans-serif;color:#32103f;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.how{font-size:10pt;line-height:1.4;margin-bottom:.25in}.sheet{display:grid;grid-template-columns:3in 3in;gap:.4in}
article{position:relative;width:3in;height:2in;display:grid;grid-template-columns:1.88in 1.12in;grid-template-rows:1.42in .58in;overflow:hidden;outline:.5pt dashed #999;outline-offset:2pt}
.main{background:#ffc93c;padding:.12in .1in .06in .14in;position:relative}h1{font-size:13.5pt;line-height:1.14;font-weight:700}
.tap{position:absolute;right:.08in;bottom:.05in;width:.52in;fill:none;stroke:#32103f;stroke-width:4;stroke-linecap:round}
.side{background:#fff;text-align:center;padding:.03in}.side svg{width:1.02in;height:1.02in;display:block;margin:auto}.side p{font-size:7.5pt;font-weight:600;line-height:1.15}
.help{grid-column:1/-1;background:#ead6f2;padding:.07in .14in;font-size:8.2pt;line-height:1.28;font-weight:500}.demo{position:absolute;right:.07in;bottom:.03in;font-size:6pt}
</style></head><body><p class="how"><b>Print at 100% (not "fit to page").</b> Cut on the dashed lines and stick on the card. The QR code opens:<br>${url}<br>Do not print the final set until that address is final.</p><div class="sheet">${card.repeat(6)}</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, "card.html"), html);
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(__dirname, "card.pdf"), preferCSSPageSize: true, printBackground: true }); await b.close();
})();
