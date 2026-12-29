// All pictures are drawn from little rectangles, like pixel art. No image files.
const ARMOR={steel:['#c9d6dc','#eef5f7','#8499a3'],ruby:['#d64545','#ff8f84','#8f2433'],emerald:['#3fae6a','#90e6a4','#1f6f4a'],gold:['#f0b429','#ffe58a','#b27512'],obsidian:['#46505f','#8794a8','#252c38']};
const BLADE={iron:['#eef5f7','#ffffff'],fire:['#ff7b2e','#ffd24a'],ice:['#7fe0ff','#e6fbff'],storm:['#ffe94a','#ffffff']};
const CATS={gray:['#8b98a3','#6d7a86','#8b98a3'],masked:['#e9e4da','#c9c2b4','#2c2f36'],ginger:['#ea9a4a','#c4742a','#ea9a4a']};
const SKY=[
 {top:'#58b7dd',low:'#d5f1e4',orb:'#fff3b0',far:'#8ccba6',mid:'#5cae72',near:'#3c8f55',dirt:'#7a5636',dirt2:'#634428',top2:'#6fc55f',tree:'round'},
 {top:'#1d3f5e',low:'#e58a5a',orb:'#ffe2b8',far:'#7a5a6b',mid:'#3f4a5c',near:'#24394a',dirt:'#33404a',dirt2:'#26313b',top2:'#4f7d5a',tree:'bare'},
 {top:'#6fa9d8',low:'#f3e3e6',orb:'#ffffff',far:'#c3dbea',mid:'#93bcd8',near:'#6d9cc0',dirt:'#7e9db5',dirt2:'#658299',top2:'#f7fcff',tree:'pine'},
 {top:'#3a1420',low:'#e2502b',orb:'#ffd15c',far:'#8b2c2a',mid:'#5b2026',near:'#3b161d',dirt:'#33191d',dirt2:'#241114',top2:'#f08a2e',tree:'rock'},
];
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};

function drawKnight(c,x,y,o={}){            // x,y = left foot corner, y = ground
  const [a,hi,sh]=ARMOR[o.armor||'steel'],[b,b2]=BLADE[o.blade||'iron'],red='#d8412f',dk='#14232b';
  c.save();c.translate(x,y-20+(o.bob||0));
  R(c,5,-1,6,3,red);R(c,2,0,4,3,red);R(c,1,2,3,4,'#a52c20');
  R(c,4,2,9,7,a);R(c,4,2,2,7,sh);R(c,7,2,4,1,hi);R(c,8,4,5,1,dk);R(c,8,6,5,1,dk);R(c,10,3,1,5,a);R(c,13,4,1,4,sh);
  R(c,4,9,9,6,a);R(c,4,9,2,6,sh);R(c,7,9,5,6,red);R(c,9,10,1,4,'#ffc93c');R(c,8,11,3,1,'#ffc93c');R(c,4,14,9,1,'#6b4a2a');
  R(c,5,15,3,4,sh);R(c,9,15,3,4,a);R(c,4,18,5,2,dk);R(c,9,18,5,2,dk);
  c.save();c.translate(12,11);c.rotate(-1.1+(o.swing||0)*1.5);
  R(c,0,-1,4,3,a);R(c,4,-3,1,7,'#ffc93c');R(c,5,-1,11,3,b);R(c,5,-1,11,1,b2);R(c,16,0,1,1,b);c.restore();
  R(c,0,9,6,7,'#24566a');R(c,1,16,4,1,'#24566a');R(c,1,10,4,5,'#3d8aa3');R(c,2,10,2,6,'#ffc93c');R(c,1,12,4,1,'#ffc93c');
  c.restore();
}
function drawZombie(c,x,y,z,t){
  const s=z.boss?1.75:1,g=z.boss?['#9ccf5a','#c4ec86','#6b9a3a']:[['#86bd6a','#aedd91','#5e9148'],['#79b7a0','#a8dcc8','#4f8a75'],['#b0bd62','#d5e08e','#83903c']][z.kind%3];
  const shirt=['#7b4fa0','#c65b3c','#3f6fa8','#8a6a3a'][z.kind%4],dk='#17262c',step=z.still?0:Math.round(Math.sin(t*6+z.kind)*1.2);
  c.save();c.translate(x,y);c.scale(s,s);c.translate(-7,-20+Math.abs(step)*.4);
  if(z.still){R(c,6,9,2,11,'#7a5636');R(c,1,18,12,2,'#5b3f27');}
  else{R(c,4,15,3,4+Math.min(0,step),'#4b5a63');R(c,8,15,3,4-Math.max(0,step),'#3b4850');R(c,2,18+Math.min(0,step),5,2,dk);R(c,7,18-Math.max(0,step),5,2,dk);}
  R(c,3,9,9,6,shirt);R(c,10,9,2,6,'#0003');R(c,3,14,2,1,g[0]);R(c,7,14,1,1,g[0]);
  R(c,-3,10+step*.4,8,2,g[0]);R(c,-4,9+step*.4,2,3,g[1]);
  R(c,2,0,10,9,g[0]);R(c,2,0,10,1,g[1]);R(c,10,1,2,8,g[2]);
  R(c,3,2,4,4,'#fff');R(c,8,3,3,3,'#fff');R(c,3,4,2,2,dk);R(c,8,4,1,1,dk);
  R(c,3,7,6,1,dk);R(c,4,7,1,1,'#fff');R(c,7,7,1,1,'#fff');R(c,9,1,2,1,'#d98a9a');
  if(z.boss){R(c,2,-3,10,3,'#ffc93c');R(c,2,-5,2,2,'#ffc93c');R(c,6,-6,2,3,'#ffc93c');R(c,10,-5,2,2,'#ffc93c');R(c,6,-2,2,1,'#d8412f');}
  else if(z.kind%5===1){R(c,1,-1,12,2,'#5d6b74');R(c,3,-4,8,3,'#7d8c96');}
  else if(z.kind%5===3){R(c,5,-2,1,2,'#3b5b2f');R(c,7,-3,1,3,'#3b5b2f');R(c,9,-1,1,1,'#3b5b2f');}
  c.restore();
}
function drawCat(c,x,y,kind,t,jump=0){
  const m=CATS[kind];if(!m)return;const [a,b,k]=m,w=Math.round(Math.sin(t*3));
  c.save();c.translate(x,y-10-jump);
  R(c,0,1+w,2,5,b);R(c,1,5,8,4,a);R(c,1,7,8,1,b);R(c,2,9,2,1,b);R(c,7,9,2,1,b);
  R(c,7,1,6,5,a);R(c,7,-1,2,2,a);R(c,11,-1,2,2,a);R(c,8,0,1,1,'#f2a3a3');R(c,11,0,1,1,'#f2a3a3');
  if(k!==a)R(c,7,2,6,2,k);R(c,8,2,1,2,'#d8f06a');R(c,11,2,1,2,'#d8f06a');R(c,10,4,1,1,'#f08a8a');
  c.restore();
}
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647;}
function drawScene(c,W,H,realm,castle=true,soil=18,sun=.74){   // W,H in art pixels
  const p=SKY[realm],g=Math.round(H-soil),r=rnd(77+realm*13);
  const sky=c.createLinearGradient(0,0,0,g);sky.addColorStop(0,p.top);sky.addColorStop(1,p.low);R(c,0,0,W,H,sky);
  const ox=Math.round(W*sun),oy=Math.round(H*.27);for(let i=-9;i<=9;i++){const w=Math.round(Math.sqrt(90-i*i));R(c,ox-w,oy+i,w*2,1,p.orb);}
  if(realm===1||realm===3)for(let i=0;i<34;i++)R(c,r()*W,r()*H*.45,1,1,'#fff9');
  else for(let i=0;i<5;i++){const x=(i+.2+r()*.4)*W/5,y=8+r()*H*.22;R(c,x,y+3,24,4,'#ffffffb8');R(c,x+5,y,11,4,'#ffffffb8');}
  [[p.far,.44,.13,61],[p.mid,.58,.09,43],[p.near,.7,.05,27]].forEach(([f,b,h,l],i)=>{
    for(let x=0;x<W;x+=2){let n=Math.sin(x/l+i*2+realm)+Math.sin(x/(l*.43)+i)*.45;if(realm>1&&i<2)n=1.6*Math.abs(((x/l*1.1+i*.7)%2+2)%2-1)*2-1.4;
      const y=Math.round(H*b-n*H*h);R(c,x,y,2,g-y+1,f);if(realm===2&&i<2&&n>.7)R(c,x,y,2,Math.min(9,(n-.7)*13),'#fff');if(realm===3&&i===0&&n>1.4)R(c,x,y,2,4,'#ffb13c');}});
  for(let i=0;i<W/34;i++){const x=i*34+r()*18,h=17+r()*12,y=g;if(castle&&x<74)continue;
    if(p.tree==='round'){R(c,x+6,y-9,3,9,'#5a3d25');R(c,x,y-h,15,h-7,'#2f7a48');R(c,x+2,y-h-3,10,4,'#3f9458');R(c,x+2,y-h,4,3,'#6fc55f');}
    if(p.tree==='bare'){R(c,x+6,y-h-4,3,h+4,'#14232b');R(c,x+1,y-h+3,6,2,'#14232b');R(c,x+1,y-h-2,2,6,'#14232b');R(c,x+8,y-h,6,2,'#14232b');R(c,x+13,y-h-5,2,6,'#14232b');}
    if(p.tree==='pine')for(let k=0;k<4;k++){R(c,x+6-k*2,y-h+k*6,4+k*4,6,'#2f6a70');R(c,x+6-k*2,y-h+k*6,4+k*4,1,'#fff');}
    if(p.tree==='rock'){R(c,x,y-h*.45,15,h*.45,'#24121a');R(c,x+3,y-h*.7,7,h*.4,'#24121a');R(c,x+5,y-h*.5,1,h*.5,'#ff8a2e');}}
  R(c,0,g,W,soil+1,p.dirt);R(c,0,g,W,3,p.top2);
  for(let x=0;x<W;x+=5)R(c,x,g+3,2+r()*2,1+r()*2,p.top2);
  for(let i=0;i<W*soil/108;i++)R(c,r()*W,g+7+r()*(soil-8),3,1,p.dirt2);
  if(castle){const s='#9fb0b5',d='#758890',l='#c3d1d3',dk='#1b2d35';
    R(c,-2,g-34,40,34,s);R(c,-2,g-34,40,1,l);for(let i=0;i<5;i++)R(c,-1+i*8,g-38,5,4,s);
    R(c,32,g-54,20,54,s);R(c,32,g-54,4,54,l);R(c,47,g-54,5,54,d);R(c,30,g-58,24,5,s);R(c,30,g-54,24,1,d);for(let i=0;i<4;i++)R(c,30+i*6.6,g-62,4,4,s);
    R(c,40,g-46,4,8,dk);R(c,41,g-28,3,6,dk);R(c,10,g-20,14,20,dk);R(c,12,g-23,10,3,dk);for(let i=0;i<3;i++)R(c,12+i*4,g-22,1,22,'#59666c');
    for(let i=0;i<9;i++)R(c,1+r()*28,g-32+r()*28,5,1,d);
    R(c,41,g-78,1,17,'#5b3f27');R(c,42,g-78,13,8,'#d8412f');R(c,42,g-75,13,2,'#ffc93c');}
  return g;
}
const GLYPH={K:['1..1','1.1.','11..','1.1.','1..1'],N:['1..1','11.1','1.11','1..1','1..1'],I:['1','1','1','1','1'],G:['.111','1...','1.11','1..1','.111'],H:['1..1','1..1','1111','1..1','1..1'],T:['111','.1.','.1.','.1.','.1.'],E:['111','1..','11.','1..','111'],Y:['1.1','1.1','.1.','.1.','.1.'],S:['.111','1...','.11.','...1','111.'],' ':['..','..','..','..','..']};
function drawTitle(c,text,cx,y,s){
  const w=[...text].reduce((a,k)=>a+GLYPH[k][0].length+1,-1)*s;
  for(const [dx,dy,f] of [[0,s*.9,'#14232b'],[s*.35,s*.35,'#a52c20'],[0,0,'#fff6d8']]){let x=cx-w/2;
    for(const k of text){GLYPH[k].forEach((row,j)=>[...row].forEach((v,i)=>v==='1'&&R(c,x+i*s+dx,y+j*s+dy,s+.05,s+.05,f)));x+=(GLYPH[k][0].length+1)*s;}}
}
// Size a canvas to its box and scale so that 1 unit = 1 art pixel. Returns width/height in art pixels.
function fit(cv,minW=230,minH=100){
  const b=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;
  const w=Math.max(1,Math.round(b.width*d)),h=Math.max(1,Math.round(b.height*d));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  let s=Math.min(w/minW,h/minH);if(s>2)s=Math.floor(s); // whole-number scale keeps pixels crisp
  const c=cv.getContext('2d');c.setTransform(s,0,0,s,0,0);c.imageSmoothingEnabled=false;
  return {c,W:w/s,H:h/s,s};
}
