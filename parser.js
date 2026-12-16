// ===== Parsers — 1:1 port of vault_io.py (same regexes, same shapes) =====
const Parser = (() => {
  const COURSE_SUBJECT = "Data Science Course";
  const COURSE_WEEKLY_TARGET = 40; // h/week per ds-course plan.md (~800 h / 20 weeks)

  const SESSION_ROW = /^\|\s*(\d{1,2}:\d{2})\s*\|\s*(\d{1,2}:\d{2})\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|\s*([^|]*?)\s*\|$/;
  const H3 = /^###\s+(.+)$/;
  const H2 = /^##\s+(.+)$/;
  const CHECKBOX = /^- \[( |x|X)\]\s+(.+)$/;
  const TRAIN_DAY = /^## (.+?)\s*[—–-]\s*(.+)$/;

  const DEFAULT_TRAINING = [
    { day: "Monday", focus: "Dumbbell Full Body", exercises: ["Goblet Squat — 3×10", "Dumbbell Bench Press — 3×10", "One-Arm DB Row — 3×10 / arm", "Romanian Deadlift (DB) — 3×10", "Standing Shoulder Press — 3×10"] },
    { day: "Tuesday", focus: "Back", exercises: ["Pull-Ups (or Lat Pulldown) — 3×8", "Barbell Row — 3×10", "Seated Cable Row — 3×12", "Face Pulls — 3×15", "Hyperextensions — 3×15"] },
    { day: "Wednesday", focus: "Legs", exercises: ["Back Squat — 4×8", "Walking Lunges — 3×12 / leg", "Leg Press — 3×12", "Leg Curls — 3×12", "Calf Raises — 4×15"] },
    { day: "Thursday", focus: "Arms", exercises: ["Barbell Curl — 3×10", "Skull Crushers — 3×10", "Hammer Curl — 3×12", "Tricep Dips — 3×10", "Incline DB Curl — 3×12"] },
    { day: "Friday", focus: "Dumbbell Upper Focus", exercises: ["Incline DB Press — 3×10", "DB Rows — 3×10", "Lateral Raises — 3×15", "Rear Delt Flyes — 3×15", "Shrugs — 3×12"] },
    { day: "Saturday", focus: "Legs & Core (light)", exercises: ["Goblet Squat — 3×12", "Glute Bridges — 3×15", "Plank — 3×45 s", "Hanging Leg Raises — 3×10"] },
    { day: "Sunday", focus: "Rest", exercises: [] },
  ];

  // ----- date helpers (local-time, matching Python date semantics) -----
  const pad2 = (n) => String(n).padStart(2, "0");
  function isoDate(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function parseISO(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function weekStart(d) { return addDays(d, -((d.getDay() + 6) % 7)); } // Monday start
  const round2 = (x) => Math.round(x * 100) / 100;
  function fmtNum(v) { return Number.isInteger(v) ? v.toFixed(1) : String(v); } // mirrors Python float repr

  // ----- Body.md -----
  function parseBody(text) {
    text = text || "";
    const weights = [];
    const wRe = /^\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*([\d.]+)\s*\|/gm;
    let m;
    while ((m = wRe.exec(text))) weights.push({ date: m[1], weight: parseFloat(m[2]) });
    weights.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const milestones = [];
    const mRe = /^- \[( |x|X)\]\s*(.+)$/gm;
    while ((m = mRe.exec(text))) milestones.push({ done: m[1].toLowerCase() === "x", name: m[2].trim() });
    const num = (pat) => { const r = new RegExp(pat).exec(text); return r ? parseFloat(r[1]) : null; };
    return {
      start_weight: num("- Start weight:\\s*([\\d.]+)"),
      target_weight: num("- Target weight:\\s*([\\d.]+)"),
      weights, milestones,
    };
  }

  function renderBody(b) {
    const out = ["# Body Composition", "", "## Targets", ""];
    if (b.start_weight != null) out.push("- Start weight: " + fmtNum(b.start_weight) + " kg");
    if (b.target_weight != null) out.push("- Target weight: " + fmtNum(b.target_weight) + " kg");
    out.push("", "## Weight Log", "", "| Date | Weight (kg) |", "|------|-------------|");
    for (const w of b.weights) out.push("| " + w.date + " | " + fmtNum(w.weight) + " |");
    out.push("", "## Muscle Milestones", "");
    for (const m of b.milestones) out.push("- [" + (m.done ? "x" : " ") + "] " + m.name);
    return out.join("\n") + "\n";
  }

  // ----- Education.md -----
  function parseEducation(text) {
    text = text || "";
    const subjects = [];
    const parts = text.split(/^## (.+)$/gm); // [pre, name1, body1, ...]
    for (let i = 1; i < parts.length; i += 2) {
      const body = parts[i + 1] || "";
      const wt = /- Weekly target:\s*([\d.]+)\s*h/.exec(body);
      const dl = /- Deadline:\s*(\d{4}-\d{2}-\d{2})/.exec(body);
      subjects.push({
        name: parts[i].trim(),
        weekly_target_hours: wt ? parseFloat(wt[1]) : null,
        deadline: dl ? dl[1] : null,
      });
    }
    return subjects;
  }

  function renderEducation(subjects) {
    const out = ["# Education Goals", ""];
    for (const s of subjects) {
      out.push("## " + s.name, "");
      if (s.weekly_target_hours != null) out.push("- Weekly target: " + fmtNum(s.weekly_target_hours) + " h");
      if (s.deadline) out.push("- Deadline: " + s.deadline);
      out.push("");
    }
    return out.join("\n") + "\n";
  }

  // ----- Sessions/YYYY-MM-DD.md -----
  function sessionHeader(day) {
    return "# Study Sessions — " + day + "\n\n" +
      "| Start | End | Subject | Minutes | Note |\n" +
      "|-------|-----|---------|---------|------|\n";
  }
  function sessionRow(s) {
    return "| " + s.start + " | " + s.end + " | " + s.subject + " | " + s.minutes + " | " + (s.note || "") + " |\n";
  }

  // sessionFiles: [{date, text}] — parsed per file, sorted by date like os.listdir sorted()
  function parseSessions(sessionFiles) {
    const sessions = [];
    for (const f of (sessionFiles || []).slice().sort((a, b) => a.date < b.date ? -1 : 1)) {
      for (const line of (f.text || "").split(/\r?\n/)) {
        const m = SESSION_ROW.exec(line.trim());
        if (m) sessions.push({
          date: f.date, start: m[1], end: m[2],
          subject: m[3].trim(), minutes: parseInt(m[4], 10), note: m[5],
        });
      }
    }
    return sessions;
  }

  // Remove FIRST row matching s from a session file's text. Returns [newText, removed].
  function delSessionRow(text, s) {
    const out = [];
    let removed = false;
    for (const line of (text || "").split(/\r?\n/)) {
      const m = SESSION_ROW.exec(line.trim());
      if (m && !removed && m[1] === s.start && m[2] === s.end &&
          m[3].trim() === s.subject && parseInt(m[4], 10) === s.minutes && m[5] === s.note) {
        removed = true;
        continue;
      }
      out.push(line);
    }
    if (!removed) return [text, false];
    const joined = out.join("\n") + ((text || "").endsWith("\n") ? "\n" : "");
    return [joined, true];
  }

  // ----- Training.md -----
  function parseTraining(text) {
    text = text || "";
    if (!text.trim()) return DEFAULT_TRAINING.map((d) => ({ day: d.day, focus: d.focus, exercises: d.exercises.slice() }));
    const parts = text.split(TRAIN_DAY); // [pre, day1, focus1, body1, ...]
    const days = [];
    for (let i = 1; i < parts.length; i += 3) {
      const body = parts[i + 2] || "";
      const exercises = [];
      const eRe = /^- (.+)$/gm;
      let m;
      while ((m = eRe.exec(body))) exercises.push(m[1]);
      days.push({
        day: parts[i].trim(), focus: parts[i + 1].trim(),
        exercises: exercises.filter((e) => !e.startsWith("Rest")),
      });
    }
    return days;
  }

  // ----- course/progress.md (ds-course snapshot; read-only source) -----
  function parseCourse(text, ticks) {
    text = text || "";
    if (!text.trim()) return [];
    ticks = ticks || {};
    // Retain the original tick keys only for the bundled plan. Custom lists use their own text.
    const keys = typeof curriculum!=="undefined" && text===curriculum.progress ? curriculum.tickKeys : null;
    const groups = [];
    let phase = null;
    for (const line of text.split(/\r?\n/)) {
      const m3 = H3.exec(line);
      const m2 = H2.exec(line);
      if (m3) {
        const title = m3[1].trim();
        const wm = /^Week\s+(\d+)/.exec(title);
        groups.push({ phase, week: wm ? parseInt(wm[1], 10) : null, title, tasks: [] });
      } else if (m2) {
        const title = m2[1].trim();
        const wm = /^Week\s+(\d+)/.exec(title);
        if (wm) {
          groups.push({ phase: null, week: parseInt(wm[1], 10), title, tasks: [] });
        } else {
          phase = title;
          groups.push({ phase: null, week: null, title, tasks: [] });
        }
      } else {
        const cb = CHECKBOX.exec(line);
        if (cb && groups.length) {
          const taskText = cb[2].trim();
          const key = keys?.[taskText] ?? taskText.replace(/\s+/g, " ").toLowerCase();
          groups[groups.length - 1].tasks.push({
            text: taskText, key,
            done: cb[1].toLowerCase() === "x" || !!ticks[key],
          });
        }
      }
    }
    return groups.filter((g) => g.tasks.length);
  }

  // ----- buildState — port of app.py build_state() -----
  // texts: {body, edu, training, course, sessions:[{date,text}]}; ticks: course_state.json object
  function buildState(texts, ticks) {
    const body = parseBody(texts.body);
    const subjects = parseEducation(texts.edu);
    const sessions = parseSessions(texts.sessions);
    const training = parseTraining(texts.training);
    const today = new Date();
    const todayIso = isoDate(today);

    // make sure the DS-course subject exists so hours can be logged to it
    // (PWA adds it in-memory only; the PC sync keeps the vault copy consistent)
    if (!subjects.some((s) => s.name === COURSE_SUBJECT)) {
      subjects.push({ name: COURSE_SUBJECT, weekly_target_hours: COURSE_WEEKLY_TARGET, deadline: null });
    }

    // streak: consecutive days with any entry, counting back from today/yesterday
    const active = new Set([...body.weights.map((w) => w.date), ...sessions.map((s) => s.date)]);
    let streak = 0;
    let d = active.has(todayIso) ? today : addDays(today, -1);
    while (active.has(isoDate(d))) { streak += 1; d = addDays(d, -1); }

    // weekly hours per subject (current week, Monday start)
    const ws = isoDate(weekStart(today));
    const we = isoDate(addDays(weekStart(today), 7));
    const weeklyHours = {};
    for (const s of sessions) {
      if (ws <= s.date && s.date < we) {
        weeklyHours[s.subject] = round2((weeklyHours[s.subject] || 0) + s.minutes / 60);
      }
    }

    // DS course progress
    const groups = parseCourse(texts.course, ticks);
    const done = groups.reduce((n, g) => n + g.tasks.filter((t) => t.done).length, 0);
    const total = groups.reduce((n, g) => n + g.tasks.length, 0);
    const currentWeek = (groups.find((g) => g.week && g.tasks.some((t) => !t.done)) || {}).week ?? null;
    const courseMinutes = sessions
      .filter((s) => s.subject === COURSE_SUBJECT && ws <= s.date && s.date < we)
      .reduce((n, s) => n + s.minutes, 0);

    // course streak: consecutive days with at least one course session
    const courseDays = new Set(sessions.filter((s) => s.subject === COURSE_SUBJECT).map((s) => s.date));
    let courseStreak = 0;
    let cdate = courseDays.has(todayIso) ? today : addDays(today, -1);
    while (courseDays.has(isoDate(cdate))) { courseStreak += 1; cdate = addDays(cdate, -1); }

    // study minutes per day (heatmap) + course hours per Monday-week (last 8)
    const dailyMinutes = {};
    for (const s of sessions) dailyMinutes[s.date] = (dailyMinutes[s.date] || 0) + s.minutes;
    const wsHist = isoDate(addDays(weekStart(today), -49)); // 7 weeks back
    const courseWeekly = {};
    for (const s of sessions) {
      if (s.subject === COURSE_SUBJECT) {
        const wk = isoDate(weekStart(parseISO(s.date)));
        if (wk >= wsHist) courseWeekly[wk] = round2((courseWeekly[wk] || 0) + s.minutes / 60);
      }
    }

    return {
      today: todayIso, body, subjects, sessions, training,
      streak, weekly_hours: weeklyHours, study_by_day: dailyMinutes,
      course: {
        groups, done, total, current_week: currentWeek,
        hours_this_week: round2(courseMinutes / 60),
        weekly_target: COURSE_WEEKLY_TARGET,
        streak: courseStreak,
        weekly_hours_hist: courseWeekly,
      },
    };
  }

  return { COURSE_SUBJECT, COURSE_WEEKLY_TARGET, isoDate, parseISO, addDays, weekStart,
           parseBody, renderBody, parseEducation, renderEducation,
           parseSessions, sessionHeader, sessionRow, delSessionRow,
           parseTraining, parseCourse, buildState };
})();
