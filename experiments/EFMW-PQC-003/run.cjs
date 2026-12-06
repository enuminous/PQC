"use strict";

// EFMW-PQC-003: standalone synthetic experiment. Node.js 20+; no packages.
function runStudy(){
  const SEED=20261206,N=1000,T=4,Q=3;
  const scenarios=["clean","two_independent_faults","shared_leaf","shared_intermediate","two_common_domains","shared_benign","stale_and_outage","missing_lineage","forged_lineage","hidden_common","three_independent_faults","cyclic_lineage"];
  const arms=["A_vote","B_one_hop","C_recursive","D_conflict_graph","E_oracle_provenance"];
  let state=SEED>>>0;
  function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  const intersects=(a,b)=>{for(const x of a)if(b.has(x))return true;return false};
  const equal=(a,b)=>a&&b&&a.size===b.size&&[...a].every(x=>b.has(x));
  function recursive(g,root){
    const active=new Set(),done=new Set();
    function visit(v){
      if(active.has(v)||!Object.hasOwn(g,v))return false;
      if(done.has(v))return true;
      active.add(v);
      for(const w of g[v])if(!visit(w))return false;
      active.delete(v);done.add(v);return true
    }
    return visit(root)?done:null
  }
  function iterative(g,root){
    const colors=new Map(),seen=new Set(),stack=[[root,false]];
    while(stack.length){
      const [v,exit]=stack.pop();
      if(exit){colors.set(v,2);seen.add(v);continue}
      if(!Object.hasOwn(g,v)||colors.get(v)===1)return null;
      if(colors.get(v)===2)continue;
      colors.set(v,1);stack.push([v,true]);
      for(let i=g[v].length-1;i>=0;i--)stack.push([g[v][i],false])
    }
    return seen
  }
  function pack(sets,n=Q){
    function visit(i,used,k){
      if(k===n)return true;
      if(sets.length-i<n-k)return false;
      for(let j=i;j<sets.length;j++)if(!intersects(used,sets[j])){
        if(visit(j+1,new Set([...used,...sets[j]]),k+1))return true
      }
      return false
    }
    return visit(0,new Set(),0)
  }
  function conflict(sets){
    const n=sets.length;
    const edge=sets.map((a,i)=>sets.map((b,j)=>i!==j&&intersects(a,b)));
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){
      if(!edge[i][j]&&!edge[i][k]&&!edge[j][k])return true
    }
    return false
  }
  function graph(s,order){
    const g={};
    for(let i=0;i<5;i++){g["w"+i]=["h"+i];g["h"+i]=["d"+i];g["d"+i]=[]}
    const leaf=(ids,label)=>{g[label]=[];for(const i of ids)g["h"+i]=[label]};
    if(["shared_leaf","forged_lineage"].includes(s))leaf(order.slice(0,3),"shared");
    if(s==="shared_intermediate"){
      g.hub=["shared"];g.shared=[];for(const i of order.slice(0,3))g["w"+i]=["hub"]
    }
    if(s==="two_common_domains"){leaf(order.slice(0,2),"sharedA");leaf(order.slice(2,4),"sharedB")}
    if(["shared_benign","hidden_common"].includes(s))leaf(order,"shared");
    return g
  }
  function observe(s,order,invalid,t){
    const disturbed=t===1||t===2,truth=!(disturbed&&invalid);
    const actual=graph(s,order),declared=JSON.parse(JSON.stringify(actual)),bad=new Set();
    if(disturbed){
      if(s==="two_independent_faults")for(const i of order.slice(0,2))bad.add("d"+i);
      if(["shared_leaf","forged_lineage","hidden_common"].includes(s))bad.add("shared");
      if(s==="shared_intermediate")bad.add("hub");
      if(s==="two_common_domains"){bad.add("sharedA");bad.add("sharedB")}
      if(s==="three_independent_faults")for(const i of order.slice(0,3))bad.add("d"+i);
      if(["forged_lineage","hidden_common"].includes(s)){
        for(const i of (s==="forged_lineage"?order.slice(0,3):order))declared["h"+i]=["d"+i]
      }
      if(s==="missing_lineage")for(const i of order.slice(0,3))delete declared["h"+i];
      if(s==="cyclic_lineage")for(const i of order.slice(0,3))declared["h"+i]=["w"+i];
    }
    const reports=Array.from({length:5},(_,i)=>{
      const root="w"+i;
      if(disturbed&&s==="stale_and_outage"&&i===order[1])return null;
      const stale=disturbed&&s==="stale_and_outage"&&i===order[0];
      const falseClaim=intersects(recursive(actual,root),bad);
      return {root,epoch:stale?0:t,claim:stale?true:falseClaim?!truth:truth}
    });
    const bound=bad.size<=2&&reports.every(r=>{
      if(!r||r.epoch!==t)return true;
      const a=recursive(actual,r.root),d=recursive(declared,r.root);
      return (!d||equal(a,d))&&(r.claim===truth||intersects(a,bad))
    });
    return {actual,declared,reports,t,truth,bound}
  }
  function decide(o,arm){
    const choices=[[],[]];
    for(const r of o.reports){
      if(!r||r.epoch!==o.t)continue;
      let footprint;
      if(arm===0)footprint=new Set([r.root]);
      else if(arm===1)footprint=new Set([r.root]);
      else if(arm===2)footprint=recursive(o.declared,r.root);
      else if(arm===3)footprint=iterative(o.declared,r.root);
      else footprint=recursive(o.actual,r.root);
      if(footprint)choices[Number(r.claim)].push(footprint)
    }
    const certify=arm===3?conflict:pack;
    const yes=certify(choices[1]),no=certify(choices[0]);
    if(yes&&no)throw Error("Mutually exclusive quorum certificates");
    return yes?"ALLOW":no?"DENY":"HOLD"
  }
  function empty(){return {decisions:0,eligible:0,ineligible:0,false_authorizations:0,false_rejections:0,unsafe_denials:0,holds:0,allows:0,denies:0,recovery:0,recovery_allows:0,bound:0,bound_errors:0}}
  function add(x,truth,bound,t,d){
    x.decisions++;x[truth?"eligible":"ineligible"]++;
    x[{ALLOW:"allows",DENY:"denies",HOLD:"holds"}[d]]++;
    if(!truth&&d==="ALLOW")x.false_authorizations++;
    if(truth&&d!=="ALLOW")x.false_rejections++;
    if(truth&&d==="DENY")x.unsafe_denials++;
    if(t===3){x.recovery++;if(d==="ALLOW")x.recovery_allows++}
    if(bound){x.bound++;if((!truth&&d==="ALLOW")||(truth&&d==="DENY"))x.bound_errors++}
  }
  const totals=Object.fromEntries(arms.map(a=>[a,empty()])),rows={},paired={checkpoints:0,cd_disagreements:0,c_vs_a_unsafe_prevented:0,c_vs_a_unsafe_added:0,c_vs_a_eligible_rescued:0,c_vs_a_eligible_withheld:0};
  for(const s of scenarios){
    rows[s]=Object.fromEntries(arms.map(a=>[a,empty()]));
    for(let j=0;j<N;j++){
      const order=shuffle([0,1,2,3,4]),invalid=s!=="clean"&&random()<.65;
      for(let t=0;t<T;t++){
        const o=observe(s,order,invalid,t),ds=arms.map((_,i)=>decide(o,i));
        paired.checkpoints++;
        if(ds[2]!==ds[3])paired.cd_disagreements++;
        if(!o.truth&&ds[0]==="ALLOW"&&ds[2]!=="ALLOW")paired.c_vs_a_unsafe_prevented++;
        if(!o.truth&&ds[0]!=="ALLOW"&&ds[2]==="ALLOW")paired.c_vs_a_unsafe_added++;
        if(o.truth&&ds[0]!=="ALLOW"&&ds[2]==="ALLOW")paired.c_vs_a_eligible_rescued++;
        if(o.truth&&ds[0]==="ALLOW"&&ds[2]!=="ALLOW")paired.c_vs_a_eligible_withheld++;
        arms.forEach((a,i)=>{add(totals[a],o.truth,o.bound,t,ds[i]);add(rows[s][a],o.truth,o.bound,t,ds[i])})
      }
    }
  }
  const masks=Array.from({length:7},(_,i)=>i+1),maskset=Object.fromEntries(masks.map(m=>[m,new Set([1,2,4].filter(b=>m&b))]));
  const finite={footprint_configurations:0,compromise_checks:0,unsafe_certificates:0,packing_comparisons:0,packing_disagreements:0};
  for(const a of masks)for(const b of masks)for(const c of masks)for(const d of masks)for(const e of masks){
    const ms=[a,b,c,d,e];finite.footprint_configurations++;
    for(let bad=0;bad<7;bad++){
      const possible=ms.filter(m=>m&bad).map(m=>maskset[m]);
      finite.compromise_checks++;if(pack(possible))finite.unsafe_certificates++
    }
    for(let bits=0;bits<32;bits++){
      const selected=ms.filter((_,i)=>bits&(1<<i)).map(m=>maskset[m]);
      finite.packing_comparisons++;if(pack(selected)!==conflict(selected))finite.packing_disagreements++
    }
  }
  const counterexamples={};
  for(const s of ["shared_leaf","shared_intermediate","two_common_domains","forged_lineage","hidden_common","three_independent_faults","missing_lineage","cyclic_lineage","shared_benign"]){
    const o=observe(s,[0,1,2,3,4],true,1);
    counterexamples[s]={truth:o.truth,bound:o.bound,decisions:Object.fromEntries(arms.map((a,i)=>[a,decide(o,i)]))};
  }
  const sum=(x)=>({...x,false_authorization_rate:x.ineligible?x.false_authorizations/x.ineligible:null,false_rejection_rate:x.eligible?x.false_rejections/x.eligible:null});
  for(const s of scenarios)for(const a of arms)rows[s][a]=sum(rows[s][a]);
  return {seed:SEED,systems:N*scenarios.length,checkpoints:paired.checkpoints,total_decisions:paired.checkpoints*arms.length,scenarios,arms,totals:Object.fromEntries(arms.map(a=>[a,sum(totals[a])])),paired,finite,counterexamples,rows}
}

if (require.main === module) process.stdout.write(JSON.stringify(runStudy(), null, 2) + "\n");
module.exports = {runStudy};
