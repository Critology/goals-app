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
    if (!text) return progress;
    if (!text.includes("Week 1 — Math I + Environment Setup") ||
        !text.includes("Week 20 — Job Hunt Engine (continued) + Offer Prep")) return text;
    const active = new Set(Parser.parseCourse(progress,{}).flatMap(g=>g.tasks.map(t=>t.key)));
    previous = Parser.parseCourse(text,ticks).flatMap(g=>g.tasks).filter(t=>t.done&&!active.has(t.key));
    return progress;
  }
  function go(i) {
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
    for(const [id,label] of [["read","On the go"],["desk","At your desk"]]){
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
      main.append(button("Watch & read  ↓  "+w.links.length+" links",()=>side.scrollIntoView({block:"start"}),"reader-jump"));
      const quiz=node("div","reader-question");
      quiz.append(node("h3","","Try it"),node("p","",w.q));
      const feedback=node("div","reader-feedback");
      feedback.setAttribute("aria-live","polite");
      const choices=[...w.options];
      for(let i=choices.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [choices[i],choices[j]]=[choices[j],choices[i]];
      }
      for(const choice of choices){
        const b=button(choice,()=>{
          for(const opt of quiz.querySelectorAll("button")){
            opt.disabled=true;
            if(opt.textContent===w.options[0])opt.classList.add("right");
          }
          feedback.replaceChildren(node("strong","",choice===w.options[0]?"Correct":"Review the reasoning"),node("p","",w.a));
        },"reader-choice");
        quiz.append(b);
      }
      quiz.append(feedback);
      main.append(quiz);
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
    }else{
      main.append(node("div","reader-tag","Week "+n+" / 20   ·   Build"),node("h2","",w.topic));
      const list=node("ol","");
      for(const t of w.tasks.slice(0,2))list.append(node("li","",t));
      main.append(list);
      side.append(node("h3","","Can you explain it?"),node("p","",w.tasks[2]),node("p","reader-hint","Repeat on a different example after 48 hours. Record your evidence in Progress → Skills."));
      if(typeof Practice!=="undefined"&&Practice.local){
        side.append(button("Open week "+n+" practice",()=>{
          document.querySelector('[data-tab="practice"]').click();
          $("exercise-topic").value="";
          $("exercise-search").value="";
          $("exercise-started").checked=false;
          $("exercise-filter").selectedIndex=0;
          $("exercise-week").value=String(n);
          $("exercise-week").dispatchEvent(new Event("input",{bubbles:true}));
        },"reader-mark"));
      }
      note.textContent="40 hours including phone time • 6 h lessons, 18 h builds, 5 h SQL and algorithms, 4 h review, 3 h career, 4 h catch-up.";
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
  return {bind,checklist,sync};
})();
