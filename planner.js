"use strict";

// Pure scheduling rules. Keep the saved queue order and never split a notebook task.
const DayPlanner = (() => {
  const due=(t,date)=>!t.done && t.date<=date;
  const sum=tasks=>tasks.reduce((n,t)=>n+t.minutes,0);
  function budget(plan,date,logged){
    const limit=plan.override?.date===date ? plan.override.minutes : plan.dailyMinutes??135;
    const finished=sum(plan.tasks.filter(t=>t.done && t.date===date));
    const used=Math.max(logged,finished);
    return {limit,used,left:Math.max(0,limit-used)};
  }

  function balance(plan,date,logged,running){
    const {limit,used,left}=budget(plan,date,logged);
    const normal=plan.dailyMinutes??135;
    const fixed=t=>t.fixed || t.id===running;
    const candidates=plan.tasks.filter(t=>due(t,date) ||
      (!t.done && t.deferredFrom && t.date>date && !fixed(t)));
    const movable=new Set(candidates.filter(t=>!fixed(t)));
    const reserved=new Map();
    for(const t of plan.tasks){
      if(t.done || movable.has(t))continue;
      const d=t.date<date?date:t.date;
      reserved.set(d,(reserved.get(d)||0)+t.minutes);
    }
    const loads=new Map(reserved);
    const changes=[];
    let cursor=date;
    for(const t of movable){
      // A long block gets a day of its own. Never keep deferring it indefinitely.
      function fits(){
        const load=loads.get(cursor)||0;
        const capacity=cursor===date?left:normal;
        return load+t.minutes<=capacity ||
          (t.minutes>normal && load===0 && (cursor!==date || (used===0 && limit>=normal)));
      }
      while(!fits())cursor=Parser.isoDate(Parser.addDays(Parser.parseISO(cursor),1));
      loads.set(cursor,(loads.get(cursor)||0)+t.minutes);
      if(cursor===date && t.date<=date)continue;
      if(t.date!==cursor)changes.push({id:t.id,title:t.title,minutes:t.minutes,from:t.date,to:cursor});
    }
    const overload=[...loads].filter(([d,m])=>m>(d===date?left:normal)).sort(([a],[b])=>a.localeCompare(b));
    return {changes,loads,overload,limit,used,left};
  }

  function apply(plan,date,result){
    const changes=new Map(result.changes.map(c=>[c.id,c]));
    for(const task of plan.tasks){
      const change=changes.get(task.id);
      if(!change)continue;
      if(change.to>date)task.deferredFrom ||= task.date;
      else delete task.deferredFrom;
      task.date=change.to;
    }
  }

  function suggestions(plan,date,week,space){
    const blocks=[];
    for(const task of week?.tasks||[]){
      if(space<45)break;
      if(task.done || blocks.some(b=>b.key===task.key) ||
        plan.tasks.some(t=>t.key===task.key && (!t.done || t.date===date)))continue;
      const block={id:date+"/"+week.week+"/"+task.key,title:task.text,key:task.key,date,minutes:45,done:false};
      blocks.push(block);
      space-=45;
    }
    return blocks;
  }
  function prepare(plan,date,logged,running,week){
    if(plan.prepared===date)return;
    const adaptive=plan.autoBalance && plan.dailyMinutes>0;
    if(adaptive)apply(plan,date,balance(plan,date,logged,running));
    const active=plan.tasks.filter(t=>t.date===date || due(t,date));
    let space=plan.dailyMinutes>0?budget(plan,date,logged).left-sum(active.filter(t=>!t.done)):135;
    if(!adaptive)space=Math.min(space,(3-active.length)*45);
    plan.tasks.push(...suggestions(plan,date,week,space));
    plan.prepared=date;
  }
  return {budget,balance,apply,prepare,suggestions};
})();
if(typeof module!=="undefined")module.exports=DayPlanner;
