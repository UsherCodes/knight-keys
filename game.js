const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');};

/* ---------- saved games (kept in this browser only) ---------- */
const STORE='knightkeys.v1';
let db={heroes:[]},me=null,saveOK=true;
try{db=JSON.parse(localStorage.getItem(STORE))||db;}catch(e){}
function save(){try{localStorage.setItem(STORE,JSON.stringify(db));saveOK=true;}catch(e){saveOK=false;}}
const newHero=name=>({name,stars:{},coins:0,keys:{},spc:1.6,runs:[],best:0,combo:0,perfect:false,pace:1,sound:true,
  own:['steel','iron','comet'],armor:'steel',blade:'iron',ship:'comet',storm:0,cat:null,catNames:{},day:'',streak:0});
const trouble=()=>{const o={};for(const k in me.keys){const [h,m]=me.keys[k];if(h+m>=6)o[k]=m/(h+m);}return o;};
const done=()=>Object.keys(me.stars).length;
const starSum=()=>Object.values(me.stars).reduce((a,b)=>a+b,0);
const topWpm=()=>Math.max(0,...me.runs.map(r=>r.w));
const allStars=LEVELS.length*3;
const starStr=n=>'★'.repeat(n)+'☆'.repeat(3-n);

/* ---------- sound ---------- */
let ac;
function tone(f,d=.09,type='square',v=.05,to=f,at=0){
  if(!me||!me.sound)return;
  try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;
    o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}
}
const sfx={hit:n=>tone(330+Math.min(n,24)*22,.07),miss:()=>tone(130,.14,'sawtooth',.04,80),pop:()=>{tone(520,.1,'square',.05,900);tone(200,.16,'triangle',.08,70);},
  hurt:()=>tone(220,.35,'sawtooth',.06,60),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'square',.05,f,i*.12)),meow:()=>tone(700,.28,'triangle',.1,420)};

/* ---------- screens ---------- */
let screen='title';
function show(id){
  screen=id;for(const m of document.querySelectorAll('.screen'))m.hidden=m.id!==id;
  ({title:drawHeroes,map:drawMap,shop:drawShop,stats:drawStats}[id]||(()=>{}))();
  scrollTo(0,0);
}
document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>show(b.dataset.to));

function drawHeroes(){
  $('heroes').replaceChildren(...db.heroes.map(h=>{const b=document.createElement('button');b.className='go';b.textContent='Play as '+h.name;b.onclick=()=>enter(h);return b;}));
  $('newhero').hidden=db.heroes.length>=6;poster();
}
$('newhero').onsubmit=e=>{e.preventDefault();const n=$('heroname').value.trim()||'Sir Types-a-Lot';$('heroname').value='';
  let h=db.heroes.find(h=>h.name.toLowerCase()===n.toLowerCase());if(!h)db.heroes.push(h=newHero(n));enter(h);};
function enter(h){
  // Older saves don't have the newer fields, so fill in anything missing.
  const f=newHero(h.name);for(const k in f)if(!(k in h))h[k]=f[k];if(!h.own.includes('comet'))h.own.push('comet');
  me=h;world=done()>=FLIGHT?1:0;const d=today();
  if(me.day!==d){const y=new Date();y.setDate(y.getDate()-1);const ys=[y.getFullYear(),y.getMonth()+1,y.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
    me.streak=me.day===ys?me.streak+1:1;me.day=d;}
  save();show('map');
}
$('signout').onclick=()=>show('title');
function poster(t=0){
  const {c,W,H,s}=fit($('poster'),250,150),box=document.querySelector('.signin').getBoundingClientRect();
  const g=drawScene(c,W,H,1,true,Math.max(18,H-(box.top-22)*(devicePixelRatio||1)/s),.93);
  drawTitle(c,'KNIGHT KEYS',W/2,Math.round(H*.07),Math.max(2,Math.floor(Math.min(5,W/52))));
  drawCat(c,W*.5-64,g,'masked',t);drawKnight(c,W*.5-46,g,{blade:'fire'});
  [0,1,2].forEach(i=>drawZombie(c,W*.5+48+i*26,g,{kind:i*3+1},t+i));
}

let world=0;
function drawMap(){
  $('who').textContent=me.name;$('purse').textContent=purse();
  const n=done();
  $('worlds').innerHTML=['The Kingdom','Outer Space'].map((w,i)=>`<button data-w="${i}" class="${i===world?'on':''}" aria-pressed="${i===world}">${w}${i&&n<FLIGHT?' (beat the Zombie King)':''}</button>`).join('');
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{world=+b.dataset.w;drawMap();});
  const cols=world?[['The Flight',[FLIGHT],-1],[REALMS[4],[13,14,15],4],[REALMS[5],[16,17,18],5]]:[0,1,2,3].map(i=>[REALMS[i],[0,1,2].map(j=>i*3+j),i]);
  $('realms').className=world?'three':'';
  $('realms').innerHTML=cols.map(([r,ids])=>`<section class="realm"><canvas></canvas><h2>${r}</h2>${ids.map(k=>{
    const l=LEVELS[k],open=k<=n,teach=l.teach?l.teach:l.caps?'Capital letters':'Keys: '+[...l.keys].map(x=>x.toUpperCase()).join(' ');
    return `<button class="lv${k===n?' next':''}" data-l="${k}" ${open?'':'disabled'}><b>${k+1}. ${l.name}</b><span>${teach}</span><span class="st">${k in me.stars?starStr(me.stars[k]):open?'Play!':'Locked'}</span></button>`;}).join('')}</section>`).join('');
  document.querySelectorAll('.realm canvas').forEach((cv,i)=>{const {c,W,H}=fit(cv,110,150),r=cols[i][2];
    if(r>=0)return drawScene(c,W,H,r,false);
    drawSpace(c,W,H,0);drawPlanet(c,W*.74,H*.84,15,'#7bc96a','#3f8f6f','#ffc93c');drawRock(c,{x:W*.8,y:H*.6,r:9,seed:5,hop:0},0);drawShip(c,W*.36,H*.72,0,me);});
  document.querySelectorAll('.lv').forEach(b=>b.onclick=()=>intro(+b.dataset.l));
  const e=$('endless');e.disabled=n<3;e.textContent=n<3?'Endless Night (beat level 3 to unlock)':'Endless Night · best '+me.best;
  const s=$('storm');s.hidden=!world;s.disabled=n<=FLIGHT;s.textContent=n<=FLIGHT?'Meteor Storm (beat level 13 to unlock)':'Meteor Storm · best '+me.storm;e.hidden=!!world;
  $('pace').value=String(me.pace);$('sound').checked=me.sound;
}
const purse=()=>`${me.coins} coins · ${starSum()} of ${allStars} stars · day ${me.streak} streak`+(saveOK?'':' · progress can\'t be saved in this browser');
$('endless').onclick=()=>start(done()-1===FLIGHT?FLIGHT-1:done()-1,true);
$('storm').onclick=()=>start(FLIGHT,true);
$('pace').onchange=e=>{me.pace=+e.target.value;save();};
$('sound').onchange=e=>{me.sound=e.target.checked;save();};

/* ---------- dialogs ---------- */
let dlgEsc=null;
function ask(html,acts,onEsc){
  $('dlgbody').innerHTML=html+'<div class="acts"></div>';dlgEsc=onEsc;
  const row=$('dlgbody').querySelector('.acts');
  acts.forEach(([t,f],i)=>{const b=document.createElement('button');b.textContent=t;if(!i)b.className='go';b.onclick=()=>{$('dlg').close();f();};row.append(b);});
  if(!$('dlg').open)$('dlg').showModal();
  // A fast typist may still be hitting keys, so wait a moment before a key can press the button.
  const first=row.firstChild;$('dlg').focus();setTimeout(()=>first.isConnected&&first.focus(),700);
}
$('dlg').addEventListener('cancel',e=>{e.preventDefault();if(dlgEsc){$('dlg').close();dlgEsc();}});

function intro(n){
  const l=LEVELS[n];
  if(l.flight||!l.keys&&!l.caps)return ask(l.flight?`<h2>13. Blast Off</h2><p>The kingdom is safe, but a new world needs a knight. Climb into your rocket!</p>
    <p>Meteorites are in the way, and each one has a letter on it. Type the letter and it gets blasted. You can hit them in any order.</p>`
    :`<h2>${n+1}. ${l.name}</h2><p>${n===18?'The Alien Emperor is waiting. Type whole sentences to win.':'No new keys this time. Use everything you know: capitals, numbers and all.'}</p>`,
    [[l.flight?'Launch!':'Draw your sword!',()=>start(n)],['Back',()=>show('map')]],()=>show('map'));
  const ks=n===0?['f','j',' ']:l.caps?['Shift']:[...l.keys];
  const how=l.caps?'Hold Shift with the pinky of your other hand, then tap the letter.':[...new Set(ks.map(k=>FINGER[base(k)]))].map(f=>ks.filter(k=>FINGER[base(k)]===f).map(k=>k===' '?'Space':SHIFTED[k]?`${k} (hold Shift, tap ${SHIFTED[k]})`:k.toUpperCase()).join(' and ')+': '+FNAME[f]).join('<br>');
  ask(`<h2>${n+1}. ${l.name}</h2><p>New keys</p><div class="keys">${ks.map(k=>`<span style="--c:var(--f${k==='Shift'?0:FINGER[base(k)]})">${k===' '?'Space':esc(k==='Shift'?k:k.toUpperCase())}</span>`).join('')}</div>
    <p>${how}</p><p>Rest your pointer fingers on F and J. Those keys have little bumps, so you can find them without looking.</p>`,
    [['Draw your sword!',()=>start(n)],['Back',()=>show('map')]],()=>show('map'));
}

/* ---------- keyboard picture ---------- */
const HOME='asdfjkl;';
function kbHTML(cls,nums){
  const key=k=>{const [c,st='']=cls(k);return `<div class="k ${c} ${'fj'.includes(k)?'home':''}" data-k="${esc(k)}" style="--c:var(--f${FINGER[k]});${st}">${esc(k.toUpperCase())}</div>`;};
  const sh=s=>`<div class="k wide" data-k="${s}" style="--c:var(--f${s==='ShiftL'?0:8})">Shift</div>`;
  return (nums?`<div class="kr">${[...NUMROW].map(key).join('')}</div>`:'')+ROWS.map((r,i)=>`<div class="kr">${i===2?sh('ShiftL'):''}${[...r].map(key).join('')}${i===2?sh('ShiftR'):''}</div>`).join('')
    +`<div class="kr"><div class="k sp" data-k=" " style="--c:var(--f4)">Space</div></div>`;
}
const HT=[62,84,94,82,46];
$('lh').innerHTML=[0,1,2,3,4].map(i=>`<div class="fg" data-f="${i}" style="--c:var(--f${i});height:${HT[i]}px">${(HOME[i]&&i<4?HOME[i]:'').toUpperCase()}</div>`).join('');
$('rh').innerHTML=[4,5,6,7,8].map((i,j)=>`<div class="fg" data-f="${i}" style="--c:var(--f${i});height:${HT[4-j]}px">${i>4?HOME[i-1].toUpperCase():''}</div>`).join('');
let hinted=null;
function hint(ch){
  if(ch===hinted)return;hinted=ch;
  document.querySelectorAll('#deck .now').forEach(e=>e.classList.remove('now'));
  if(ch==null){$('tip').textContent='';return;}
  const k=base(ch),f=FINGER[k],up=ch!==k;
  const mark=(a,v)=>document.querySelectorAll(`#deck [${a}="${CSS.escape(v)}"]`).forEach(e=>e.classList.add('now'));
  mark('data-k',k);mark('data-f',String(f));
  if(up){const s=f<4?8:0;mark('data-k',s?'ShiftR':'ShiftL');mark('data-f',String(s));}
  $('tip').textContent=(k===' '?'Space':up?`Hold Shift with your ${FNAME[f<4?8:0]}, then ${ch}`:ch.toUpperCase())+': '+FNAME[f];
}
function flash(k){const e=document.querySelector(`#kb [data-k="${CSS.escape(k)}"]`);if(e){e.classList.add('bad');setTimeout(()=>e.classList.remove('bad'),180);}}

/* ---------- the battle ---------- */
let G=null,bg=null;
function start(level,endless=false){
  const long=i=>Array.from({length:i},()=>0);
  const flight=!!LEVELS[level].flight;
  G={flight,H:100,shipY:null,level,endless,t:0,phase:-1,z:[],queue:[],spawnIn:0,hearts:endless?3:5,combo:0,topCombo:0,hit:0,miss:0,wTime:0,wChars:0,kills:0,coins:0,
     bits:[],bolts:[],swing:0,cat:0,shake:0,wait:0,paused:false,over:false,lastKey:0,W:300,ground:80};
  if(!endless)me.spc=Math.min(2.5,me.spc*1.12);           // new keys take a little longer to find
  G.phases=endless?null:flight?flightWaves():[
    {msg:'Training time! Bonk the dummies.',still:true,texts:drill(level)},
    {msg:'Here they come!',texts:long(6).map(()=>makeText(level,false,trouble()))},
    {msg:'Second wave!',texts:long(7).map(()=>makeText(level,true,trouble()))},
    {msg:LEVELS[level].boss+' has arrived!',boss:true,texts:[LEVELS[level].say]}];
  const ks=keysUpTo(level)+(level>14?'/':''),nums=level>FLIGHT;$('kb').innerHTML=kbHTML(k=>[ks.includes(k)?'':'off'],nums);$('deck').style.setProperty('--kh',nums?'4.7vh':'5.6vh');
  $('lvl').textContent=endless?(flight?'Meteor Storm':'Endless Night'):`${level+1}. ${LEVELS[level].name}`;
  hinted=undefined;hint(null);bg=null;show('game');nextPhase();hud();
}
function banner(t,s=1.8){$('banner').textContent=t;$('banner').classList.add('on');G.bannerT=s;}
function nextPhase(){
  G.phase++;let p;
  if(G.endless&&G.flight)p=stormWave(G.phase);
  else if(G.endless)p={msg:G.phase?`Wave ${G.phase+1}. Faster!`:'How long can you hold the gate?',texts:Array.from({length:8},()=>makeText(Math.random()<.5?G.level:Math.min(G.level,11),G.phase>0,trouble()))};
  else p=G.phases[G.phase];
  if(!p)return finish(true);
  G.cur=p;G.queue=[...p.texts];G.wait=1.2;G.spawnIn=0;banner(p.msg);
}
const pace=()=>me.pace*(G.endless?Math.max(.45,1-G.phase*.09):1);
const half=z=>Math.max(z.boss?16:9,z.text.length*(z.boss?2.6:3)+4);
const KX=72;
function spawn(){
  const text=G.queue.shift(),p=G.cur,last=G.z.at(-1),z={text,i:0,kind:Math.floor(Math.random()*20),boss:p.boss,still:p.still,realm:G.endless?1:realmOf(G.level),hop:0,err:0};
  const dist=G.W-KX-20;
  z.x=p.still?KX+62:G.W+14;if(last&&!p.still)z.x=Math.max(z.x,last.x+half(last)+half(z)+5);
  z.v=p.still?0:dist/((p.boss?6+text.length*me.spc*1.8:7+Math.max(3,1.7*p.texts.reduce((a,t)=>a+t.length,0)/p.texts.length-(G.level<FLIGHT?4:0))*me.spc)*pace());
  G.spawnIn=(text.length*me.spc*1.4+.8)*pace();G.z.push(z);
}
function update(dt){
  G.t+=dt;G.swing=Math.max(0,G.swing-dt*6);G.cat=Math.max(0,G.cat-dt*1.6);G.shake=Math.max(0,G.shake-dt*3);
  if(G.bannerT>0&&(G.bannerT-=dt)<=0)$('banner').classList.remove('on');
  for(const b of G.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=130*dt;b.l-=dt;}G.bits=G.bits.filter(b=>b.l>0);
  for(const b of G.bolts)b.l-=dt*5;G.bolts=G.bolts.filter(b=>b.l>0);
  if(G.over)return;
  if(G.flight)return updateFlight(dt);
  if(G.wait>0){G.wait-=dt;return;}
  G.spawnIn-=dt;
  if(G.queue.length&&(!G.z.length||(!G.cur.still&&G.spawnIn<=0)))spawn();
  G.z.forEach((z,i)=>{z.x-=z.v*dt;z.hop=Math.max(0,z.hop-dt*7);z.err=Math.max(0,z.err-dt*4);
    if(i)z.x=Math.max(z.x,G.z[i-1].x+half(G.z[i-1])+half(z)+5);});
  const f=G.z[0];
  if(f&&!f.still&&f.x<KX+(f.boss?30:22)){
    sfx.hurt();G.shake=1;G.combo=0;G.hearts-=1;
    if(f.boss){f.x=KX+(G.W-KX)*.75;}else{burst(f);G.z.shift();}
    if(G.hearts<=0){hud();return finish(false);}
    banner('Oof! Shake it off.',1);hud();
  }
  hint(G.z[0]?G.z[0].text[G.z[0].i]:null);
  if(!G.z.length&&!G.queue.length)nextPhase();
}
function burst(z){if(calm)return;const y=z.rock?z.y:G.ground-(z.boss?24:12);for(let i=0;i<(z.boss?60:20);i++)G.bits.push({x:z.x+Math.random()*12-6,y:y+Math.random()*12-6,vx:Math.random()*110-40,vy:-Math.random()*90,l:.5+Math.random()*.5,f:pick(['#ffc93c','#86bd6a','#fff','#d8412f','#6fd6e8'])});}
function type(ch){
  if(G.wait>0||G.over)return;
  const z=G.flight?rockFor(ch):G.z[0];if(!z)return;
  const want=z.text[z.i],wk=SHIFTED[want]?want:want.toLowerCase(),caps=G.level>=11&&!G.flight,now=performance.now();
  const rec=me.keys[wk]=me.keys[wk]||[0,0];
  if(caps?ch===want:ch.toLowerCase()===wk){
    rec[0]++;G.hit++;G.combo++;G.topCombo=Math.max(G.topCombo,G.combo);
    if(z.i>0){const gap=Math.min(6,(now-G.lastKey)/1000);G.wTime+=gap;G.wChars++;me.spc=Math.min(2.5,Math.max(.22,me.spc*.95+gap*.05));}
    G.lastKey=now;z.i++;z.hop=1;G.swing=1;G.bolts.push({x:z.x,y:z.y,l:1});sfx.hit(G.combo);
    if(G.combo%15===0){                      // combo power: everybody gets shoved back
      const push=G.W*.16;if(!z.still&&!z.rock)G.z.forEach(o=>o.x=Math.min(o.x+push,Math.max(o.x,G.W+14)));
      if(me.cat){G.cat=1;sfx.meow();}if(z.rock){G.z.forEach(o=>{if(!o.boss)o.x=Math.min(o.x+push*.6,G.W+14);});banner('Turbo blast! Meteorites pushed back!',1.3);}
      else banner(me.cat?`${me.catNames[me.cat]||'Your cat'} pounces! Zombies pushed back!`:'Power strike! Zombies pushed back!',1.3);}
    if(z.i>=z.text.length){burst(z);sfx.pop();G.z.splice(G.z.indexOf(z),1);G.kills++;if(!z.still)G.coins+=z.boss?10:1;}
  }else{rec[1]++;G.miss++;G.combo=0;z.err=1;sfx.miss();flash(base(ch));
    if(caps&&base(ch)===base(want))banner(want===base(want)?'Let go of Shift (or turn off Caps Lock).':SHIFTED[want]?`Hold Shift to make ${want}`:'Capital letter! Hold Shift.',1.4);}
  const nx=G.flight?rockLock()||rockNear():G.z[0];hint(nx?nx.text[nx.i]:null);hud();
}
function hud(){$('hearts').textContent='♥'.repeat(Math.max(0,G.hearts));$('combo').textContent=G.combo>4?G.combo+' in a row!':G.endless?`${G.kills} ${G.flight?'blasted':'zombies'}`:'';}
function finish(won){
  G.over=true;hint(null);const g=G;
  const acc=g.hit?g.hit/(g.hit+g.miss):0,wpm=g.wTime>0?Math.round(g.wChars/5/(g.wTime/60)):0;
  const stars=acc>=.95?3:acc>=.85?2:1;let lines='',best=false;
  if(won&&!g.endless)g.coins+=stars*5;
  if(!won&&!g.endless)me.spc=Math.min(2.5,me.spc*1.3);   // lost? slow the zombies down
  me.coins+=g.coins;me.combo=Math.max(me.combo,g.topCombo);if(won&&acc===1)me.perfect=true;
  if(g.wChars>=10){me.runs.push({l:g.endless?'E':g.level+1,w:wpm,a:Math.round(acc*100)});me.runs=me.runs.slice(-200);}
  const slot=g.flight?'storm':'best';
  if(g.endless){best=g.kills>me[slot];me[slot]=Math.max(me[slot],g.kills);}
  else if(won)me.stars[g.level]=Math.max(me.stars[g.level]||0,stars);
  save();
  const worst=Object.entries(trouble()).filter(e=>e[1]>=.12&&e[0]!==' ').sort((a,b)=>b[1]-a[1]).slice(0,2).map(e=>e[0].toUpperCase());
  lines=`<p>${Math.round(acc*100)}% accurate · ${wpm} words a minute · best run ${g.topCombo} in a row</p><p>You earned ${g.coins} coins.</p>`+(worst.length?`<p>Tricky keys right now: ${worst.map(esc).join(' and ')}. You'll see more of them until they're easy.</p>`:'');
  if(won)sfx.win();
  setTimeout(()=>{if(G!==g||screen!=='game')return;
    const map=['Back to map',()=>show('map')],again=['Play again',()=>start(g.level,g.endless)];
    if(g.endless)ask(`<h2>${best?'New record!':g.flight?'Shields down!':'The gate fell!'}</h2><p>You ${g.flight?`blasted ${g.kills} meteorites`:`bonked ${g.kills} zombies`}.</p>${lines}`,[again,map],map[1]);
    else if(!won)ask(`<h2>So close!</h2><p>${g.flight?'The meteorites':g.level>FLIGHT?'The aliens':'The zombies'} got past you this time. They'll go easier while you warm up.</p>${lines}`,[['Try again',again[1]],map],map[1]);
    else{const last=g.level===LEVELS.length-1;ask(`<h2>${last?'You saved the galaxy!':g.level===11?'You saved the kingdom!':g.flight?'You made it to the new world!':esc(LEVELS[g.level].boss)+' is toast!'}</h2><p class="big" aria-label="${stars} of 3 stars">${starStr(stars)}</p>${lines}${stars<3?'<p>Slow down a little and miss fewer keys to earn 3 stars.</p>':''}`,
      last?[map,again]:[[g.level===11?'To the rocket!':'Next level',()=>{world=g.level+1>=FLIGHT?1:0;show('map');intro(g.level+1);}],again,map],map[1]);}
  },g.flight&&won?2400:900);
}
function pause(){if(!G||G.over||G.paused||screen!=='game')return;G.paused=true;const back=()=>{G.paused=false;G.lastKey=performance.now();};
  ask('<h2>Paused</h2><p>Everybody is taking a snack break.</p>',[['Keep fighting',back],['Quit to map',()=>{save();G=null;show('map');}]],back);}
$('pause').onclick=e=>{e.currentTarget.blur();pause();};
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>document.hidden&&pause());
addEventListener('keydown',e=>{
  if(screen!=='game'||$('dlg').open||!G)return;
  if(e.key==='Escape'){e.preventDefault();return pause();}
  if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1)return;
  e.preventDefault();if(!e.repeat)type(e.key);
});

function render(){
  const {c,W,H,s}=fit($('field'));G.W=W;
  if(G.flight){renderFlight(c,W,H);return labels(c,s);}
  const away=!G.endless&&G.level>FLIGHT;
  if(!bg||bg.width!==c.canvas.width||bg.height!==c.canvas.height){bg=document.createElement('canvas');bg.width=c.canvas.width;bg.height=c.canvas.height;
    const b=bg.getContext('2d');b.scale(s,s);drawScene(b,W,H,G.endless?1:realmOf(G.level));if(away)drawShip(b,30,Math.round(H-18)-11,0,me,true);}
  const g=G.ground=Math.round(H-18),sh=calm?0:Math.sin(G.t*60)*G.shake*2;
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.restore();c.save();c.translate(sh,0);
  const leap=G.cat>0&&G.z[0]?Math.sin((1-G.cat)*Math.PI):0;
  drawCat(c,KX-20+leap*(G.z[0]?G.z[0].x-KX:0)*.8,g+3,me.cat,G.t,leap*22);
  drawKnight(c,KX-4,g+3,{armor:me.armor,blade:me.blade,swing:G.swing,bob:Math.sin(G.t*3)*.4});
  const glow=BLADE[me.blade][0];
  for(const b of G.bolts){const x=KX+16+(b.x-KX-16)*(1-b.l);c.globalAlpha=Math.min(1,b.l*2);R(c,x-5,g-12,9,2,glow);R(c,x+2,g-13,3,4,'#fff');c.globalAlpha=1;}
  [...G.z].reverse().forEach(z=>drawZombie(c,z.x+z.hop*2,g+3,z,G.t));
  for(const b of G.bits)R(c,b.x,b.y,2,2,b.f);
  c.restore();
  labels(c,s,g);
}
function labels(c,s,g){
  // Words are drawn at full resolution so they are easy to read.
  c.save();c.setTransform(1,0,0,1,0,0);const d=devicePixelRatio||1;
  const aim=G.flight?rockLock()||rockNear():G.z[0];
  [...G.z].sort((a,b)=>(a===aim)-(b===aim)||b.x-a.x).forEach(z=>{const act=z===aim;let fs=(act?30:22)*d;const font=()=>c.font=`bold ${fs}px Menlo,Consolas,"DejaVu Sans Mono",monospace`;font();
    const full=c.measureText(z.text).width;if(full>c.canvas.width*.9){fs*=c.canvas.width*.9/full;font();}
    const cw=c.measureText('m').width,w=cw*z.text.length,pad=10*d;let x=z.x*s-w/2+(z.err?Math.sin(z.err*30)*5*d:0);x=Math.max(pad+4*d,Math.min(x,c.canvas.width-(act?w+pad+4*d:-9e9)));
    const y=z.rock?(z.boss?(z.y-z.r-6)*s:z.y*s+fs*.35):Math.max(56*d+fs,(g-(z.boss?46:26))*s);
    c.fillStyle=act?(z.err?'#ffd3cc':'#fff'):'#dfe8e6';c.beginPath();c.roundRect(x-pad,y-fs*1.05,w+pad*2,fs*1.5,8*d);c.fill();
    if(act){c.lineWidth=3*d;c.strokeStyle='#d8412f';c.stroke();}
    [...z.text].forEach((ch,i)=>{const now=act&&i===z.i;if(now){c.fillStyle='#ffc93c';c.fillRect(x+i*cw,y-fs*.92,cw,fs*1.22);}
      c.fillStyle=i<z.i?'#8aa39a':'#14232b';if(ch===' '){c.fillRect(x+i*cw+cw*.2,y+fs*.1,cw*.6,2*d);}else c.fillText(ch,x+i*cw,y);});});
  c.restore();
}
let prev=0;
function loop(t){const dt=Math.min(.05,(t-prev)/1000||0);prev=t;
  if(screen==='game'&&G){if(!G.paused)update(dt);if(G&&screen==='game')render();}else if(screen==='title'&&!calm)poster(t/1000);
  requestAnimationFrame(loop);}

/* ---------- armory ---------- */
const GOODS={
  armor:['Armor',{steel:['Steel',0],ruby:['Ruby',80],emerald:['Emerald',80],gold:['Royal gold',140],obsidian:['Obsidian',200]}],
  blade:['Swords',{iron:['Iron',0],fire:['Fire blade',100],ice:['Ice blade',100],storm:['Lightning blade',220]}],
  ship:['Rockets',{comet:['Comet',0],frog:['Space Frog',90],bolt:['Gold Bolt',150],shadow:['Shadow',220]}],
  cat:['Battle cats',{gray:['Smoky gray cat',40],masked:['Masked cat',40],ginger:['Ginger cat',40]}]};
function drawShop(){
  $('purse2').textContent=me.coins+' coins';
  $('goods').innerHTML=Object.entries(GOODS).map(([slot,[title,items]])=>`<section><h2>${title}</h2>${slot==='cat'?'<p class="note">Type 15 keys in a row without a miss and your cat pounces.</p>':''}<div class="shelf">${Object.entries(items).map(([id,[n,p]])=>{
    const own=me.own.includes(id),on=me[slot]===id;
    return `<div class="good${on?' on':''}"><canvas data-slot="${slot}" data-id="${id}"></canvas><p>${n}</p><button data-buy="${slot},${id},${p}" ${on||(!own&&me.coins<p)?'disabled':''} class="${own?'':'go'}">${on?{armor:'Wearing',blade:'Holding',cat:'Following you',ship:'Flying'}[slot]:own?'Use':p+' coins'}</button>${slot==='cat'&&own?`<label class="sr" for="cn-${id}">Name for ${n}</label><input id="cn-${id}" data-cat="${id}" maxlength="12" placeholder="Name your cat" style="width:100%" value="${esc(me.catNames[id]||'')}">`:''}</div>`;}).join('')}</div></section>`).join('');
  document.querySelectorAll('#goods canvas').forEach(cv=>{const {c,W}=fit(cv,33,30),{slot,id}=cv.dataset;
    slot==='ship'?(c.scale(.78,.78),drawShip(c,W/1.56+2,20,0,{ship:id,armor:me.armor,cat:me.cat})):slot==='cat'?(c.scale(1.7,1.7),drawCat(c,W/3.4-6.5,16,id,0)):drawKnight(c,W/2-11,28,{[slot]:id});});
  document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const [slot,id,p]=b.dataset.buy.split(',');
    if(!me.own.includes(id)){if(me.coins<+p)return;me.coins-=+p;me.own.push(id);sfx.win();}me[slot]=id;save();drawShop();});
  document.querySelectorAll('[data-cat]').forEach(i=>i.oninput=()=>{me.catNames[i.dataset.cat]=i.value.trim();save();});
}

/* ---------- progress ---------- */
function drawStats(){
  const runs=me.runs.slice(-15),mx=Math.max(20,...runs.map(r=>r.w)),acc=runs.length?Math.round(runs.reduce((a,r)=>a+r.a,0)/runs.length):0,tr=trouble();
  const B=[['First win','Beat level 1',0 in me.stars],['Halfway hero','Beat level 6',5 in me.stars],['Kingdom saver','Beat level 12',11 in me.stars],['Flawless','Win with no misses',me.perfect],['On fire','50 keys in a row',me.combo>=50],['Quick fingers','20 words a minute',topWpm()>=20],['Lightning fingers','35 words a minute',topWpm()>=35],['Night watch','50 zombies in Endless Night',me.best>=50],['Loyal knight','Play 5 days in a row',me.streak>=5],['Superstar','Earn 36 stars',starSum()>=36],['Space pilot','Fly to the new world',FLIGHT in me.stars],['Meteor master','Blast 60 in Meteor Storm',me.storm>=60],['Galaxy hero','Beat the Alien Emperor',18 in me.stars],['Every star in the sky',`Earn all ${allStars} stars`,starSum()===allStars]];
  $('report').innerHTML=`<div class="nums"><div><b>${topWpm()}</b>best words a minute</div><div><b>${acc}%</b>recent accuracy</div><div><b>${done()} of ${LEVELS.length}</b>levels beaten</div><div><b>${me.combo}</b>longest streak of keys</div></div>
  <section><h2>Words a minute, last ${runs.length||''} battles</h2>${runs.length?`<div class="bars">${runs.map(r=>`<div>${r.w}<i style="height:${Math.round(r.w/mx*76)}%"></i>${r.l==='E'?'End':'L'+r.l}</div>`).join('')}</div>`:'<p class="note">Finish a battle and your speed shows up here.</p>'}</section>
  <section><h2>Your keys</h2><p class="note">Green keys are strong. Red keys need practice, and the game sends more of them. Gray keys haven't been used enough to tell.</p><div class="kbd" style="max-width:640px;margin-top:12px">${kbHTML(k=>k in tr?['',`background:${tr[k]<.06?'#2f8f55':tr[k]<.15?'#a87a12':'#c23b2b'}`]:['off'],done()>FLIGHT)}</div></section>
  <section><h2>Badges</h2><div class="badges">${B.map(([n,d,on])=>`<p class="${on?'on':''}">${n}<small>${d}</small></p>`).join('')}</div></section>
  <p class="note">Progress is saved in this browser on this computer.</p>`;
}
addEventListener('resize',()=>{bg=null;if(screen==='map')drawMap();if(screen==='title')poster();});
show('title');requestAnimationFrame(loop);
