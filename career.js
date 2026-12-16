"use strict";

const Career = (() => {
  const stages=["Saved","Applied","Interview","Offer","Closed"];
  const today=()=>Parser.isoDate(new Date());
  const due=r=>r.stage!=="Closed" && r.date && r.date<=today();
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=null)n.textContent=text;
    return n;
  };
  function button(label,fn,cls="quiet"){
    const b=el("button",cls,label);
    b.type="button";b.onclick=fn;
    return b;
  }
  function milestones(data,minutes){
    const box=el("section","milestones");
    box.append(el("h3","","Milestones"),el("p","fine","All time · Based on your current records."));
    const goals=[
      ["Study hours",Math.floor(minutes/60),[1,10,40,100,200,400,600,800]],
      ["Card ratings",data.ratings?.length||0,[1,10,50,100,250,500,1000]],
      ["Linked projects",Object.values(data.portfolio||{}).filter(p=>p.url).length,[1,3,4]],
      ["Applications",(data.career||[]).filter(r=>r.applied).length,[1,5,10,25,50,100]]
    ];
    for(const [name,n,steps] of goals){
      const reached=steps.filter(x=>x<=n).at(-1);
      const target=steps.find(x=>x>n);
      const row=el("div","milestone");
      const bar=el("progress");
      bar.max=target||steps.at(-1);bar.value=n;bar.setAttribute("aria-label",name);
      row.append(el("span","",name),el("strong","",reached?"✓ "+reached:""),bar,
        el("span","fine",target?n+" / "+target:n+" · Complete"));
      box.append(row);
    }
    return box;
  }
  function render(filter="Active"){
    const rows=Review.snapshot().data.career||[];
    const body=$("progress-body");
    body.className="career";
    const head=el("div","project-top"),heading=el("div");
    const count=rows.filter(due).length;
    heading.append(el("h3","","Job search"),el("p","fine",count?count+" follow-up"+(count===1?"":"s")+" due":"No follow-ups due"));
    head.append(heading,button("+ Add role",()=>edit(null,filter),"primary"));
    const filters=el("div","role-filters");
    const groups={Active:rows.filter(r=>r.stage!=="Closed"),Due:rows.filter(due)};
    for(const stage of stages)groups[stage]=rows.filter(r=>r.stage===stage);
    for(const [key,items] of Object.entries(groups)){
      const b=button(key+" "+items.length,()=>render(key));
      b.setAttribute("aria-pressed",String(key===filter));filters.append(b);
    }
    body.replaceChildren(head,filters);
    const list=groups[filter];
    if(!list.length)body.append(el("p","fine",rows.length?"No roles in this view.":"Save a role you’re interested in, then add a next step and a follow-up date."));
    list.sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999"));
    for(const r of list){
      const row=el("article","role-row");
      const title=el("div"),step=el("div");
      title.append(el("strong","",r.role),el("div","fine",r.company));
      if(/^https?:\/\//i.test(r.url)){
        const link=el("a","","Posting ↗");link.href=r.url;link.target="_blank";link.rel="noopener noreferrer";title.append(link);
      }
      if(r.stage==="Closed")step.append(el("span","fine",r.applied?"Applied "+r.applied:"Closed without applying"));
      else {
        const when=r.date===today()?"Today":r.date?Parser.parseISO(r.date).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
        step.append(el("div","",r.next||"No next step"),el("span",due(r)?"role-due":"fine",(r.date && r.date<today()?"Overdue · ":"")+when));
      }
      const editButton=button("Edit",()=>edit(r,filter));
      editButton.setAttribute("aria-label","Edit "+r.role+" at "+r.company);
      row.append(title,el("span","role-stage",r.stage),step,editButton);
      body.append(row);
    }
  }
  function edit(record,filter){
    const dialog=el("dialog","role-editor"),form=el("form");
    const initial=record||{stage:"Saved"};
    dialog.setAttribute("aria-labelledby","role-heading");
    const heading=el("h3","",record?"Edit role":"Add role");heading.id="role-heading";
    form.append(heading);
    function field(key,label,type="text"){
      const wrap=el("label","",label);
      const input=el(type==="select"?"select":type==="textarea"?"textarea":"input");
      if(type==="select")for(const stage of stages)input.add(new Option(stage,stage));
      else if(type==="textarea"){input.rows=3;input.maxLength=2000;}
      else {input.type=type;input.maxLength=type==="url"?1000:180;}
      input.name=key;input.value=initial[key]||"";
      wrap.append(input);form.append(wrap);return input;
    }
    for(const input of [field("company","Company"),field("role","Role")]){
      input.required=true;input.pattern=".*\\S.*";
    }
    const stage=field("stage","Stage","select"),applied=field("applied","Applied on","date");
    applied.max=today();
    const next=field("next","Next step"),date=field("date","Follow up","date");
    const url=field("url","Job posting","url");url.pattern="https?://.+";url.placeholder="https://";
    field("notes","Notes","textarea");
    function toggle(){
      const closed=stage.value==="Closed";
      next.parentElement.hidden=date.parentElement.hidden=closed;
      applied.disabled=stage.value==="Saved";
      applied.required=!closed&&!applied.disabled;
      if(applied.required&&!applied.value)applied.value=today();
    }
    stage.onchange=toggle;toggle();
    const msg=el("p","fine"),actions=el("div","role-actions");
    msg.setAttribute("role","status");
    let pending=false,dirty=false;
    form.oninput=()=>dirty=true;
    function cancel(){
      if(!pending&&(!dirty||confirm("Discard unsaved role changes?")))dialog.close();
    }
    dialog.oncancel=e=>{e.preventDefault();cancel();};
    dialog.onclose=()=>dialog.remove();
    async function save(remove){
      if(pending)return;
      const item=Object.fromEntries(new FormData(form));
      for(const key in item)item[key]=item[key].trim();
      item.id=record?.id||crypto.randomUUID();
      if(item.stage==="Closed")item.next=item.date="";
      pending=form.inert=true;msg.textContent="Saving…";
      const ok=await Review.save(data=>{
        const roles=data.career??=[];
        if(!record)roles.unshift(item);
        else {
          const i=roles.findIndex(r=>r.id===record.id);
          if(i<0||JSON.stringify(roles[i])!==JSON.stringify(record))throw Error("Role changed. Reopen it to edit.");
          if(remove)roles.splice(i,1);else roles[i]=item;
        }
      });
      pending=form.inert=false;
      if(!ok){msg.textContent=$("review-error").textContent||"Busy. Try again shortly.";return;}
      dialog.close();
      render(remove?filter:filter==="Active"&&item.stage!=="Closed"?"Active":item.stage);
    }
    if(record)actions.append(button("Delete",()=>{if(confirm("Delete this role and its notes?"))save(true);}));
    actions.append(button("Cancel",cancel),el("button","primary","Save role"));
    form.onsubmit=e=>{e.preventDefault();save(false);};
    form.append(msg,actions);dialog.append(form);document.body.append(dialog);dialog.showModal();
  }
  return {render,milestones};
})();
