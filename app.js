// ===== Goals PWA frontend — data lives in the PRIVATE repo critology/goals-data =====
// Every mutation is a commit to that repo via the Contents API; state is re-parsed
// client-side from the markdown after each change (same shapes as the Flask backend).
"use strict";

let STATE = null;
let TICKS = {};
let BUSY = false;

const HIDE_NON_DS = true;
const DS_SUBJECT = Parser.COURSE_SUBJECT;
const isDs = (name) => (name || "").trim().toLowerCase() === DS_SUBJECT.toLowerCase();

function $(id) { return document.getElementById(id); }
function esc(s) { const d = document.createElement("div"); d.textContent = s ?? ""; return d.innerHTML; }

// ----- repo paths -----
const P_BODY = "Goals/Body.md";
const P_EDU = "Goals/Education.md";
const P_TRAINING = "Goals/Training.md";
const P_COURSE = "course/progress.md";
const P_TICKS = "course_state.json";
const SESS_RE = /^Goals\/Sessions\/(\d{4}-\d{2}-\d{2})\.md$/;
const sessPath = (day) => "Goals/Sessions/" + day + ".md";

// ----- status pill -----
function status(msg, cls) {
  const el = $("status");
  el.className = "status" + (cls ? " " + cls : "");
  el.textContent = msg;
}
function hideStatus() {
  const el = $("status");
  el.classList.add("hidden");
  el.textContent = "";
}

// ----- load everything from the repo -----
async function loadRepo() {
  const paths = await GH.listTree();
  const sessFiles = paths.map(p => { const m = SESS_RE.exec(p); return m && { date: m[1], path: p }; }).filter(Boolean);
  const want = [P_BODY, P_EDU, P_TRAINING, P_COURSE, P_TICKS, Today.path, Review.path, ...sessFiles.map(f => f.path)];
  const got = await Promise.all(want.map(p => GH.getFile(p)));
  const byPath = {};
  want.forEach((p, i) => { if (got[i]) byPath[p] = got[i].text; });

  try { TICKS = JSON.parse(byPath[P_TICKS] || "{}"); } catch (e) { TICKS = {}; }

  const texts = {
    body: byPath[P_BODY] || "",
    edu: byPath[P_EDU] || "",
    training: byPath[P_TRAINING] || "",
    course: Learn.checklist(byPath[P_COURSE], TICKS),
    sessions: sessFiles.map(f => ({ date: f.date, text: byPath[f.path] || "" })),
  };
  STATE = Parser.buildState(texts, TICKS);
  Review.load(got[want.indexOf(Review.path)]);
  Today.load(got[want.indexOf(Today.path)]);
  if (HIDE_NON_DS) STATE.subjects = STATE.subjects.filter(s => isDs(s.name));
}

// ----- mutation wrapper: commit -> reload -> re-render -----
async function withBusy(fn) {
  if (BUSY) return;
  BUSY = true;
  status("Saving…", "warn");
  try {
    await fn();
    await loadRepo();
    status("Saved ✓", "ok");
    setTimeout(() => { if ($("status").classList.contains("ok")) hideStatus(); }, 2000);
    renderAll();
  } catch (e) {
    status(e.message, "err");
  } finally {
    BUSY = false;
  }
}

// ----- repo mutations (1:1 ports of the Flask endpoints) -----
async function commitBody(mutate, message) {
  const cur = await GH.getFile(P_BODY);
  const b = Parser.parseBody(cur ? cur.text : "");
  mutate(b);
  await GH.putFile(P_BODY, Parser.renderBody(b), message);
}

async function addWeight(w) {
  const day = Parser.isoDate(new Date());
  await commitBody((b) => {
    const e = b.weights.find(x => x.date === day);
    if (e) e.weight = w;
    else b.weights.push({ date: day, weight: w });
    b.weights.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  }, "Log weight " + day);
}

async function addSession(s, message) {
  const path = sessPath(s.date);
  const cur = await GH.getFile(path);
  let text = cur ? cur.text : Parser.sessionHeader(s.date);
  if (text && !text.endsWith("\n")) text += "\n";
  await GH.putFile(path, text + Parser.sessionRow(s), message, cur);
}

async function deleteSession(gi) {
  const s = STATE.sessions[gi];
  if (!s) throw new Error("Session not found");
  const path = sessPath(s.date);
  const cur = await GH.getFile(path);
  if (!cur) throw new Error("Session file missing: " + path);
  const [next, removed] = Parser.delSessionRow(cur.text, s);
  if (!removed) throw new Error("Session row not found in " + path);
  await GH.putFile(path, next, "Delete study session " + s.date);
}

async function toggleTick(key) {
  const cur = await GH.getFile(P_TICKS);
  let ticks = {};
  if (cur) { try { ticks = JSON.parse(cur.text || "{}"); } catch (e) { ticks = {}; } }
  if (ticks[key]) delete ticks[key];
  else ticks[key] = true;
  await GH.putFile(P_TICKS, JSON.stringify(ticks, null, 1) + "\n", "Course tick: " + key.slice(0, 60));
}

async function logCourseMinutes(minutes) {
  // port of POST /api/course/log — end = now, start = now - minutes, note "DS course"
  const end = new Date();
  const start = new Date(end.getTime() - minutes * 60000);
  const hhmm = (d) => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  await addSession({
    date: Parser.isoDate(end), start: hhmm(start), end: hhmm(end),
    subject: DS_SUBJECT, minutes, note: "DS course",
  }, "Log course study " + minutes + " min");
}

async function addSubject(name) {
  const cur = await GH.getFile(P_EDU);
  const subs = Parser.parseEducation(cur ? cur.text : "");
  if (!subs.some(s => s.name.toLowerCase() === name.toLowerCase())) {
    subs.push({ name, weekly_target_hours: null, deadline: null });
    await GH.putFile(P_EDU, Parser.renderEducation(subs), "Add subject " + name);
  }
}

async function deleteSubject(name) {
  const cur = await GH.getFile(P_EDU);
  if (!cur) return;
  const subs = Parser.parseEducation(cur.text).filter(s => s.name !== name);
  await GH.putFile(P_EDU, Parser.renderEducation(subs), "Delete subject " + name);
}

// ===== Tabs =====
function bindTabs() {
  document.querySelectorAll("button[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("button[data-tab]").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      btn.classList.add("active");
      $("tab-" + btn.dataset.tab).classList.add("active");
      window.scrollTo(0,0);
    });
  });
}

// ===== Dashboard =====
function renderDashboard() {
  const course = STATE.course;
  $("issue").textContent = course.current_week ? "Week " + String(course.current_week).padStart(2, "0") + " / 20" : "Study plan";
  $("d-streak").textContent = course.streak + (course.streak === 1 ? " day" : " days");
  const act = new Set(STATE.sessions.filter(s => isDs(s.subject)).map(s => s.date));
  let best = 0, run = 0, prev = null;
  for (const d of [...act].sort()) {
    run = (prev && Parser.isoDate(Parser.addDays(Parser.parseISO(prev), 1)) === d) ? run + 1 : 1;
    if (run > best) best = run;
    prev = d;
  }
  $("d-best").textContent = "Best: " + best + (best === 1 ? " day" : " days");
  const bars = $("weekly-bars");
  if (!STATE.subjects.length) bars.innerHTML = '<div class="empty">No subjects yet</div>';
  else bars.innerHTML = STATE.subjects.map(s => {
    const h = STATE.weekly_hours[s.name] || 0;
    const t = s.weekly_target_hours || 1;
    const pct = Math.min(100, Math.round(h / t * 100));
    return `<div class="bar-row" aria-label="${esc(s.name)}"><strong class="metric">${h} h</strong> <span>of ${t} h</span>` +
      `<div class="bar-track"><div class="bar-fill${pct < 60 ? " warn" : ""}" style="width:${pct}%"></div></div>` +
      `</div>`;
  }).join("");

  Chart.heatmap($("heatmap"), STATE.study_by_day || {}, 12);

  const dl = STATE.subjects.filter(s => s.deadline);
  $("due").hidden = !dl.length;
  $("deadlines").innerHTML = dl.length ? dl.map(s => {
    const days = Math.ceil((new Date(s.deadline) - new Date(STATE.today)) / 864e5);
    return `<div class="dl-row"><span>${esc(s.name)}</span><span class="${days < 14 ? "warn" : ""}">${days >= 0 ? days + " days left" : Math.abs(days) + " days overdue"}</span></div>`;
  }).join("") : '<div class="empty">No deadlines set</div>';
}

// ===== Study tab + timer =====
let TIMER = null; // {subject, startedAt} persisted in localStorage
let tickHandle = null;

function saveTimer() {
  if (TIMER) localStorage.setItem("timer", JSON.stringify(TIMER));
  else localStorage.removeItem("timer");
}

function fmtDur(ms) {
  const s = Math.floor(ms / 1000);
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor(s % 3600 / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h + ":" + m + ":" + ss;
}

function fillSubjectSelect() {
  const sel = $("timer-subject");
  const cur = sel.value;
  sel.innerHTML = STATE.subjects.map(s => `<option>${esc(s.name)}</option>`).join("") || '<option value="">No subjects</option>';
  if ([...sel.options].some(o => o.value === cur)) sel.value = cur;
}

function startTimer(task) {
  if (TIMER || !STATE) return;
  TIMER = {
    subject: task ? DS_SUBJECT : $("timer-subject").value || DS_SUBJECT,
    startedAt: Date.now(), pausedMs:0, taskId:task?.id, book:Focus.resolve(task),
    title:task?.title, skill:task?.skill||"", kind:task?.kind||"", planned:task?.minutes, note:""
  };
  $("timer-message").textContent = "";
  $("timer-skill").value = TIMER.skill;
  $("timer-kind").value = TIMER.kind;
  $("timer-note").value = "";
  saveTimer(); renderTimer(); Today.render();
}

function elapsed(t, now) {
  return Math.max(0, (t.pausedAt || now) - t.startedAt - (t.pausedMs || 0));
}

function renderTimer() {
  Focus.refresh(TIMER);
  const bar = $("timer-bar");
  const duration = fmtDur(TIMER ? elapsed(TIMER,Date.now()) : 0);
  bar.classList.toggle("hidden",!TIMER);
  $("timer-display").textContent = duration;
  $("timer-start").classList.toggle("hidden",!!TIMER);
  $("timer-stop").classList.toggle("hidden",!TIMER);
  $("timer-pause").hidden = $("timer-note").hidden = !TIMER;
  $("timer-subject").disabled = !!TIMER;
  $("session-tags").hidden = !TIMER;
  $("focus-title").textContent = TIMER?.title ? TIMER.title + " · " + TIMER.planned + " min planned" : "";
  if (TIMER) {
    bar.querySelector("span").textContent = (TIMER.pausedAt ? "Paused" : TIMER.title || TIMER.subject) + " · " + duration;
    $("timer-pause").textContent = TIMER.pausedAt ? "Resume" : "Pause";
    if (!tickHandle) tickHandle = setInterval(renderTimer,1000);
  } else {
    clearInterval(tickHandle); tickHandle = null;
  }
}

function bindTimer() {
  $("timer-skill").value = TIMER?.skill||"";
  $("timer-kind").value = TIMER?.kind||"";
  $("timer-note").value = TIMER?.note || "";
  $("timer-note").oninput = e => { if (TIMER) { TIMER.note = e.target.value; saveTimer(); } };
  $("timer-start").onclick = () => startTimer();
  $("timer-pause").onclick = () => {
    if (!TIMER) return;
    if (TIMER.pausedAt) {
      TIMER.pausedMs = (TIMER.pausedMs || 0) + Date.now() - TIMER.pausedAt;
      delete TIMER.pausedAt;
    } else TIMER.pausedAt = Date.now();
    saveTimer(); renderTimer();
  };
  $("timer-stop").onclick = async () => {
    const t = TIMER;
    if (!t || BUSY) return;
    t.pausedAt ||= Date.now();
    saveTimer(); renderTimer();
    const start = new Date(t.startedAt), end = new Date(t.pausedAt);
    const hhmm = d => String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
    const day = Parser.isoDate(start);
    const minutes = Math.max(1,Math.round(elapsed(t,t.pausedAt)/60000));
    const note = [progressMath.tag(t.skill,t.kind),t.title,t.note].filter(Boolean).join(" — ").replaceAll("|"," / ").replace(/[\r\n]+/g," ");
    $("timer-stop").disabled = $("timer-pause").disabled = $("timer-note").disabled = true;
    $("timer-message").textContent = "Saving session…";
    try {
      await withBusy(async () => {
        await addSession({date:day,start:hhmm(start),end:hhmm(end),subject:t.subject || DS_SUBJECT,minutes,note},"Log study session " + day);
        TIMER = null; saveTimer(); renderTimer(); Today.render();
        $("timer-message").textContent = minutes + " min saved" + (t.title ? ". Check it off in Today when you finish." : ".");
      });
      if (!TIMER && t.taskId && $("tab-study").classList.contains("active") && !t.taskId.startsWith("exercise/")) {
        document.querySelector('[data-tab="dashboard"]').click();
        status(minutes + " min saved. Check off the task when finished.", "ok");
        setTimeout(() => { if ($("status").classList.contains("ok")) hideStatus(); },3500);
      }
      if (TIMER) $("timer-message").textContent = "Session not saved. Your timer is paused. Try saving again.";
    } finally {
      $("timer-stop").disabled = $("timer-pause").disabled = $("timer-note").disabled = false;
    }
  };
}
function renderStudy() {
  fillSubjectSelect();
  const list = $("sessions-list");
  // _i keeps the ORIGINAL index so delete still targets the right row in the repo
  const recent = STATE.sessions.map((s, i) => ({ ...s, _i: i }))
    .filter(s => !HIDE_NON_DS || isDs(s.subject)).slice(-15).reverse();
  list.innerHTML = recent.map(s =>
    `<li class="sess-item"><span class="muted">${s.date}</span><span class="session-label">${esc(s.subject)}<small>${esc(s.note)}</small></span>` +
    `<b>${s.minutes} min</b><button class="del" title="Delete session" data-del-sess="${s._i}">✕</button></li>`).join("") || '<div class="empty">No sessions yet — start the timer!</div>';
  list.querySelectorAll("[data-del-sess]").forEach(b => {
    b.addEventListener("click", () => {
      if (!confirm("Delete this study session?")) return;
      withBusy(() => deleteSession(+b.dataset.delSess));
    });
  });
}

// ===== Course tab =====
function renderCourse() {
  Learn.sync(STATE.course.current_week);
  Academy.catalog();
  const c = STATE.course;
  $("c-donut").innerHTML = Chart.donut(c.total ? c.done / c.total * 100 : 0, 84);
  $("c-tasks").textContent = c.done + "/" + c.total;
  $("c-week").textContent = c.current_week ? "Week " + c.current_week
    : (c.total && c.done === c.total ? "Done!" : "-");
  $("c-streak").textContent = c.streak || 0;

  const t = c.weekly_target || 40;
  const h = c.hours_this_week || 0;
  const pct = Math.min(100, Math.round(h / t * 100));
  $("c-hours").innerHTML =
    `<div class="bar-row"><div class="bar-lbl"><span>Study logged this week</span><span class="bar-val">${h} / ${t} h</span></div>` +
    `<div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;

  // weekly course hours sparkline (last 8 weeks)
  const hist = c.weekly_hours_hist || {};
  const labels = [], values = [];
  const tp = STATE.today.split("-").map(Number);
  const now = new Date(tp[0], tp[1] - 1, tp[2]);
  const lastMon = new Date(now); lastMon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  for (let i = 7; i >= 0; i--) {
    const m = new Date(lastMon); m.setDate(lastMon.getDate() - i * 7);
    const key = Parser.isoDate(m);
    labels.push(key.slice(5));
    values.push(hist[key] || 0);
  }
  Chart.spark($("c-spark"), values, labels, { target: t });

  $("course-phases").innerHTML = c.groups.map((g, gi) => {
    const gdone = g.tasks.filter(x => x.done).length;
    const gpct = g.tasks.length ? Math.round(gdone / g.tasks.length * 100) : 0;
    const isNow = g.week != null && g.week === c.current_week;
    const label = (g.week != null && !/^week/i.test(g.title)) ? "Week " + g.week + " — " + g.title : g.title;
    return `<div class="card" style="text-align:left;padding:14px;margin-bottom:10px;` +
      (isNow ? "border-color:var(--accent);" : "") + `">` +
      `<h3 style="font-size:1rem;font-weight:650;">${esc(label)}` +
      (isNow ? ' <span class="badge">NOW</span>' : "") +
      ` <span class="muted" style="font-weight:400;">${gdone}/${g.tasks.length}</span></h3>` +
      `<div class="bar-track" style="margin:8px 0 10px;"><div class="bar-fill" style="width:${gpct}%"></div></div>` +
      `<ul class="list">` + g.tasks.map((task, ti) =>
        `<li class="ms-item"><label><input type="checkbox" data-g="${gi}" data-t="${ti}" ${task.done ? "checked" : ""}>` +
        `<span class="${task.done ? "done" : ""}">${esc(task.text)}</span></label></li>`).join("") +
      `</ul></div>`;
  }).join("") || '<div class="empty">course/progress.md not found — run the PC sync script first</div>';

  $("course-phases").querySelectorAll(".card").forEach((card,i)=>{
    const link=Learn.trackLink(c.groups[i].week);
    if(link)card.querySelector("ul").before(link);
  });
  $("course-phases").querySelectorAll("input[type=checkbox]").forEach(cb => {
    cb.addEventListener("change", () => {
      const task = c.groups[+cb.dataset.g].tasks[+cb.dataset.t];
      withBusy(() => toggleTick(task.key));
    });
  });
}

function bindLogButtons() {
  document.querySelectorAll("[data-log]").forEach(btn => {
    btn.addEventListener("click", () => withBusy(() => logCourseMinutes(+btn.dataset.log)));
  });
}

// ===== Settings overlay =====
function openOverlay() { $("overlay").classList.remove("hidden"); }
function closeOverlay() { $("overlay").classList.add("hidden"); }

function renderSettings() {
  $("subjects-list").innerHTML = STATE.subjects.map(s =>
    `<li class="subj-item"><span>${esc(s.name)}</span>` +
    `<span class="muted">${s.weekly_target_hours || 0} h/wk${s.deadline ? " · due " + s.deadline : ""}</span>` +
    `<button class="del" data-del-subj="${esc(s.name)}">✕</button></li>`).join("") || '<div class="empty">No subjects yet</div>';
  $("subjects-list").querySelectorAll("[data-del-subj]").forEach(b => {
    b.addEventListener("click", () => withBusy(() => deleteSubject(b.dataset.delSubj)));
  });
}

function bindSettings() {
  $("btn-settings").addEventListener("click", openOverlay);
  $("overlay-close").addEventListener("click", closeOverlay);
  $("overlay").addEventListener("click", (e) => { if (e.target === $("overlay")) closeOverlay(); });

  $("btn-refresh").addEventListener("click", () => {
    if (!GH.hasToken()) { status("Add your GitHub token in Settings", "warn"); openOverlay(); return; }
    status("Loading…", "warn");
    loadRepo().then(() => { hideStatus(); renderAll(); }).catch(e => status(e.message, "err"));
  });

  $("pat-save").addEventListener("click", async () => {
    const v = $("pat-input").value.trim();
    if (!v) { status("Paste a token first", "err"); return; }
    GH.setToken(v);
    $("pat-input").value = "";
    status("Testing…", "warn");
    try {
      await loadRepo();
      status("Connected ✓", "ok");
      setTimeout(hideStatus, 2500);
      renderAll();
    } catch (e) {
      status(e.message, "err");
    }
  });

  $("pat-test").addEventListener("click", async () => {
    if (!GH.hasToken()) { status("No token saved", "err"); return; }
    status("Testing…", "warn");
    try {
      await loadRepo();
      status("Connected ✓", "ok");
      setTimeout(hideStatus, 2500);
      renderAll();
    } catch (e) {
      status(e.message, "err");
    }
  });

  $("pat-clear").addEventListener("click", () => {
    GH.clearToken();
    $("course-tracker").hidden=true;
    Review.load(null,false);
    if ($("tab-progress").classList.contains("active")) Progress.render();
    status("Token removed from this device", "warn");
  });

  $("subj-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("subj-input").value.trim();
    if (!name) return;
    $("subj-input").value = "";
    withBusy(() => addSubject(name));
  });
}

// ===== Render everything =====
function renderAll() {
  if (!STATE) return;
  $("guest-start")?.remove();
  renderDashboard();
  Today.render();
  renderStudy();
  renderCourse();
  renderSettings();
  if ($("tab-progress").classList.contains("active")) Progress.render();
}

// ===== Theme (Deep Focus default, Paper Light via header toggle) =====
function applyTheme(light) {
  document.documentElement.classList.toggle("theme-light", light);
  $("btn-theme").textContent = light ? "☾" : "☀︎";
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = light ? "#f7f4ee" : "#101110";
  try { localStorage.setItem("goalsTheme", light ? "light" : "dark"); } catch (e) {}
}
function bindTheme() {
  let light = false;
  try { light = localStorage.getItem("goalsTheme") === "light"; } catch (e) {}
  applyTheme(light);
  $("btn-theme").addEventListener("click", () => applyTheme(!document.documentElement.classList.contains("theme-light")));
}

// ===== Init =====
try { TIMER = JSON.parse(localStorage.getItem("timer")); } catch (e) { TIMER = null; }
bindTheme();
bindTabs();
$("open-study").addEventListener("click", () => document.querySelector('[data-tab="study"]').click());
Today.bind();
Review.bind();
Progress.bind();
Academy.bind();
Learn.bind();
if(["#career","#portfolio","#progress"].includes(location.hash)) document.querySelector('[data-tab="progress"]').click();
if(location.hash==="#review") document.querySelector('[data-tab="review"]').click();
bindTimer();
bindLogButtons();
bindSettings();
renderTimer();

if (!GH.hasToken() && !["#review","#progress","#career","#portfolio","#learn"].includes(location.hash)) {
  status("Tap ⚙️ — add your GitHub token", "warn");
  openOverlay();
} else if (GH.hasToken()) {
  status("Loading…", "warn");
  loadRepo().then(() => { hideStatus(); renderAll(); })
    .catch(e => { console.error("APP ERROR:", e); status(e.message, "err"); });
}
