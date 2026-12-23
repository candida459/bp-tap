# REDCap handoff

**Nothing here is built.** This maps the demo to a possible REDCap version and lists what to ask. Settings differ between institutions, so treat every feature as a question until the administrator confirms it.

## How the demo might map
- **Card link** → a patient-specific survey link, or a landing page
- **Save my reading** → a short survey that repeats: date/time, top, bottom, pulse
- **Safety message** → survey text that depends on the numbers entered
- **My readings / Show my doctor** → a page showing that patient's earlier entries. *Likely the hardest part.*
- **I need a refill** → the demo opens a drafted email in the patient's own email app. The real version could keep that, or use a second survey plus an alert to a shared inbox
- **Two-week questions** → a scheduled survey with the usability scale
- **Reset demo** → not carried over

## First tap and later taps (the demo shows a pretend version)
**Goal:** the clinician hands over any card from the stack and does nothing else.

1. **Ahead of time:** the project team makes a batch of cards. Each has its own long random code, matched to an empty REDCap record.
2. **Hand-over:** the clinician gives out any card. No typing.
3. **First tap:** REDCap sees that the record is empty, so it shows setup: consent, name and date of birth. *Best done before the patient leaves, so problems are caught.*
4. **Later taps:** REDCap sees that setup is done, so it opens a new blank reading.
5. **Save:** the reading goes into that record with the time. The care team opens REDCap to see it.

The card holds the same link every time. REDCap, not the card, knows whether setup is done. Patients never need a REDCap account.

**What will still need a person**
- Matching the name and date of birth to the right chart, and fixing typing mistakes
- Lost cards, a new phone, or two people swapping cards
- Patients without a suitable phone
- Watching for failed sign-ups, and deciding who looks at the readings

**Extra questions for the administrator:** can we create empty records in advance and get each one's link? Can the same link show setup first and the reading form afterward, or does that need an external module?

**Seen in search summaries on 2026-12-23, not opened (UNVERIFIED):** Survey Login can ask for up to three details before a survey opens, but not on a public survey link. A repeating survey can offer a button to add another response, and alerts can send a link to a new entry. **Not confirmed:** that one fixed link can open a new blank entry every day. This is the most important question below (numbers 2 and 5).

## The main risk: the link is a key
A unique link on a card is a "bearer key." **Anyone holding the card, or a copy of the link, can open it.** They might see readings, add false ones or request a refill.
- Print no name, birth date or record number on the card.
- Keep names off the page.
- Consider a second check before showing past readings. This adds friction, so ask privacy staff what is acceptable.

## Questions for the REDCap administrator

**Unique link per patient**
1. Can each patient have a permanent link that works for months?
2. A search summary described participant-list links as one-time use (**UNVERIFIED**). Can one link be used every day? If not, what is the alternative?
3. Would the link survive a REDCap upgrade or server change? *A locked tag can't be rewritten.*

**Repeating entries**

4. Can one patient submit unlimited readings, each saved separately with an automatic time?
5. Can the card open a new blank entry each time, rather than the last one?

**Seeing the last 20 readings**

6. Can a patient see their own last 20 readings on their phone, with no REDCap account?
7. Can it show an average and chart? Does that need an add-on ("external module"), and is it approved here?
8. Can we be certain one patient could never see another's data?

**Refill requests**

*Ask privacy staff first:* may patients email refill requests to a shared clinic address? Ordinary email may not be private, and REDCap would not record these requests, so refill turnaround could not be measured from REDCap.

9. Can a submission notify a shared inbox? May the message include the medicine name, or only a secure link?
10. How would staff mark a request done? Does REDCap record that time?
11. What happens if an alert fails to send?

**Daily reminders**

12. Can REDCap send daily texts or emails? Who pays, and what consent is needed?
13. Can patients choose the time and opt out? Do reminders stop after two weeks?

*Reminders are not in the demo: a calendar file could not be shown to work reliably on both iPhone and Android.*

**Lost card**

14. Can we switch off one link quickly and issue a new one without losing past readings?
15. Is ["Survey Login"](https://atlas.utdallas.edu/TDClient/30/Portal/KB/Article/1085/REDCap-Survey-Login) available as a second check?

**Approval and support**

16. May this project be used for care-related requests such as refills, or only for data collection?
17. Which privacy, security and records reviews are needed, and how long do they take?
18. What are the costs, build time and backup plan for downtime?

## Decide before building
- Who reviews very high readings, if anyone, and when
- Who owns the refill inbox, including days off
- Whether the past-readings page is essential. *If REDCap can't do it safely, the pilot could start with logging only.*

## Source status
No REDCap page could be opened from this session. The REDCap details above came from search summaries and are **UNVERIFIED**.
