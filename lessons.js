// What each level teaches. To add practice words, just add them to WORDS:
// a word only appears once every letter in it has been taught.
const LEVELS = [
  {name:'First Steps',   keys:'fj',    boss:'Sir Groans-a-Lot', say:'fj jf ff jj fj'},
  {name:'Double Trouble',keys:'dk',    boss:'Drooly Doug',      say:'dk fj kd jf dd kk'},
  {name:'Sword School',  keys:'sl',    boss:'Slimy Sal',        say:'sl dk fj ls kd jf'},
  {name:'Pinky Power',   keys:'a;',    boss:'Moaning Mo',       say:'a sad lad asks dad'},
  {name:'The Big Reach', keys:'gh',    boss:'Gurgle Hank',      say:'dad had a glass flask'},
  {name:'Climb Up',      keys:'ei',    boss:'Icky Eddie',       say:'he is a skilled shield'},
  {name:'Frozen Ridge',  keys:'ru',    boss:'Frostbite Ruth',   say:'a huge red skull rushes us'},
  {name:'Yeti Tracks',   keys:'ty',    boss:'Yucky Yeti',       say:'the silly turtle eats dirty tart'},
  {name:'Wolf Pass',     keys:'woqp',  boss:'Queasy Quinn',     say:'a quiet wolf will follow you up the path'},
  {name:'Lava Bridge',   keys:'vmbn',  boss:'Burpin Vern',      say:'seven brave men built a moving bridge'},
  {name:'Dragon Stairs', keys:'cxz,.', boss:'Count Crunch',     say:'quick, fix the crazy maze box. run, cat, run.'},
  {name:'The Zombie King',keys:'',caps:true,boss:'The Zombie King',say:'The Zombie King fell. Long live the Brave Knight.'},
];
const REALMS = ['Green Meadow','Spooky Forest','Frost Peaks','Volcano Keep'];

const WORDS = `ask dad sad lad fall all add salad flask falls asks dads lads alas
gas half hall flash glass dash hash glad flag shall lash slash gala had has haha flags halls gash
he she is his hid hide shield field filed idea lied said side slide sea lead leaf jail kid kids like life file hike hail fish dish kill skill hill shell shelf self silk disk desk egg leg legs gig high sigh eagle deal heal ladle jelled fiddle giggle ideas aside
red rush rug hug huge skull us use user rule ride rider fire hire hero sure sugar rude glue blue fur fuse rag rags drag dragged fair hair rail raid raider shark risk fresh large judge figure ruler fried radish
the they try tree treat test tiger turtle just dust rust trust style lady yell yelled yes yet years really silly jelly turkey thirty fifty street straight tasty dirty fight light right kitty itself artist fruit guitar stealth stare guard
wolf will well wow water power tower throw sword shadow owl fowl quiet quest quit equal up pup puppy pool loop hope shop ship trap trophy proud people purple pirate spider potato world follow yellow whisper wizard tower wall walk talk work two four other laptop popsicle goat gold ghost loot forest treasure
king knight brave seven move movie moon monster zombie bone bones brain night moan groan swamp bat bomb boom bump boss bridge magnet invent never number member button banana lemon mango minute venom vampire moving nothing noble banner battle tournament basketball soccer football baseball homerun animal snow snowman wind even
cat cats castle catch crazy creek crown crypt chicken cookie cactus coin code magic music attack rocket racer comic comet couch chomp crunch zap zip zoom zigzag maze blaze puzzle pizza lizard wizards frozen box fox fix six mix taxi exit extra explore boxes jinx dizzy fuzzy exact quick jacket chocolate`.split(/\s+/);

// Which finger presses which key. 0-3 left hand (pinky to pointer), 4 thumbs, 5-8 right hand (pointer to pinky).
const FINGER = {};
['qaz','wsx','edc','rfvtgb',' ','yhnujm','ik,','ol.',"p;/'"].forEach((ks,i)=>[...ks].forEach(k=>FINGER[k]=i));
const FNAME = ['left pinky','left ring finger','left middle finger','left pointer finger','thumb','right pointer finger','right middle finger','right ring finger','right pinky'];
const ROWS = ['qwertyuiop',"asdfghjkl;'",'zxcvbnm,./'];

const keysUpTo = n => LEVELS.slice(0,n+1).map(l=>l.keys).join('')+' ';
const canType = (text,keys) => [...text.toLowerCase()].every(c=>keys.includes(c));
const pick = a => a[Math.floor(Math.random()*a.length)];

function drill(level){
  const l=LEVELS[level];
  if(l.caps) return ['Sun','Moon','King','Knight'];
  const out=[],k=[...l.keys];
  for(let i=0;i<k.length;i+=2){const a=k[i],b=k[i+1]; out.push(a+a); if(b) out.push(b+b,a+b,b+a);}
  return out;
}
// Early levels have too few letters for real words, so they use letter patterns.
function pattern(keys,fresh,len){
  const ks=[...keys].filter(k=>k!==' ');
  for(;;){
    let s=''; for(let i=0;i<len;i++) s+=Math.random()<.6?pick([...fresh]):pick(ks);
    if(!/(.)\1\1|fk/.test(s)) return s;
  }
}
function makeText(level,long,trouble){
  const l=LEVELS[level],keys=keysUpTo(level);
  if(level<3) return pattern(keys,l.keys,long?3:2);
  const max=long?(level<6?6:11):4;
  const pool=WORDS.filter(w=>w.length<=max&&canType(w,keys));
  const w=pool.map(t=>1+([...l.keys].some(k=>t.includes(k))?5:0)+[...t].reduce((s,c)=>s+(trouble[c]||0)*8,0));
  let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0; while((r-=w[i])>0&&i<pool.length-1)i++;
  let t=pool[i];
  if(level===3&&Math.random()<.35) t+=';';
  if(level===10&&Math.random()<.3) t+=pick([',','.']);
  if(l.caps&&Math.random()<.7) t=t[0].toUpperCase()+t.slice(1);
  return t;
}
