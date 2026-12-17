"use strict";

// Only changed fields travel to reviews.json. Keep unsent changes across reloads
// and separate guest activity from signed-in activity, including after logout.
const Learning=(()=>{
  let key, pending={}, timer, retry=0, notice="", last=0;
  const valid=id=>Object.hasOwn(topicAtlas,id);
  function json(k){
    try{return JSON.parse(localStorage.getItem(k)||"{}")||{};}catch{return {};}
  }
  function report(message){
    notice=message;
    for(const el of document.querySelectorAll(".learning-status"))el.textContent=message;
  }
  function keep(){
    try{
      if(Object.keys(pending).length)localStorage.setItem(key,JSON.stringify(pending));
      else localStorage.removeItem(key);
      return true;
    }catch{return false;}
  }
  function item(id,field,data=Review.snapshot().data){
    const a=data?.learning?.[id]?.[field], b=pending[id]?.[field];
    return (b && (!a || a.at<b.at))?b:a;
  }
  function get(id,field){
    const entry=item(id,field);
    if(entry)return entry.value;
    if(Review.snapshot().remote)return;
    if(field==="opened")return json("goals.opened.v1")[id];
    if(field==="weak")return json("goals.revisit.v1")[id];
    if(field.startsWith("tick/"))return json("goals.focus.v1."+id)[field.slice(5)];
  }
  function schedule(ms=1100){
    clearTimeout(timer);
    if(Object.keys(pending).length)timer=setTimeout(flush,ms);
  }
  function load(remote){
    const scope="goals.changes.v1."+(remote?"private":"guest");
    const switched=key!==scope;
    if(scope!==key){
      key=scope;pending=json(key);retry=0;
      report(remote?"":"Saved on this device");
    }
    document.getElementById("reading")?.restoreChecks?.();
    for(const panel of document.querySelectorAll(".learning-panel")){
      const id=panel.dataset.id;
      for(const box of panel.querySelectorAll("[data-step]"))box.checked=!!get(id,box.dataset.step);
      const note=panel.querySelector("textarea");
      if(switched || note.value===note.defaultValue)note.value=note.defaultValue=get(id,"note")||"";
      showResult(panel,id);
    }
    schedule();
  }
  function put(id,field,value,stamp){
    if(!key||!valid(id)||!Review.snapshot().data)return;
    const prev=item(id,field);
    if(stamp && prev?.at>=stamp)return;
    if(!stamp && prev && prev.value===value)return;
    last=Math.max(last+1,Date.now(),(prev?.at||0)+1);
    (pending[id]??={})[field]={at:stamp||last,value};
    report(keep()?"Saving…":"Temporary · keep this page open");
    schedule();
  }
  // Take a snapshot before awaiting a network write. Keystrokes and other
  // events arriving in flight stay pending for the following write.
  function batch(){
    const scope=key, edits=structuredClone(pending);
    return {
      apply(data){
        for(const [id,fields] of Object.entries(edits)){
          if(!valid(id))continue;
          const row=((data.learning??={})[id]??={});
          for(const [field,edit] of Object.entries(fields)){
            if(!row[field] || row[field].at<edit.at)row[field]=edit;
          }
        }
      },
      committed(remote){
        if(scope!==key)return;
        for(const [id,fields] of Object.entries(edits)){
          for(const [field,edit] of Object.entries(fields)){
            if(pending[id]?.[field]?.at===edit.at)delete pending[id][field];
          }
          if(pending[id]&&!Object.keys(pending[id]).length)delete pending[id];
        }
        keep();retry=0;
        report(Object.keys(pending).length?"Saving…":remote?"Synced":"Saved on this device");
        schedule();
      }
    };
  }
  async function flush(){
    if(!Object.keys(pending).length)return true;
    const {data,saving}=Review.snapshot();
    if(!data||BUSY||saving){schedule(1200);return false;}
    const scope=key;
    const ok=await Review.save(()=>{},true);
    if(scope===key&&!ok){
      report("Sync pending · retrying");
      schedule(Math.min(60000,3000*2**retry++));
    }
    return ok;
  }
  function results(id,r,misses){
    if(!r.checks||!r.modified||!Review.snapshot().data)return;
    const next=r.checks.find(c=>c.state!=="passed");
    const states=r.checks.map(c=>c.state);
    put(id,"result",{passed:r.passed,total:r.total,edition:r.edition,states,
      next:next?.label||"",cell:next?.cell||null,misses},r.modified);
    if(!get(id,"opened") || r.modified>get(id,"opened"))put(id,"opened",r.modified,r.modified);
    if(states.includes("retry"))put(id,"weak",r.modified,r.modified);
  }
  function line(id){
    const result=get(id,"result"), parts=[];
    if(get(id,"theory"))parts.push("Theory ✓");
    if(get(id,"material"))parts.push(topicAtlas[id].resource.type==="Watch"?"Video ✓":"Reading ✓");
    if(get(id,"video")&&topicAtlas[id].video)parts.push("Video ✓");
    if(result)parts.push(result.passed+"/"+result.total+" checks"+(result.cell?" · Next cell "+result.cell:""));
    return parts.join(" · ");
  }
  function panel(id,host){
    const panel=document.createElement("section");
    panel.className="learning-panel";
    const flags=document.createElement("div");
    flags.className="learning-flags";
    const msg=document.createElement("small");
    msg.className="learning-status";msg.role="status";msg.textContent=notice;
    const steps=[["theory","Theory"],["material",topicAtlas[id].resource.type==="Watch"?"Video":"Reading"]];
    if(topicAtlas[id].video)steps.push(["video","Video"]);
    for(const [field,name] of steps){
      const label=document.createElement("label"),box=document.createElement("input");
      box.type="checkbox";box.checked=!!get(id,field);box.dataset.step=field;
      box.onchange=()=>{
        put(id,field,box.checked);
        for(const peer of document.querySelectorAll('.learning-panel[data-id="'+id+'"] [data-step="'+field+'"]'))peer.checked=box.checked;
      };
      label.append(box,name);flags.append(label);
    }
    panel.dataset.id=id;
    const details=document.createElement("details"),title=document.createElement("summary");
    title.textContent="Notes";
    const note=document.createElement("textarea");
    note.rows=3;note.maxLength=1800;note.placeholder="What should I remember next time?";
    note.setAttribute("aria-label","Personal lesson notes");
    note.value=note.defaultValue=get(id,"note")||"";
    const save=document.createElement("button");
    save.type="button";save.className="quiet";save.textContent="Save note";
    save.onclick=async()=>{
      const value=note.value;
      put(id,"note",value);
      save.disabled=true;
      await flush();
      save.disabled=false;
      for(const peer of document.querySelectorAll('.learning-panel[data-id="'+id+'"] textarea')){
        if(peer===note?peer.value===value:peer.value===peer.defaultValue)peer.value=peer.defaultValue=get(id,"note")||"";
      }
    };
    details.append(title,note,save);
    flags.append(details,msg);panel.append(flags);
    showResult(panel,id);
    host.append(panel);
  }
  function showResult(panel,id){
    panel.querySelector(".learning-checks")?.remove();
    const r=get(id,"result");
    if(r){
      const summary=document.createElement("small");
      summary.className="learning-checks";
      summary.textContent="VS Code · "+r.passed+"/"+r.total+" checks passed"+(r.next?" · "+r.next+(r.cell?" · cell "+r.cell:""):"");
      panel.append(summary);
    }
  }
  window.addEventListener("online",()=>schedule(100));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)flush();});
  return {load,get,put,batch,flush,results,line,panel};
})();
