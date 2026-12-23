# QI plan

*Draft for discussion. No patients until the institution's QI/IRB determination is in hand.*

**The demo cannot collect study data.** It stores readings only in one browser on one phone. They can be erased and do not carry over to another phone. The pilot needs the REDCap version.

## Aim
By week 18 of the project, at least 60% of enrolled patients will log a home blood pressure on at least 7 of their first 14 days.

*Both numbers are proposed starting points, not published benchmarks. Agree on them before enrolling.*

## Starting design
- **Who:** 30 to 50 adults with hypertension who already own a home cuff.
- **How long:** two weeks each.
- **What they get:** one card, plus the usual care.
- **Original main measure:** home readings recorded in two weeks.
  - *Before:* one sign-up question: "In the last two weeks, how many times did you check your blood pressure and write it down?"
  - *After:* the count of logged readings, taken from REDCap.

## Where this is weak
- **The before and after are measured differently.** Before is memory; after is an automatic count. A change could come from the method alone. This is the biggest problem.
- **Memory and logs are both imperfect.** In a [30-patient study](https://doi.org/10.1016/s0895-7061%2898%2900241-6), paper logbooks left out an average of 36% of the readings stored in the cuff. Typed readings can be skipped or chosen too.
- **More logging may not mean more measuring.** Patients may just be recording what they already did.
- **Being watched changes behavior.** People may log more because they joined a project.
- **Regression to the mean.** If we enroll people when readings are high or logging is low, some improvement would happen anyway.
- **Selection.** Cuff owners who agree to join are probably more engaged than most patients.
- **No comparison group, and only two weeks.** We can't show cause or lasting use.

## Recommendation
**Make feasibility the main measure:** the share of enrolled patients who log on at least 7 of 14 days. It needs no "before," so the biggest weakness goes away. Count everyone enrolled, including those who never tap.

**Keep the before-and-after as a secondary measure, but make it like-for-like.** At two weeks, ask the same question again, with "write it down or log it." Compare answer with answer. Report the REDCap count separately.

**Check a sample.** Where the cuff has a memory, compare its count with the log. Shared cuffs and wrong clock settings limit this.

*Stronger but slower option:* two weeks of cuff-memory or paper counts before giving out the card. It adds work and dropout, so I would save it for a larger study.

## Other measures
- **Ease of use:** System Usability Scale at two weeks. A score of 68 is the usual average, and a [review of health apps](https://doi.org/10.2196/37290) supports using it. With 30 to 50 replies, expect a margin of about ±4 to 5 points (my calculation, using that review's spread of 14).
- **Optional, refill turnaround:** request time to completion time, from existing timestamps only. If refills stay as patient emails, the only timestamps are in the inbox. Drop it if someone would have to record times by hand.
- **Exploratory only, blood pressure control:** the pilot is too small, short and uncontrolled to draw conclusions.

**Balancing measures:** time to hand over a card, extra calls, refill inbox volume and unanswered requests, urgent visits prompted by the page, and patient worry (one question at two weeks).

## Who does what
- **Clinic staff:** hand over a card, about 10 seconds. This is a target; time it in the first cycle.
- **Project team member, not the clinic staff on duty:** explains the project, obtains any required consent, asks the sign-up question, links the card to the patient and does a test tap. This takes minutes, not seconds.
- **Residents and medical assistants:** no extra documentation.
- **REDCap:** counts readings and sends the two-week survey.

*Open issue:* if no team member is present on a clinic day, enrollment stops that day. That is better than quietly passing the work to staff.

## Safety plan
- Nobody monitors readings in real time. Say so at sign-up, on the card handout and on the page.
- A very high reading shows immediate advice. Wording needs clinician approval ([sources](clinical-sources.md)).
- **Decide before launch:** the clinic would hold very high readings that no one has seen. Name who reviews them and how often, or get explicit agreement that nobody does.
- **Decide before launch:** the page says "call the clinic." Confirm the number, who hears messages left after hours, and how soon. The page now says to leave a message if no one answers, and to call 911 instead of waiting if very sick.
- Refill requests by email need privacy approval first.
- The refill inbox needs a named owner, a backup and a stated reply time. The page should say it is not for urgent needs.
- Pause enrollment if a patient is harmed, a request is lost, or private information is exposed.

## Test cycles (PDSA)
1. **Five patients or volunteers:** can they tap, log and find their readings without help? Fix what fails.
2. **Next ten patients:** time the handover and check the refill route. Adjust.
3. **Remaining patients:** hold the design steady and measure.

Report cycles 1 and 2 separately if the design changes.

## Fairness
- Track who could not take part and why: no smartphone, no cuff, language, vision or dexterity. Confirm the determination allows this.
- Use professionally translated pages, not automatic translation, for the clinic's most common languages.
- Offer large text, a QR code and a paper log.
- Requiring a cuff leaves out people who may need help most. Don't generalize to them.
