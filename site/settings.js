/* ============================================================
   SETTINGS: change colors, fonts, wording, ranges and the clinic
   name here. Nothing else needs to be edited for those changes.

   ALL HEALTH WORDING AND RANGES: DRAFT, needs clinician review.
   Sources are listed in docs/clinical-sources.md.
   ============================================================ */
window.BP_SETTINGS = {

  /* ---- 1. NAMES ---- */
  clinicName: "Your Clinic",
  patientName: "Sample patient (not a real person)",

  /* ---- 2. COLORS (hex) ---- */
  colors: {
    ground: "#ffffff", onGround: "#32103f",      // page background and its text
    card: "#ffffff", ink: "#32103f",             // boxes and main text
    topBlock: "#ffc93c", bottomBlock: "#ffab91", pulseBlock: "#ead6f2",   // the three number blocks
    good: "#93dfa3", okay: "#ffd95e", bad: "#ff8078",   // result colors: green, yellow, red
    urgent: "#a3121b", alert: "#b3141d", lowTag: "#084f8a",               // 911 box, warnings, "Low" tag
    action: "#32103f", onAction: "#ffffff",      // main buttons
    box: "#ffffff", boxLine: "#32103f", line: "#d9c9de", mark: "#7a2f95", // number boxes, lines, chart
    focus: "#0050d8", demoBg: "#32103f", demoInk: "#ffffff"
  },

  /* ---- 3. FONTS (files live in /fonts) ---- */
  fonts: { body: "Lexend, system-ui, sans-serif", display: "Lexend, system-ui, sans-serif", digits: "Lexend, system-ui, sans-serif" },

  /* ---- 4. BLOOD PRESSURE RANGES ----
     Checked from top to bottom; the first one that fits is used.
     "tone" is the color behind the result: good, okay or bad.
     "flag" readings are always called out on the doctor view.      */
  goal: { top: 130, bottom: 80 },          // drawn on the chart as "below 130 / below 80"
  ranges: [
    { id: "veryHigh", tone: "bad",  flag: "high", when: r => r.top > 180 || r.bottom > 120 },
    { id: "wide",     tone: "bad",  flag: "low",  when: r => r.top >= 140 && r.bottom < 60 },
    { id: "wide",     tone: "okay", flag: "low",  when: r => r.top >= 130 && r.bottom < 60 },
    { id: "low",      tone: "bad",  flag: "low",  when: r => r.top < 90 },
    { id: "low",      tone: "okay", flag: "low",  when: r => r.bottom < 60 },
    { id: "high",     tone: "bad",  when: r => r.top >= 140 || r.bottom >= 90 },
    { id: "above",    tone: "okay", when: r => r.top >= 130 || r.bottom >= 80 },
    { id: "elevated", tone: "okay", when: r => r.top >= 120 },
    { id: "normal",   tone: "good", when: r => true }
  ],

  /* ---- 5. TYPO CHECKS ----
     Outside "possible": a home cuff would not show this, so ask to retype.
     Outside "usual":    ask "Is this right?" and allow saving.             */
  possible: { top: [40, 300], bottom: [20, 200], pulse: [20, 250] },
  usual:    { top: [80, 219], bottom: [45, 129], pulse: [40, 150] },

  /* ---- 6. REFILL EMAIL ----
     The refill button opens the patient's own email app with a draft.
     example.com is a reserved test address: mail to it reaches no one.
     The wording of the draft is in section 9 (refillEmail).           */
  refillAddress: "refills@example.com",

  /* ---- 7. SAMPLE READINGS ----
     [days ago, time, top, bottom, pulse]. Dates always count back from today. */
  sampleReadings: [
    [27, "08:05", 152, 92, 76], [26, "19:40", 148, 90, 74], [24, "08:15", 150, 88, 78],
    [23, "20:10", 146, 91, 72], [21, "07:55", 144, 86, 75], [20, "19:30", 149, 89, 80],
    [18, "08:20", 142, 87, 73], [17, "20:05", 139, 84, 71], [15, "08:00", 145, 88, 77],
    [13, "19:45", 184, 104, 88], [13, "19:52", 162, 94, 84], [12, "08:10", 147, 88, 76],
    [10, "08:25", 141, 85, 72], [9, "20:15", 138, 83, 70], [7, "07:50", 140, 86, 74],
    [6, "19:35", 136, 82, 71], [4, "08:05", 134, 83, 69], [3, "20:00", 137, 81, 72],
    [2, "08:15", 132, 79, 70], [1, "19:50", 135, 82, 71]
  ],

  /* ---- 8. TECHNICAL (leave alone) ---- */
  storageKey: "bp-tap-demo",
  howManyToShow: 20,
  language: "en",
  direction: { en: "ltr", es: "ltr", ar: "rtl" },

  /* ---- 9. WORDING ----
     To add Spanish or Arabic later, copy the whole "en" block to "es" or "ar",
     translate it, and change "language" above. Right-to-left is automatic.    */
  text: { en: {
    pageTitle: "Blood pressure log",
    demoLabel: "Demo: sample data only. Do not enter real patient information.",
    reset: "Reset demo",
    resetDone: "The demo is back to the start.",
    storageOff: "This phone is not letting the page save. Your readings will stay only until you close this page.",
    back: "Back",
    home: "Home",
    homeLabel: "{clinic}, go to home",

    logTitle: "Log your blood pressure",
    topLabel: "Top number", topHint: "SYS on cuff",
    bottomLabel: "Bottom number", bottomHint: "DIA on cuff",
    pulseLabel: "Pulse", pulseHint: "Optional",
    save: "Save my reading",
    seeReadings: "My readings",
    lastReading: "Last one: {bp}, {day}",
    noReadings: "No readings yet",
    needRefill: "I need a refill",
    refillHint: "Opens an email for you to finish",
    recentTitle: "Your last few readings",

    errMissing: "Please fill in this number.",
    errCheck: "Please check this number. It does not look like one a home cuff would show.",
    errOrder: "The top number should be bigger than the bottom number. Please check both numbers on your cuff.",
    rightTitle: "Is this right?",
    rightBody: "This number is not common, so we want to make sure.",
    rightYes: "Yes, save it",
    rightNo: "No, let me fix it",

    savedTitle: "Saved",
    normalRange: "Normal range",
    normalTop: "Top: 90 to 119", normalBottom: "Bottom: 60 to 79",
    logSecond: "Log another reading",
    deleteThis: "Typed it wrong? Delete it",

    readingsTitle: "My readings",
    showDoctor: "Show my doctor",
    average: "Average",
    averageOf: "Average of {n} readings",
    averageOfOne: "Only 1 reading",
    count: "Readings",
    dates: "Dates",
    aboveGoal: "{n} of {total} readings were 130 or more on top, or 80 or more on the bottom.",
    flagTitle: "Look at these first",
    flagHigh: "Very high", flagLow: "Low",
    noFlags: "No very high or low readings here.",
    chartTitle: "Each bar is one reading",
    chartKeyTop: "Top number", chartKeyBottom: "Bottom number",
    chartGoal: "Dashed lines: {top} and {bottom}",
    chartAlt: "Chart of {n} readings. The same numbers are in the list below.",
    chartHint: "Tap a bar to see its numbers.",
    listTitle: "All readings, newest first",
    pulseIs: "Pulse {n}",
    del: "Delete",
    delLabel: "Delete reading {bp} from {day}",
    delTitle: "Delete this reading?",
    delYes: "Yes, delete it", delNo: "No, keep it",
    deleted: "Reading deleted.",
    emptyList: "You have no readings yet. Log your first one and it will show here.",
    doctorTitle: "Home blood pressure",
    doctorNote: "Typed in by the patient from a home cuff.",
    colDate: "Date", colTime: "Time", colBp: "Reading", colPulse: "Pulse",

    refillTitle: "Your refill email",
    refillWarn: "Not for emergencies. If you feel very sick, call 911.",
    refillSteps: ["Your email app should open with a message ready.", "Fill in the parts in (parentheses).", "Press Send in your email app."],
    refillDemo: "This is a demo. The address is made up, so please do not send it.",
    refillAgain: "Open the email again",
    refillNoOpen: "Email did not open?",
    refillNoOpenBody: "Copy the message and paste it into any email, or call the clinic.",
    refillCopy: "Copy the message",
    copied: "Copied.", copyFailed: "Copying did not work. Press and hold the message to copy it.",
    refillOut: "If you are out of medicine now, call the clinic. Do not wait for an email.",
    inboxTo: "To", inboxSubject: "Subject", inboxGoes: "In the real version, this would go to one shared clinic inbox, not one person.",
    refillEmail: {
      subject: "Refill request",
      body: "Hello,\n\nMy name is (insert your name).\n\nI need a refill of (insert your medicine).\n\nI have (insert number) days of medicine left.\n\nThank you.\n\n[Demo only. Please do not send real patient information.]"
    },
    today: "Today", yesterday: "Yesterday",

    /* Messages after saving. DRAFT: needs clinician review. */
    messages: {
      normal:   { label: "In a healthy range", body: "Nice work checking. Keep logging your readings so your care team can see how you are doing." },
      elevated: { label: "Just above normal", body: "This is a little above normal, but below 130. Keep logging your readings and show them at your next visit." },
      above:    { label: "A little high", body: "This is above the common goal of below 130 over 80. One reading does not tell the whole story. Keep logging, and show your readings at your next visit." },
      high:     { label: "High", body: "This is above the common goal of below 130 over 80. Sit and rest, and check again later today. If your readings stay this high, call the clinic to talk about it." },
      wide:     { label: "Top is high, bottom is low", body: "Your top number is above the common goal and your bottom number is low. Call the clinic to let them know. No one is watching these readings live.",
                  emergencyTitle: "Call 911 if you:", emergency: ["Faint or pass out", "Feel confused", "Have chest pain", "Have trouble breathing"] },
      low:      { label: "Low",
                  emergencyTitle: "Call 911 if you:", emergency: ["Faint or pass out", "Feel confused", "Have cold, sweaty skin", "Have chest pain or trouble breathing"],
                  calmTitle: "If you feel dizzy or weak", calm: "Sit or lie down right away. Then call the clinic today.",
                  body: "If you feel fine, this may be normal for you. Check again later, and call the clinic if it stays low. No one is watching these readings live." },
      veryHigh: { label: "Very high",
                  emergencyTitle: "Call 911 now if you have:", emergency: ["Chest pain", "Trouble breathing", "Back pain", "Weakness or numbness", "Trouble seeing", "Trouble speaking", "Confusion", "A very bad headache"],
                  emergencyNote: "Do not wait to check again.",
                  calmTitle: "If you have none of these", calm: "Sit quietly for at least 1 minute. Then check again. If it is still above 180 on top or 120 on the bottom, call the clinic right away.",
                  body: "No one is watching these readings live, so please make the call." }
    }
  } }
};
