const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8861/index.html?skip=1');await p.waitForTimeout(500);
const n=await p.evaluate(()=>__chladni.LEVELS.length);
for(let i=0;i<n;i++){
 const r=await p.evaluate(i=>{const C=__chladni;C.playLevel(i);const B=C.bench,L=C.LEVELS[i],T=C.targetOf(L);
  const out={lvl:i+1};
  const tryAt=(pt,w)=>{B.p=pt;B.w=w;B.recompute();return [B.sim,B.str]};
  // exact
  let best=[0,0,null];
  const pts=L.lock?[L.p]:[[0.2,0.8],[0.3,0.25],[0.08,0.08],[0.5,0.5],L.p];
  for(const pt of pts){for(let k=0;k<B.P.modes.length;k++){const w=B.P.modes[k].w;const [s,st]=tryAt(pt,w);if(st>=1&&s>best[0])best=[s,st,k+1,pt];}}
  out.best=best;
  // detune
  const m=B.P.modes[L.mode-1];B.p=L.lock?L.p:L.p;B.w=m.w*1.01;B.recompute();out.d1=B.sim;B.w=m.w*0.985;B.recompute();out.d2=B.sim;
  return out;},i);
 console.log(JSON.stringify(r));}
console.log(errs);await b.close()})();
