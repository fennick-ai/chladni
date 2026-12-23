// level defs: mode = 1-based mode index on that plate; p = drive point (fraction of x, y in plate units); lock = drive point fixed
window.LEVELS=[
 {name:'The saddle',brief:'The lowest note of a free plate: it twists, two corners up, two down. Find its pitch.',asp:1,mode:1,p:[0.07,0.07],lock:true},
 {name:'The bow',brief:'The second mode bends the plate across one diagonal-ish line. Look for a single straight bar.',asp:1,mode:2,p:[0.9,0.5],lock:true},
 {name:'The ring',brief:'A circle inside a square.',asp:1,mode:3,p:[0.07,0.07],lock:true},
 {name:'Twins',brief:'On a square plate two modes share a pitch. Which mix you get depends on where you hit it. Drive point is locked: tune, and read the pattern.',asp:1,mode:4,p:[0.2,0.07],lock:true},
 {name:'Twins, other side',brief:'Same pitch family, struck somewhere else.',asp:1,mode:4,p:[0.5,0.08],lock:true},
 {name:'Grid',brief:'A lattice of nodal lines.',asp:1,mode:6,p:[0.07,0.07],lock:true},
 {name:'Diamond',brief:'Lines that meet at 45 degrees.',asp:1,mode:8,p:[0.07,0.07],lock:true},
 {name:'Seven-ish',brief:'A busier figure. Mind the drive point: it is locked off-centre.',asp:1,mode:9,p:[0.31,0.12],lock:true},
 {name:'Your choice of spot',brief:'The drive point is free now. A node can\'t be driven: put the puck where the target\'s sand is NOT.',asp:1,mode:10,p:[0.07,0.93],lock:false},
 {name:'Oblong',brief:'A 1.4 : 1 plate. Its modes are no longer degenerate, and the figures stretch.',asp:1.4,mode:5,p:[0.1,0.1],lock:true},
 {name:'Oblong, harder',brief:'Same plate, a higher mode, free drive point.',asp:1.4,mode:9,p:[0.7,0.5],lock:false},
 {name:'Squat plate',brief:'A 0.7 : 1 plate.',asp:0.7,mode:7,p:[0.3,0.9],lock:false},
 {name:'Long plate',brief:'A 1.8 : 1 strip. Think of it as a beam with a second dimension.',asp:1.8,mode:8,p:[0.9,0.5],lock:false},
 {name:'Upper register',brief:'Mode 16 of the square plate. Narrow resonances, so use the fine keys.',asp:1,mode:16,p:[0.1,0.5],lock:false},
 {name:'Cabinet of curiosities',brief:'Mode 17. Wander the resonance curve for peaks; sort the real ones from the neighbours.',asp:1,mode:17,p:[0.1,0.4],lock:false},
];
