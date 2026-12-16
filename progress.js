"use strict";

const Progress = (() => {
  const {skills,calculate,sum,parse}=progressMath;
  const levels=["Unexplored","Learning","Practiced","Demonstrated","Interview-ready"];
  const kinds={theory:"Theory",practice:"Practice",project:"Project work"};
  let selected=skills[0], span=8, view=location.hash==="#career"?"career":location.hash==="#portfolio"?"portfolio":"tree", dirty=false, busy=false;
  const today=()=>Parser.isoDate(new Date());
  const snapshot=()=>Review.snapshot();
  const sessions=()=>snapshot().remote ? (STATE?.sessions||[]) : (snapshot().data.localSessions||[]);
  const rating=s=>snapshot().data.skills?.[s.id]||{level:0,note:""};
  const time=m=>m==null?"—":m<60?Math.round(m)+" min":Number((m/60).toFixed(1))+" h";
  const date=d=>Parser.parseISO(d).toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  const node=(name,cls,value)=>{
    const el=document.createElement(name);
    if(cls)el.className=cls;
    if(value!==undefined)el.textContent=value;
    return el;
  };
  function action(label,fn,cls="quiet"){
    const b=node("button",cls,label);
    b.type="button";b.onclick=fn;
    return b;
  }
  function metric(label,value){
    const box=node("div","measure");
    box.append(node("span","",label),node("strong","",value));
    return box;
  }
  function tabs(){
    const host=$("progress-tools");
    host.replaceChildren();
    for(const [key,label] of [["tree","Skill tree"],["stats","Analytics"],["portfolio","Portfolio"],["career","Career"]]){
      const btn=action(label,()=>{if(canLeave()){view=key;render();}});
      btn.setAttribute("aria-pressed",String(key===view));host.append(btn);
    }
    if(view==="stats"){
      const period=node("select");
      period.setAttribute("aria-label","Time range");period.id="report-period";
      for(const n of [4,8,12])period.add(new Option(n+" weeks",n,false,n===span));
      period.onchange=()=>{span=Number(period.value);analytics();};
      host.append(period);
    }
  }
  function canLeave(){
    if(view==="portfolio"&&!Portfolio.canLeave())return false;
    if(busy)return false;
    if(dirty&&!confirm("Discard unsaved skill changes?"))return false;
    dirty=false;
    return true;
  }
  function tree(){
    const body=$("progress-body");
    body.className="skill-layout";
    const list=node("div","skill-tree");
    const detail=node("section","skill-detail");detail.id="skill-detail";
    const open=Array.from(body.querySelectorAll("details[open]"),d=>d.dataset.branch);
    for(const branch of skillTree){
      const group=node("details");
      group.dataset.branch=branch.name;
      group.open=branch.items.includes(selected)||open.includes(branch.name);
      const summary=node("summary","",branch.name);
      summary.append(node("small","",branch.items.filter(s=>rating(s).level>=3).length+" / "+branch.items.length));
      group.append(summary);
      for(const s of branch.items){
        const btn=action(s.label,()=>{
          if(!canLeave())return;
          selected=s;
          tree();
          if(innerWidth<721) $("skill-detail").scrollIntoView({block:"start"});
        },"leaf");
        btn.dataset.skill=s.id;
        btn.setAttribute("aria-pressed",String(s===selected));
        const level=rating(s).level;
        const dots=node("span","level-dots");
        dots.setAttribute("aria-label",levels[level]);
        dots.title=levels[level];
        for(let i=0;i<4;i++)dots.append(node("i",i<level?"on":""));
        btn.append(dots);group.append(btn);
      }
      list.append(group);
    }
    list.append(node("p","fine","Branch totals count skills rated Demonstrated or higher."));
    body.replaceChildren(list,detail);
    const s=selected,{data,remote}=snapshot(),record=rating(s);
    const related=(remote?STATE?.course.groups||[]:[]).filter(g=>s.weeks.includes(g.week))
      .flatMap(g=>g.tasks.filter(t=>!s.match||s.match.test(t.text)));
    const studied=sessions().filter(r=>isDs(r.subject)&&parse(r).id===s.id);
    const reviews=s.cards.filter(id=>data.states[id]?.reps).length;
    detail.append(node("div","eyeline",(s.weeks.length===1?"Week ":"Weeks ")+(s.id==="dsa"?"1–20":s.weeks.join(", "))),
      node("h3","",s.label),node("p","skill-goal",s.goal));
    const facts=node("div","measures");
    facts.append(metric("Tagged study",time(sum(studied))),metric("Course tasks",related.length ?
      related.filter(t=>t.done).length+" / "+related.length:"—"),
      metric("Cards tried",s.cards.length?reviews+" / "+s.cards.length:"—"));
    detail.append(facts);
    if(related.length){
      const tasks=node("details","related");
      tasks.append(node("summary","","Related course tasks"));
      for(const t of related)tasks.append(node("p","",(t.done?"✓ ":"○ ")+t.text));
      detail.append(tasks);
    }
    const form=node("form","skill-form");
    const label=node("label","","My level");
    const level=node("select");level.id="skill-level";
    levels.forEach((v,i)=>level.add(new Option(v,i,false,i===record.level)));
    label.append(level);
    const evidence=node("label","","Evidence or next step");
    const note=node("textarea");note.id="skill-note";note.rows=2;note.maxLength=800;
    note.placeholder="What can you do without a hint?";note.value=record.note;
    evidence.append(note);
    const save=node("button","primary","Save assessment");
    const msg=node("span","fine",record.date?"Updated "+date(record.date):"");
    msg.setAttribute("role","status");
    form.append(label,evidence,save,msg);
    form.oninput=()=>{dirty=true;msg.textContent="Unsaved";};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(busy)return;
      busy=true;save.disabled=note.disabled=level.disabled=true;
      const change={level:Number(level.value),note:note.value.trim(),date:today()};
      const ok=await Review.save(next=>{next.skills??={};next.skills[s.id]=change;});
      busy=false;save.disabled=note.disabled=level.disabled=false;
      if(ok){dirty=false;tree();$("skill-detail").querySelector("[role=status]").textContent="Saved";}
      else msg.textContent=$("review-error").textContent||"Busy. Try saving again.";
    };
    detail.append(form);
    const shortcuts=node("div","skill-links");
    if(remote&&STATE&&!TIMER)shortcuts.append(action("Start study timer",()=>{
      startTimer({title:s.label,skill:s.id,minutes:45});$("open-study").click();
    }));
    if(typeof Practice!=="undefined"&&Practice.local)shortcuts.append(action("Week "+s.weeks[0]+" exercises",()=>{
      const filter=$("exercise-week");
      filter.value=String(s.weeks[0]);$("exercise-topic").value=["dsa","sql"].includes(s.id)?s.id:"";$("exercise-search").value="";$("exercise-started").checked=false;
      $("exercise-filter").value="";
      document.querySelector('[data-tab="practice"]').click();
    }));
    detail.append(shortcuts);
  }

  function breakdown(title,rows,labels,prop){
    const box=node("section","breakdown");box.append(node("h3","",title));
    const total=sum(rows);
    if(!total){box.append(node("p","fine","No sessions in this period."));return box;}
    const buckets=new Map();
    for(const r of rows)buckets.set(r[prop],(buckets.get(r[prop])||0)+r.minutes);
    for(const [id,m] of [...buckets].sort((a,b)=>b[1]-a[1])){
      const row=node("div","break-row");
      const bar=node("progress");bar.max=total;bar.value=m;
      const label=labels[id]||"Unclassified";
      bar.setAttribute("aria-label",label);
      row.append(node("span","",label),node("span","",time(m)+" · "+Math.round(m/total*100)+"%"),bar);
      box.append(row);
    }
    return box;
  }
  function analytics(){
    const {data,remote}=snapshot(),end=today();
    const m=calculate(sessions(),end,span);
    const body=$("progress-body");body.className="study-report";body.replaceChildren();
    const wk=m.weeks.at(-1),facts=node("div","measures");
    facts.append(metric("This week",time(wk.minutes)+" / 40 h"),metric("Session average",time(m.average)),
      metric("Weekly pace",time(m.pace)));
    body.append(facts);
    const plot=node("section","pace");
    plot.append(node("h3","","Weekly study hours"),node("p","fine","Weeks start on Monday. The dashed line marks 40 hours."));
    const bars=node("div","week-bars");
    const peak=Math.max(2700,...m.weeks.map(w=>w.minutes));
    bars.style.setProperty("--target",2400/peak*100+"%");
    const caption=node("p","week-caption");
    for(const w of m.weeks){
      const b=action("",()=>{
        bars.querySelectorAll("button").forEach(btn=>btn.setAttribute("aria-pressed",String(btn===b)));
        caption.textContent=date(w.begin)+" to "+date(w===wk?end:Parser.isoDate(Parser.addDays(Parser.parseISO(w.end),-1)))+
          "   ·   "+time(w.minutes)+" logged   ·   "+Math.round(w.minutes/24)+"% of target";
      },"week-column");
      const h=node("i");h.style.height=100*w.minutes/peak+"%";
      const number=node("span","",Number((w.minutes/60).toFixed(1)));
      h.append(number);b.append(h,node("small","",date(w.begin)));
      b.setAttribute("aria-label",date(w.begin)+", "+time(w.minutes));
      bars.append(b);
      if(w===wk)b.click();
    }
    plot.append(bars,caption);
    body.append(plot);
    const forecast=node("section","forecast");
    const finish=m.finish?Parser.parseISO(m.finish).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
    forecast.append(node("h3","",!m.remaining?"800 hours reached":finish?"800 hours by "+finish:"800-hour forecast"),
      node("p","fine",time(m.total)+" logged across all dates. "+(m.remaining===0?"Review your course checkpoints separately.":finish?
        "Estimate based on the last "+m.sample+" full weeks, including weeks without sessions. This projects hours only.":
        "A forecast needs two full weeks of history and a positive recent pace.")));
    body.append(forecast,Career.milestones(data,m.total));
    const grid=node("div","report-grid");
    grid.append(breakdown("Study type",m.rows,kinds,"kind"),breakdown("Time by skill",m.rows,Object.fromEntries(skills.map(s=>[s.id,s.label])),"id"));
    body.append(grid);
    const inRange=r=>r.date>=m.first&&r.date<=end;
    const scores=data.scores.filter(inRange);
    const count= scores.reduce((n,r)=>n+r.total,0),correct=scores.reduce((n,r)=>n+r.correct,0);
    const repeats=(data.ratings||[]).filter(r=>inRange(r)&&r.repeat);
    const passed=repeats.filter(r=>r.grade>1).length;
    const local=JSON.parse(localStorage.getItem("goals.matrix.history")||"[]").filter(inRange);
    if(typeof Attempts!=="undefined"){
      for(const row of Attempts.history().filter(inRange)){
        if(row.details)local.push({passed:row.result==="passed"});
      }
    }
    const done=local.filter(r=>r.passed).length;
    const perf=node("div","measures");
    const ratio=(n,total)=>total?Math.round(100*n/total)+"% ("+n+"/"+total+")":"—";
    perf.append(metric("Quiz answers correct",ratio(correct,count)),metric("Repeat recall",ratio(passed,repeats.length)),
      metric("Test runs passed",ratio(done,local.length)));
    body.append(node("h3","","Practice outcomes"),perf,node("p","fine","Recall counts repeat ratings of Hard, Good or Easy since tracking began. Test runs cover this browser only. A dash means no observations."));
    if(!remote){
      body.append(node("p","fine","Local sessions stay in this browser. Sign in through Settings to see synced data."));
      const log=node("details","related");
      log.append(node("summary","","Local sessions"));
      sessions().forEach((raw,i)=>{
        if(!inRange(raw))return;
        const r=parse(raw),entry=node("div","local-entry");
        entry.append(node("span","",date(r.date)+" · "+(skills.find(s=>s.id===r.id)?.label||"Unclassified")+" · "+time(r.minutes)),
          action("Remove",async()=>{
            if(!confirm("Remove this local session?"))return;
            if(await Review.save(next=>next.localSessions.splice(i,1)))analytics();
          }));
        log.append(entry);
      });
      body.append(log);
    }
  }

  function render(){
    const {data,remote}=snapshot();
    if(!data){$("progress-body").textContent="Waiting for your review data.";return;}
    $("progress-source").textContent=remote?"Private synced data":"This browser";
    $("log-study").hidden=remote||view==="portfolio"||view==="career";
    tabs();
    if(view==="tree")tree();else if(view==="stats")analytics();else if(view==="career")Career.render();else Portfolio.render();
  }
  function bind(){
    const tab=document.querySelector('[data-tab="progress"]');
    tab.onclick=()=>{if(!dirty&&!busy&&!Portfolio.hasDraft())render();};
    for(const id of ["timer-skill","log-skill"]){
      const sel=$(id);
      for(const s of skills)sel.add(new Option(s.label,s.id));
    }
    for(const id of ["timer-kind","log-kind"]){
      for(const [key,label] of Object.entries(kinds))$(id).add(new Option(label,key));
    }
    for(const prop of ["skill","kind"]){
      const field=$("timer-"+prop);
      field.onchange=()=>{if(TIMER){TIMER[prop]=field.value;saveTimer();}};
    }
    $("log-study").onclick=()=>{
      if(!canLeave())return;
      $("log-day").value=$("log-day").max=today();
      $("local-message").textContent="";
      $("local-study").showModal();
    };
    $("log-cancel").onclick=()=>$("local-study").close();
    $("log-form").onsubmit=async e=>{
      e.preventDefault();
      if(snapshot().remote)return;
      const row={subject:DS_SUBJECT,date:$("log-day").value,minutes:Number($("log-min").value),
        note:progressMath.tag($("log-skill").value,$("log-kind").value)};
      if(await Review.save(next=>{next.localSessions??=[];next.localSessions.push(row);})){
        $("local-study").close();view="stats";render();
      }else $("local-message").textContent="Could not save this session.";
    };
  }
  return {bind,render};
})();
