/* How the page works. You should not need to edit this file: see settings.js. */
(() => {
  "use strict";
  const S = window.BP_SETTINGS, T = S.text[S.language], L = S.layout || {};
  const root = document.documentElement;
  root.lang = S.language;
  root.dir = S.direction[S.language] || "ltr";
  for (const [k, v] of Object.entries({ ...S.colors, ...S.fonts })) root.style.setProperty("--" + k, v);

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const fill = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const t = (k, v) => esc(fill(T[k], v));

  /* ---------- storage: falls back to memory if the phone blocks it ---------- */
  let memory = null, storageOk = true;
  const freshState = () => ({
    v: 1, next: 1, last: null,
    items: S.sampleReadings.map(([ago, time, top, bottom, pulse], i) => ({ id: "s" + i, ago, time, top, bottom, pulse }))
  });
  function load() {
    if (memory) return memory;
    try {
      const raw = localStorage.getItem(S.storageKey);
      const got = raw && JSON.parse(raw);
      if (got && got.v === 1 && Array.isArray(got.items)) memory = got;
    } catch { /* unreadable or blocked: start fresh */ }
    memory ||= freshState();
    store();
    return memory;
  }
  function store() {
    try { localStorage.setItem(S.storageKey, JSON.stringify(memory)); storageOk = true; }
    catch { storageOk = false; }
  }

  /* ---------- readings ---------- */
  const when = r => {
    if (r.at) return new Date(r.at);
    const [h, m] = r.time.split(":"), d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - r.ago, +h, +m);
  };
  const readings = () => load().items.map(r => ({ ...r, date: when(r) }))
    .sort((a, b) => b.date - a.date).slice(0, S.howManyToShow);
  const rangeOf = r => S.ranges.find(x => x.when(r));
  const flagged = r => rangeOf(r).flag;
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
    go: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>',
    up: '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>'
  };
  const icon = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const rangeIcon = { veryHigh: "warn", low: "low", wide: "info", high: "up", above: "up", elevated: "info", normal: "ok" };
  const num = r => `<bdi class="num" dir="ltr">${r.top}<i>/</i>${r.bottom}</bdi>`;
  const flagTag = r => { const f = flagged(r); return f ? `<span class="tag ${f}">${icon(f === "high" ? "warn" : "low")}${t(f === "high" ? "flagHigh" : "flagLow")}</span>` : ""; };
  const backBar = (to = "") => `<a class="back" href="#${to}">${icon("back", "flip")}${t("back")}</a>`;
  const listOf = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const emergency = m => m.emergency ? `<section class="urgent"><h2>${esc(m.emergencyTitle)}</h2>${listOf(m.emergency)}${m.emergencyNote ? `<p><b>${esc(m.emergencyNote)}</b></p>` : ""}</section>` : "";

  /* ---------- chart ---------- */
  function chart(host) {
    const list = readings().reverse(), n = list.length, W = Math.max(host.clientWidth, 200), H = Math.min(300, 200 + W * .12);
    const ys = list.flatMap(r => [r.top, r.bottom]);
    const lo = Math.min(50, ...ys) - 5, hi = Math.max(170, ...ys) + 18;
    const x0 = 34, x1 = W - 8, y0 = 8, y1 = H - 26;
    const X = i => n === 1 ? (x0 + x1) / 2 : x0 + 10 + i * (x1 - x0 - 20) / (n - 1), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
    const step = n > 1 ? X(1) - X(0) : 40, w = Math.min(9, step * .5);
    const goal = v => `<line class="goal" x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}"/>`;
    const goalText = v => `<text class="goaltext" x="0" y="${Y(v) + 5}">${v}</text>`;
    const bar = (r, i) => {
      const f = flagged(r), x = X(i);
      return `<g class="bar ${f || ""}"><line x1="${x}" x2="${x}" y1="${Y(r.top)}" y2="${Y(r.bottom)}" stroke-width="${w * .45}"/>
        <circle cx="${x}" cy="${Y(r.top)}" r="${w / 2 + .6}"/><rect x="${x - w / 2}" y="${Y(r.bottom) - w / 2}" width="${w}" height="${w}"/>
        ${f ? `<text class="barflag" text-anchor="${i < 2 ? "start" : i > n - 3 ? "end" : "middle"}" x="${x}" y="${Y(r.top) - 11}">! ${bp(r)}</text>` : ""}
        <rect class="hit" data-i="${i}" x="${x - step / 2}" y="0" width="${step}" height="${H}"/></g>`;
    };
    const dates = n > 1 ? [[0, "start"], [n - 1, "end"]] : [[0, "middle"]];
    host.innerHTML = `<svg dir="ltr" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("chartAlt", { n })}">
      ${goal(S.goal.top)}${goal(S.goal.bottom)}${list.map(bar).join("")}
      ${goalText(S.goal.top)}${goalText(S.goal.bottom)}
      ${dates.map(([i, a]) => `<text class="axis" text-anchor="${a}" x="${a === "start" ? x0 : a === "end" ? x1 : X(i)}" y="${H - 6}">${fDay.format(list[i].date)}</text>`).join("")}</svg>`;
    host.onclick = host.onpointermove = e => {
      const i = e.target.dataset?.i; if (i == null) return;
      host.querySelectorAll(".bar").forEach((b, j) => b.classList.toggle("on", j == i));
      const r = list[i], out = $("chartSay");
      if (out) out.innerHTML = `${num(r)} ${esc(dayName(r.date))}, ${esc(fTime.format(r.date))} ${flagTag(r)}`;
    };
  }
  const chartBlock = () => `<figure class="chart"><figcaption><b>${t("chartTitle")}</b>
    <span class="key"><span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5"/></svg>${t("chartKeyTop")}</span><span><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10"/></svg>${t("chartKeyBottom")}</span><span>${t("chartGoal", S.goal)}</span></span></figcaption>
    <div id="chart"></div><p class="say" id="chartSay">${t("chartHint")}</p></figure>`;

  const flagsBlock = list => {
    const f = list.filter(flagged);
    return f.length ? `<section class="flags"><h2>${icon("warn")}${t("flagTitle")}</h2><ul>${f.map(r =>
      `<li>${num(r)}<span>${flagTag(r)} ${esc(dayName(r.date))}, ${esc(fTime.format(r.date))}</span></li>`).join("")}</ul></section>`
      : `<p class="noflags">${icon("ok")}${t("noFlags")}</p>`;
  };
  const summary = list => {
    const a = { top: avg(list, "top"), bottom: avg(list, "bottom") }, newest = list[0].date, oldest = list.at(-1).date;
    return `<section class="sum"><p class="avg"><span>${list.length === 1 ? t("averageOfOne") : t("averageOf", { n: list.length })}</span>${num(a)}</p>
      <p class="span">${esc(fDay.format(oldest))} – ${esc(fDay.format(newest))}</p></section>`;
  };

  /* ---------- screens ---------- */
  const draft = { top: "", bottom: "", pulse: "" };
  let lastRefill = null;
  const screens = {
    home() {
      const list = readings(), last = list[0];
      const field = (k, max) => `<div class="field f-${k}"><label for="${k}"><b>${t(k + "Label")}</b><small id="${k}-hint">${t(k + "Hint")}</small></label>
        <input id="${k}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" enterkeyhint="${max ? "done" : "next"}" value="${esc(draft[k])}" aria-describedby="${k}-hint ${k}-err"><p class="err" id="${k}-err"></p></div>`;
      return { title: T.logTitle, html: `<div class="cols"><form id="log" novalidate><h1 tabindex="-1">${t("logTitle")}</h1>
        <p class="now" id="now"></p>
        ${L.recent && list.length ? `<section class="recent" aria-label="${t("recentTitle")}">${list.slice(0, 3).reverse().map(r => `<p><span>${esc(dayName(r.date))}</span>${num(r)}</p>`).join("")}</section>` : ""}
        <div class="pad">${field("top")}${field("bottom")}${field("pulse", 1)}</div>
        <div role="alert" id="formErr"></div>
        <button class="big">${t("save")}</button></form>
        <nav class="more"><a class="row" href="#readings"><span><b>${t("seeReadings")}</b><small>${last ? t("lastReading", { bp: bp(last), day: dayName(last.date) }) : t("noReadings")}</small></span>${icon("go", "flip")}</a>
        <a class="row refill" href="#refill"><span><b>${t("needRefill")}</b></span>${icon("go", "flip")}</a></nav></div>`,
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
      const id = rangeOf(r).id, m = T.messages[id];
      return { title: T.savedTitle, html: `<div class="msg m-${id}"><h1 tabindex="-1" class="savedline">${icon("ok")}${t("savedTitle")}</h1>
        <div class="result"><p class="big-num">${num(r)}</p><p class="lab">${icon(rangeIcon[id])}${esc(m.label)}</p>
        <p class="meta">${esc(dayName(when(r)))}, ${esc(fTime.format(when(r)))}${r.pulse ? ". " + t("pulseIs", { n: r.pulse }) : ""}</p></div>
        ${emergency(m)}${m.calm ? `<section class="calm"><h2>${esc(m.calmTitle)}</h2><p>${esc(m.calm)}</p></section>` : ""}
        ${m.body ? `<p class="body">${esc(m.body)}</p>` : ""}
        <div class="acts">${id === "veryHigh" || id === "low" ? `<a class="big" href="#">${t("logSecond")}</a><a class="second" href="#readings">${t("seeReadings")}</a>` : `<a class="big" href="#readings">${t("seeReadings")}</a><a class="second" href="#">${t("logSecond")}</a>`}
        <button class="quiet" data-del="${esc(r.id)}">${t("deleteThis")}</button></div></div>` };
    },
    readings() {
      const list = readings();
      if (!list.length) return { title: T.readingsTitle, html: `${backBar()}<h1 tabindex="-1">${t("readingsTitle")}</h1><p class="body">${t("emptyList")}</p><a class="big" href="#">${t("logTitle")}</a>` };
      return { title: T.readingsTitle, html: `${backBar()}<h1 tabindex="-1">${t("readingsTitle")}</h1>
        <div class="cols"><div>${summary(list)}<a class="big" href="#doctor">${t("showDoctor")}</a>${flagsBlock(list)}${chartBlock()}</div>
        <section class="list"><h2>${t("listTitle")}</h2><ul>${list.map(r => `<li>${num(r)}<span class="d">${esc(dayName(r.date))}, ${esc(fTime.format(r.date))}${r.pulse ? `<br>${t("pulseIs", { n: r.pulse })}` : ""} ${flagTag(r)}</span>
        <button class="quiet" data-del="${esc(r.id)}" aria-label="${t("delLabel", { bp: bp(r), day: dayName(r.date) })}">${t("del")}</button></li>`).join("")}</ul></section></div>` };
    },
    doctor() {
      const list = readings();
      if (!list.length) return null;
      const over = list.filter(r => r.top >= S.goal.top || r.bottom >= S.goal.bottom).length;
      return { title: T.doctorTitle, html: `${backBar("readings")}<div class="doc"><h1 tabindex="-1">${t("doctorTitle")}</h1><p class="who">${esc(S.patientName)}. ${t("doctorNote")}</p>
        <div class="cols"><div>${summary(list)}${flagsBlock(list)}<p class="over">${t("aboveGoal", { n: over, total: list.length })}</p>${chartBlock()}</div>
        <table><caption>${t("listTitle")}</caption><thead><tr>${["colDate", "colTime", "colBp", "colPulse"].map(k => `<th scope="col">${t(k)}</th>`).join("")}</tr></thead>
        <tbody>${list.map(r => `<tr class="${flagged(r) || ""}"><td>${esc(fDay.format(r.date))}</td><td>${esc(fTime.format(r.date))}</td><td>${num(r)}${flagTag(r)}</td><td>${r.pulse || "–"}</td></tr>`).join("")}</tbody></table></div></div>` };
    },
    refill() {
      return { title: T.refillTitle, html: `${backBar()}<h1 tabindex="-1">${t("refillTitle")}</h1><p class="warnline">${icon("info")}${t("refillWarn")}</p>
        <form id="rx" novalidate><fieldset><legend>${t("refillPick")}</legend>${S.medicines.map((m, i) => `<label class="opt"><input type="radio" name="med" value="${esc(m)}" id="med${i}">${esc(m)}</label>`).join("")}
        <label class="opt"><input type="radio" name="med" value="" id="medOther">${t("refillOther")}</label></fieldset>
        <div id="otherBox" hidden><label for="other">${t("refillType")}</label><input id="other" type="text" maxlength="60" autocomplete="off" aria-describedby="rxErr"></div>
        <p class="err" role="alert" id="rxErr"></p><button class="big">${t("refillSend")}</button></form>`,
        after() {
          const f = $("rx");
          f.onchange = () => { $("otherBox").hidden = !$("medOther").checked; $("rxErr").textContent = ""; };
          f.onsubmit = e => {
            e.preventDefault();
            const pick = f.querySelector("[name=med]:checked"), med = pick && (pick.value || $("other").value.trim());
            if (!med) { $("rxErr").textContent = T.errMedicine; (pick ? $("other") : $("med0")).focus(); return; }
            lastRefill = { med, date: new Date() }; go("refill-sent");
          };
        } };
    },
    "refill-sent"() {
      if (!lastRefill) return null;
      const { med, date } = lastRefill, last = readings()[0];
      return { title: T.sentTitle, html: `<h1 tabindex="-1">${t("sentTitle")}</h1><p class="warnline"><b>${t("sentDemo")}</b></p><p class="body">${t("sentBody")}</p>
        <section class="inbox"><h2>${t("inboxTitle")}</h2><div class="mail"><dl><dt>${t("inboxTo")}</dt><dd>${t("inboxToValue")}</dd><dt>${t("inboxSubject")}</dt><dd><b>${t("inboxSubjectValue", { med })}</b></dd></dl>
        <p>${t("inboxBody", { name: S.patientName, med, day: fDay.format(date), time: fTime.format(date) })}</p>${last ? `<p>${t("inboxLast", { bp: bp(last), day: dayName(last.date) })}</p>` : ""}<p class="foot">${t("inboxFoot")}</p></div></section>
        <p class="warnline">${icon("info")}${t("refillWarn")}</p><a class="big" href="#">${t("home")}</a>` };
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
      yes: T.rightYes, no: T.rightNo }, () => save(r), () => $(odd[0]).focus());
  }
  function save(r) {
    const st = load(), id = "u" + st.next++;
    st.items.push({ id, at: Date.now(), ...r }); st.last = id; store();
    draft.top = draft.bottom = draft.pulse = "";
    go("saved");
  }
  function ask({ title, body, yes, no }, onYes, onNo) {
    const d = $("ask");
    d.innerHTML = `<h2 id="askTitle" tabindex="-1" autofocus>${esc(title)}</h2>${body}<div class="acts"><button class="big" value="yes">${esc(yes)}</button><button class="second" value="no">${esc(no)}</button></div>`;
    let answer = "no";
    d.onclick = e => { const b = e.target.closest("button"); if (b) { answer = b.value; d.close(); } };
    d.onclose = () => (answer === "yes" ? onYes : onNo || (() => {}))();
    d.showModal();
  }
  let toastTimer;
  function toast(msg) { const s = $("status"); s.textContent = msg; s.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => { s.classList.remove("on"); s.textContent = ""; }, 5000); }

  /* ---------- moving between screens ---------- */
  const go = name => { if (location.hash.slice(1) === name) render(); else location.hash = name; };
  let first = true;
  function render() {
    const name = location.hash.slice(1) || "home";
    const v = (Object.hasOwn(screens, name) && typeof screens[name] === "function" && screens[name]()) || null;
    if (!v) { history.replaceState(null, "", location.pathname + location.search); if (name !== "home") return render(); }
    const main = $("main");
    main.className = "v-" + name; main.innerHTML = v.html;
    document.title = v.title + " | " + S.clinicName;
    $("storageNote").hidden = storageOk;
    v.after?.();
    if ($("chart")) chart($("chart"));
    if (!first) { scrollTo(0, 0); main.querySelector("h1")?.focus({ preventScroll: true }); }
    first = false;
  }

  document.body.insertAdjacentHTML("afterbegin", `<p class="demo" role="note">${t("demoLabel")}</p>
    <header><b>${esc(S.clinicName)}</b></header><p id="storageNote" class="warnline" hidden>${t("storageOff")}</p><main id="main"></main>
    <footer><button class="quiet" id="reset">${t("reset")}</button></footer><p id="status" role="status"></p><dialog id="ask" aria-labelledby="askTitle"></dialog>`);
  $("reset").onclick = () => {
    memory = freshState(); store(); lastRefill = null; draft.top = draft.bottom = draft.pulse = "";
    if (location.hash) location.hash = ""; else render();
    scrollTo(0, 0); toast(T.resetDone);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const r = load().items.find(x => x.id === b.dataset.del);
    ask({ title: T.delTitle, body: `<p class="big-num">${num(r)}</p><p>${esc(dayName(when(r)))}, ${esc(fTime.format(when(r)))}</p>`, yes: T.delYes, no: T.delNo }, () => {
      const st = load(); st.items = st.items.filter(x => x.id !== r.id); if (st.last === r.id) st.last = null; store();
      if (location.hash === "#saved") go(""); else render();
      toast(T.deleted);
    }, () => b.focus());
  });
  addEventListener("hashchange", render);
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w && $("chart")) { w = innerWidth; chart($("chart")); } });
  load(); render();
})();
