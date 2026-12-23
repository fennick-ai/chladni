const C=require('../core.js');
console.time('s');const P=C.solve(1,30,72);console.timeEnd('s');
console.log(P.modes.slice(0,24).map((m,i)=>(i+1)+':'+m.w.toFixed(3)).join(' '));
console.log(C.lambdas(5));
