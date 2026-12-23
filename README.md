# BP Tap (demo)

A web page for logging home blood pressure, opened by tapping a card with an NFC tag. No app. The first tap shows a one-time setup screen (pretend in this demo); later taps go straight to logging.

**Demo with made-up data only. Not a medical device. Do not enter real patient information.**
All health wording is a **DRAFT that needs clinician review**.

- **Page:** https://candida459.github.io/bp-tap/
- **Documents:** [proposal](docs/proposal.md) · [demo script](docs/demo-script.md) · [QI plan](docs/qi-plan.md) · [REDCap handoff](docs/redcap-handoff.md) · [NFC guide](docs/nfc-guide.md) · [clinical sources](docs/clinical-sources.md)
- **Printable card:** [card/card.pdf](card/card.pdf)

## Change the design or wording
Everything is in one file: [`site/settings.js`](site/settings.js). It has numbered sections for the clinic name, colors, fonts, ranges, refill email, sample readings and all wording.

On a phone or computer:
1. Open `site/settings.js` on GitHub.
2. Tap the pencil (Edit).
3. Change only the text between the quote marks.
4. Tap **Commit changes**. The page updates in a few minutes.

If a typo breaks the file, the update is stopped and the old page stays up. If the page ever says it could not load, undo your last change.

Design changes never change the web address, so the card keeps working.

## Reset the demo
Scroll to the bottom of any screen and tap **Reset demo**. The demo goes back to the first-tap setup, and the 20 sample readings come back, dated up to yesterday.

## Write the tag
Follow [the NFC guide, section 5](docs/nfc-guide.md#5-write-test-then-lock). Locking a tag is **permanent**. Do it last, after the design and address are final.

**Do not rename this repository or the GitHub account after writing tags.** The address would change and the cards would stop working.

## Turn the page on (once)
1. Merge the work into `main`.
2. Open the repository's **Settings**.
3. Tap **Pages**.
4. Under **Source**, choose **GitHub Actions**.
5. Open the **Actions** tab, tap **Publish site**, then **Run workflow**.

Only the `site` folder becomes the web page. Everything else in this public repository can still be read by anyone on GitHub.

## Good to know
- Readings stay in one browser on one phone. Clearing the browser erases them.
- The refill button opens the phone's own email app with a draft. The page sends nothing. The address is made up (`example.com`).
- Tests: `node tests/run.js` (needs Playwright). New card for a new address: `node card/make-card.js https://new-address/`.
