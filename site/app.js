/* How the page works. You should not need to edit this file: see settings.js. */
(() => {
  "use strict";
  const S = window.BP_SETTINGS, T = S.text[S.language];
  const root = document.documentElement;
  root.lang = S.language;
  root.dir = S.direction[S.language] || "ltr";
  for (const [k, v] of Object.entries({ ...S.colors, ...S.fonts })) root.style.setProperty("--" + k, v);

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const { limits: Q, usual: U } = S;
  const facts = { phone: S.clinicPhone, goalTop: Q.goal.top, goalBottom: Q.goal.bottom, maxTop: Q.veryHigh.top, maxBottom: Q.veryHigh.bottom,
    lowTop: Q.low.top, lowBottom: Q.low.bottom, normalTopMax: Q.elevated.top - 1, normalBottomMax: Q.goal.bottom - 1, pulseMin: U.pulse[0], pulseMax: U.pulse[1] };
  const fill = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? facts[k] ?? "");
  const t = (k, v) => esc(fill(T[k], v));

  /* ---------- storage: falls back to memory if the phone blocks it ---------- */
  let memory = null, storageOk = true;
  const freshState = () => ({
    v: 1, next: 1, last: null, ready: false,   // ready: the first-tap setup is done
    items: S.sampleReadings.map(([ago, time, top, bottom, pulse], i) => ({ id: "s" + i, ago, time, top, bottom, pulse }))
  });
  function load() {
    // read again every time: another tab may have saved since
    if (memory && !storageOk) return memory;
    memory = null;
    try {
      const raw = localStorage.getItem(S.storageKey);
      const got = raw && JSON.parse(raw);
      if (got && got.v === 1 && Array.isArray(got.items)) memory = got;
    } catch { /* unreadable or blocked: start fresh */ }
    if (!memory) { memory = freshState(); store(); }
    return memory;
  }
  function store() {
    try { localStorage.setItem(S.storageKey, JSON.stringify(memory)); storageOk = true; }
    catch { storageOk = false; }
  }

  /* ---------- test connection to a form ----------
     Opening the page once with #connect=<pre-filled form link> stores that link on this phone only.
     The link is never kept in this public project. The page sends nothing itself: it opens the form
     already filled in, and the person taps Submit. #connect=off removes it. Made-up data only. */
  const FORM_KEY = S.storageKey + "-form", SAMPLE = { "Pat Test": "name", "01/31/1950": "birth", 128: "top", 78: "bottom", 72: "pulse" };
  let formLink = null;
  try { formLink = JSON.parse(localStorage.getItem(FORM_KEY)); } catch { /* none, or storage is blocked */ }
  function connect() {
    const m = location.hash.match(/^#connect=(.*)$/); if (!m) return "";
    history.replaceState(null, "", location.pathname + location.search);
    let made = null;
    try {
      const u = new URL(decodeURIComponent(m[1])), slots = {};
      for (const [k, v] of u.searchParams) if (SAMPLE[v.trim()]) slots[SAMPLE[v.trim()]] = k;
      if (u.protocol === "https:" && ["forms.cloud.microsoft", "forms.office.com"].includes(u.host) && u.searchParams.get("id") && ["name", "birth", "top", "bottom", "pulse"].every(k => slots[k])) made = { base: u.origin + u.pathname, id: u.searchParams.get("id"), slots };
    } catch { /* not a link */ }
    if (!made && m[1] !== "off") return T.connectBad;
    formLink = made;
    try { made ? localStorage.setItem(FORM_KEY, JSON.stringify(made)) : localStorage.removeItem(FORM_KEY); } catch { /* works until the page is closed */ }
    return made ? T.connectOn : T.connectOff;
  }
  const formUrl = r => { const w = load().who || {}, v = { ...w, top: r.top, bottom: r.bottom, pulse: r.pulse };
    return `${formLink.base}?id=${encodeURIComponent(formLink.id)}` + Object.entries(formLink.slots).filter(([k]) => v[k]).map(([k, q]) => `&${q}=${encodeURIComponent(v[k])}`).join(""); };

  /* ---------- readings ---------- */
  const when = r => {
    if (r.at) return new Date(r.at);
    const [h, m] = r.time.split(":"), d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - r.ago, +h, +m);
  };
  const readings = () => load().items.map(r => ({ ...r, date: when(r) }))
    .sort((a, b) => b.date - a.date).slice(0, S.howManyToShow);
  const rangeOf = r => S.ranges.find(x => x.when(r));
  const pulseOdd = r => !!r.pulse && (r.pulse < U.pulse[0] || r.pulse > U.pulse[1]);
  const flagged = r => rangeOf(r).flag || (pulseOdd(r) ? "pulse" : "");
  const bp = r => r.top + "/" + r.bottom;

  const fmt = o => new Intl.DateTimeFormat(S.language, o);
  const fDay = fmt({ month: "short", day: "numeric" }), fWeek = fmt({ weekday: "short", month: "short", day: "numeric" }),
        fClock = fmt({ hour: "numeric", minute: "2-digit" }),
        fTime = { format: d => fClock.format(d).replace(/\s/g, "\u00a0") };
  const dayName = d => {
    const n = new Date(), mid = x => new Date(x.getFullYear(), x.getMonth(), x.getDate());
    const diff = Math.round((mid(n) - mid(d)) / 864e5);
    return diff === 0 ? T.today : diff === 1 ? T.yesterday : fWeek.format(d);
  };
  const avg = (list, k) => Math.round(list.reduce((s, r) => s + r[k], 0) / list.length);

  /* ---------- small pieces ---------- */
  const ICON = {
    warn: '<path d="M12 3 22 21H2Z"/><path d="M12 10v5M12 18v.4"/>',
    low: '<path d="M12 4v15M5.500 12.500 12 19l6.500-6.500"/>',
    ok: '<path d="M4 12.500 9.500 18 20 6.500"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.200v.4"/>',
    home: '<path d="M3 11.500 12 4l9 7.500M6 9.500V20h12V9.500"/>', go: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>',
    up: '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>'
  };
  const icon = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const rangeIcon = { veryHigh: "warn", low: "low", wide: "info", lowBottom: "low", pulse: "warn", high: "up", above: "up", elevated: "info", normal: "ok" };
  const num = r => `<bdi class="num" dir="ltr">${r.top}<i>/</i>${r.bottom}</bdi>`;
const tag = (kind, icn, text) => `<span class="tag ${kind}">${icon(icn)}${text}</span>`;
  const flagTag = r => { const f = rangeOf(r).flag; return (f === "high" ? tag("high", "warn", t("flagHigh")) : f ? tag("low", "low", t("flagLow")) : "") + (pulseOdd(r) ? tag("low", "warn", t("flagPulse", { n: r.pulse })) : ""); };
  const callBlock = () => `<a class="second call" href="tel:${S.clinicPhone.replace(/[^\d+]/g, "")}">${t("callClinic")}</a><p class="after">${t("afterHours")}</p>`;
  const backBar = to => `<a class="back" href="#${to}">${icon("back", "flip")}${t("back")}</a>`;
  /* the draft opens in the patient's own email app; this page sends nothing */
  const mailLink = () => `mailto:${S.refillAddress}?subject=${encodeURIComponent(T.refillEmail.subject)}&body=${encodeURIComponent(T.refillEmail.body.replace(/\n/g, "\r\n"))}`;
  const listOf = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const emergency = m => m.emergency ? `<section class="urgent"><h2>${esc(m.emergencyTitle)}</h2>${listOf(m.emergency)}${m.emergencyNote ? `<p><b>${esc(m.emergencyNote)}</b></p>` : ""}</section>` : "";

  /* ---------- chart ---------- */
  function chart(host) {
    const list = readings().reverse(), n = list.length, W = Math.max(host.clientWidth, 200), H = Math.min(300, 200 + W * .12);
    const ys = list.flatMap(r => [r.top, r.bottom]);
    const lo = Math.min(55, ...ys) - 18, hi = Math.max(170, ...ys) + 18;
    const x0 = 34, x1 = W - 8, y0 = 8, y1 = H - 26;
    const X = i => n === 1 ? (x0 + x1) / 2 : x0 + 10 + i * (x1 - x0 - 20) / (n - 1), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
    const step = n > 1 ? X(1) - X(0) : 40, w = Math.min(9, step * .5);
    const goal = v => `<line class="goal" x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}"/>`;
    const goalText = v => `<text class="goaltext" x="0" y="${Y(v) + 5}">${v}</text>`;
    // label only the most extreme flagged bars, and only where the words have room
    const rank = r => flagged(r) === "high" ? 1000 + r.top : 500 - r.top, named = [];
    list.map((r, i) => ({ r, i })).filter(x => ["high", "low"].includes(flagged(x.r))).sort((a, b) => rank(b.r) - rank(a.r))
      .forEach(x => { if (named.length < 3 && named.every(j => Math.abs(X(j) - X(x.i)) > 85)) named.push(x.i); });
    const bar = (r, i) => {
      const f = flagged(r), x = X(i);
      return `<g class="bar ${f || ""}"><line x1="${x}" x2="${x}" y1="${Y(r.top)}" y2="${Y(r.bottom)}" stroke-width="${w * .45}"/>
        <circle cx="${x}" cy="${Y(r.top)}" r="${w / 2 + .6}"/><rect x="${x - w / 2}" y="${Y(r.bottom) - w / 2}" width="${w}" height="${w}"/>
        ${named.includes(i) ? `<text class="barflag" text-anchor="${i < 2 ? "start" : i > n - 3 ? "end" : "middle"}" x="${x}" y="${f === "low" ? Y(r.bottom) + 20 : Y(r.top) - 11}">! ${bp(r)}</text>` : ""}
        <rect class="hit" data-i="${i}" x="${x - step / 2}" y="0" width="${step}" height="${H}"/></g>`;
    };
    const dates = n > 1 ? [[0, "start"], [n - 1, "end"]] : [[0, "middle"]];
    host.innerHTML = `<svg dir="ltr" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("chartAlt", { n })}">
      ${goal(Q.goal.top)}${goal(Q.goal.bottom)}${list.map(bar).join("")}
      ${goalText(Q.goal.top)}${goalText(Q.goal.bottom)}
      ${dates.map(([i, a]) => `<text class="axis" text-anchor="${a}" x="${a === "start" ? x0 : a === "end" ? x1 : X(i)}" y="${H - 6}">${fDay.format(list[i].date)}</text>`).join("")}</svg>`;
    host.onclick = host.onpointermove = e => {
      const i = e.target.dataset?.i; if (i == null) return;
      host.querySelectorAll(".bar").forEach((b, j) => b.classList.toggle("on", j == i));
      const r = list[i], out = $("chartSay");
      if (out) out.innerHTML = `${num(r)} ${esc(dayName(r.date))}, ${esc(fTime.format(r.date))} ${flagTag(r)}`;
    };
  }
  const chartBlock = () => `<figure class="chart"><figcaption><b>${t("chartTitle")}</b>
    <span class="key"><span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5"/></svg>${t("chartKeyTop")}</span><span><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10"/></svg>${t("chartKeyBottom")}</span><span>${t("chartGoal", Q.goal)}</span></span></figcaption>
    <div id="chart"></div><p class="say" id="chartSay">${t("chartHint")}</p></figure>`;

  const flagsBlock = list => {
    const order = { high: 0, low: 1, pulse: 2 }, f = list.filter(flagged).sort((a, b) => order[flagged(a)] - order[flagged(b)]), more = f.length - 4;
    const shown = more > 0 ? f.slice(0, 4) : f;
    return f.length ? `<section class="flags"><h2>${icon("warn")}${t("flagTitle")}</h2><ul>${shown.map(r =>
      `<li>${num(r)}<span>${flagTag(r)} ${esc(dayName(r.date))}, ${esc(fTime.format(r.date))}</span></li>`).join("")}</ul>${more > 0 ? `<p>${t("flagMore", { n: more })}</p>` : ""}</section>`
      : `<p class="noflags">${icon("ok")}${t("noFlags")}</p>`;
  };
  const summary = list => {
    const a = { top: avg(list, "top"), bottom: avg(list, "bottom") }, newest = list[0].date, oldest = list.at(-1).date;
    return `<section class="sum"><p class="avg"><span>${list.length === 1 ? t("averageOfOne") : t("averageOf", { n: list.length })}</span>${num(a)}</p>
      <p class="span">${esc(fDay.format(oldest))} – ${esc(fDay.format(newest))}</p></section>`;
  };

  /* ---------- screens ---------- */
  const realBirth = v => { const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) return false; const d = new Date(+m[3], m[1] - 1, +m[2]), age = (Date.now() - d) / 31557600000; return d.getMonth() === m[1] - 1 && d.getDate() === +m[2] && age > 0 && age < 120; };
  const whoLine = () => { const w = load().who; return w ? t("doctorWho", w) : esc(S.patientName); };
  const draft = { top: "", bottom: "", pulse: "" };
  const screens = {
    /* the first tap: a test sign-up. What is typed stays on this phone and "Reset demo" erases it */
    setup() {
      const box = (k, more) => `<div class="who-field"><label for="su-${k}">${t(k + "Label")}</label><input id="su-${k}" type="text" autocomplete="off" ${more} aria-describedby="su-demo su-${k}-err"><p class="err" id="su-${k}-err"></p></div>`;
      return { title: T.setupTitle, html: `<form id="setup" class="setup" novalidate><h1 tabindex="-1">${t("setupTitle")}</h1><p class="body">${t("setupBody")}</p>
        <p class="hint" id="su-demo"><b>${t("setupDemo")}</b></p>${box("name", 'maxlength="60" autocapitalize="words"')}${box("birth", `inputmode="numeric" maxlength="10" placeholder="${t("birthHint")}"`)}
        <label class="agree"><input type="checkbox" id="agree" aria-describedby="agree-err"><span>${t("setupAgree")}</span></label><p class="err" id="agree-err"></p>
        <button class="big">${t("setupDone")}</button></form>`,
        after() {
          const say = (id, msg) => { $(id + "-err").textContent = msg; msg ? $(id).setAttribute("aria-invalid", "true") : $(id).removeAttribute("aria-invalid"); };
          const ids = ["su-name", "su-birth", "agree"];
          ids.forEach(id => { $(id).oninput = e => {
            say(id, "");
            // add the slashes while typing forward, never while deleting
            if (id === "su-birth" && !/^delete/.test(e.inputType || "")) { const d = e.target.value.replace(/\D/g, "").slice(0, 8); if (/^[\d/]*$/.test(e.target.value) && !/^\d\//.test(e.target.value) && !/^\d\d\/\d\//.test(e.target.value)) e.target.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; }
          }; });
          $("setup").onsubmit = e => {
            e.preventDefault();
            const name = $("su-name").value.trim(), birth = $("su-birth").value.trim();
            say("su-name", name ? "" : T.setupNeedName); say("su-birth", realBirth(birth) ? "" : T.setupNeedBirth); say("agree", $("agree").checked ? "" : T.setupNeedAgree);
            const bad = ids.find(id => $(id).hasAttribute("aria-invalid")); if (bad) return $(bad).focus();
            const st = load(); st.ready = true; st.who = { name, birth }; store(); justReady = true; go("");
          };
        } };
    },
    home() {
      const list = readings(), last = list[0];
      const field = (k, max) => `<div class="field f-${k}"><label for="${k}"><b>${t(k + "Label")}</b><small id="${k}-hint">${t(k + "Hint")}</small></label>
        <input id="${k}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" enterkeyhint="${max ? "done" : "next"}" value="${esc(draft[k])}" aria-describedby="${k}-hint ${k}-err"><p class="err" id="${k}-err"></p></div>`;
      return { title: T.logTitle, html: `<div class="cols"><form id="log" novalidate><h1 tabindex="-1">${t("logTitle")}</h1>${justReady ? `<p class="ready">${icon("ok")}<span>${t("setupReady")}</span></p>` : ""}
        <p class="now" id="now"></p>
        <div class="pad">${field("top")}${field("bottom")}${field("pulse", 1)}</div>
        <div role="alert" id="formErr"></div>
        <button class="big">${t("save")}</button></form>
        <nav class="more"><a class="row" href="#readings"><span><b>${t("seeReadings")}</b><small id="last">${last ? t("lastReading", { bp: bp(last), day: dayName(last.date) }) : t("noReadings")}</small></span>${icon("go", "flip")}</a>
        <a class="row refill" data-mail href="${esc(mailLink())}"><span><b>${t("needRefill")}</b><small>${t("refillHint")}</small></span>${icon("go", "flip")}</a></nav></div>`,
        after() {
          const tick = () => { const n = $("now"); if (n) n.textContent = `${T.today}, ${fDay.format(new Date())}, ${fTime.format(new Date())}`; };
          tick(); clearInterval(screens.timer); screens.timer = setInterval(tick, 15000);
          for (const k in draft) $(k).oninput = e => {
            e.target.value = draft[k] = e.target.value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
            clearErr(k);
          };
          $("log").onsubmit = submit;
        } };
    },
    saved() {
      const st = load(), r = st.items.find(x => x.id === st.last);
      if (!r) return null;
      const g = rangeOf(r), odd = pulseOdd(r), own = T.messages[g.id], strong = !!own.emergency;
      // an unusual pulse is never shown as a good result; very high and low pressure advice still comes first
      const id = odd && !strong ? "pulse" : g.id, m = T.messages[id], tone = odd ? "bad" : g.tone;
      const extra = [m.body, odd && (strong ? T.messages.pulse.body : g.id !== "normal" && own.body)].filter(Boolean);
      // emergency advice always comes before the normal range
      const normal = `<p class="normal"><b>${t("normalRange")}</b><span>${t("normalTop")}</span><span>${t("normalBottom")}</span></p>`;
      return { title: T.savedTitle, html: `<div class="msg m-${id} tone-${tone}"><h1 tabindex="-1" class="savedline">${icon("ok")}${t("savedTitle")}</h1>
        <div class="result"><p class="big-num">${num(r)}</p><p class="lab">${icon(rangeIcon[id])}${esc(m.label)}</p>
        <p class="meta">${esc(dayName(when(r)))}, ${esc(fTime.format(when(r)))}${r.pulse ? ". " + t("pulseIs", { n: r.pulse }) : ""}</p>${m.emergency ? "" : normal}</div>
        ${m.note ? `<p class="note">${esc(m.note)}</p>` : ""}${emergency(m)}${m.calm ? `<section class="calm"><h2>${esc(m.calmTitle)}</h2><p>${esc(fill(m.calm))}</p></section>` : ""}
        ${extra.map(x => `<p class="body">${esc(fill(x, { pulse: r.pulse }))}</p>`).join("")}${m.call ? callBlock() : ""}${m.emergency ? normal : ""}
        <div class="acts">${formLink ? `<section class="send"><p id="sendSay">${t(r.opened ? "sendCheck" : "sendBody")}</p><a class="big" id="send" target="_blank" rel="noopener noreferrer" href="${esc(formUrl(r))}">${t(r.opened ? "sendAgain" : "send")}</a></section>` : ""}${m.emergency ? `<a class="big" href="#">${t("logSecond")}</a><a class="second" href="#readings">${t("seeReadings")}</a>` : `<a class="big" href="#readings">${t("seeReadings")}</a><a class="second" href="#">${t("logSecond")}</a>`}
        <button class="quiet" data-del="${esc(r.id)}">${t("deleteThis")}</button></div></div>`,
        after() { if ($("send")) $("send").onclick = () => { const st = load(), x = st.items.find(i => i.id === r.id); if (x) { x.opened = true; store(); } $("sendSay").textContent = T.sendCheck; $("send").textContent = T.sendAgain; }; } };
    },
    readings() {
      const list = readings();
      if (!list.length) return { title: T.readingsTitle, html: `<h1 tabindex="-1">${t("readingsTitle")}</h1><p class="body">${t("emptyList")}</p><a class="big" href="#">${t("logTitle")}</a>` };
      return { title: T.readingsTitle, html: `<h1 tabindex="-1">${t("readingsTitle")}</h1>
        <div class="cols"><div>${summary(list)}<a class="big" href="#doctor">${t("showDoctor")}</a>${flagsBlock(list)}${chartBlock()}</div>
        <section class="list"><h2>${t("listTitle")}</h2><ul>${list.map(r => `<li>${num(r)}<span class="d">${esc(dayName(r.date))}, ${esc(fTime.format(r.date))}${r.pulse ? `<br>${t("pulseIs", { n: r.pulse })}` : ""} ${flagTag(r)}</span>
        <button class="quiet" data-del="${esc(r.id)}" aria-label="${t("delLabel", { bp: bp(r), day: dayName(r.date) })}">${t("del")}</button></li>`).join("")}</ul></section></div>` };
    },
    doctor() {
      const list = readings();
      if (!list.length) return null;
      const over = list.filter(r => r.top >= Q.goal.top || r.bottom >= Q.goal.bottom).length;
      return { title: T.doctorTitle, html: `${backBar("readings")}<div class="doc"><h1 tabindex="-1">${t("doctorTitle")}</h1><p class="who">${whoLine()}. ${t("doctorNote")}</p>
        <div class="cols"><div>${summary(list)}${flagsBlock(list)}<p class="over">${t("aboveGoal", { n: over, total: list.length })}</p>${chartBlock()}</div>
        <div class="scroll" tabindex="0" role="region" aria-label="${t("listTitle")}"><table><caption>${t("listTitle")}</caption><thead><tr>${["colDate", "colTime", "colBp", "colPulse"].map(k => `<th scope="col">${t(k)}</th>`).join("")}</tr></thead>
        <tbody>${list.map(r => `<tr class="${flagged(r) || ""}"><td>${esc(fDay.format(r.date))}</td><td>${esc(fTime.format(r.date))}</td><td>${num(r)}${flagTag(r)}</td><td>${r.pulse || "–"}</td></tr>`).join("")}</tbody></table></div></div></div>` };
    },
    refill() {
      const m = T.refillEmail;
      return { title: T.refillTitle, html: `<h1 tabindex="-1">${t("refillTitle")}</h1><p class="warnline">${icon("info")}<span>${t("refillWarn")}</span></p>
        <ol class="steps">${T.refillSteps.map(x => `<li>${esc(x)}</li>`).join("")}</ol><p class="demoline">${t("refillDemo")}</p>
        <div class="mail"><dl><dt>${t("inboxTo")}</dt><dd>${esc(S.refillAddress)}</dd><dt>${t("inboxSubject")}</dt><dd>${esc(m.subject)}</dd></dl><p id="mailText">${esc(m.body)}</p></div>
        <p class="goes">${t("inboxGoes")}</p>
        <a class="big" data-mail href="${esc(mailLink())}">${t("refillAgain")}</a>
        <section class="calm"><h2>${t("refillNoOpen")}</h2><p>${t("refillNoOpenBody")}</p><button class="second" id="copy">${t("refillCopy")}</button></section>
        <p class="warnline">${icon("info")}<span>${t("refillOut")}</span></p>${callBlock()}`,
        after() {
          $("copy").onclick = async () => {
            let ok = false;
            try { await navigator.clipboard.writeText(m.body); ok = true; } catch { /* the message stays on screen to copy by hand */ }
            toast(ok ? T.copied : T.copyFailed);
          };
        } };
    }
  };

  /* ---------- saving ---------- */
  function setErr(k, msg) { $(k + "-err").textContent = msg; $(k).setAttribute("aria-invalid", "true"); }
  function clearErr(k) { $(k + "-err").textContent = ""; $(k).removeAttribute("aria-invalid"); $("formErr").textContent = ""; }
  function submit(e) {
    e.preventDefault();
    const keys = Object.keys(draft), r = {}, bad = [];
    for (const k of keys) {
      clearErr(k);
      const raw = $(k).value.trim();
      if (!raw) { if (k !== "pulse") { setErr(k, T.errMissing); bad.push(k); } continue; }
      const v = r[k] = +raw, [lo, hi] = S.possible[k];
      if (v < lo || v > hi) { setErr(k, T.errCheck); bad.push(k); }
    }
    if (bad.length) { $(bad[0]).focus(); return; }
    if (r.top <= r.bottom) { $("formErr").innerHTML = `<p class="err">${t("errOrder")}</p>`; $("top").setAttribute("aria-invalid", "true"); $("bottom").setAttribute("aria-invalid", "true"); $("top").focus(); return; }
    const odd = Object.keys(r).filter(k => r[k] < S.usual[k][0] || r[k] > S.usual[k][1]);
    if (!odd.length) return save(r);
    const m = T.messages[rangeOf(r).id];
    ask({ title: T.rightTitle, body: `<p class="big-num">${num(r)}</p>${odd.includes("pulse") ? `<p><b>${t("pulseIs", { n: r.pulse })}</b></p>` : ""}<p>${t("rightBody")}</p>${emergency(m)}`,
      yes: T.rightYes, no: T.rightNo }, () => save(r), () => $(odd[0])?.focus());
  }
  /* a quick second tap must not press a button that just appeared under the finger */
  function settle(box) { const a = box.querySelector(".acts"); if (a) { a.inert = true; setTimeout(() => { a.inert = false; }, 600); } }
  function save(r) {
    const st = load(), id = "u" + st.next++;
    st.items.push({ id, at: Date.now(), ...r }); st.last = id; store(); justReady = false;
    draft.top = draft.bottom = draft.pulse = "";
    go("saved"); justSaved = true;
  }
  function ask({ title, body, yes, no }, onYes, onNo) {
    const d = $("ask");
    d.innerHTML = `<h2 id="askTitle" tabindex="-1" autofocus>${esc(title)}</h2>${body}<div class="acts"><button class="big" value="yes">${esc(yes)}</button><button class="second" value="no">${esc(no)}</button></div>`;
    let answer = "no";
    d.onclick = e => { const b = e.target.closest("button"); if (b) { answer = b.value; d.close(); } };
    d.onclose = () => (answer === "yes" ? onYes : onNo || (() => {}))();
    d.showModal(); settle(d);
  }
  let toastTimer, justSaved = false, justReady = false;
  function toast(msg) { const s = $("status"); s.textContent = msg; s.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => { s.classList.remove("on"); s.textContent = ""; }, 5000); }

  /* ---------- moving between screens ---------- */
  const go = name => { if (location.hash.slice(1) === name) render(); else location.hash = name; };
  let first = true;
  function render(keepPlace) {
    const box = $("ask"); if (box.open) { box.onclose = null; box.close(); }   // browser Back while asking
    keepPlace = keepPlace === true; const y = scrollY;
    const name = !load().ready ? "setup" : location.hash.slice(1).replace("setup", "") || "home";
    const v = (Object.hasOwn(screens, name) && typeof screens[name] === "function" && screens[name]()) || null;
    if (!v) { history.replaceState(null, "", location.pathname + location.search); if (name !== "home") return render(); }
    const main = $("main");
    main.className = "v-" + name; document.body.dataset.screen = name; main.innerHTML = v.html;
    document.title = v.title + " | " + S.clinicName;
    $("storageNote").hidden = storageOk;
    v.after?.();
    if ($("chart")) chart($("chart"));
    if (justSaved && name === "saved") { settle(main); justSaved = false; }
    if (keepPlace) scrollTo(0, y); else if (!first) { scrollTo(0, 0); main.querySelector("h1")?.focus({ preventScroll: true }); }
    first = false;
  }

  document.body.insertAdjacentHTML("afterbegin", `<p class="demo" role="note">${t("demoLabel")}</p>
    <header><a class="clinic" href="#" aria-label="${t("homeLabel", { clinic: S.clinicName })}">${esc(S.clinicName)}</a><a class="homebtn" href="#">${icon("home")}${t("home")}</a></header><p id="storageNote" class="warnline" hidden>${t("storageOff")}</p><main id="main"></main>
    <footer><button class="quiet" id="reset">${t("reset")}</button></footer><p id="status" role="status"></p><dialog id="ask" aria-labelledby="askTitle"></dialog>`);
  $("reset").onclick = () => {
    memory = freshState(); store(); justReady = false; draft.top = draft.bottom = draft.pulse = "";
    if (location.hash) location.hash = ""; else render();
    scrollTo(0, 0); toast(T.resetDone);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const r = load().items.find(x => x.id === b.dataset.del);
    ask({ title: T.delTitle, body: `<p class="big-num">${num(r)}</p><p>${esc(dayName(when(r)))}, ${esc(fTime.format(when(r)))}</p>`, yes: T.delYes, no: T.delNo }, () => {
      const i = [...document.querySelectorAll(".list [data-del]")].indexOf(b);
      const st = load(); st.items = st.items.filter(x => x.id !== r.id); if (st.last === r.id) st.last = null; store();
      if (location.hash === "#saved") go(""); else { render(true); const all = document.querySelectorAll(".list [data-del]"); (all[Math.min(i, all.length - 1)] || document.querySelector("h1")).focus({ preventScroll: true }); }
      toast(T.deleted);
    }, () => b.focus());
  });
  /* tapping the refill button opens the email, and leaves the help screen behind it */
  document.addEventListener("click", e => { if (e.target.closest("[data-mail]") && location.hash !== "#refill") setTimeout(() => go("refill"), 400); });
  addEventListener("hashchange", () => { const said = connect(); render(); if (said) toast(said); });
  /* another tab saved something, or the page was left open: show the newest without disturbing typing */
  function refresh() {
    if (document.visibilityState !== "visible" || $("ask").open) return;
    if (document.body.dataset.screen === "home") { const last = readings()[0], el = $("last"); if (el && last) el.textContent = fill(T.lastReading, { bp: bp(last), day: dayName(last.date) }); }
    else render(true);
  }
  addEventListener("storage", refresh); addEventListener("pageshow", e => { if (e.persisted) refresh(); }); document.addEventListener("visibilitychange", refresh);
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w && $("chart")) { w = innerWidth; chart($("chart")); } });
  const said = connect(); load(); render(); if (said) toast(said);
})();
