# NFC card guide

Checked 2026-12-23. For a demo with made-up data only.

## The short answer

- **Buy for the demo:** one small pack of blank white wallet-size cards. **NTAG213** has enough memory. NTAG215 also works, so take whichever is cheaper.
- **Do not buy** on-metal tags for this.
- **Design:** print it on a sticker label and put it on the card. No card printer needed.
- **Lock the card last.** Locking is permanent.

**How this was checked.** Store, Samsung and NFC Tools pages could not be opened from here. Those facts, and **prices come from search results, not the live page**, except where marked "live". They can be out of date. Confirm in the cart. Shipping and tax were not visible. Only the Apple developer and Android developer pages were opened and read.

## 1. What to buy

**Updated 2026-12-23, seen on live Amazon pages (in stock, free Prime shipping, before tax):**
- **Demo, now the first choice:** [Timeskey 20 white wallet-size cards, NTAG215](https://www.amazon.com/dp/B075CL5HGP), **$7.99**. NTAG213 would be enough, but this pack is cheaper per card.
- **Pilot:** [sanpopo 50-pack, NTAG215](https://www.amazon.com/dp/B0932RYG28), $15.99. Labels and ink are extra.

The options below are the earlier search.

### Demo: earlier options

**GoToTags glossy white PVC card, NTAG213**
- About **$0.30 each at 10** = about **$3.00**, plus shipping.
- Minimum order 10. Ships from the US or Canada.
- [Product page](https://store.gototags.com/nfc-pvc-card-ntag213/)

**Backup: Tagstand blank PVC card, NTAG213**
- About **$0.55 each** for 1 to 24 = about **$5.50 for 10**, plus shipping.
- [Product page](https://www.tagstand.com/products/blank-nfc-pvc-card-ntag213/)

Shipping may cost more than the cards. Compare the two final totals.

**Printing the design**
- Do not put these cards in a home printer. They are made for special card printers.
- For the demo, print [card/card.pdf](../card/card.pdf) in color at 100% on full-sheet sticker paper, cut it out, and put one sticker on each side. Plain paper with clear tape also works.
- A card is about 3.4 x 2.1 inches, so a 2 x 3 inch label fits.

**Seen, but not my pick:** a [50-pack of NTAG215 cards at Walmart](https://www.walmart.com/ip/50-PCS-NFC-Cards-Blank-215-NFC-Cards-215-Tags-Rewritable-NFC-Cards-504-Bytes-Memory-for-All-NFC-Enabled-Device/6077218135), about $11.99. It would work, but you don't need 50 yet. Seller quality is unverified.

### Stickers: skip for now

A pill box or cuff sticker is optional later. The card is easier to explain and carry.

### Pilot: 30 to 50 patients

Plan on 40 to 60 cards. That allows about 10 spares.

| Option | 40 cards | 60 cards |
|---|---|---|
| Blank cards + your labels | about $41 | about $47 |
| Custom printed | about $104 | about $156 |

Shipping, tax and ink are extra.

- **Blank + labels:** cards at $0.30, plus one [80-pack of Avery waterproof 2 x 3 labels, $28.99](https://www.staples.com/avery-waterproof-rectangle-scalloped-laser-multipurpose-labels-2-x-3-white-80-pack-19479399396/product_24685057). These are for laser printers and have a scalloped edge. You stick each one by hand.
- **Custom printed:** [Tagstand small batch, $2.60 each, no minimum](https://www.tagstand.com/products/custom-small-batch-pvc-card-white-lanyard-slot-portrait-ntag213/). The version I found is upright with a lanyard slot. Ask if they make one without the slot, and if writing the link is included.

Don't buy pilot cards until the project is approved and the web address is final.

## 2. Which chip: NTAG213 is enough

| Chip | Space for your data |
|---|---|
| NTAG213 | 144 bytes |
| NTAG215 | 504 bytes |
| NTAG216 | 888 bytes |

Source: [NXP data sheet](https://www.nxp.com/docs/en/data-sheet/NTAG213_215_216.pdf), read through search results only.

**Your link needs 36 bytes.** The planned address is `https://candida459.github.io/bp-tap/`.

| Part | Bytes |
|---|---|
| Wrapper (type + length) | 2 |
| Record header | 4 |
| Code for `https://` | 1 |
| `candida459.github.io/bp-tap/` | 28 |
| End marker | 1 |
| **Total** | **36** |

- That is a quarter of an NTAG213.
- Some blank tags also hold about 5 set-up bytes (unverified). Even then it is 41.
- The card holds only the link. Readings are never stored on it, so more memory adds nothing.

## 3. Do you need on-metal tags?

**Not for a wallet card.** Metal right behind a normal tag can stop it working. Special on-metal tags have a [layer that shields them from the metal](https://rfid.averydennison.com/en/home/product-finder/circus-on-metal.html).

- **Plastic pill box or plastic cuff:** try a normal sticker first. Keep it off batteries, screens and metal parts.
- **Metal pill box or metal surface:** use an on-metal sticker.
- **Blood pressure cuff:** I found no source on this. Ask the cuff maker before sticking anything on it. Never cover its labels, or put a sticker on the part that inflates.
- **Phone cases:** thick cases, metal cases and metal wallets can get in the way.
- **In use:** take the card out of the wallet before tapping.

## 4. What patients will see

### iPhone

| Model | How it reads the card |
|---|---|
| XS, XR and newer | By itself |
| SE (2nd gen) and newer | By itself |
| 7, 8, X | Needs a button first |
| Older | Use the QR code |

Sources: [Apple developer page](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading) (opened) and [Apple's model list](https://support.apple.com/en-euro/guide/iphone/aside/asd-nfc-reader/15.0/ios) (search result). The "Older" row is my advice, not checked.

**On an iPhone XS or newer:**
1. The screen must be on.
2. Hold the top of the phone near the card.
3. A notification appears.
4. **The patient must tap the notification.** The page does not open by itself.
5. If the phone is locked, it asks them to unlock it.
6. The page opens in the browser.

**It won't read the card when:**
- The camera is open.
- Airplane mode is on.
- Apple Pay or Wallet is in use.
- The phone has restarted and has not been unlocked yet.
- Another app is already scanning a tag.

**On an iPhone 7, 8 or X:** open Control Center, tap **NFC Tag Reader**, then hold the phone near the card. If the button is missing, it can be added in Settings. The QR code is easier for these patients.

### Android, including Samsung

- NFC must be turned on and the phone unlocked. ([Android](https://developer.android.com/develop/connectivity/nfc/nfc), opened; [Samsung](https://www.samsung.com/hk_en/nfc-support), search result)
- **Android 17 and newer:** an "open link" notification appears. The patient must tap it. (Android page, opened)
- **Android 16 and older:** the page usually opens directly. If more than one app can open the link, the phone may ask which one.
- **Samsung:** I found no page saying Samsung does this differently. Test it on your Fold.
- Some Android phones have no NFC. They need the QR code.

**So the card should always say:** "If a message pops up, press it."

### Where to hold the phone

- **iPhone:** top edge, close to the card. This comes from user guides and forums, not an Apple page.
- **Most Androids:** the back of the phone. The spot varies.
- **Your Samsung Fold:** close it and use the back. Samsung gives this advice for [payments on the Fold3](https://www.samsung.com/hk_en/support/mobile-devices/tips-to-caring-for-the-galaxy-z-fold3-or-galaxy-z-flip3/).
- The exact spot on the Fold is **unverified**. Sources disagree between the top and the middle.
- To see your model's spot, open **Settings > Connections > NFC and contactless payments**. Samsung says a picture there shows it.
- If nothing happens, slide the card slowly from top to middle. Pause a second at each spot.

## 5. Write, test, then lock

Labels marked (?) may look different in your version. I could not open the app. Steps come from the app maker's guides for [writing a link](https://www.wakdev.com/en/knowledge-base/how-to-guides/how-to-write-a-link-url-on-an-nfc-chip.html) and [locking](https://www.wakdev.com/en/knowledge-base/how-to-guides/how-to-lock-an-nfc-chip.html), seen in search results.

### A. Get ready

1. Open the web page on your Fold. Check that it loads.
2. Open **Settings**.
3. Tap **Connections**.
4. Turn on **NFC and contactless payments**.
5. Open the **Play Store**.
6. Install **NFC Tools** by **wakdev**. The free version should be enough (?).

### B. Write the link

1. Open **NFC Tools**.
2. Tap **Write**.
3. Tap **Add a record**.
4. Tap **URL / URI**.
5. Enter the full address. Make sure `https://` appears only once.
6. Tap **OK** or **Validate** (?).
7. Tap **Write** (?). It may show a size next to it.
8. Close the Fold if the app stays usable on the cover screen. Hold the card flat on the back.
9. Keep still until it says it worked.

### C. Test on Android

1. Close NFC Tools fully.
2. Go to the home screen, unlocked.
3. Hold the card to the back of the phone.
4. Press the notification if one appears.
5. Check that the right page opens.
6. Repeat five times, with your case on.

### D. Test on an iPhone

1. Borrow an iPhone XS or newer.
2. Wake the screen. Close the camera.
3. Hold the top edge near the card.
4. Tap the notification.
5. Check that the right page opens.
6. Repeat from the lock screen.

Also scan the QR code on both phones.

### E. Lock: the very last step

> **STOP. Locking is permanent.**
> Nobody can undo it, not even you or the app maker.
> A locked card with a wrong or old address is trash.

Lock only when **all** of these are true:
- [ ] The design is final.
- [ ] The web address is final.
- [ ] Both phone tests passed.
- [ ] The printed card and QR code are correct.

**For the demo, you don't need to lock at all.** Keep the card with you and leave it unlocked while you change things.

To lock:
1. Open **NFC Tools**.
2. Tap **Other**.
3. Tap **Lock a tag** (may say **Lock tag**) (?).
4. Read the warning. Tap **Yes** (?).
5. Hold the card to the back of the phone until it finishes.
6. Tap the card again to check that it still opens the page.
7. Do one card first. Then do the rest.

### Lock or password?

- **Unlocked:** anyone with a phone and a free app can change where the card goes. Don't give unlocked cards to patients.
- **Password:** blocks changes, but you can remove it later if you know the password. It is under **Other > Set password**. If you lose it, you can't rewrite the card. Useful between demo and pilot.
- **Lock:** permanent. Best for cards given to patients.

Neither one hides the link. Anyone can still read it, so never put patient information in it.

**Before the pilot:** changing the GitHub username or repository name changes the address, and old cards could stop working. You can edit the page itself at any time without touching the cards.

## 6. QR code backup

A ready-to-print card with a QR code is in [card/card.pdf](../card/card.pdf). One letter page holds four sets of front and back, each 3 x 2 inches. Print it at 100%, only after the address is final. The QR code and the typed address come from the same address, so they always match. Changing the page's wording or design never changes the QR code.

Print a QR code on every card. It covers older phones, phones without NFC, and NFC that is switched off.

- Use exactly the same address as the tag.
- Use a plain QR code, not a "dynamic" one. Dynamic codes depend on another company's service.
- Make it at least 0.8 inch (2 cm) wide, black on white, with a clear border.
- Label it: "Or scan with your camera."
- Tell patients to close the camera before tapping. An open camera stops iPhones from reading the tag.

The size is a rule of thumb. Test the printed card, not just the screen.

## Still unverified

- Live prices, stock, shipping and tax.
- Exact button names in NFC Tools.
- The exact NFC spot on your Fold model, and how it behaves when open.
- Whether your Fold opens the page directly or shows a notification first.
- How well stickers work on a real cuff or pill box.
