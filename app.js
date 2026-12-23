(function(){
const $=(s,r=document)=>r.querySelector(s), HZ=110;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const PC={};function plate(asp){const k=asp.toFixed(2);return PC[k]||(PC[k]=CH.solve(+k,34,72));}
const store={get(k,d){try{return JSON.parse(localStorage.getItem('chl_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('chl_'+k,JSON.stringify(v))}catch(e){}}};
// ---------- sound
const Snd={ctx:null,on:store.get('snd',true),init(){if(this.ctx||!this.on)return;try{const C=new(window.AudioContext||window.webkitAudioContext)();this.ctx=C;
 this.o=C.createOscillator();this.o.type='sine';this.g=C.createGain();this.g.gain.value=0;this.o2=C.createOscillator();this.o2.type='triangle';this.g2=C.createGain();this.g2.gain.value=0;
 this.o.connect(this.g);this.o2.connect(this.g2);this.g.connect(C.destination);this.g2.connect(C.destination);this.o.start();this.o2.start();
 const buf=C.createBuffer(1,C.sampleRate,C.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.n=C.createBufferSource();this.n.buffer=buf;this.n.loop=true;
 this.nf=C.createBiquadFilter();this.nf.type='bandpass';this.nf.frequency.value=4500;this.nf.Q.value=0.7;this.ng=C.createGain();this.ng.gain.value=0;this.n.connect(this.nf);this.nf.connect(this.ng);this.ng.connect(C.destination);this.n.start();}catch(e){}},
 set(hz,amp,motion){if(!this.ctx)return;const t=this.ctx.currentTime,a=this.on?amp:0;this.o.frequency.setTargetAtTime(hz,t,0.03);this.o2.frequency.setTargetAtTime(hz*2.01,t,0.03);
  this.g.gain.setTargetAtTime(a*0.16,t,0.05);this.g2.gain.setTargetAtTime(a*0.025,t,0.05);this.ng.gain.setTargetAtTime(this.on?motion*0.05:0,t,0.08);},
 silence(){if(this.ctx){const t=this.ctx.currentTime;this.g.gain.setTargetAtTime(0,t,0.05);this.g2.gain.setTargetAtTime(0,t,0.05);this.ng.gain.setTargetAtTime(0,t,0.05);}}};
// ---------- sand sim
class Sand{
 constructor(N){this.N=N;this.u=new Float32Array(N);this.v=new Float32Array(N);this.scatter();this.aref=6;this.R=null;this.P=null;this.motion=0;}
 scatter(){for(let i=0;i<this.N;i++){this.u[i]=Math.random();this.v[i]=Math.random();}}
 set(P,R){this.P=P;this.R=R;}
 step(){const R=this.R,P=this.P;if(!R)return;const A=R.A,GX=P.GX,GY=P.GY,u=this.u,v=this.v,ar=this.aref;let mot=0;const sg=0.02,S=0.02;
  for(let i=0;i<this.N;i++){let x=u[i],y=v[i];const a0=A[Math.min(GY-1,y*GY|0)*GX+Math.min(GX-1,x*GX|0)]/ar;
   let nx=x+(Math.random()*2-1)*S,ny=y+(Math.random()*2-1)*S;if(nx<0)nx=-nx;if(nx>1)nx=2-nx;if(ny<0)ny=-ny;if(ny>1)ny=2-ny;
   const a1=A[Math.min(GY-1,ny*GY|0)*GX+Math.min(GX-1,nx*GX|0)]/ar;mot+=a0/(1+a0);
   if(a1<=a0||Math.random()<Math.exp(-(a1*a1-a0*a0)/sg)){u[i]=nx;v[i]=ny;}}
  this.motion=mot/this.N;}
 draw(ctx,W,H,r){ctx.fillStyle='#d9cfae';const u=this.u,v=this.v;r=r||1.6;for(let i=0;i<this.N;i++)ctx.fillRect(u[i]*W-r/2,v[i]*H-r/2,r,r);}
}
function imgOf(P,w,cell){ // nodal image from weight array
  const c=document.createElement('canvas');c.width=P.GX;c.height=P.GY;const x=c.getContext('2d'),d=x.createImageData(P.GX,P.GY);
  for(let i=0;i<w.length;i++){const t=Math.min(1,w[i]);d.data[i*4]=20+t*215;d.data[i*4+1]=26+t*205;d.data[i*4+2]=34+t*160;d.data[i*4+3]=255;}x.putImageData(d,0,0);return c;}
function drawNodal(canvas,P,w,size){const asp=P.aspect;const W=size,H=Math.round(size*Math.min(asp,2));if(asp>=1){canvas.width=Math.round(size/asp);canvas.height=size;}else{canvas.width=size;canvas.height=Math.round(size*asp);}
  const x=canvas.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(imgOf(P,w),0,0,canvas.width,canvas.height);}
// ---------- bench
class Bench{
 constructor(host,o){this.o=o;this.asp=o.asp||1;this.P=plate(this.asp);this.w=o.w||this.P.modes[0].w;this.p=o.p||[0.07,0.07];this.lock=!!o.lock;this.gain=1;this.sweep=false;this.heat=false;
  this.sand=new Sand(7500);this.build(host);this.setPlate(this.asp,true);this.recompute();this.raf=requestAnimationFrame(t=>this.loop(t));this.alive=true;this.last=0;}
 build(host){
  host.innerHTML='';const g=el('div','bench');const L=el('div');const wrap=el('div','platewrap');this.cv=el('canvas');this.cv.id='plate';wrap.appendChild(this.cv);
  const bar=el('div','row','');this.bShake=el('button','btn','Re-sprinkle sand');this.bHeat=el('button','btn','Show motion');bar.append(this.bShake,this.bHeat);wrap.appendChild(bar);L.appendChild(wrap);
  const Rr=el('div');this.side=Rr;
  const pf=el('div','panel');pf.innerHTML='<h3>Pitch</h3><div class="row"><span class="big-hz" id="hz">—</span><span class="sub" id="mname"></span></div><canvas id="curve" width="900" height="150"></canvas><div class="row"><button class="btn" id="f-b">«</button><button class="btn" id="f-s">‹</button><input type="range" id="fsl" min="0" max="1000" step="1"><button class="btn" id="f-a">›</button><button class="btn" id="f-f">»</button></div><div class="row"><button class="btn" id="sw">Sweep ▸</button><label>drive <input type="range" id="gn" min="-10" max="10" value="0" style="width:120px"></label><span class="sub">← → fine, Shift = finer. Drag the curve or the plate.</span></div>';
  Rr.appendChild(pf);this.pf=pf;this.extra=el('div');Rr.appendChild(this.extra);g.append(L,Rr);host.appendChild(g);
  this.curveC=$('#curve',pf);this.hz=$('#hz',pf);this.mname=$('#mname',pf);this.fsl=$('#fsl',pf);
  this.wmin=0.55;
  const setFromX=(e)=>{const r=this.curveC.getBoundingClientRect();const t=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));this.setW(this.wmin*Math.pow(this.wmax/this.wmin,t));};
  let dragC=false;this.curveC.onpointerdown=e=>{dragC=true;this.curveC.setPointerCapture(e.pointerId);setFromX(e);Snd.init();};this.curveC.onpointermove=e=>{if(dragC)setFromX(e);};this.curveC.onpointerup=()=>dragC=false;
  this.curveC.onwheel=e=>{e.preventDefault();this.setW(this.w*Math.pow(1.002,-Math.sign(e.deltaY)*(e.shiftKey?0.2:1)*5));};
  this.fsl.oninput=()=>{this.setW(this.wmin*Math.pow(this.wmax/this.wmin,this.fsl.value/1000));};
  $('#f-b',pf).onclick=()=>this.setW(this.w*0.95);$('#f-f',pf).onclick=()=>this.setW(this.w*1.05);$('#f-s',pf).onclick=()=>this.setW(this.w*0.995);$('#f-a',pf).onclick=()=>this.setW(this.w*1.005);
  $('#sw',pf).onclick=()=>{this.sweep=!this.sweep;$('#sw',pf).textContent=this.sweep?'Sweep ■':'Sweep ▸';Snd.init();};
  $('#gn',pf).oninput=e=>{this.gain=Math.pow(2,e.target.value/5);this.sand.aref=6/this.gain;};
  this.bShake.onclick=()=>this.sand.scatter();this.bHeat.onclick=()=>{this.heat=!this.heat;this.bHeat.textContent=this.heat?'Hide motion':'Show motion';};
  let dragP=false;const mv=e=>{if(this.lock)return;const r=this.cv.getBoundingClientRect();this.p=[Math.max(0.02,Math.min(0.98,(e.clientX-r.left)/r.width)),Math.max(0.02,Math.min(0.98,(e.clientY-r.top)/r.height))];this.recompute();};
  this.cv.onpointerdown=e=>{Snd.init();dragP=true;this.cv.setPointerCapture(e.pointerId);mv(e);};this.cv.onpointermove=e=>{if(dragP)mv(e);};this.cv.onpointerup=()=>dragP=false;
  this.kd=e=>{if(!this.alive)return;if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.activeElement.type!=='range')return;const k=e.key;if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();const s=(e.shiftKey?0.0004:0.002)*(k==='ArrowRight'?1:-1);this.setW(this.w*(1+s));}};
  window.addEventListener('keydown',this.kd);}
 setPlate(asp,quiet){this.asp=asp;this.P=plate(asp);const M=Math.min(560,Math.max(300,(this.cv.parentNode.clientWidth||560)-20));let W,H;if(asp>=1){H=M;W=Math.round(M/asp);}else{W=M;H=Math.round(M*asp);}
  if(W<200)W=200;this.cv.width=W*2;this.cv.height=H*2;this.cv.style.width=W+'px';this.cv.style.height=H+'px';
  const last=this.P.modes[this.P.modes.length-1];this.wmax=last.w*1.04;this.w=Math.max(this.wmin,Math.min(this.wmax,this.w));this.sand.scatter();if(!quiet)this.recompute();this.drawCurve();}
 setW(w){this.w=Math.max(this.wmin,Math.min(this.wmax,w));this.recompute();Snd.init();}
 setP(p){this.p=p;this.recompute();}
 recompute(){this.R=CH.response(this.P,this.w,this.p[0],this.p[1]*this.asp,0.008);this.sand.set(this.P,this.R);
  this.cur=CH.curve(this.P,this.p[0],this.p[1]*this.asp,this.wmin,this.wmax,700,0.008);this.curKey=this.p.join(',')+this.asp;{const n=this.cur.length,k=Math.max(0,Math.min(n-1,Math.round(Math.log(this.w/this.wmin)/Math.log(this.wmax/this.wmin)*(n-1)))),off=Math.max(2,Math.round(0.06/Math.log(this.wmax/this.wmin)*(n-1)));let pk=0,mx=0,mn=1e30;for(let d=-3;d<=3;d++){const q=this.cur[Math.max(0,Math.min(n-1,k+d))];if(q>pk)pk=q;}for(let d=-off;d<=off;d++){const q=this.cur[Math.max(0,Math.min(n-1,k+d))];if(q>mx)mx=q;if(q<mn)mn=q;}this.peak=pk>=0.4*mx?pk/mn:0;}
  this.hz.textContent=Math.round(this.w*HZ)+' Hz';let nm='';for(let i=0;i<this.P.modes.length;i++){if(Math.abs(this.P.modes[i].w/this.w-1)<0.012){nm='near mode '+(i+1);break;}}this.mname.textContent=nm;
  this.fsl.value=Math.round(1000*Math.log(this.w/this.wmin)/Math.log(this.wmax/this.wmin));this.drawCurve();if(this.o.onChange)this.o.onChange(this);}
 drawCurve(){const c=this.curveC,x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);x.fillStyle='#0a0e13';x.fillRect(0,0,W,H);const cur=this.cur;if(!cur)return;
  let mx=0;for(const v of cur)mx=Math.max(mx,v);const lo=Math.log10(mx)-4;
  const X=w=>Math.log(w/this.wmin)/Math.log(this.wmax/this.wmin)*W;
  x.strokeStyle='#26303d';x.lineWidth=1;x.fillStyle='#6a7686';x.font='18px system-ui';
  this.P.modes.forEach((m,i)=>{const px=X(m.w);x.beginPath();x.moveTo(px,0);x.lineTo(px,H-18);x.stroke();if(i<40)x.fillText(i+1,px-4,H-3);});
  x.beginPath();x.strokeStyle='#c9a35a';x.lineWidth=2;for(let k=0;k<cur.length;k++){const t=(Math.log10(cur[k]+1e-12)-lo)/(4);const y=(H-20)*(1-Math.max(0,Math.min(1,t)))+2;k?x.lineTo(k/(cur.length-1)*W,y):x.moveTo(0,y);}x.stroke();
  x.strokeStyle='#e9e4d6';x.lineWidth=2;const cx=X(this.w);x.beginPath();x.moveTo(cx,0);x.lineTo(cx,H);x.stroke();}
 loop(t){if(!this.alive)return;this.raf=requestAnimationFrame(t=>this.loop(t));
  if(this.sweep){this.w=Math.min(this.wmax,this.w*1.0012);if(this.w>=this.wmax)this.sweep=false;this.recompute();}
  const c=this.cv,x=c.getContext('2d'),W=c.width,H=c.height;x.fillStyle='#161d27';x.fillRect(0,0,W,H);
  if(this.heat&&this.R){const P=this.P,A=this.R.A,mx=this.R.max||1;const id=x.createImageData(P.GX,P.GY);for(let i=0;i<A.length;i++){const a=Math.min(1,A[i]/(mx*0.9));id.data[i*4]=30+a*40;id.data[i*4+1]=45+a*110;id.data[i*4+2]=60+a*170;id.data[i*4+3]=255;}
   const tc=document.createElement('canvas');tc.width=P.GX;tc.height=P.GY;tc.getContext('2d').putImageData(id,0,0);x.imageSmoothingEnabled=true;x.drawImage(tc,0,0,W,H);}
  {const t0=performance.now();let n=0;do{this.sand.step();n++;}while(n<8&&(n<2||performance.now()-t0<9));this.fps=n;}this.sand.draw(x,W,H,3.2);
  const px=this.p[0]*W,py=this.p[1]*H;x.strokeStyle=this.lock?'#7a8ea3':'#c9a35a';x.lineWidth=3;x.beginPath();x.arc(px,py,14,0,6.3);x.stroke();x.fillStyle=this.lock?'#7a8ea3':'#c9a35a';x.beginPath();x.arc(px,py,4,0,6.3);x.fill();
  if(this.lock){x.font='20px system-ui';x.fillText('driver (fixed)',Math.min(W-150,px+20),py+6);}
  const amp=this.R?Math.tanh(this.R.max/60):0;Snd.set(this.w*HZ,amp,Math.min(1,this.sand.motion*2));}
 destroy(){this.alive=false;cancelAnimationFrame(this.raf);window.removeEventListener('keydown',this.kd);Snd.silence();}
}
// ---------- views
let cur=null,tab='match';
const main=$('#main'),tabsE=$('#tabs');
function clear(){document.querySelectorAll('.ov.win').forEach(e=>e.remove());if(cur&&cur.destroy)cur.destroy();cur=null;}
const TABS=[['match','Match'],['sandbox','Sandbox'],['atlas','Atlas'],['learn','Learn']];
TABS.forEach(([k,n])=>{const b=el('button','',n);b.dataset.k=k;b.onclick=()=>go(k);tabsE.appendChild(b);});
function go(k,arg){tab=k;clear();[...tabsE.children].forEach(b=>b.classList.toggle('on',b.dataset.k===k));history.replaceState(null,'','#'+k);({match:viewMatch,sandbox:viewSandbox,atlas:viewAtlas,learn:viewLearn})[k](arg);}
function targetOf(L){const P=plate(L.asp),m=P.modes[L.mode-1];const R=CH.response(P,m.w,L.p[0],L.p[1]*L.asp,0.008);return {P,R,w:m.w,nod:CH.nodal(R),dnod:CH.nodal(R,0.06)};}
function viewMatch(){
  main.innerHTML='';const done=store.get('done',{});const g=el('div','lv');
  const h=el('div','panel','<h3>Commissions</h3><p>Each card is a figure that a plate once drew. Tune the pitch (and, when it isn\'t fixed, the driver position) until your sand makes the same figure.</p>');main.appendChild(h);
  LEVELS.forEach((L,i)=>{const c=el('div','lvc');const cv=el('canvas');const T=targetOf(L);drawNodal(cv,T.P,T.dnod,110);c.appendChild(cv);c.appendChild(el('div','',`<b>${i+1}. ${L.name}</b>`));c.appendChild(el('div','st',done[i]?'★'.repeat(done[i]):'·'));c.onclick=()=>playLevel(i);g.appendChild(c);});
  main.appendChild(g);}
function playLevel(i){
  clear();const L=LEVELS[i],T=targetOf(L);main.innerHTML='';const host=el('div');main.appendChild(host);
  let assisted=false,t0=performance.now(),hold=0,solved=false,last=performance.now();
  const b=new Bench(host,{asp:L.asp,p:L.lock?L.p.slice():[0.2,0.8],lock:L.lock,w:T.w*(i%2?0.8:1.25),onChange:null});cur=b;
  const pn=el('div','panel');pn.innerHTML=`<h3>Commission ${i+1} · ${L.name}</h3><p>${L.brief}</p><div class="row"><canvas id="tg" style="border-radius:4px"></canvas><div style="flex:1;min-width:140px"><div class="sub">match</div><div class="meter"><i id="mt"></i></div><div class="sub" id="ms" style="margin-top:6px"></div></div></div><div class="row"><button class="btn" id="as">Assist: snap to nearest resonance</button><button class="btn" id="bk">‹ Commissions</button></div>`;
  b.extra.appendChild(pn);drawNodal($('#tg',pn),T.P,T.dnod,170);{const th=el('canvas','thumb');drawNodal(th,T.P,T.dnod,90);th.title='target';b.cv.parentNode.appendChild(th);}
  $('#bk',pn).onclick=()=>go('match');
  $('#as',pn).onclick=()=>{assisted=true;let bi=0,bd=9;b.P.modes.forEach((m,k)=>{const d=Math.abs(Math.log(m.w/b.w));if(d<bd){bd=d;bi=k;}});b.setW(b.P.modes[bi].w);};
  function upd(bn){const s=CH.similarity(CH.nodal(bn.R),T.nod),str=bn.peak/2;b.sim=s;b.str=str;const m=$('#mt',pn);if(!m)return;m.style.width=Math.max(0,Math.min(1,(s-0.2)/0.7))*100+'%';
    $('#ms',pn).textContent=s>0.88?(str<1?'Right shape but barely moving — find the resonance':'Almost there — hold still'):s>0.6?'Warm':'Nothing like it yet';}
  b.o.onChange=upd;upd(b);
  const tick=()=>{if(cur!==b||solved)return;const now=performance.now(),dt=now-last;last=now;if(b.sim>0.9&&b.str>1)hold+=dt;else hold=0;if(hold>1500){solved=true;win();return;}requestAnimationFrame(tick);};requestAnimationFrame(tick);
  function win(){const secs=(performance.now()-t0)/1000;let st=3;if(assisted)st--;if(secs>240)st--;st=Math.max(1,st);const d=store.get('done',{});d[i]=Math.max(d[i]||0,st);store.set('done',d);
    const ov=el('div','ov win');const c=el('div','card tcard',`<h2>Figure matched</h2><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div><p>You found <b>${Math.round(b.w*HZ)} Hz</b>${b.mname.textContent?' ('+b.mname.textContent+')':''} in ${Math.round(secs)} s${assisted?' with assist':''}.</p><p class="sub">${st<3?'Three stars: no assist, under four minutes.':'Clean.'}</p>`);
    const nx=el('button','btn pri',i+1<LEVELS.length?'Next commission ›':'All commissions');nx.onclick=()=>{ov.remove();i+1<LEVELS.length?playLevel(i+1):go('match');};const st2=el('button','btn','Stay and play');st2.onclick=()=>ov.remove();
    const r=el('div','row');r.style.justifyContent='center';r.append(nx,st2);c.appendChild(r);ov.appendChild(c);document.body.appendChild(ov);}
}
function viewSandbox(arg){
  main.innerHTML='';const host=el('div');main.appendChild(host);arg=arg||{};const b=new Bench(host,{asp:arg.asp||1,p:arg.p||[0.5,0.5],w:arg.w,lock:false});cur=b;
  const pn=el('div','panel');pn.innerHTML=`<h3>Plate</h3><div class="row"><label>shape (height ÷ width) <b id="av">${b.asp.toFixed(2)}</b></label><input type="range" id="as" min="50" max="200" value="${Math.round(b.asp*100)}"></div><p class="sub">Free edges all round. Click the plate to move the driver. A node can't be driven: if nothing happens at a resonance, you're sitting on that mode's still line. Try the centre, the corners, and halfway along an edge.</p>`;
  b.extra.appendChild(pn);const sl=$('#as',pn);sl.oninput=()=>$('#av',pn).textContent=(sl.value/100).toFixed(2);sl.onchange=()=>{b.setPlate(sl.value/100);};
}
function viewAtlas(){
  main.innerHTML='';const top=el('div','panel','<h3>Atlas of modes</h3><div class="row"><label>plate shape <b id="av">1.00</b></label><input type="range" id="as" min="50" max="200" value="100" style="max-width:300px"></div><p class="sub">Each tile is one natural mode: bright where the plate stays still. Click one to drive the plate at that pitch.</p>');main.appendChild(top);const grid=el('div','atlas');main.appendChild(grid);
  function fill(asp){grid.innerHTML='';const P=plate(asp);P.modes.slice(0,30).forEach((m,i)=>{const c=el('div','lvc');const cv=el('canvas');const w=new Float32Array(m.W.length);for(let k=0;k<w.length;k++){const t=Math.abs(m.W[k])/0.1;w[k]=Math.exp(-t*t);}drawNodal(cv,P,w,100);c.appendChild(cv);c.appendChild(el('div','',`<b>${i+1}</b> · ${Math.round(m.w*HZ)} Hz`));
    c.onclick=()=>{let bi=0,bv=0;for(let k=0;k<m.W.length;k++){const a=Math.abs(m.W[k]);const ix=k%P.GX,iy=(k/P.GX)|0;if(a>bv*1.0001&&ix>1&&iy>1&&ix<P.GX-2&&iy<P.GY-2){bv=a;bi=k;}}const u=0.5*0+((bi%P.GX)+0.5)/P.GX,v=((bi/P.GX|0)+0.5)/P.GY;
      tab='sandbox';[...tabsE.children].forEach(b=>b.classList.toggle('on',b.dataset.k==='sandbox'));clear();viewSandbox({asp,w:m.w,p:[Math.max(.04,Math.min(.96,u)),Math.max(.04,Math.min(.96,v))]});};grid.appendChild(c);});}
  const sl=$('#as',top);sl.oninput=()=>$('#av',top).textContent=(sl.value/100).toFixed(2);sl.onchange=()=>fill(sl.value/100);fill(1);
}
function viewLearn(){
  main.innerHTML='';const d=el('div','learn');d.innerHTML=`<h2 style="color:var(--brass)">How a plate draws a picture</h2>
<p>In 1787 Ernst Chladni drew a violin bow across the edge of a brass plate dusted with sand. The sand jumped, then settled into crisp lines. Napoleon, so the story goes, offered a prize for anyone who could explain the shapes; Sophie Germain won it a generation later, by writing down the equation of a vibrating plate.</p>
<h3>Modes</h3><p>A free plate can ring in a set of shapes, each with its own pitch. In a mode every point swings in step, some by a lot, some not at all. The still places are the <b>nodal lines</b>. Sand, bounced by the moving areas, random-walks until it lands on a line, where it stops being kicked.</p>
<h3>Why the pitch must be right</h3><p>Push the plate at some other pitch and the response is a smear of many modes at small amplitude. Push it at a mode's own pitch and that mode soars: the resonance curve above has a sharp peak, only about half a percent wide. That is why the fine keys exist.</p>
<h3>Why the position matters</h3><p>A mode can only be driven where it moves. Tap exactly on a nodal line and that mode doesn't respond at all. On a square plate there are pairs of modes with <i>exactly</i> the same pitch (mirror images across a diagonal, for instance). Which blend you get depends on where you drive, and the figures can shift from a grid to a diamond as you slide the puck.</p>
<h3>How these are computed</h3><p>The free plate has no closed-form solution. These modes come from the Rayleigh–Ritz method: take the free–free beam functions in x and y (plus the two rigid ones), integrate the plate's bending energy over the product basis, and diagonalise the 81 × 81 stiffness matrix with Jacobi rotations. For a free square plate with Poisson's ratio 0.3 the first modes come out at 1 : 1.46 : 1.81 : 2.59 : 2.59 : 4.55, matching the published values. Everything runs in your browser; changing the plate shape recomputes it.</p>
<h3>How to play</h3><p><b>Match</b>: tune the pitch (drag the curve, use the arrow keys) until the live sand makes the target figure. <b>Sandbox</b>: any shape, any pitch. <b>Atlas</b>: every mode up to number 30.</p>`;main.appendChild(d);}
// ---------- shell
$('#aboutb').onclick=()=>$('#about').hidden=false;$('#aboutx').onclick=()=>$('#about').hidden=true;
const mu=$('#mute');const mf=()=>mu.style.opacity=Snd.on?1:.4;mf();mu.onclick=()=>{Snd.on=!Snd.on;store.set('snd',Snd.on);mf();if(Snd.on)Snd.init();else Snd.silence();};
// title
(function(){const P=plate(1),c=$('#tcan'),x=c.getContext('2d');const s=new Sand(5000);const ks=[5,8,11,6];let ki=0,tt=0;const setk=()=>{const m=P.modes[ks[ki%ks.length]];s.set(P,CH.response(P,m.w,0.31,0.17,0.008));s.aref=5;};setk();
 let on=true;(function f(){if(!on)return;requestAnimationFrame(f);tt++;if(tt%420===0){ki++;setk();s.scatter();}x.fillStyle='#161d27';x.fillRect(0,0,c.width,c.height);s.step();s.step();s.draw(x,c.width,c.height,3);})();
 $('#go').onclick=()=>{on=false;$('#title').hidden=true;Snd.init();};})();
const h=location.hash.slice(1);const init=TABS.find(t=>t[0]===h);go(init?h:'match');
if(location.search.indexOf('skip=1')>=0)$('#title').hidden=true;
window.__chladni={go,playLevel,get bench(){return cur},CH,plate,LEVELS,targetOf};
})();
