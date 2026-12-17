"use strict";

const Academy=(()=>{
  const local=typeof Notebooks!=="undefined" && Practice.local;
  const models=Object.values(topicAtlas);
  const links=curriculum.weeks.map((w,i)=>w.tasks.map((t,j)=>({text:t,week:i+1,index:j}))).flat();
  const dayTopics=[
    ["week-01","lab-git","python-muscle-memory"],["week-02","lab-broadcasting","lab-pipeline-mastery"],
    ["week-03","lab-analysis-traps","lab-probability-statistics"],
    ["lab-from-scratch","week-04","lab-week-4-5-fundamentals"],
    ["week-05","lab-whiteboard-derivations","lab-calculus"],
    ["lab-trees","lab-training-loop","week-06"],["week-07","lab-week-6-7-pytorch-cnns","lab-trees"],
    ["week-08","lab-week-8-13-modern-dl","lab-theory-metrics"],
    ["week-09","lab-recurrence","lab-causal"],["lab-forecasting","week-10","lab-behavioral-process"],
    ["week-11","lab-transformer","lab-recommender-systems"],
    ["week-12","week-12","week-12"],["week-13","week-13","week-13"],
    ["week-14","lab-spark","lab-pipelines-orchestration"],["lab-docker-serving","lab-ml-system-design","week-15"],
    ["week-16","lab-ml-system-design","week-16"],["week-17","lab-pipeline-mastery","week-17"],
    ["week-18","lab-mlops-cloud","lab-behavioral-process"],["lab-sql","lab-behavioral-process","week-19"],
    ["week-20","lab-behavioral-process","lab-sql"]
  ];
  const current=()=>STATE?.course.current_week || (STATE?.course.total?20:1);
  function match(t){
    if(!t || t.book)return null;
    const link=links.find(item=>item.text===t.title);
    return link?dayTopics[link.week-1][link.index]:null;
  }
  const paths={
Progress:'M4 20v-6m5 6V5m6 15V9m5 11V3',
logo:'M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11',
Today:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
Courses:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15',
Repetition:'M5 8h15q2 0 2 2v10H5zM2 16V4h15M10 14l2 2 5-5',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7h.01',
arrow:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',go:'M4 12h16m-7-7 7 7-7 7',out:'M6 18 18 6M6 6h12v12',
tick:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
0:'M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0',
1:'M5 4h14l-8 8 8 8H5',
2:'M3 3v18h18M6 16l13-11M8 9h.4M13 14h.4M18 10h.4M15 5h.4',
3:'M7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M15 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 7l4 4m3-1 4-4M7 17l4-4m3 1 4 4',
4:'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',5:'M8 6l-6 6 6 6m8-12 6 6-6 6',
6:'M3 5h18v14H3zM7 9l3 3-3 3m6 0h4',7:'M2 5h8l2 3h10v12H2z',
download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',play:'M6 3l14 9-14 9z'};
  const colors=["#8acabd","#ecc77e","#ff764e","#bf9cff","#7bb8f9","#efbf69","#95cdbc","#eee","#97c8dd"];
  function node(tag,cls="",text=""){
    const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
  }
  function button(label,fn,cls="quiet"){
    const b=node("button",cls,label);b.type="button";b.onclick=fn;return b;
  }
  function tile(index,done=false){
    const box=node("span","topic-tile");
    box.style.setProperty("--ink",done?"var(--green)":colors[index]);
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
    const path=document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d",paths[done?"tick":index]||paths[0]);svg.append(path);box.append(svg);
    return box;
  }
  const read=()=>Review.snapshot().data?.lessons||{};
  function history(){return Object.fromEntries(models.map(m=>[m.id,Learning.get(m.id,"opened")]));}
  function remember(id){Learning.put(id,"opened",Date.now());}
  const tab=name=>document.querySelector('[data-tab="'+name+'"]').click();
  function top(){document.querySelector("main").scrollTop=0;window.scrollTo(0,0);}
  function resource(r){
    const a=node("a","topic-link",(r.type==="Watch"?"▷ Watch":"Read")+" · "+r.author+" · "+r.label.split(" · ")[0]+" ↗");
    a.href=r.url;a.rel="noopener noreferrer";a.target="_blank";return a;
  }
  function download(id){
    const a=node("a","topic-file","Download .ipynb ↓");
    a.download=id+".ipynb";a.href="books/"+id+".ipynb";return a;
  }
  function mark(id,after){
    const done=!!read()[id];
    const b=button(done?"Mark unfinished":"Complete lesson ✓",async()=>{
      b.disabled=true;
      const ok=await Review.save(data=>{
        data.lessons??={};
        if(done)delete data.lessons[id];else data.lessons[id]=Parser.isoDate(new Date());
      });
      if(!ok){b.disabled=false;status($("review-error").textContent||"Busy. Retry shortly.","err");return;}
      if(after)after();else b.replaceWith(mark(id));
    },done?"quiet":"primary");
    return b;
  }
  function topicRow(m,origin="course"){
    const row=node("div","topic-row");
    const text=button(m.title,()=>open(m.id,origin),"topic-name");
    text.append(node("small","",[m.track,Learning.line(m.id)].filter(Boolean).join(" · ")));
    row.append(tile(m.icon,read()[m.id]),text);
    if(local)row.append(Notebooks.control(m.id,".ipynb ↗"));
    else row.append(button("Read →",()=>open(m.id,origin)));
    return row;
  }
  const group=(n)=>models.filter(m=>m.week===n).sort((a,b)=>a.icon-b.icon);
  let expanded=new Set(),filter="",previousWeek;
  function catalog(){
    const n=current(),root=$("catalog");
    if(previousWeek!==n){expanded=new Set([n]);previousWeek=n;}
    root.replaceChildren();
    const head=node("div","catalog-head");
    head.append(node("h2","page-title","Courses"));
    const select=node("select");
    select.setAttribute("aria-label","Learning track");
    select.add(new Option("All tracks",""));
    for(const label of new Set(models.map(m=>m.track)))select.add(new Option(label,label));
    select.value=filter;
    select.onchange=()=>{filter=select.value;catalog();};
    head.append(select);
    root.append(head,node("p","fine","20 weeks · Week "+String(n).padStart(2,"0")));
    curriculum.weeks.forEach((week,i)=>{
      const topics=group(i+1).filter(m=>!filter||m.track===filter);
      if(!topics.length)return;
      const section=node("details","topic-week");
      section.open=!!filter||expanded.has(i+1);
      section.ontoggle=()=>{if(!filter && section.isConnected){if(section.open)expanded.add(i+1);else expanded.delete(i+1);}};
      const s=node("summary");
      s.append(node("small","","Week "+String(i+1).padStart(2,"0")),node("span","",week.topic),node("b","","›"));
      section.append(s);
      for(const m of topics)section.append(topicRow(m));
      if(!filter){
        const more=node("details","topic-more");
        more.append(node("summary","","Weekly reading, videos & assignments"));
        for(const r of week.links)more.append(resource(r));
        more.append(button("Full lesson →",()=>Learn.openWeek(i+1,"read")),button("Algorithms →",()=>Learn.openWeek(i+1,"dsa")));
        const checklist=STATE?.course.groups.find(g=>g.week===i+1);
        for(const t of checklist?.tasks||[]){
          const label=node("label","weekly-task"),box=node("input");
          box.type="checkbox";box.checked=t.done;
          box.onchange=async()=>{if(BUSY){box.checked=t.done;return;}
            box.disabled=true;await withBusy(()=>toggleTick(t.key));
            if(box.isConnected){box.checked=t.done;box.disabled=false;}};
          label.append(box,document.createTextNode(t.text));more.append(label);
        }
        section.append(more);
      }
      root.append(section);
    });
  }
  function show(view){
    for(const id of ["catalog","lesson","reader","course-extras"])$(id).hidden=id!==view && !(id==="course-extras" && view==="catalog");
    $("chapter-back").hidden=view!=="reader";
  }
  function chapter(){show("reader");top();}
  function open(id,origin="course"){
    const m=topicAtlas[id],g=guidedReading[id];if(!m||!g)return;
    remember(id);
    tab("course");show("lesson");
    const root=$("lesson");
    const back=()=>{tab(origin);top();};
    root.replaceChildren(button("← "+({progress:"Progress",course:"Courses",review:"Repetition",dashboard:"Today"}[origin]||"Courses"),back),
      node("div","topic-kicker",m.track+" · Week "+m.week),node("h2","page-title",m.title));
    if(local)root.append(Notebooks.control(id));
    root.append(resource(m.resource));
    if(m.video)root.append(resource(m.video));
    const guide=node("article","lesson-text");
    guide.append(node("h3","",g.title),node("p","",g.theory));
    if(g.formula){
      const math=node("div","focus-math");
      for(const eq of g.formula.split(/,?\s*\\qquad\s*/)){
        const part=node("div");katex.render(eq,part,{displayMode:true,trust:false});math.append(part);
      }
      guide.append(math);
    }
    guide.append(node("h3","","Worked example"),node("pre","",g.example),node("p","",g.trace),
      node("h3","","Try it yourself"),node("p","",g.prompt),node("pre","",g.setup),node("p","","Predict the output before you run this call."),node("pre","",g.predict),node("p","",g.question));
    const answer=node("details","topic-more");
    answer.append(node("summary","","Show solution"),node("pre","",g.solution),node("p","","Expected result · "+g.expected),node("p","",g.explanation));
    guide.append(answer);
    supplement(id,guide);
    if(!local)guide.append(download(id));
    const actions=node("div","lesson-actions");
    actions.append(mark(id,back));
    if(STATE&&!TIMER)actions.append(button("Start timer",()=>{
      startTimer({id:"lesson/"+id,book:id,title:m.title,minutes:45});$("open-study").click();
    }));
    root.append(guide,actions);top();
  }
  function supplement(id,guide){
    const x=companionLabs[id];
    const d=node("details","topic-more lesson-text");
    d.append(node("summary","","Practice · second problem"),node("p","",x.lesson),node("p","",x.prompt),node("pre","",x.setup));
    for(const [label,text] of [["Hint",x.hint],["Solution",x.solution]]){
      const step=node("details","topic-more");
      step.append(node("summary","",label),node(label==="Hint"?"p":"pre","",text));d.append(step);
    }
    d.append(node("h3","","Challenge"),node("p","",x.project));
    const quiz=node("section","concept-check"),result=node("p");
    result.role="status";
    const show=()=>{
      const state=Learning.get(id,"concept");
      result.textContent=state==="correct"?"Correct. "+x.lesson:state==="retry"?"Try a small example and answer again.":"";
    };
    quiz.append(node("h3","","Concept check"),node("p","",x.claim));
    for(const option of [true,false]){
      quiz.append(button(option?"True":"False",()=>{
        const ok=option===x.correct;
        if(!ok)flag(id);
        Learning.put(id,"concept",ok?"correct":"retry");
        show();
      }));
    }
    show();quiz.append(result);d.append(quiz);
    guide.append(d);
    Learning.panel(id,guide);
  }
  function session(id){
    const m=topicAtlas[id];
    if(!m)return;
    remember(id);
    const host=$("book-action");
    if(!local)host.append(download(id));
    host.append(resource(m.resource));
    if(m.video)host.append(resource(m.video));
    supplement(id,$("reading"));
    const footer=node("div","lesson-actions");
    footer.append(mark(id));
    $("reading").append(footer);
  }
  function flagged(){return Object.fromEntries(models.map(m=>[m.id,Learning.get(m.id,"weak")]));}
  function flag(id,failed=true){Learning.put(id,"weak",failed?Date.now():0);}
  function errorCards(data){
    const errors=flagged();
    return models.filter(m=>errors[m.id]||data.states["guide/"+m.id]?.reps).map(m=>{
      const g=guidedReading[m.id];
      const last=Date.parse(data.states["guide/"+m.id]?.last_review)||0;
      return {id:"guide/"+m.id,retry:errors[m.id]>last,week:m.week,topic:m.title,q:g.question,a:g.explanation,why:g.trace};
    });
  }
  function concepts(host){
    const weak=flagged(),seen=history();
    const items=models.filter(m=>m.week<=current()||weak[m.id]||read()[m.id]||seen[m.id]);
    items.sort((a,b)=>(weak[b.id]||0)-(weak[a.id]||0)||b.week-a.week);
    for(const m of items){
      const d=node("details","topic-more");
      d.append(node("summary","",(weak[m.id]?"Retry · ":"")+m.title),node("p","",guidedReading[m.id].theory),
        button("Open lesson →",()=>open(m.id,"review")));
      host.append(d);
    }
  }
  function analytics(body,data,sessions){
    body.className="simple-stats";body.replaceChildren();
    const now=new Date(),start=Parser.weekStart(now);
    const days=Array.from({length:7},(_,i)=>Parser.isoDate(Parser.addDays(start,i)));
    const times=days.map(d=>sessions.filter(s=>s.date===d&&isDs(s.subject)).reduce((n,s)=>n+Number(s.minutes),0));
    const hrs=m=>Number((m/60).toFixed(1))+" h";
    const chart=node("section","time-chart"),bars=node("div","time-bars");
    const total=node("h3","",hrs(times.reduce((a,b)=>a+b,0)));
    total.append(node("small",""," of 40 h"));
    chart.append(node("div","topic-kicker","This week"),total);
    times.forEach((m,i)=>{
      const cell=node("div",days[i]===Parser.isoDate(now)?"present":"");
      const bar=node("i");
      bar.style.height=Math.max(4,m*124/Math.max(60,...times))+"px";
      cell.append(node("span","",m?(m<60?m+"m":hrs(m)):""),bar,node("small","",["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]));bars.append(cell);
    });
    chart.append(bars);body.append(chart);
    const topics=group(current());
    for(const [name,value] of [["Week "+current()+" lessons",topics.filter(m=>read()[m.id]).length+" / "+topics.length],
      ["Flashcard reviews this week",(data.ratings||[]).filter(r=>days.includes(r.date)).length]]){
      const line=node("div","topic-row",name);line.append(node("strong","",value));body.append(line);
    }
  }
  function notebooks(body){
    body.className="book-progress";body.replaceChildren();
    const seen=history(),active=models.filter(m=>seen[m.id]&&!read()[m.id]).sort((a,b)=>seen[b.id]-seen[a.id]);
    const finished=models.filter(m=>read()[m.id]);
    if(!active.length)active.push(...group(current()).filter(m=>!read()[m.id]).slice(0,1));
    body.append(node("h3","","Continue learning"));
    for(const m of active)body.append(topicRow(m,"progress"));
    const done=node("details","topic-more");done.open=finished.length<=5;
    done.append(node("summary","","Completed ("+finished.length+")"));
    for(const m of finished)done.append(topicRow(m,"progress"));
    body.append(done,button("Browse courses →",()=>tab("course")));

  }
  function bind(){
    if(!GH.hasToken()){
      $("issue").textContent="Your learning plan";
      $("plan-date").textContent="Sign in to sync your tasks";
      const guest=node("div","lesson-actions");
      guest.id="guest-start";guest.append(button("Browse courses →",()=>tab("course"),"primary"),button("Sign in",openOverlay));
      $("planner").after(guest);
    }
    document.querySelector('[data-tab="course"]').addEventListener("click",()=>{show("catalog");catalog();});
    $("chapter-back").onclick=()=>tab("course");
    $("timer-bar").onclick=()=>$("open-study").click();
    $("timer-bar").tabIndex=0;
    $("timer-bar").onkeydown=e=>{if(e.key==="Enter")$("open-study").click();};
    $("lesson-back").onclick=()=>tab("dashboard");
    if(local)$("drills").onclick=()=>tab("practice");
    catalog();show("catalog");
  }
  return {bind,match,session,concepts,analytics,notebooks,catalog,chapter,open,flag,errorCards,remember,tile};
})();
