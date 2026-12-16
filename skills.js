"use strict";

// Each leaf connects a concrete competency with its course weeks and review cards.
const skillTree = [
  ["Mathematics", [
    ["algebra","Linear algebra",[4],"product transpose dot rank","Predict the output shape of a matrix product and verify it in NumPy.",/linear algebra|matrix decomposition/i],
    ["calculus","Calculus",[4,5],"grad","Derive a gradient on paper, then check it with finite differences.",/gradient|derivative/i],
    ["stats","Probability & statistics",[2,3],"variance","Simulate repeated samples and explain how their means vary.",/stats|bayes|outlier|cohort/i],
    ["experiment","Experiment design",[9],"ab","Design an A/B test with a primary metric and a sample size estimate."]
  ]],
  ["Programming", [
    ["python","Python",[1,2],"yield list","Build a Matrix class with equality, addition and multiplication tests.",/python|oop project/i],
    ["git","Developer tools",[1],"git","Resolve a merge conflict and explain why you kept each change.",/git|bash/i],
    ["analysis","Data analysis",[1,2,3],"case-1 case-2 case-3","Reconcile totals after a join and explain a change in revenue.",/pandas|sql|funnel|analytics/i],
    ["dsa","Data structures & algorithms",curriculum.weeks.map((_,i)=>i+1),"lookup bfs complexity "+curriculum.weeks.map((_,i)=>"dsa-"+(i+1)).join(" "),"Solve the weekly set and explain the time and space costs. Retry a miss after 48 hours.",/hash map|operations of a stack/i]
  ]],
  ["Machine learning", [
    ["models","Classical models",[4,5,6,7,8],"baseline","Train a linear model from scratch and compare it with scikit-learn.",/linear regression|from scratch|boosting/i],
    ["evaluation","Model evaluation",[6,8,17],"leak precision recall","Explain a precision and recall tradeoff using a confusion matrix.",/split|threshold|audit|leakage/i],
    ["network","Neural networks",[4,5,6],"relu dropout","Explain backpropagation and implement a small training loop.",/dense layer|pytorch|neural|karpathy|micrograd|regularization/i],
    ["vision","Computer vision",[7,8,12],"cnn","Train an image classifier and inspect the errors on a validation set."],
    ["text","Transformers & LLMs",[9,10,11,13],"attention rag","Explain self-attention and compare a fine-tuned model with a simple baseline.",/transformer|attention|gpt|llm|tokenization|rag/i],
    ["series","Forecasting & recommenders",[10,11],"forecast","Compare a rolling forecast with a seasonal baseline."]
  ]],
  ["Data engineering", [
    ["sql","SQL refresher",[19,20],"sql","Use a window function to calculate a rolling seven-day total.",/SQL/i],
    ["pipeline","Data pipelines",[14],"etl","Rerun a daily data load and show that it creates no duplicates."],
    ["cloud","Spark & cloud",[14],"spark","Explain the cost of a shuffle and how you would measure it."],
    ["ops","MLOps",[15],"drift","Deploy a model with a health check and monitor a change in its inputs."]
  ]],
  ["Portfolio & interviews", [
    ["capstone","Capstone",[15,16,17,18],"","Show a reproducible project with a baseline, tests and a clear result.",/capstone|full build/i],
    ["interviews","Interview practice",[2,6,8,10,12,17,19,20],"median","Give a timed project walkthrough and answer a technical follow-up.",/interview|star stor/i]
  ]]
].map(([name,items])=>({name,items:items.map(([id,label,weeks,cards,goal,match])=>({
  id,label,weeks,cards:cards.split(" ").filter(Boolean),goal,match
}))}));

const progressMath = (() => {
  const skills=skillTree.flatMap(b=>b.items);
  const sum=rows=>rows.reduce((n,r)=>n+r.minutes,0);
  const iso=Parser.isoDate, add=Parser.addDays;
  const tag=(skill,kind)=>skill||kind ? "[Study: "+(skill||"-")+" / "+(kind||"-")+"]" : "";
  function parse(row) {
    const m=/^\[Study: ([a-z-]+) \/ ([a-z-]+)\]/.exec(row.note||"");
    const id=skills.find(s=>s.id===m?.[1])?.id || "";
    const kind=["theory","practice","project"].includes(m?.[2]) ? m[2] : "";
    return {...row,id,kind};
  }
  function calculate(sessions,today,span) {
    const monday=Parser.weekStart(Parser.parseISO(today));
    const first=iso(add(monday,-7*(span-1)));
    const all=sessions.filter(r=>r.date<=today && r.minutes>0 && isDs(r.subject)).map(parse);
    const rows=all.filter(r=>r.date>=first);
    const weeks=Array.from({length:span},(_,i)=>{
      const start=add(monday,(i-span+1)*7);
      const begin=iso(start),end=iso(add(start,7));
      return {begin,end,minutes:sum(rows.filter(r=>r.date>=begin && r.date<end))};
    });
    const earliest=all.map(r=>r.date).sort()[0];
    const sample=weeks.slice(0,-1).filter(w=>w.begin>=earliest);
    const pace=sample.length>=2 ? sum(sample)/sample.length : null;
    const total=sum(all), remaining=Math.max(0,800*60-total);
    const finish=pace>0 && remaining ? iso(add(Parser.parseISO(today),Math.ceil(7*remaining/pace))) : null;
    return {first,weeks,rows,pace,finish,total,remaining,sample:sample.length,
      minutes:sum(rows),average:rows.length ? Math.round(sum(rows)/rows.length) : null};
  }
  return {skills,tag,parse,calculate,sum};
})();
