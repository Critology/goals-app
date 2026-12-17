"use strict";

const Learn = (() => {
  const {weeks, progress} = curriculum;
  const key = "goals.reader.v1";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  let index = Number.isInteger(saved.week) && weeks[saved.week] ? saved.week : 0;
  let mode = "read";
  let root, previous = [];
  const node = (tag, cls, value) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (value != null) n.textContent = value;
    return n;
  };
  function button(label, fn, cls="") {
    const b = node("button", cls, label);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(saved)); }
    catch { root.querySelector(".reader-note").textContent="Storage unavailable. Progress lasts until reload."; }
  }
  // Only supersede the original shipped plan. Never replace a custom checklist on disk or in GitHub.
  function checklist(text, ticks) {
    previous = [];
    if (!text || text.replaceAll("\r\n","\n").trim()===curriculum.previousProgress.trim()) return progress;
    if (!text.includes("Week 1 — Math I + Environment Setup") ||
        !text.includes("Week 20 — Job Hunt Engine (continued) + Offer Prep")) return text;
    const active = new Set(Parser.parseCourse(progress,{}).flatMap(g=>g.tasks.map(t=>t.key)));
    previous = Parser.parseCourse(text,ticks).flatMap(g=>g.tasks).filter(t=>t.done&&!active.has(t.key));
    return progress;
  }
  function go(i) {
    Academy.chapter();
    index = i;
    saved.week = i;
    draw();
    save();
    root.scrollIntoView({block:"start"});
  }
  function resource(r) {
    const link=node("a","reader-link");
    link.href=r.url;
    link.target="_blank";
    link.rel="noopener noreferrer";
    link.append(node("span","reader-tag",r.type+"  ·  "+r.author+" ↗"),node("strong","",r.label));
    return link;
  }
  function library() {
    const box=node("details","reader-library");
    box.append(node("summary","","Browse all "+weeks.flatMap(w=>w.links).length+" resources"));
    const search=node("input",""), type=node("select",""), list=node("div","reader-results");
    search.type="search";
    search.placeholder="Topic or author";
    search.setAttribute("aria-label","Find resources");
    type.setAttribute("aria-label","Resource format");
    for(const [label,value] of [["All formats",""],["Videos","Watch"],["Readings","Read"]])type.add(new Option(label,value));
    function filter(){
      list.replaceChildren();
      weeks.forEach((week,i)=>{
        const matches=week.links.filter(r=>(!type.value||r.type===type.value)&&
          [week.topic,week.title,r.author,r.label].join(" ").toLowerCase().includes(search.value.toLowerCase().trim()));
        if(!matches.length)return;
        list.append(button("Week "+(i+1)+" · "+week.topic+" →",()=>{mode="read";go(i);},"reader-topic"));
        for(const r of matches) list.append(resource(r));
      });
      if(!list.children.length)list.append(node("p","reader-hint","No matches. Try another topic or format."));
    }
    const tools=node("div","reader-tools");
    tools.append(search,type);
    box.append(tools,list);
    box.ontoggle=()=>{if(box.open)filter();};
    search.oninput=type.onchange=filter;
    return box;
  }
  function diagram(c) {
    const fig=node("figure","reader-figure layout-"+c.layout);
    fig.append(node("strong","",c.figure));
    for(const [i,[label,value]] of c.rows.entries()){
      const row=node("div","reader-stage");
      row.append(node("span","",label));
      if(c.layout==="mask"){
        const cells=node("div","reader-mask");
        for(const v of value.trim().split(/\s+/)){
          const cell=node("span",v==="✓"?"visible-key":"",v);
          cells.append(cell);
        }
        row.append(cells);
      }else row.append(node("b","",value));
      if(c.layout==="bars"){
        const bar=node("div","reader-bar");
        bar.style.width=c.percent[i]+"%";
        row.append(bar);
      }
      fig.append(row);
    }
    fig.append(node("figcaption","reader-hint",c.caption));
    return fig;
  }
  function assessment(items){
    const quiz=node("section","reader-question");
    let current=0,score=0;
    function ask(){
      const item=items[current];
      const heading=node("h3","","Self-check · "+(current+1)+" of "+items.length);
      heading.tabIndex=-1;
      const feedback=node("div","reader-feedback");
      feedback.setAttribute("aria-live","polite");
      feedback.tabIndex=-1;
      quiz.replaceChildren(heading,node("p","",item.q));
      const choices=[...item.options];
      for(let i=choices.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [choices[i],choices[j]]=[choices[j],choices[i]];
      }
      for(const choice of choices){
        const b=button(choice,()=>{
          const correct=choice===item.options[0];
          if(!correct)Academy.flag((mode==="dsa"?"dsa-":"week-")+String(index+1).padStart(2,"0"));
          if(correct)score++;
          for(const opt of quiz.querySelectorAll("button")){
            opt.disabled=true;
            if(opt.textContent===item.options[0]){
              opt.classList.add("right");
              opt.prepend("✓ ");
            }else if(opt===b)opt.prepend("× ");
          }
          const end=current===items.length-1;
          feedback.append(node("strong","",correct?"Correct":"Review the reasoning"),node("p","",item.a));
          if(end)feedback.append(node("strong","",score+" of "+items.length+" correct this round"));
          const next=button(end?"Try again":"Next question →",()=>{
            current=end?0:current+1;
            if(end)score=0;
            ask();
          },"reader-mark");
          feedback.append(next);
          feedback.focus({preventScroll:true});
          feedback.scrollIntoView({block:"nearest"});
        },"reader-choice");
        quiz.append(b);
      }
      quiz.append(feedback);
      if(quiz.isConnected){
        heading.focus({preventScroll:true});
        quiz.scrollIntoView({block:"start"});
      }
    }
    ask();
    return quiz;
  }
  function chapter(main,side,w){
    const c=w.chapter, figure=diagram(c), quiz=assessment([...c.checks,w]);
    const example=node("h3","",c.example);
    const jumps=node("div","reader-jumps");
    for(const [label,target] of [["Diagram",figure],["Example",example],["Self-check",quiz],["Watch & read",side]]){
      target.tabIndex=-1;
      jumps.append(button(label,()=>{
        target.focus({preventScroll:true});
        target.scrollIntoView({block:"start"});
      }));
    }
    const steps=node("ol","reader-steps");
    for(const line of c.steps)steps.append(node("li","",line));
    main.append(jumps,node("h3","",c.heading),node("p","",c.intro),node("p","",c.detail),figure,
      node("div","reader-tag","Worked example"),example,node("p","",c.method),node("p","",c.setup),
      steps,node("p","",c.takeaway),quiz);
  }
  function openPractice(n,topic=""){
    document.querySelector('[data-tab="practice"]').click();
    $("exercise-topic").value=topic;
    $("exercise-search").value="";
    $("exercise-started").checked=false;
    $("exercise-filter").selectedIndex=0;
    $("exercise-week").value=String(n);
    $("exercise-week").dispatchEvent(new Event("input",{bubbles:true}));
  }
  function draw() {
    const w=weeks[index], n=index+1;
    root.replaceChildren();
    const nav=node("div","reader-nav");
    const back=button("‹",()=>go(index-1)), next=button("›",()=>go(index+1));
    back.disabled=index===0;
    next.disabled=n===weeks.length;
    back.setAttribute("aria-label","Previous week");
    next.setAttribute("aria-label","Next week");
    const select=node("select","reader-week");
    select.setAttribute("aria-label","Lesson week");
    weeks.forEach((v,i)=>select.add(new Option("W"+String(i+1).padStart(2,"0")+"  ·  "+v.topic,i,false,i===index)));
    select.onchange=()=>go(+select.value);
    nav.append(back,select,next);
    const modes=node("div","reader-modes");
    for(const [id,label] of [["read","On the go"],["dsa","DSA"],["desk","At your desk"]]){
      const b=button(label,()=>{mode=id;draw();});
      b.setAttribute("aria-pressed",mode===id);
      modes.append(b);
    }
    const header=node("div","reader-head");
    header.append(nav,modes);
    const grid=node("div","reader-grid"), main=node("article","reader-main"), side=node("aside","reader-side");
    grid.append(main,side);
    const note=node("p","reader-note");
    root.append(header,library(),grid,note);
    if(mode==="read"){
      main.append(node("div","reader-tag","Week "+n+"   ·   "+w.topic),node("h2","",w.title),node("p","",w.idea));
      chapter(main,side,w);
      side.append(node("h3","","Watch & read"),node("p","reader-hint","Pick one section. Pause and explain it aloud."));
      for(const r of w.links)side.append(resource(r));
      const mark=button("",()=>{
        saved["done"+index]=!saved["done"+index];
        update();
        save();
      },"reader-mark");
      function update(){
        const checked=!!saved["done"+index];
        mark.textContent=checked?"✓  Lesson read":"Mark lesson read";
        mark.setAttribute("aria-pressed",checked);
        note.textContent=weeks.filter((_,i)=>saved["done"+i]).length+" / 20 read on this device. Reading and course tasks are tracked separately.";
      }
      update();
      side.append(mark);
    }else if(mode==="dsa"){
      const d=w.dsa;
      main.append(node("div","reader-tag","Week "+n+" · Data structures & algorithms"),
        node("h2","",d.topic),node("p","","Trace this example in your head, then choose an answer."),
        assessment([{...d,a:d.why}]));
      side.append(node("h3","","Desk practice · "+(n<19?"5":"2½")+" h"),
        node("p","reader-hint","Start with the first problem. Explain time and space costs. Retry misses after 48 hours."));
      const problems=node("ol","");
      for(const problem of d.problems)problems.append(node("li","",problem));
      side.append(problems);
      if(typeof Practice!=="undefined"&&Practice.local)side.append(
        button("Open "+d.problems.length+" DSA "+(d.problems.length===1?"problem":"problems"),()=>openPractice(n,"dsa"),"reader-mark"));
      note.textContent="Your weekly coding block includes retries. "+(n<19?"SQL returns in Weeks 19–20.":"Use the remaining 2½ hours for the SQL refresher under At your desk.");
    }else{
      main.append(node("div","reader-tag","Week "+n+" / 20   ·   Build"),node("h2","",w.topic));
      const list=node("ol","");
      for(const t of w.tasks.slice(0,2))list.append(node("li","",t));
      main.append(list,button("DSA · "+w.dsa.topic+" →",()=>{mode="dsa";draw();},"reader-choice reader-track"));
      if(w.sql.length){
        main.append(node("h3","","SQL refresher · 2½ h"));
        for(const drill of w.sql)main.append(node("p","",drill));
        if(typeof Practice!=="undefined"&&Practice.local)
          main.append(button("Open SQL refresher",()=>openPractice(n,"sql"),"reader-choice reader-track"));
      }
      side.append(node("h3","","Can you explain it?"),node("p","",w.tasks[2]),node("p","reader-hint","Repeat on a different example after 48 hours. Review the concept in Repetition."));
      if(typeof Practice!=="undefined"&&Practice.local){
        side.append(button("Open week "+n+" practice",()=>openPractice(n),"reader-mark"));
      }
      note.textContent="40 hours including phone time • 6 h lessons, 18 h builds, "+(n<19?"5 h DSA":"2½ h DSA + 2½ h SQL")+", 4 h review, 3 h career, 4 h catch-up.";
    }
  }
  function sync(week) {
    document.getElementById("course-tracker").hidden=false;
    const archive=document.getElementById("course-archive");
    archive.replaceChildren();
    archive.hidden=!previous.length;
    if(previous.length){
      archive.append(node("summary","",previous.length+" completed tasks from the previous plan"));
      for(const t of previous)archive.append(node("p","",t.text));
    }
    if(saved.week==null && weeks[week-1] && index!==week-1){
      index=week-1;
      draw();
    }
  }
  function bind(){
    root=document.getElementById("reader");
    draw();
    const open=()=>{
      document.getElementById("overlay").classList.add("hidden");
      document.querySelector('[data-tab="course"]').click();
    };
    document.getElementById("open-reader").onclick=()=>{open();if(!GH.hasToken())hideStatus();};
    if(location.hash==="#learn")open();
    window.addEventListener("hashchange",()=>{if(location.hash==="#learn")open();});
  }
  function trackLink(week) {
    const w=weeks[week-1];
    if(!w)return null;
    return button("DSA · "+w.dsa.topic+" · "+(week<19?"5":"2½")+" h →",()=>{
      mode="dsa";
      go(week-1);
    },"reader-choice reader-track");
  }
  function openWeek(week,section) {
    document.querySelector('[data-tab="course"]').click();
    mode=section;
    go(week-1);
  }
  return {bind,checklist,sync,trackLink,openWeek,diagram};
})();
