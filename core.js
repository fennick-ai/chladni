// Chladni: free rectangular plate modes by Rayleigh-Ritz with free-free beam functions.
(function(root){
const NU=0.3, NB=9;
function lambdas(n){ // roots of cos l cosh l = 1, excluding rigid
  const out=[]; let g=4.73;
  for(let k=0;k<n;k++){
    let l = k===0?4.730041: (2*k+3)*Math.PI/2;
    for(let it=0;it<60;it++){const f=Math.cos(l)*Math.cosh(l)-1, d=-Math.sin(l)*Math.cosh(l)+Math.cos(l)*Math.sinh(l); const s=f/d; l-=s; if(Math.abs(s)<1e-14)break;}
    out.push(l);
  } return out;
}
// 1D basis function values & derivatives at x in [0,1]
function mkBasis(nb){
  const L=lambdas(nb-2), P=[];
  P.push({rigid:0}); P.push({rigid:1});
  for(const l of L){
    const ch=Math.cosh(l), sh=Math.sinh(l);
    const num=ch-Math.cos(l), den=sh-Math.sin(l);
    const sg=num/den;
    // 1-sigma computed stably
    const om=(-Math.exp(-l)-Math.sin(l)+Math.cos(l))/den;
    P.push({l,sg,om});
  }
  function ev(i,x){ // returns [f,f',f'']
    const p=P[i];
    if(p.rigid===0) return [1,0,0];
    if(p.rigid===1) return [Math.sqrt(3)*(1-2*x),-2*Math.sqrt(3),0];
    const l=p.l, c=Math.cos(l*x), s=Math.sin(l*x), a=p.om/2*Math.exp(l*(x-1))*Math.exp(l), b=(2-p.om)/2*Math.exp(-l*x);
    // use e^{l x} with (1-sigma)/2: om/2*e^{lx}
    const ep=p.om/2*Math.exp(l*x), em=(1+p.sg)/2*Math.exp(-l*x);
    return [c+ep+em-p.sg*s, l*(-s+ep-em-p.sg*c), l*l*(-c+ep+em+p.sg*s)];
  }
  // normalise
  const NQ=600, xs=[], ws=[];
  const gl=[[-0.9061798459,0.2369268851],[-0.5384693101,0.4786286705],[0,0.5688888889],[0.5384693101,0.4786286705],[0.9061798459,0.2369268851]];
  const seg=NQ/5;
  for(let s=0;s<seg;s++)for(const [t,w] of gl){xs.push((s+0.5+t/2)/seg); ws.push(w/2/seg);}
  const sc=[];
  for(let i=0;i<nb;i++){let q=0;for(let k=0;k<xs.length;k++){const v=ev(i,xs[k])[0];q+=v*v*ws[k];} sc.push(1/Math.sqrt(q));}
  const evn=(i,x)=>{const r=ev(i,x);return [r[0]*sc[i],r[1]*sc[i],r[2]*sc[i]];};
  // matrices
  const A=[],B=[],C=[],E=[];
  for(let i=0;i<nb;i++){A.push(new Float64Array(nb));B.push(new Float64Array(nb));C.push(new Float64Array(nb));E.push(new Float64Array(nb));}
  for(let k=0;k<xs.length;k++){
    const v=[];for(let i=0;i<nb;i++)v.push(evn(i,xs[k]));
    for(let i=0;i<nb;i++)for(let j=0;j<nb;j++){const w=ws[k];A[i][j]+=v[i][0]*v[j][0]*w;B[i][j]+=v[i][2]*v[j][0]*w;C[i][j]+=v[i][2]*v[j][2]*w;E[i][j]+=v[i][1]*v[j][1]*w;}
  }
  return {ev:evn,A,B,C,E,nb};
}
function jacobi(Mx,n){ // symmetric eigen, Mx array of Float64Array rows; returns {vals,vecs[k][i]}
  const a=Mx.map(r=>Float64Array.from(r)), V=[];
  for(let i=0;i<n;i++){const r=new Float64Array(n);r[i]=1;V.push(r);}
  for(let sw=0;sw<60;sw++){
    let off=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)off+=a[i][j]*a[i][j];
    if(off<1e-22)break;
    for(let p=0;p<n-1;p++)for(let q=p+1;q<n;q++){
      const apq=a[p][q]; if(Math.abs(apq)<1e-30)continue;
      const th=(a[q][q]-a[p][p])/(2*apq);
      const t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)), c=1/Math.sqrt(t*t+1), s=t*c;
      for(let k=0;k<n;k++){const akp=a[k][p],akq=a[k][q];a[k][p]=c*akp-s*akq;a[k][q]=s*akp+c*akq;}
      for(let k=0;k<n;k++){const apk=a[p][k],aqk=a[q][k];a[p][k]=c*apk-s*aqk;a[q][k]=s*apk+c*aqk;}
      for(let k=0;k<n;k++){const vkp=V[k][p],vkq=V[k][q];V[k][p]=c*vkp-s*vkq;V[k][q]=s*vkp+c*vkq;}
    }
  }
  const idx=[...Array(n).keys()].sort((x,y)=>a[x][x]-a[y][y]);
  return {vals:idx.map(i=>a[i][i]),vecs:idx.map(i=>V.map(r=>r[i]))};
}
let BASIS=null;
// plate with aspect a = Ly/Lx
function solve(aspect, nmodes, G){
  nmodes=nmodes||40; G=G||72;
  if(!BASIS)BASIS=mkBasis(NB);
  const {ev,A,B,C,E,nb}=BASIS, a=aspect, n=nb*nb, K=[];
  for(let r=0;r<n;r++)K.push(new Float64Array(n));
  for(let i=0;i<nb;i++)for(let j=0;j<nb;j++){const r=i*nb+j;
    for(let k=0;k<nb;k++)for(let l=0;l<nb;l++){const c=k*nb+l;
      // x index i,k ; y index j,l
      K[r][c]=a*( C[i][k]*A[j][l] + A[i][k]*C[j][l]/Math.pow(a,4)
        + NU/(a*a)*(B[i][k]*B[l][j]+B[k][i]*B[j][l]) + 2*(1-NU)/(a*a)*E[i][k]*E[j][l] );
    }}
  // symmetrise
  for(let r=0;r<n;r++)for(let c=r+1;c<n;c++){const m=(K[r][c]+K[c][r])/2;K[r][c]=K[c][r]=m;}
  const {vals,vecs}=jacobi(K,n);
  // skip 3 rigid
  const modes=[]; let base=null;
  const xsG=[],ysG=[];for(let i=0;i<G;i++){xsG.push((i+0.5)/G);ysG.push((i+0.5)/G);}
  const bx=xsG.map(x=>{const r=[];for(let i=0;i<nb;i++)r.push(ev(i,x)[0]);return r;});
  const by=ysG.map(y=>{const r=[];for(let i=0;i<nb;i++)r.push(ev(i,y)[0]);return r;});
  const GX=G, GY=Math.max(8,Math.round(G*a));
  const ysA=[];for(let i=0;i<GY;i++)ysA.push((i+0.5)/GY);
  const byA=ysA.map(y=>{const r=[];for(let i=0;i<nb;i++)r.push(ev(i,y)[0]);return r;});
  let w1=null;
  for(let m=0;m<vals.length&&modes.length<nmodes;m++){
    if(vals[m]<1e-3*Math.max(vals[3],1e-9)&&m<3)continue;
    if(m<3)continue;
    if(w1===null)w1=Math.sqrt(vals[m]);
    const c=vecs[m], W=new Float32Array(GX*GY);
    for(let iy=0;iy<GY;iy++)for(let ix=0;ix<GX;ix++){let s=0;for(let i=0;i<nb;i++){const bi=bx[ix][i];for(let j=0;j<nb;j++)s+=c[i*nb+j]*bi*byA[iy][j];}W[iy*GX+ix]=s;}
    modes.push({w:Math.sqrt(vals[m])/w1,W,c});
  }
  // normalise W to max abs 1 per mode, keep sign convention
  const evalAt=(m,x,y)=>{let s=0;for(let i=0;i<nb;i++){const bi=ev(i,x)[0];for(let j=0;j<nb;j++)s+=m.c[i*nb+j]*bi*ev(j,y/a)[0];}return s;};
  for(const m of modes){let mx=0;for(const v of m.W)mx=Math.max(mx,Math.abs(v));m.scale=1/mx;for(let i=0;i<m.W.length;i++)m.W[i]*=m.scale;m.at=(x,y)=>evalAt(m,x,y)*m.scale;}
  return {modes,GX,GY,aspect:a};
}
// response field at drive freq (in units where mode1 = 1) and point (px,py in 0..1 x, 0..aspect y)
function response(P,wd,px,py,zeta){
  zeta=zeta||0.004; const {modes,GX,GY}=P, N=GX*GY, re=new Float32Array(N), im=new Float32Array(N);
  for(const m of modes){
    const wk=m.w, f=m.at(px,py);
    if(Math.abs(f)<1e-6)continue;
    const dr=wk*wk-wd*wd, di=2*zeta*wk*wd, den=dr*dr+di*di;
    const cr=f*dr/den, ci=-f*di/den;
    const W=m.W;
    for(let i=0;i<N;i++){re[i]+=cr*W[i];im[i]+=ci*W[i];}
  }
  const A=new Float32Array(N);let mx=0;
  for(let i=0;i<N;i++){A[i]=Math.hypot(re[i],im[i]);if(A[i]>mx)mx=A[i];}
  return {A,max:mx};
}
// scalar response magnitude vs frequency at a drive point (for the curve)
function curve(P,px,py,w0,w1,n,zeta){
  zeta=zeta||0.004; const out=new Float32Array(n), f=P.modes.map(m=>m.at(px,py));
  for(let k=0;k<n;k++){const wd=w0*Math.pow(w1/w0,k/(n-1));let s=0;
    P.modes.forEach((m,i)=>{const wk=m.w,dr=wk*wk-wd*wd,di=2*zeta*wk*wd;s+=f[i]*f[i]/(dr*dr+di*di);});
    out[k]=Math.sqrt(s);}
  return out;
}
// nodal-weight map for similarity
function nodal(R,k){const {A,max}=R, n=A.length, o=new Float32Array(n);const s=(k||0.12)*max;for(let i=0;i<n;i++){const t=A[i]/s;o[i]=Math.exp(-t*t);}return o;}
function similarity(a,b){let ma=0,mb=0;const n=a.length;for(let i=0;i<n;i++){ma+=a[i];mb+=b[i];}ma/=n;mb/=n;let sab=0,saa=0,sbb=0;for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb;sab+=x*y;saa+=x*x;sbb+=y*y;}return sab/Math.sqrt(saa*sbb+1e-12);}
const C={solve,response,curve,nodal,similarity,lambdas,mkBasis};
if(typeof module!=='undefined')module.exports=C;else root.CH=C;
})(typeof window!=='undefined'?window:globalThis);
