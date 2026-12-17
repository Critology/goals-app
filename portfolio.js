"use strict";

// Stable checklist keys let the wording change without losing saved assessments.
// Milestones follow ds-course/projects/*/README.md, with a final publication review.
const Portfolio = (() => {
  const projects=[
    ["01-tabular-ml","Tabular ML","4–8",{
      data:"Choose a dataset and define the prediction task.",
      scratch:"Test the four from-scratch models against scikit-learn.",
      baseline:"Compare baseline and tuned models in a results table.",
      tune:"Record the Optuna objective, study and best parameters.",
      calibration:"Explain the metric. Check calibration for classification or residuals for regression.",
      run:"Reproduce training from the command line using the YAML config.",
      results:"Complete the README with results and lessons learned."
    }],
    ["02a-image-classifier","Image classifier","7–8",{
      loop:"Write a PyTorch training loop from memory.",
      data:"Choose and document the image dataset.",
      transforms:"Separate training transforms from evaluation transforms.",
      baseline:"Compare a frozen backbone with fine-tuning.",
      tracking:"Log experiment settings, metrics and sample predictions.",
      errors:"Inspect the confusion matrix and explain typical mistakes."
    }],
    ["02b-transformer-finetune","Transformer fine-tuning","11",{
      attention:"Draw the Transformer block and explain attention.",
      foundations:"Complete the micrograd and makemore practice.",
      model:"Fine-tune a transformer on a text task.",
      evaluation:"Report per-class metrics and errors against a TF-IDF baseline.",
      tokenizer:"Document special tokens and truncation."
    }],
    ["03-dl-serving","Model serving","13–15",{
      users:"Define who uses the prediction and what errors cost.",
      artifact:"Save the trained model with metadata.",
      errors:"Explain prediction errors in the README.",
      api:"Validate inputs. Return a prediction or a sourced answer with an abstention rule.",
      docker:"Build and test the prediction endpoint in Docker.",
      batch:"Implement batch predictions."
    }],
    ["04-data-pipeline","Data pipeline","14–15",{
      airflow:"Run Airflow locally with Docker Compose.",
      load:"Verify reruns and backfills for the full training pipeline.",
      dbt:"Add a tested dbt model.",
      warehouse:"Document the Parquet layout and star schema.",
      ci:"Run lint, tests and a training smoke test in CI.",
      registry:"Version and promote a model in MLflow.",
      drift:"Generate a drift report or expose a monitoring endpoint.",
      versions:"Document data versioning."
    }],
    ["05-capstone","Capstone","16–18",{
      spec:"Choose one idea and write the problem, metrics and scope.",
      build:"Run the API, database and pipeline together in Docker.",
      tests:"Pass unit tests and an integration test against the service.",
      demo:"Include an architecture diagram and a demo in the README.",
      monitoring:"Connect drift monitoring to the pipeline.",
      article:"Publish a technical write-up.",
      career:"Add measured results to the CV and share the project."
    }],
    ["00-analytics","Product analytics","1–3",{
      grain:"Define row grain and reconcile totals after joins.",
      funnel:"Measure conversion, retention and customer value by cohort.",
      charts:"Build a dashboard with labeled units and time windows.",
      memo:"Recommend an action and explain one limitation."
    }]
  ].map(([id,name,weeks,tasks])=>({id,name,weeks,tasks}));
  const release={
    reproducible:"A fresh checkout passes the documented setup and test steps.",
    evidence:"The README shows results, limitations and a working example.",
    explain:"I can explain a tradeoff and a failure in an interview."
  };
  let selected=null,dirty=false,pending=false;
  const state=p=>Review.snapshot().data.portfolio?.[p.id]||{};
  function score(p,values){
    const checks=Object.entries({...p.tasks,...release});
    const missing=checks.filter(([key])=>!values[key]);
    return {total:checks.length,done:checks.length-missing.length,next:missing[0]?.[1]};
  }
  function canLeave(){
    if(pending)return false;
    if(dirty&&!confirm("Discard unsaved project changes?"))return false;
    dirty=false;
    return true;
  }
  function el(tag,cls,value){
    const n=document.createElement(tag);n.className=cls||"";
    if(value!=null)n.textContent=value;
    return n;
  }
  function render(){
    const body=$("progress-body");body.className="portfolio";
    const list=el("div","project-list"),detail=el("section","project-detail");
    const count=projects.filter(p=>!score(p,state(p).ticks||{}).next).length;
    list.append(el("p","fine",count+" of "+projects.length+" checklists complete"));
    let activeRow;
    for(const p of [...projects].sort((a,b)=>parseInt(a.weeks)-parseInt(b.weeks))){
      const scorecard=score(p,state(p).ticks||{});
      const b=el("button","project-pick",p.name);
      b.dataset.project=p.id;
      b.setAttribute("aria-pressed",String(p===selected));
      const name=el("span","",p.name);
      name.append(el("small","","Week "+p.weeks));
      b.replaceChildren(Academy.tile({"00-analytics":0,"01-tabular-ml":2,"02a-image-classifier":3,"02b-transformer-finetune":3,"03-dl-serving":6,"04-data-pipeline":6,"05-capstone":1}[p.id]),name);
      b.append(el("small","",scorecard.done+" / "+scorecard.total));
      if(selected===p)activeRow=b;
      b.onclick=()=>{if(canLeave()){selected=selected===p?null:p;render();if(selected)document.querySelector(".project-pick[aria-pressed=true]").scrollIntoView({block:"start"});}};
      list.append(b);
    }
    body.replaceChildren(list);
    if(!selected)return;
    const p=selected, current=state(p);
    const top=el("div","project-top");
    top.append(el("span","eyeline",(p.weeks.length===1?"Week ":"Weeks ")+p.weeks));
    const msg=el("p","fine");msg.setAttribute("role","status");
    if(typeof Practice!=="undefined"&&Practice.local){
      const open=el("button","quiet","README in VS Code ↗");
      open.onclick=async()=>{
        open.disabled=true;
        try{
          const r=await fetch("/api/practice/project",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:p.id})});
          const result=await r.json();msg.textContent=r.ok?"Opened README in VS Code.":result.error;
        }catch{msg.textContent="The desktop service is unavailable.";}
        finally{open.disabled=false;}
      };
      top.append(open);
    }
    const next=el("p","project-next"),percent=el("span","project-percent");
    const title=el("h3","",p.name);title.append(percent);
    detail.append(top,title,next);
    const form=el("form","project-form");
    const fields={};
    const values=()=>Object.fromEntries(Object.entries(fields).map(([id,c])=>[id,c.checked]));
    function update(){
      const result=score(p,values());
      percent.textContent=Math.floor(100*result.done/result.total)+"%";
      next.textContent=result.next?"Next · "+result.next:"Checklist complete. Verify the public link before sharing.";
    }
    for(const [heading,items] of [["Project work",p.tasks],["Publication review",release]]){
      const section=el("fieldset");
      section.append(el("legend","",heading));
      for(const [key,text] of Object.entries(items)){
        const label=el("label","criterion"),check=el("input");
        check.type="checkbox";check.checked=!!current.ticks?.[key];fields[key]=check;
        label.append(check,el("span","",text));section.append(label);
      }
      form.append(section);
    }
    const repoLabel=el("label","","Repository or demo link");
    const repo=el("input");repo.type="url";repo.placeholder="https://";repo.maxLength=500;repo.value=current.url||"";
    repo.pattern="https?://.+";repoLabel.append(repo);
    const notesLabel=el("label","","Evidence and next steps"),notes=el("textarea");
    notes.rows=3;notes.maxLength=1600;notes.value=current.notes||"";
    notes.placeholder="Record a metric, experiment, or decision to discuss.";notesLabel.append(notes);
    const actions=el("div","project-top"),submit=el("button","primary","Save project");
    actions.append(submit);
    if(/^https?:\/\//i.test(current.url||"")){
      const a=el("a","","Open saved link ↗");a.href=current.url;a.target="_blank";a.rel="noopener noreferrer";actions.append(a);
    }
    if(current.date)msg.textContent="Saved "+current.date;
    form.append(repoLabel,notesLabel,actions,msg);
    form.oninput=()=>{dirty=true;msg.textContent="Unsaved changes";update();};
    form.onsubmit=async e=>{
      e.preventDefault();if(pending)return;
      const record={ticks:values(),url:repo.value.trim(),notes:notes.value.trim(),date:Parser.isoDate(new Date())};
      pending=true;form.inert=true;msg.textContent="Saving…";
      const ok=await Review.save(data=>{data.portfolio??={};data.portfolio[p.id]=record;});
      pending=false;form.inert=false;
      if(ok){dirty=false;render();}
      else msg.textContent=$("review-error").textContent||"Busy. Save again in a moment.";
    };
    detail.append(form,el("p","fine","Readiness is the share of checked items. You assess each item. Saving leaves your project files unchanged."));
    update();activeRow.after(detail);
  }
  return {render,canLeave,hasDraft:()=>dirty||pending};
})();
