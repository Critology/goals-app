"use strict";

// A daily block is a practice session, not a course completion tick.
const Today = (() => {
  const path = "daily-plan.json";
  let plan, revision, editing, date, reflectionDirty = false;
  const makeId = () => Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  const day = () => Parser.isoDate(new Date());
  const fmt = d => Parser.parseISO(d).toLocaleDateString("en-GB", { day:"numeric", month:"short" });
  const duration = m => [m >= 60 ? Math.floor(m / 60) + " h" : "", m % 60 ? (m % 60) + " min" : ""].filter(Boolean).join(" ") || "0 min";

  function load(file) {
    const data = file ? JSON.parse(file.text) : { tasks:[], reflections:{} };
    if (!Array.isArray(data.tasks) || !data.reflections) throw Error("Cannot read daily plan");
    revision = file || null;
    plan = data;
    prepare();
  }

  function prepare() {
    date = day();
    if (plan.prepared === date) return;
    // Unfinished blocks stay visible unless deliberately moved to a future day.
    const active = plan.tasks.filter(t => t.date === date || (!t.done && t.date < date));
    const week = STATE.course.groups.find(g => g.week && g.week === STATE.course.current_week);
    for (const task of week?.tasks || []) {
      if (active.length >= 3) break;
      if (task.done || plan.tasks.some(t => t.key === task.key && (!t.done || t.date === date))) continue;
      // Re-create the same link on refresh, even before the first plan edit.
      const block = {id:date + "/" + week.week + "/" + task.key, title:task.text, key:task.key, date, minutes:45, done:false};
      active.push(block);
      plan.tasks.push(block);
    }
    plan.prepared = date;
  }

  function render() {
    if (!plan) return;
    $("planner").hidden = false;
    $("plan-date").textContent = Parser.parseISO(date).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
    const list = plan.tasks.filter(t => t.date === date || (!t.done && t.date < date));
    const future = plan.tasks.filter(t => t.date > date).sort((a,b) => a.date.localeCompare(b.date));
    const done = list.filter(t => t.done);
    const pending = list.filter(t => !t.done);
    const active = pending.findIndex(t => t.id === TIMER?.taskId);
    if (active > 0) pending.unshift(...pending.splice(active,1));
    const count = done.length;
    const week = STATE.course.current_week;
    $("day-lesson").hidden = $("day-dsa").hidden = !week;
    $("day-lesson").textContent = "Week " + week + " lesson";
    $("day-lesson").onclick = () => Learn.openWeek(week,"read");
    $("day-dsa").onclick = () => Learn.openWeek(week,"dsa");
    const logged = STATE.sessions.filter(s => s.date === date && isDs(s.subject)).reduce((n,s) => n+s.minutes,0);
    const minutes = pending.reduce((n,t) => n+t.minutes,0);
    $("plan-count").textContent = count + " of " + list.length + " done";
    $("plan-progress").max = list.length || 1;
    $("plan-progress").value = count;
    $("plan-time").textContent = duration(minutes) + " left · " + duration(logged) + " logged";
    $("queue-title").textContent = active >= 0 ? "In progress" : pending.length ? "Up next" : count ? "All done for today" : "Plan your day";
    $("tasks").replaceChildren(...pending.map(t => row(t,false)));
    $("completed").hidden = !count;
    $("completed-count").textContent = "Completed (" + count + ")";
    $("done-tasks").replaceChildren(...done.map(t => row(t,false)));
    $("upcoming").hidden = !future.length;
    $("future-tasks").replaceChildren(...future.map(t => row(t,true)));
    if (!reflectionDirty) $("reflect-text").value = plan.reflections[date] || "";
  }

  function row(t, future) {
    const item = document.createElement("li");
    const running = TIMER?.taskId === t.id;
    item.className = "block" + (t.done ? " finished" : "");
    if (!future) {
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = t.done;
      check.setAttribute("aria-label","Complete daily task " + t.title);
      check.onchange = async () => {
        check.disabled = true;
        const saved = await update(p => {
          const task = p.tasks.find(x => x.id === t.id);
          task.done = !t.done;
          task.date = date;
        });
        if (!saved) check.checked = t.done;
        check.disabled = false;
      };
      item.append(check);
    }
    const edit = document.createElement("button");
    edit.className = "block-title";
    edit.title = "Edit or reschedule";
    edit.textContent = t.title;
    const meta = document.createElement("small");
    meta.textContent = [future ? fmt(t.date) : t.date < date ? "From " + fmt(t.date) : "", duration(t.minutes)].filter(Boolean).join(" · ");
    edit.append(meta);
    edit.onclick = () => open(t);
    item.append(edit);
    if (!t.done && !future) {
      const start = document.createElement("button");
      start.className = "quiet run";
      start.textContent = running ? "View timer" : "Start";
      start.disabled = !!TIMER && !running;
      start.onclick = () => {
        if (!TIMER) startTimer(t);
        $("open-study").click();
      };
      if (typeof Notebooks!=="undefined" && Practice.local) {
        const id=running && TIMER.book || Focus.resolve(t);
        if(id)item.append(Notebooks.control(id,"Open in VS Code"));
      }
      item.append(start);
    }
    const more = document.createElement("button");
    more.className = "quiet more";
    more.setAttribute("aria-label","Edit or reschedule " + t.title);
    more.textContent = "•••";
    more.onclick = () => open(t);
    item.append(more);
    return item;
  }

  async function update(change) {
    if (BUSY) { status("Still saving. Try again shortly.", "warn"); return false; }
    BUSY = true;
    const next = structuredClone(plan);
    try {
      change(next);
      status("Saving…","warn");
      const text = JSON.stringify(next,null,2);
      const result = await GH.putFile(path,text,"Update study plan",revision);
      revision = {text,sha:result?.content?.sha};
      plan = next;
      render();
      status("Saved","ok");
      setTimeout(() => { if ($("status").classList.contains("ok")) hideStatus(); },1800);
      return true;
    } catch (e) {
      const msg = "Plan not saved. " + e.message;
      $("editor-error").textContent = msg;
      status(msg,"err");
      return false;
    } finally { BUSY = false; }
  }

  function open(t) {
    editing = t?.id;
    $("editor-heading").textContent = t ? "Edit task" : "Add task";
    $("editor-error").textContent = "";
    $("task-name").value = t?.title || "";
    $("task-book").value = t?.book || "";
    $("task-minutes").value = t?.minutes || 45;
    $("task-day").min = date;
    $("task-day").value = t?.date > date ? t.date : date;
    $("remove-task").hidden = !t;
    $("prioritize").hidden = !!t?.done;
    $("prioritize").setAttribute("aria-pressed","false");
    $("task-editor").showModal();
  }

  function bind() {
    const dialog = $("task-editor");
    Focus.populate($("task-book"));
    $("new-task").onclick = () => open();
    $("cancel-task").onclick = () => dialog.close();
    $("move-tomorrow").onclick = () => { $("task-day").value = Parser.isoDate(Parser.addDays(new Date(),1)); };
    $("prioritize").onclick = e => {
      const button = e.currentTarget;
      button.setAttribute("aria-pressed",button.getAttribute("aria-pressed") !== "true");
    };
    $("remove-task").onclick = async () => {
      if (!confirm("Remove this task from your daily plan? Logged sessions will stay.")) return;
      if (await update(p => {p.tasks = p.tasks.filter(t => t.id !== editing);})) dialog.close();
    };
    $("task-form").onsubmit = async e => {
      e.preventDefault();
      const title = $("task-name").value.trim();
      if (!title) { $("editor-error").textContent = "Enter a task name."; return; }
      const fields = {title, book:$("task-book").value || undefined, minutes:Number($("task-minutes").value), date:$("task-day").value};
      if (await update(p => {
        const old = p.tasks.find(t => t.id === editing);
        if (old) Object.assign(old,fields,{done:old.done && fields.date === date});
        else p.tasks.push({...fields, id:makeId(), done:false});
        if ($("prioritize").getAttribute("aria-pressed") === "true") {
          const index = old ? p.tasks.indexOf(old) : p.tasks.length-1;
          p.tasks.unshift(...p.tasks.splice(index,1));
        }
      })) dialog.close();
    };
    $("reflect-text").oninput = () => { reflectionDirty = true; };
    $("reflect-form").onsubmit = async e => {
      e.preventDefault();
      const value = $("reflect-text").value;
      if (await update(p => {p.reflections[date] = value;})) {
        reflectionDirty = $("reflect-text").value !== value;
        if (!reflectionDirty) $("reflection").open = false;
      }
    };
    function rollover() {
      if (!plan || day() === date || BUSY || dialog.open || reflectionDirty) return;
      prepare();
      render();
    }
    window.addEventListener("focus",rollover);
    setInterval(rollover,30000);
  }
  return {path,load,render,bind};
})();
