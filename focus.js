"use strict";

// A timed task can use a different reading without changing its course key.
const Focus = (() => {
  const num=n=>String(n).padStart(2,"0");
  const groups=[
    ["Python",[{id:"python-muscle-memory",title:"Python muscle memory"},...pythonReading]],
    ["Weekly lessons",curriculum.weeks.map((w,i)=>({id:"week-"+num(i+1),title:num(i+1)+" · "+w.topic+" · "+w.title}))],
    ["Algorithms",curriculum.weeks.map((w,i)=>({id:"dsa-"+num(i+1),title:num(i+1)+" · "+w.dsa.topic}))],
    ["Practice",practiceReading]
  ];
  const books=groups.flatMap(([,items])=>items);
  const local=typeof Notebooks!=="undefined" && Practice.local;
  const matches=(s,t)=>s.toLowerCase().includes(t.toLowerCase());
  function resolve(task) {
    if(!task?.id || task.id.startsWith("exercise/"))return "";
    if(books.some(b=>b.id===task.book))return task.book;
    const linked=Academy.match(task);
    if(linked)return linked;
    const text=task.title||"";
    if(matches(text,"python muscle memory"))return "python-muscle-memory";
    const python=pythonReading.filter(p=>matches(text,p.id==="dataclasses"?"dataclass":p.id.slice(0,-1)));
    if(python.length>1)return "python-muscle-memory";
    if(python.length)return python[0].id;
    const week=curriculum.weeks.findIndex(w=>w.tasks.some(t=>
      t===text || (task.key && (curriculum.tickKeys[t]||t.toLowerCase())===task.key)));
    if(week>=0)return "week-"+num(week+1);
    const exact=books.find(b=>b.title.toLowerCase()===text.trim().toLowerCase());
    if(exact)return exact.id;
    const weekNo=Number(text.match(/\bweek\s*(\d+)/i)?.[1]) || STATE?.course?.current_week || 1;
    const current=num(Math.min(20,weekNo));
    if(/\bdsa\b/i.test(text))return "dsa-"+current;
    const topic=practiceReading.find(p=>matches(text,p.title));
    return topic?.id || "week-"+current;
  }
  const mathTerms=new RegExp("("+Object.keys(inlineMath).sort((a,b)=>b.length-a.length)
    .map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","g");
  function add(parent,tag,text="",cls=""){
    const e=document.createElement(tag);
    e.className=cls;
    if(text && ["p","h3","button"].includes(tag)){
      for(const [i,part] of text.split(mathTerms).entries()){
        if(i%2)katex.render(inlineMath[part],add(e,"span"),{trust:false});
        else e.append(part);
      }
    }else e.textContent=text;
    parent.append(e);
    return e;
  }
  function link(parent,text,url){
    const a=add(parent,"a",text+" ↗");
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";
  }
  function choices(q,offset){
    const box=add($("reading"),"section","","focus-check");
    add(box,"h3",q.q);
    const result=document.createElement("p");
    result.setAttribute("role","status");
    const options=q.options.slice();
    options.push(...options.splice(0,offset%options.length));
    for (const value of options){
      const b=add(box,"button",value,"reader-choice");
      b.onclick=()=>{
        b.disabled=true;
        if(value!==q.options[0])Academy.flag($("book-select").value);
        if(value!==q.options[0]){result.textContent="Try again. Check the example above.";return;}
        for(const button of box.querySelectorAll("button"))button.disabled=true;
        b.classList.add("correct");
        result.textContent="Correct. "+(q.a||q.why);
      };
    }
    box.append(result);
  }
  const quick=[
    ["What does [n * 2 for n in [2, 3, 5] if n > 2] produce?",["[6, 10]","[4, 6, 10]","[3, 5]"],"The filter drops 2 before doubling."],
    ["After next(squares) in the example, what remains?",["9 and 16","4, 9 and 16","Nothing"],"The first call consumed 4."],
    ["What does score() return after decoration?",["14","7","2"],"The wrapper doubles the original result."],
    ["How do Score('Jo') and Score('Jo', 0) compare?",["Equal values, separate objects","Different values","Same object"],"The default points value is zero."]
  ];
  function draw(id){
    const root=$("reading");
    root.replaceChildren();
    const progress=add(root,"div","","focus-progress");
    let total=0,checked=0;
    function report(){
      progress.textContent=checked+" / "+total+" exercises done · "+(Review.snapshot().remote?"Private progress":"On this device");
    }
    function formula(parent,tex){
      const box=add(parent,"div","","focus-math");
      katex.render(tex,box,{displayMode:true,trust:false});
    }
    let numbered=0;
    function exercise(ex){
      const guide=!!ex.predict;
      const number=guide?"guided":++numbered,part=add(root,"section","","focus-exercise");
      total++;
      add(part,"small",guide?"GUIDED PRACTICE":"EXERCISE "+num(number));
      if(guide){
        add(part,"h3",ex.title);
        add(part,"p",ex.theory);
        if(ex.formula)formula(part,ex.formula);
        add(part,"pre",ex.example);
        add(part,"p",ex.trace);
      }
      add(part,"p",ex.prompt);
      if(ex.setup)add(part,"pre",ex.setup);
      if(guide){
        add(part,"p","Predict the return value before running your code.");
        add(part,"pre",ex.predict);
        add(part,"p",ex.question);
      }
      if(ex.url)link(part,"Problem statement",ex.url);
      if(ex.solution){
        const detail=add(part,"details");
        add(detail,"summary","Show solution");
        add(detail,"pre",ex.solution);
        add(detail,"p","Expected result · "+ex.expected);
        if(guide)add(detail,"p",ex.explanation);
      }
      const label=add(part,"label");
      const check=add(label,"input");
      check.type="checkbox";
      check.dataset.exercise=number;
      check.checked=Learning.get(id,"tick/"+number)===true;
      if(check.checked)checked++;
      label.append("I checked my work");
      check.onchange=()=>{
        checked+=check.checked?1:-1;
        Learning.put(id,"tick/"+number,check.checked);
        report();
      };
    }
    const p=pythonReading.find(x=>x.id===id);
    const lab=practiceReading.find(x=>x.id===id);
    if(p||id==="python-muscle-memory"){
      for(const topic of p?[p]:pythonReading){
        const i=pythonReading.indexOf(topic);
        add(root,"h2",topic.title);
        add(root,"p",topic.idea);
        add(root,"pre",topic.example);
        link(root,"Python docs · "+topic.title,topic.url);
        if(local&&!p)root.append(Notebooks.control(topic.id,"Open "+topic.title+" in VS Code"));
        const [q,options,a]=quick[i];
        choices({q,options,a},i+1);
        topic.exercises.forEach(exercise);
      }
      exercise(guidedReading[id]);
    }else if(lab){
      add(root,"h2",lab.title);
      add(root,"p",lab.idea);
      add(root,"pre",lab.example);
      exercise(guidedReading[id]);
      lab.exercises.forEach(exercise);
    }else{
      const n=Number(id.slice(-2)),w=curriculum.weeks[n-1];
      if(id.startsWith("dsa-")){
        const d=w.dsa;
        add(root,"h2",d.topic);
        choices(d,n);
        add(root,"p",d.why);
        exercise(guidedReading[id]);
        d.problems.forEach(prompt=>exercise({prompt,url:problemLinks[prompt]}));
      }else{
        const c=w.chapter;
        add(root,"h2",w.title);
        add(root,"p",w.idea);
        add(root,"h3",c.heading);
        add(root,"p",c.intro);
        add(root,"p",c.detail);
        root.append(Learn.diagram(c));
        add(root,"h3",c.example);
        add(root,"p",c.method);
        add(root,"p",c.setup);
        const steps=add(root,"ol");
        chapterMath[n-1].forEach(tex=>formula(add(steps,"li"),tex));
        add(root,"p",c.takeaway);
        exercise(guidedReading[id]);
        for(const r of w.links)link(root,r.author+" · "+r.label,r.url);
        [...c.checks,w].forEach((q,i)=>choices(q,n+i));
        [...w.tasks,...w.sql].forEach(prompt=>exercise({prompt}));
      }
    }
    report();
    root.restoreChecks=()=>{
      checked=0;
      for(const check of root.querySelectorAll("input[data-exercise]")){
        check.checked=Learning.get(id,"tick/"+check.dataset.exercise)===true;
        if(check.checked)checked++;
      }
      report();
    };
    const end=add(root,"button","Back to timer ↑","quiet");
    end.onclick=()=>{document.querySelector("main").scrollTop=0;window.scrollTo(0,0);};
    $("book-action").replaceChildren();
    if(local)$("book-action").append(Notebooks.control(id));
    Academy.session(id);
  }
  function populate(select){
    for(const [name,items] of groups){
      const group=add(select,"optgroup");
      group.label=name;
      for(const item of items)group.append(new Option(item.title,item.id));
    }
  }
  let active;
  function refresh(timer){
    const task=timer?.taskId&&!timer.taskId.startsWith("exercise/")?timer:null;
    if(task===active)return;
    active=task;
    $("tab-study").classList.toggle("focused",!!task);
    $("session-reading").hidden=!task;
    if(!task)return;
    const select=$("book-select");
    if(!select.options.length)populate(select);
    select.value=books.some(b=>b.id===task.book)?task.book:resolve({id:task.taskId,title:task.title});
    select.onchange=()=>{task.book=select.value;saveTimer();draw(task.book);};
    draw(select.value);
  }
  return {resolve,refresh,populate};
})();
