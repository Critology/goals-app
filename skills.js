"use strict";

// Each leaf connects a concrete competency with its course weeks and review cards.
const skillTree = [
  ["Mathematics", [
    ["algebra","Linear algebra",[1],"product transpose dot rank","Predict the output shape of a matrix product and verify it in NumPy.",/linear algebra|matrix decomposition/i],
    ["calculus","Calculus",[1],"grad","Derive a gradient on paper, then check it with finite differences.",/gradient|derivative/i],
    ["stats","Probability & statistics",[2],"variance","Simulate repeated samples and explain how their means vary.",/stats|bayes/i],
    ["experiment","Experiment design",[13],"ab","Design an A/B test with a primary metric and a sample size estimate."]
  ]],
  ["Programming", [
    ["python","Python",[1,2],"yield list","Build a Matrix class with equality, addition and multiplication tests.",/python|oop project/i],
    ["git","Developer tools",[1],"git","Resolve a merge conflict and explain why you kept each change.",/git|bash/i],
    ["dsa","Algorithms",[2,3,18],"lookup bfs complexity","Solve a graph problem and explain the time and space complexity.",/leetcode|trees, graphs/i]
  ]],
  ["Machine learning", [
    ["models","Classical models",[2,3,4],"baseline","Train a linear model from scratch and compare it with scikit-learn.",/linear regression|from scratch|boosting/i],
    ["evaluation","Model evaluation",[4,16],"leak precision recall","Explain a precision and recall tradeoff using a confusion matrix.",/sklearn|tests/i],
    ["network","Neural networks",[5,9],"relu dropout","Explain backpropagation and implement a small training loop.",/neural|karpathy|micrograd|regularization/i],
    ["vision","Computer vision",[6],"cnn","Train an image classifier and inspect the errors on a validation set."],
    ["text","Transformers & LLMs",[7,8],"attention rag","Explain self-attention and compare a fine-tuned model with a simple baseline.",/transformer|attention|gpt|llm|tokenization|rag/i],
    ["series","Forecasting & recommenders",[17],"forecast","Compare a rolling forecast with a seasonal baseline."]
  ]],
  ["Data engineering", [
    ["sql","SQL",[10],"sql","Use a window function to calculate a rolling seven-day total."],
    ["pipeline","Data pipelines",[11],"etl","Rerun a daily data load and show that it creates no duplicates."],
    ["cloud","Spark & cloud",[12],"spark","Explain the cost of a shuffle and how you would measure it."],
    ["ops","MLOps",[14],"drift","Deploy a model with a health check and monitor a change in its inputs."]
  ]],
  ["Portfolio & interviews", [
    ["capstone","Capstone",[15,16,19],"","Show a reproducible project with a baseline, tests and a clear result.",/capstone|full build/i],
    ["interviews","Interview practice",[16,18,19,20],"median","Give a timed project walkthrough and answer a technical follow-up.",/interview|star stor/i]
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
