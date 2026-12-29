// The spaceship flight: meteorites fly at the ship, and typing their letters blasts them.
const SHIPX=34;
const ALPHA=[...'abcdefghijklmnopqrstuvwxyz'];
function flightWaves(){
  const letters=n=>{const t=trouble(),out=[];while(out.length<n){const c=Math.random()<.25?pick(Object.keys(t).filter(k=>ALPHA.includes(k)&&t[k]>.08).concat(ALPHA)):pick(ALPHA);if(!out.slice(-6).includes(c))out.push(c);}return out;};
  return [
    {msg:'Blast off! Type the letters to zap the meteorites.',texts:letters(12),gap:1.25},
    {msg:'Meteorite storm! Zap them in any order.',texts:letters(18),gap:.9},
    {msg:'Big ones! These take a whole word.',texts:shortWords(8),gap:1.1},
    {msg:'Giant meteorite dead ahead!',texts:['smash the giant space rock'],boss:true,gap:1}];
}
function shortWords(n){const pool=WORDS.filter(w=>w.length>2&&w.length<5),out=[];while(out.length<n){const w=pick(pool);if(!out.slice(-5).some(o=>o[0]===w[0]))out.push(w);}return out;}
function stormWave(n){
  const a=flightWaves()[1].texts.slice(0,12);
  return {msg:n?`Wave ${n+1}. Faster!`:'How long can your shields hold?',texts:n?a.concat(shortWords(Math.min(8,1+n))):a,gap:.9};
}
// The meteorite that a key press should hit: the one already started, else the closest match.
const rockLock=()=>G.z.find(z=>z.i>0);
const rockNear=()=>G.z.reduce((a,z)=>!a||z.x<a.x?z:a,null);
const rockFor=ch=>rockLock()||G.z.filter(z=>z.text[0]===ch.toLowerCase()).sort((a,b)=>a.x-b.x)[0]||rockNear();

function spawnRock(){
  // Never show two rocks starting with the same letter, so every key press has one clear target.
  let k=G.queue.findIndex(t=>!G.z.some(z=>z.text[0]===t[0]));if(k<0)return;
  const text=G.queue.splice(k,1)[0],boss=G.cur.boss,top=30,room=G.H-top-22;
  let y=boss?G.H*.55:0;
  if(!boss)for(let i=0;i<12;i++){y=top+Math.random()*room;if(!G.z.some(z=>z.x>G.W-60&&Math.abs(z.y-y)<24))break;}
  const secs=(boss?8+text.length*me.spc*1.8:9+3.4*me.spc+text.length*.4)*pace();
  G.z.push({text,i:0,x:G.W+(boss?30:14),y,y0:y,r:boss?24:text.length>1?13:10,v:(G.W-SHIPX-20)/secs,boss,rock:true,hop:0,err:0,seed:Math.floor(Math.random()*9999)});
  G.spawnIn=Math.max(.75,(me.spc*1.4+.4)*G.cur.gap+(text.length-1)*me.spc)*pace();
}
function updateFlight(dt){
  if(G.wait>0){G.wait-=dt;return;}
  G.spawnIn-=dt;
  if(G.queue.length&&(G.spawnIn<=0||!G.z.length))spawnRock();
  for(const z of G.z){z.x-=z.v*dt;z.hop=Math.max(0,z.hop-dt*7);z.err=Math.max(0,z.err-dt*4);
    const near=Math.max(0,1-(z.x-SHIPX)/(G.W-SHIPX));z.y=z.y0+(G.shipY-z.y0)*near*near*.85;}
  const hit=G.z.find(z=>z.x<SHIPX+12+z.r);
  if(hit){
    sfx.hurt();G.shake=1;G.combo=0;G.hearts--;me.spc=Math.min(2.5,me.spc*1.08);
    if(hit.boss)hit.x=G.W*.8;else{burst(hit);G.z.splice(G.z.indexOf(hit),1);}
    if(G.hearts<=0){hud();return finish(false);}
    banner('Bonk! Shields holding.',1);hud();
  }
  const t=rockLock()||rockNear();
  if(t)G.shipY+=(Math.max(26,Math.min(G.H-22,t.y0))-G.shipY)*Math.min(1,dt*2.5);
  hint(t?t.text[t.i]:null);
  if(!G.z.length&&!G.queue.length)nextPhase();
}
function renderFlight(c,W,H){
  G.H=H;if(G.shipY==null)G.shipY=H*.55;
  drawSpace(c,W,H,calm?0:G.t);
  c.save();c.translate(calm?0:Math.sin(G.t*60)*G.shake*2,0);
  if(!G.endless){
    if(G.t<3.2){const d=G.t/3.2;c.save();c.translate(-d*W*.5,d*d*H*1.2);drawScene(c,Math.round(W*1.6),H,3,true,18,-1,true);c.restore();}   // waving goodbye to the kingdom
    if(G.over&&G.hearts>0){G.land=(G.land||0)+.012;const e=Math.min(1,G.land);drawPlanet(c,W+50-e*W*.42,H*.5,34,'#7bc96a','#3f8f6f','#ffc93c');}
  }
  const fly=G.over&&G.hearts>0?Math.min(1,G.land||0)*W*.34:0,inn=Math.min(1,G.t/1.6);
  for(const b of G.bolts){const x=SHIPX+18+(b.x-SHIPX-18)*(1-b.l),y=G.shipY+((b.y??G.shipY)-G.shipY)*(1-b.l);c.globalAlpha=Math.min(1,b.l*2);R(c,x-7,y-1,13,3,BLADE[me.blade][0]);R(c,x-3,y,9,1,'#fff');c.globalAlpha=1;}
  for(const z of G.z)drawRock(c,z,G.t);
  drawShip(c,SHIPX-60*(1-inn)+fly,G.shipY+Math.sin(G.t*2.4)*1.5,G.t,me);
  for(const b of G.bits)R(c,b.x,b.y,2,2,b.f);
  c.restore();
}
