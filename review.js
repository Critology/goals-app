"use strict";

const Review = (() => {
  const path = "reviews.json", key = "goals.review.v1";
  const scheduler = FSRS.fsrs({enable_fuzz:false});
  const empty = () => ({custom:[],states:{},scores:[]});
  let data, revision, remote, background=false, saving=false, mode="due", active, revealed=false, quiz, editId;
  const cards = () => [...Academy.errorCards(data), ...data.custom, ...studyCards.filter(c=>data.states[c.id]?.reps || c.week <= (STATE?.course.current_week || (STATE?.course.total ? 20 : 1)))];
  const due = c => c.retry ? 0 : data.states[c.id]?.due ? Date.parse(data.states[c.id].due) : 0;
  const queue = () => cards().filter(c=>due(c)<=Date.now()).sort((a,b)=>Number(!!b.retry)-Number(!!a.retry)||(due(a)||Infinity)-(due(b)||Infinity));
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const button = (label,action,cls="quiet") => {
    const b = el("button",cls,label);
    b.type = "button";
    b.onclick = () => {if (!saving || background) action();};
    return b;
  };
  function rich(text,cls) {
    const p = el("div",cls);
    for (const part of text.split(/(\$[^$\n]+\$|`[^`]+`)/g)) {
      if (part.length>2 && part.startsWith("$") && part.endsWith("$")) {
        const math=el("span");
        katex.render(part.slice(1,-1),math,{throwOnError:false,trust:false,maxExpand:150,maxSize:10});
        p.append(math);
      } else if (part.startsWith("`") && part.endsWith("`")) p.append(el("code","",part.slice(1,-1)));
      else p.append(part);
    }
    return p;
  }
  function load(file,connected=true) {
    const json=connected ? file?.text : localStorage.getItem(key);
    try {
      const next=json ? JSON.parse(json) : empty();
      if (!Array.isArray(next.custom) || !next.states || !Array.isArray(next.scores)) throw Error();
      if (remote!==connected) {mode="due";quiz=null;active=null;revealed=false;}
      data=next; revision=file||null; remote=connected;
      Learning.load(connected);
      $("review-storage").textContent=connected ? "Private synced deck" : "Saved in this browser";
      render();
    } catch {
      data=null;
      $("review-main").replaceChildren();
      $("review-error").textContent="Could not read the deck. Check your saved data before continuing.";
    }
  }
  async function save(change,progressOnly=false) {
    const scope=remote;
    if(!progressOnly && background)await background;
    if(scope!==remote)return false;
    if (!data || saving || BUSY) return false;
    saving=true;
    let next=structuredClone(data),base=revision,release;
    if(progressOnly)background=new Promise(resolve=>{release=resolve;});
    const batch=Learning.batch();
    const msg=$("review-error");
    msg.textContent="Saving…";
    try {
      // Rebase automatic field edits only. Other actions retain their original
      // revision guard, including portfolio changes and card ratings.
      if(progressOnly && remote){
        if(!GH.hasToken())throw Error("Reconnect to your private deck.");
        const fresh=await GH.getFile(path);
        if(scope!==remote || (base && !fresh))throw Error("Refresh before saving.");
        if(fresh && fresh.sha!==base?.sha){
          const value=JSON.parse(fresh.text);
          if(!Array.isArray(value.custom)||!value.states||!Array.isArray(value.scores))throw Error("Check your saved deck.");
          next=value;base=fresh;
        }
      }
      batch.apply(next);
      change(next);
      const text=JSON.stringify(next);
      if (remote) {
        if (!GH.hasToken()) throw Error("Reconnect to your private deck.");
        const response=await GH.putFile(path,text,"Update review progress",base);
        if(scope!==remote)return false;
        revision={text,sha:response?.content?.sha};
      } else localStorage.setItem(key,text);
      data=next;
      batch.committed(remote);
      msg.textContent="";
      return true;
    } catch(e) {
      msg.textContent="Not saved. " + e.message + " Refresh before retrying if another device made changes.";
      return false;
    } finally { saving=false;if(release){background=false;release();} }
  }
  function delay(date) {
    const min=Math.max(1,Math.round((new Date(date)-Date.now())/60000));
    return min<60 ? min+" min" : min<1440 ? Math.round(min/60)+" h" : Math.round(min/1440)+" d";
  }
  function schedule(main,list) {
    if (!list.length) {
      const next=Math.min(...cards().map(due));
      main.append(el("h3","","All caught up"),el("p","muted","Next review in "+delay(next)+"."));
      return;
    }
    if (!list.some(item=>item.id===active?.id) || (!revealed && list[0].retry && !active?.retry)) {
      active=list[0];revealed=false;
    }
    const c=active;
    main.append(el("div","review-topic",c.topic + "  /  " + (c.week ? "Week "+c.week : "My cards")),
      rich(c.q,"question"));
    if (!revealed) {
      main.append(button("Show answer",()=>{revealed=true;render();},"primary"));
      return;
    }
    main.append(rich(c.a,"answer"));
    if (c.why) main.append(rich(c.why,"explain"));
    const opts=scheduler.repeat(data.states[c.id]||FSRS.createEmptyCard(),new Date());
    const rates=el("div","ratings");
    ["Again","Hard","Good","Easy"].forEach((label,i)=>{
      const result=opts[i+1].card;
      const b=button(label,async()=>{
        if (await save(next=>{
          next.ratings??=[];
          next.ratings.push({date:Parser.isoDate(new Date()),grade:i+1,repeat:!!next.states[c.id]?.reps});
          next.ratings=next.ratings.slice(-4000);
          next.states[c.id]=scheduler.repeat(next.states[c.id]||FSRS.createEmptyCard(),new Date())[i+1].card;
        })) {if(i>=2 && c.id.startsWith("guide/"))Academy.flag(c.id.slice(6),false);active=null;revealed=false;render();}
      },"rating");
      b.append(el("small","",delay(result.due)));
      rates.append(b);
    });
    main.append(rates);
  }
  function shuffle(items) {
    const arr=items.slice();
    for(let i=arr.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  function startQuiz(items) {
    quiz={items:items||shuffle(cards().filter(c=>c.choices)).slice(0,5),index:0,missed:[],picked:null};
    mode="quiz"; render();
  }
  function drawQuiz(main) {
    if (!quiz) {
      main.append(el("h3","","Five questions"),el("p","explain","Practice with course questions through your current week. Quiz answers leave your review schedule unchanged."),
        button("Start quiz",()=>startQuiz(),"primary"));
      if (data.scores.length) {
        const last=data.scores.at(-1);
        main.append(el("p","quiz-score","Last score  "+last.correct+" / "+last.total+"   ·   "+last.date));
      }
      return;
    }
    const {items,index,picked,missed}=quiz;
    if (index===items.length) {
      main.append(el("h3","", (items.length-missed.length)+" of "+items.length+" correct"));
      if (missed.length) main.append(button("Retry missed questions",()=>startQuiz(missed),"primary"));
      main.append(button("New quiz",()=>startQuiz()));
      return;
    }
    const c=items[index];
    main.append(el("div","review-topic",c.topic+"  /  "+(index+1)+" of "+items.length),rich(c.q,"question"));
    if (!quiz.options) quiz.options=shuffle(c.choices);
    for(const choice of quiz.options) {
      const b=button(choice,()=>{if(choice!==c.a)Academy.flag((c.id.startsWith("dsa-")?"dsa-":"week-")+String(c.week).padStart(2,"0"));quiz.picked=choice;render();},"choice");
      if (picked) {
        b.disabled=true;
        if(choice===c.a) b.classList.add("correct");
        else if(choice===picked) b.classList.add("wrong");
      }
      main.append(b);
    }
    if (picked) {
      main.append(el("strong","verdict",picked===c.a ? "Correct" : "Answer: "+c.a),rich(c.why,"explain"));
      const last=index===items.length-1;
      main.append(button(last?"See score":"Next question",async()=>{
        const mistakes=picked===c.a ? missed : [...missed,c];
        if(last && !await save(next=>{
          next.scores.push({date:Parser.isoDate(new Date()),correct:items.length-mistakes.length,total:items.length});
          next.scores=next.scores.slice(-100);
        })) return;
        quiz={items,index:index+1,missed:mistakes,picked:null}; render();
      },"primary"));
    }
  }
  function edit(c) {
    editId=c?.id;
    $("card-heading").textContent=c?"Edit card":"New card";
    $("card-topic").value=c?.topic||"";
    $("card-q").value=c?.q||"";
    $("card-a").value=c?.a||"";
    $("card-delete").hidden=!c;
    $("card-error").textContent="";
    $("card-dialog").showModal();
  }
  function library(main) {
    for (const c of cards()) {
      const row=el("details","review-row");
      const summary=el("summary");
      summary.append(el("small","",c.topic+"   /   "+(!due(c)?"New":due(c)<=Date.now()?"Due":"In "+delay(due(c)))),rich(c.q,""));
      row.append(summary,rich(c.a,"answer"));
      if(c.why) row.append(rich(c.why,"explain"));
      if(!c.week) row.append(button("Edit card",()=>edit(c)));
      main.append(row);
    }
  }
  function render() {
    if(!data) return;
    const list=queue(),main=$("review-main");
    $("review-count").textContent=list.length+" due";
    $("review-shortcut").textContent=list.length ? list.length+" flashcards due" : "Reviews complete";
    $("review-shortcut").append(el("strong","",list.length?"Review →":"Concepts →"));
    document.querySelectorAll("[data-review]").forEach(b=>b.setAttribute("aria-pressed",String(mode===b.dataset.review)));
    main.replaceChildren();
    if(mode==="concepts")Academy.concepts(main);
    if(mode==="due") schedule(main,list);
    if(mode==="quiz") drawQuiz(main);
    if(mode==="library") library(main);
  }
  function bind() {
    const tab=document.querySelector('[data-tab="review"]');
    tab.addEventListener("click",render);
    $("review-shortcut").onclick=()=>{mode=data&&queue().length?"due":"concepts";tab.click();};
    document.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>{
      if(saving) return;
      $("card-new").closest("details").open=false;
      mode=b.dataset.review;
      if(mode==="quiz" && quiz?.index===quiz?.items?.length) quiz=null;
      render();
    });
    $("card-new").onclick=()=>{if(data&&!saving)edit();};
    $("card-cancel").onclick=()=>$("card-dialog").close();
    async function commit(change) {
      if(await save(change)) {
        $("card-dialog").close();active=null;revealed=false;mode="library";render();
      } else $("card-error").textContent=$("review-error").textContent||"Try saving again.";
    }
    $("card-form").onsubmit=e=>{
      e.preventDefault();
      const topic=$("card-topic").value.trim()||"General",q=$("card-q").value.trim(),a=$("card-a").value.trim();
      if(!q||!a){$("card-error").textContent="Enter both a question and an answer.";return;}
      commit(next=>{
        if(editId) Object.assign(next.custom.find(c=>c.id===editId),{topic,q,a});
        else next.custom.unshift({id:"my-"+Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),topic,q,a});
      });
    };
    $("card-delete").onclick=()=>{
      if(confirm("Delete this card and its review history?")) commit(next=>{
        next.custom=next.custom.filter(c=>c.id!==editId);delete next.states[editId];
      });
    };
    if(!GH.hasToken()) load(null,false);
    setInterval(()=>{if(data && !saving && queue().length+" due"!==$("review-count").textContent)render();},15000);
  }
  return {path,load,bind,save,snapshot:()=>({data,remote,saving})};
})();
