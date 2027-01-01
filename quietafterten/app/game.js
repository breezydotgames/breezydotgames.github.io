{
const $=i=>document.getElementById(i),all=q=>[...document.querySelectorAll(q)];
// ---------- Guests: n name, r rule, ok and bad reviews. Order matches the columns of img/guests.webp ----------
const G={
bear:{n:'Bear',r:'Snores at 1 am. Wakes both sides.',w:'Snores at 1 am and wakes both sides. Wake him before that and he will not.',ok:'Slept like it was winter.',bad:'Apparently I snore. I was told this at 1 am.',fun:'I never leave bed for anything. I left bed for this.'},
rabbit:{n:'Rabbit',r:'Silent, but a light sleeper. Keep her away from noise.',w:'If woken, thumps and wakes the room below.',ok:'Carrots on the pillow. Lovely touch.',bad:'I heard that. I heard ALL of that.',fun:'Thumped all night long. Best floor in town.'},
dog:{n:'Dog',r:'Cannot stand cats. Barks if one is next door.',w:'If woken, barks up, down and both sides.',mad:'A CAT. Right next DOOR.',ok:'Best hotel ever. Best day ever.',bad:'Heard a noise. Still thinking about the noise.',fun:'EVERYBODY IS UP. Best night of my LIFE.'},
cat:{n:'Cat',r:'Knocks things over at 3 am. Wakes the room below.',pw:'Knocks things over at 3 am, awake or asleep. Wakes the room below.',ok:'The vase was like that when I got here.',bad:'Woken up. Me. Unacceptable.',fun:'Fine. I had fun. Tell no one.'},
owl:{n:'Owl',r:'Up all night hooting. Wakes the room above.',ok:'Excellent night. Did anyone else sleep? Pity.',bad:''},
sloth:{n:'Sloth',r:'Silent. Sleeps through absolutely anything.',ok:'Checked in Tuesday. Is it still Tuesday?',bad:''},
rooster:{n:'Rooster',r:'Crows at 5 am. Wakes his whole floor.',ok:'Up at five, as all decent folk should be.',bad:'Woken before 5. By somebody else. Humiliating.'},
elephant:{n:'Elephant',r:'Ground floor only. Upstairs, the bed gives way.',ok:'Sturdy bed. Nobody mentioned my weight.',bad:'Your bed is now in the room below.',up:'These ears hear everything.'},
penguin:{n:'Penguin',r:'Hates sleeping alone. Needs a guest next door.',ok:'Heard someone breathing next door. Bliss.',bad:'Nobody next door. I stood in the hall all night.',up:'I had company and still woke up. Progress.'},
wolf:{n:'Wolf',r:'Howls at midnight. Wakes every room above and below.',pw:'Howls at midnight, awake or asleep. Wakes every room above and below.',ok:'Good moon. Good acoustics.',bad:'I do the waking around here.',fun:'I howled. They howled back. Magical.'},
parrot:{n:'Parrot',r:'Silent alone. Two parrots on one floor chatter all night.',w:'If woken, squawks down his whole floor.',mad:'He started it. He started it.',ok:'Lovely stay. Lovely stay. Lovely stay.',bad:'Who said that? WHO SAID THAT?',fun:'Encore! Encore! Encore!'},
frog:{n:'Frog',r:'Croaks at midnight. Wakes all four diagonal rooms.',pw:'Croaks at midnight, awake or asleep. Wakes all four diagonal rooms.',ok:'Found the bath. Lived in the bath.',bad:'Croaked early. Lost my rhythm.',fun:'Came for the pond. Stayed for the party.'},
bat:{n:'Bat',r:'Top floor only. Anywhere lower and he panics.',ok:'Hung from the lamp. Superb lamp.',bad:'I asked for the TOP floor.',up:'I was hanging perfectly still. Rude.'},
hedgehog:{n:'Hedgehog',r:'Shy. Wakes if anyone sleeps next door.',ok:'Spoke to no one. Five stars.',bad:'There were people. Near me.',up:'I am now a ball. This is your fault.'},
skunk:{n:'Skunk',r:'An accident at 2 am. Wakes up, down and both sides.',ok:'Fresh air, open window, happy skunk.',bad:'I apologize to the entire motel.'},
snake:{n:'Rattlesnake',r:'Rattles at 4 am. Wakes rooms two doors away, not next door.',ok:'Good thick walls. Mostly.',bad:'Sssomebody woke me.'},
lion:{n:'Lion',r:'Roars at 4 am. Wakes the whole floor below.',ok:'Slept like a king. I am a king.',bad:'One does not wake the lion.'},
monkey:{n:'Monkey',r:'Gets bored. Needs a guest right above or below.',w:'If woken, swings by all four diagonal rooms.',mad:'Nobody upstairs. Nobody downstairs. BORED.',ok:'Bananas at check-in. Ten out of ten.',bad:'Somebody woke me. Then nobody would play.'},
cow:{n:'Cow',r:'Floats in her sleep. The room above must be empty.',ok:'Drifted all night. Heavenly.',bad:'I hit my head on somebody.',up:'Came down with a bump.'},
mouse:{n:'Mouse',r:'Terrified of cats. No cat next door, above or below.',ok:'No cats. I checked twice.',bad:'I could HEAR it purring.',up:'It was not a cat. Still terrifying.'}};
const KS=Object.keys(G);
// a is the hotel's row in the artwork and its tune.
const HOTELS=[{n:'The Grand',a:0,w:'#8E3F34',b:'#2B2130',z:7.4},{n:'Frostbite Lodge',a:1,w:'#5E3A24',b:'#2B2130',z:5.5},{n:'Palm Court',a:2,w:'#9A7038',b:'#2B2130',z:7},{n:'Castle Von Nap',a:3,w:'#4E4A5A',b:'#2B2130',z:5.7},{n:'Cactus Motel',a:5,w:'#A9603F',b:'#2B2130',z:6.2},{n:'Big Top Inn',a:6,w:'#8E3530',b:'#2B2130',z:6.8},{n:'Moonbase Motel',a:7,w:'#76828F',b:'#2B2130',z:5.2},{n:'S.S. Slumber',a:4,w:'#C9BFA8',b:'#2B2130',z:6.300}];
// The free website (window.QAT_WEB) has the nightly puzzle and ten warm-up nights; the app has everything.
const WEB=window.QAT_WEB||null;if(WEB){NIGHTS.length=1;NIGHTS[0].length=10}
const L=NIGHTS.flatMap((h,hi)=>h.map((l,i)=>({...l,h:hi,i})));
const LEN=NIGHTS[0].length,first={};L.forEach((l,i)=>l.g.forEach(k=>first[k]??=i));
const pos=(k,s)=>`background-position:${KS.indexOf(k)/19*100}% ${({day:0,zz:50,up:100})[s||'day']}%`;
// Hats: how many moons unlock each, and where a hat sits on each head (percent of the picture, then tilt).
const HATS=[['Nightcap',10],['Shower cap',25],['Party hat',50],['Curlers',85],['Crown',130],['Big daisy',190],['Tinfoil hat',260],['Top hat',350],['Alpine hat',460],['Safari hat',600]];
const HEAD={rabbit:[0,0,.86],frog:[0,12.5,.8],snake:[0,1,.85],hedgehog:[0,4,.95],rooster:[0,-3,.85],mouse:[0,0,.85],bat:[0,0,.9],parrot:[0,0,.92]};
// Everyone wears the house nightcap (picture 10) until the player picks another hat. The rooster has his comb.
const hat=(k,s)=>{if(set.hat==null&&k=='rooster')return'';const[x,y,z]=HEAD[k]||[0,0,1];return`<u style="transform:translate(${x}%,${y}%) scale(${z});background-position:${(set.hat??10)*10}% ${s=='zz'&&k!='owl'?100:0}%"></u>`};
const pic=(k,s)=>`<i class="g" style="${pos(k,s)}">${hat(k,s)}</i>`;
// ---------- State ----------
let lv=0,mix=null,p=[],sel=null,mode='plan',done=[],run=0,wake={},res=null,skip=null,plan=null,flash=0,touched=false,screen='menu',from='menu',crew={bear:2,cat:1,dog:1,frog:1,sloth:1};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,set={snd:true,mus:true,vib:true,show:false,calm:still,hat:null,timer:true};
const cloud={soon(){}};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},moons=read('quiet-hours-moons',{}),save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}cloud.soon()};
{const d=read('quiet-hours',[]);if(Array.isArray(d))done=d;Object.assign(set,read('quiet-hours-settings',{}))}
// A private tally for the feedback report: tries, hints, seconds and result for each night.
const blank=()=>({days:[],n:{},mix:0,again:'',f1:'',f2:'',daily:{},run:null,taught:0,best:0,party:0}),log=Object.assign(blank(),read('quiet-hours-log',{}));let since=0;
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`},keep=()=>save('quiet-hours-log',log);
const tally=()=>log.n[L[lv].id]??={t:0,h:0,s:0,w:0};
function clock(){if(since)att.s=(att.s||0)+(Date.now()-since)/1000;if(since&&!mix&&!solved(lv))tally().s+=Math.min(300,Math.round((Date.now()-since)/1000));since=0;if(!log.days.includes(today()))log.days.push(today());keep()}
const cur=()=>mix||L[lv],solved=n=>n>=0&&done.includes(L[n].id);
// Everything up to two nights past the furthest solved one is open.
const far=()=>L.reduce((m,_,i)=>solved(i)?i:m,-1),open=n=>n==0||(set.all&&!WEB)||n<=far()+2,next=()=>{const f=far();return f<L.length-1?f+1:Math.max(0,L.findIndex((_,i)=>!solved(i)))};
const coach=()=>set.show||tut(),tut=()=>mix?.id=='tut',is=k=>mix?.id==k,say=t=>$('msg').textContent=tut()&&mode=='plan'?TUT[mix.n].tip():t,rooms=()=>$('grid').children;
const fixed=i=>i>=0&&!!cur().f?.some(a=>a[0]==i),base=()=>{const l=cur(),a=Array(l.R*l.C).fill(null);for(const[i,k]of l.f||[])a[i]=k;return a},moved=()=>p.some((k,i)=>k&&!fixed(i));
const count=(a,k)=>a.reduce((n,q)=>n+(q==k),0),left=k=>count(cur().g,k)-count(p,k),kinds=()=>KS.filter(k=>cur().g.includes(k)),queue=()=>KS.filter(k=>count(cur().g,k)>count((cur().f||[]).map(a=>a[1]),k));
const nm=k=>G[k].n.toLowerCase(),wants=q=>({top:'wants the top floor',low:'wants the ground floor',end:'wants an end room',mid:'does not want an end room',next:'wants to be next door to',same:'wants the same floor as',off:'wants a different floor from',over:'wants a higher floor than'})[q[0]]+(q[2]?` the ${nm(q[2])}`:''),
 askLine=q=>`The ${nm(q[1])} ${wants(q)}.`,askShort={top:'top floor',low:'ground floor',end:'an end room',mid:'no end rooms',next:'beside',same:'same floor as',off:'different floor from',over:'higher floor than'},
 askRev=q=>({top:'I asked for the top floor.',low:'I asked for the ground floor.',end:'I asked for an end room.',mid:'I said no end rooms.',next:'I asked to be next door to',same:'I asked for the same floor as',off:'I asked for a different floor from',over:'I asked to be higher up than'})[q[0]]+(q[2]?` the ${nm(q[2])}.`:'');
const word=['','the','two','three','four','five','six'],names=ks=>KS.filter(k=>ks.includes(k)).map(k=>{const c=count(ks,k);return`${word[c]} ${G[k].n.toLowerCase()}${c>1?(k=='wolf'||k=='mouse'?'':'s'):''}`.replace(/(two|three|four) wolf/,'$1 wolves').replace(/(two|three|four) mouse/,'$1 mice')}).join(', ').replace(/, ([^,]*)$/,' and $1');
// ---------- Lessons: small set-ups with a tip that follows what the player has done ----------
const seated=k=>p.indexOf(k),noisy=()=>Object.keys(night(p,cur()).up).length,all4=()=>p.filter(Boolean).length==cur().g.length;
const TUT=[
{R:1,C:3,x:[],g:['bear','rabbit'],tip:()=>seated('bear')<0?'Drag the bear into a room.':seated('bear')==1&&seated('rabbit')<0?'He snores through both walls, so nowhere is quiet. Move him to an end room.':seated('rabbit')<0?'Red shows who his snoring wakes. Put the rabbit out of reach.':noisy()?'The rabbit is right next door to the snoring. Move one of them.':'Out of earshot. Turn the lights out.'},
{R:2,C:2,x:[],g:['dog','rabbit','cat'],pre:['cat','dog','rabbit',null],tip:()=>!mix.seen?'Here is a bad plan. Turn the lights out and watch what happens.':!all4()?'Everyone needs a room.':clashes(p,cur()).some(c=>p[c[0]]=='dog')?'The dog barks when a cat is next door. Move one of them.':noisy()?'The cat wakes the room below her. Move her, or the guest below.':'Nobody left to wake. Try the night again.'},
{R:2,C:3,x:[0],g:['rabbit','cat','cat','elephant'],tip:()=>!p.some(Boolean)?'x2 means two of the same guest. Cats wake the room below them.':seated('elephant')<0?'Some guests are picky. The elephant only sleeps on the ground floor.':p.indexOf('elephant')<3?'Too high for an elephant. Bring her down to the ground floor.':!all4()?'Now the rest. Tap any guest to see what they do.':noisy()?'Someone will wake. Move a guest, or tap Hint for help.':'That should hold. Turn the lights out.'}];
const taught=()=>{log.taught=1;keep();touched=true;if(WEB)tonight();else if(done.length)view('menu');else{load(0);view(null)}};
const lesson=n=>{const{tip,pre,...l}=TUT[n];load(0,{id:'tut',n,h:0,i:0,...l});if(pre){p=pre.slice();draw();say('')}view(null)};
// ---------- Saved games: guests already placed and tries used, kept for every game ----------
const saves=read('quiet-hours-saves',{}),slot=()=>mix?mix.id:'a'+L[lv].id,same=s=>s&&(is('daily')?s.no==mix.no:is('long')?s.n==mix.n&&s.seed==mix.seed:is('party')?s.n==mix.n:is('mix')?s.l&&''+s.l.g==''+mix.g&&s.l.R==mix.R&&''+s.l.x==''+mix.x:true)&&s.p?.length==p.length&&(cur().f||[]).every(a=>s.p[a[0]]==a[1])&&s.p.every((k,i)=>!k||!cur().x.includes(i)&&s.p.filter(q=>q==k).length<=cur().g.filter(q=>q==k).length);
const putSaves=()=>save('quiet-hours-saves',saves);
function drop1(){delete saves[slot()];if(!mix&&saves.last==L[lv].id)delete saves.last;putSaves()}
function stash(){if(tut()||!booted)return;const k=slot();if(!moved()&&!att.t){if(same(saves[k]))drop1();return}
 delete saves[k];saves[k]={p:p.slice(),att:{...att,woke:att.woke.slice(0,8)},...(mix?{no:mix.no,n:mix.n,seed:mix.seed,l:is('mix')?mix:undefined}:{})};
 if(!mix){saves.last=L[lv].id;const old=Object.keys(saves).filter(q=>q[0]=='a');while(old.length>8)delete saves[old.shift()]}putSaves()}
let booted=false;const lastNight=()=>{const n=L.findIndex(l=>l.id===saves.last);return n>=0&&!solved(n)&&open(n)?n:next()};
// ---------- Moons: one for solving a night, one for the first try, one for beating the clock ----------
let att={t:0,placed:0,woke:[],s:0},gain='';
const goals=read('quiet-hours-goals',null)||Object.fromEntries(Object.entries(moons).map(([k,n])=>[k,[0,1,5,7][n]||1])),bits=b=>(b&1)+(b>>1&1)+(b>>2&1);
const total3=()=>L.reduce((s,l)=>s+(done.includes(l.id)?bits(goals[l.id]||1):0),0)+Object.values(log.daily).reduce((s,d)=>s+d.m,0)+log.party;
const timed=()=>!mix||is('daily'),par=()=>{const l=cur(),d=l.d??3;return Math.round((10+l.g.length*4+6*d)/5)*5},spent=()=>Math.floor((att.s||0)+(since?(Date.now()-since)/1000:0)),clockText=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const earned=()=>1|(att.t<=1&&!att.placed?2:0)|(spent()<=par()?4:0),owned=()=>HATS.filter(x=>x[1]<=total3()).length;
const MOON='M15.500 2.500a10 10 0 1 0 6 13.500a8.500 8.500 0 0 1-6-13.500z';
// Three moons, each under the goal it stands for. fresh marks the ones just won.
const goalRow=(b,fresh=0,time='')=>`<div class="goals">${[[1,'Solved'],[2,'First try'],[4,time||`Under ${clockText(par())}`]].map(([q,t],i)=>`<div class="${b&q?'got':''} ${fresh&q?'pop':''}" style="--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MOON}"/></svg><span>${t}</span><span class="sr">${b&q?'earned':'not yet'}</span></div>`).join('')}</div>`;
function tickTime(){const e=$('time'),on=timed()&&set.timer&&mode!='morning'&&!tut();e.hidden=!on;if(!on)return;const s=spent(),late=s>par();e.classList.toggle('late',late);e.lastChild.textContent=late?clockText(s):`${clockText(s)} / ${clockText(par())}`}
setInterval(()=>{if(booted&&!document.hidden&&since)tickTime()},500);
// ---------- Tonight's guests: one shared puzzle per date ----------
const dayNo=()=>{const d=new Date();return Math.max(1,Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,25))/864e5))},DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function tonight(){const no=dayNo(),day=new Date().getDay();load(0,{id:'daily',no,day,h:no%8,i:0,...daily(no)});view(null)}
const stamps=()=>{const no=dayNo(),wd=(new Date().getDay()+6)%7;return`<div class="week" role="img" aria-label="Nights this week">${'MTWTFSS'.split('').map((c,i)=>`<span class="${log.daily[no-wd+i]?'yes':''} ${i==wd?'now':''}">${c}</span>`).join('')}</div>`};
const shareText=d=>[`Quiet After Ten, night ${mix.no}`,'\u{1F319}'.repeat(d.m)+` ${d.t} ${d.t==1?'try':'tries'}${d.s?`, ${clockText(d.s)}`:''}`,d.w.map(n=>n?`\u{1F514}${n}`:'\u{1F4A4}').join(' '),...(WEB?.url?[WEB.url]:[])].join('\n');
// ---------- Long night: nights get bigger until three complaints ----------
function longRun(n=0,hearts=3,seed=Math.random()*1e6|0){log.run={n,hearts,seed};keep();load(0,{id:'long',n,hearts,seed,h:(n/3|0)%8,i:0,...longNight(n,seed)});view(null)}
// ---------- Wake-up party: wake everyone ----------
function partyRun(n){const l=party(n);load(0,{id:'party',n,h:(n*3+1)%8,i:0,...l,goal:l.g.filter(k=>!deaf(k)).length});view(null)}
function intro(){const l0=cur();if(!tut()&&!mix?.goal){if(l0.f&&(!log.sawf||log.sawf==slot())){log.sawf=slot();keep();return`The ${nm(l0.f[0][1])} has already checked in. Guests with a padlock stay put.`}if(l0.q&&(!log.sawq||log.sawq==slot())){log.sawq=slot();keep();return'New: requests. Ignore one and that guest will be up complaining.'}}if(is('daily'))return log.daily[mix.no]?'You have solved tonight already. Play it again for fun.':'Tonight, everyone in the world has this guest list.';
 if(is('long'))return mix.n?`Night ${mix.n+1}. The hotel is getting busier.`:'Three complaints and you are fired. How many nights can you last?';
 if(is('party'))return mix.n==0?'Tonight is backwards. Seat them so the noise wakes everyone.':mix.n==1?'Dogs, rabbits and parrots pass the noise along.':`Wake all ${mix.goal}.${mix.g.includes('sloth')?' The sloth never counts.':''}`;
 const l=cur();if(mix)return`${l.g.length} guests, ${l.R*l.C} rooms. There is a way.`;
 if(lv==0&&!l.f)return"Everyone needs a room, and a good night's sleep.";
 const nu=KS.filter(k=>first[k]==lv&&lv>1);if(nu.length)return`New guest: the ${G[nu[0]].n.toLowerCase()}. ${G[nu[0]].r}`;
 if(l.i==0&&lv)return`Welcome to ${HOTELS[l.h].n}.`;
 const free=l.R*l.C-l.x.length-l.g.length;if(l.i>=0)return`${l.g.length} guests, ${free?`${free} spare room${free>1?'s':''}`:'no spare rooms'}, one right answer.`;return`${l.g.length} guests, ${free?`${free} spare room${free>1?'s':''}`:'no spare rooms'}.`}
function load(n,m=null,fresh=false){if(res||since)clock();run++;hist=[];if(m!==mix||!m||!m.keep)att={t:0,placed:0,woke:[],s:0};tier=0;mix=m;if(!m)lv=n;const l=cur();p=base();sel=null;mode='plan';wake={};res=null;plan=null;let back1=false;{const s=saves[slot()];if(fresh)drop1();else if(!tut()&&same(s)){p=s.p.slice();att={...s.att,woke:[...s.att.woke]};back1=moved()}}dress($('hotel'),l.h);
 $('scene').style.backgroundImage=`url(img/scene${HOTELS[l.h].a}.webp)`;document.body.style.setProperty('--lobby',HOTELS[l.h].b);document.body.style.backgroundColor=HOTELS[l.h].b;zoom();sign();draw();say(back1?'Picked up where you left off.':intro());$('hint').classList.remove('glow');if(!screen){music(HOTELS[l.h].a);since=Date.now()}mood();demo();if(!screen)trk()}
// What the tracker is told is being played. Nothing after a finished night until the next one opens.
function trk(){if(mode!='morning')window.Track?.start(...(tut()?[`Lesson ${mix.n+1}`,mix.n-10]:is('daily')?['Nightly puzzle',900]:is('long')?['Long night',901]:is('party')?['Wake-up party',902]:mix?['Mix your own',903]:[`Night ${lv+1}`,lv+1]))}
function dress(e,h){const a=HOTELS[h].a,u=n=>`url(img/${n}${a}.webp)`;e.style.setProperty('--wall',HOTELS[h].w);e.style.setProperty('--rooms',u('rooms'));e.querySelector('.roof').style.backgroundImage=u('roof');e.querySelector('.ground').style.backgroundImage=u('ground');e.querySelector('.roof b').style.fontSize=HOTELS[h].z+'cqw'}
function draw(){seen='';const l=cur(),n=mode!='plan';
 document.body.dataset.m=mode=='morning'&&res.win?'dawn':mode;$('lvl').textContent=is('daily')?DAYS[new Date().getDay()]+' night':is('long')?`Long night ${mix.n+1}`:is('party')?`Party ${mix.n+1}`:tut()?`Lesson ${mix.n+1} of ${TUT.length}`:mix?'Your mix':`Night ${l.i+1}`;if(is('long')){$('of').setAttribute('role','img');$('of').setAttribute('aria-label',`${mix.hearts} chances left`);$('of').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24"><path d="M3 18a9 9 0 0 1 18 0zM2 19.500h20v2.500H2zM10.500 8V6h-2V3.500h7V6h-2v2z" fill="${i<mix.hearts?'#e6bf6c':'#ffffff2e'}"/></svg>`).join('')+(log.best?` best ${log.best}`:'')}else{$('of').removeAttribute('role');$('of').removeAttribute('aria-label');$('of').textContent=mix?'':HOTELS[l.h].n};
 $('grid').style.gridTemplateColumns=`repeat(${l.C},minmax(0,1fr))`;
 $('grid').innerHTML=p.map((k,i)=>{const r=i/l.C|0,c=i%l.C;if(l.x.includes(i))return`<div class="room shut" data-i="${i}"><span>Closed</span></div>`;
  $('hotel').classList.toggle('flip',!!mix?.goal);const s=!n?'day':k=='owl'||i in wake?'up':'zz',own=n&&k=='owl';
  return`<button class="room ${k&&!n?'full':''} ${n?own?'own':s:''} ${sel?.from==i?'sel':''} ${sel&&!k&&!n?'open':''}" style="background-position-x:${(r*2+c)%3*50}%" data-i="${i}" ${n?'disabled':''} aria-label="Floor ${l.R-r}, room ${c+1}, ${k?G[k].n+(!n&&fixed(i)?', checked in, cannot be moved':'')+(n?(own?', always up at night':s=='up'?', woken up':', asleep'):''):'empty'}">${k?pic(k,s):''}${!n&&fixed(i)?'<span class="lock"><svg viewBox="0 0 24 24"><path d="M4 11h16v10H4z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>':''}${k&&n?`<em>${own?'hoo':s=='zz'?'zz':'!'}</em>`:''}</button>`}).join('');
 $('tray').hidden=mode=='morning';$('rev').hidden=mode!='morning';$('clear').hidden=$('undo').hidden=n;$('undo').disabled=!hist.length;$('skip').hidden=!tut();$('hint').hidden=n||is('long');
 $('asks').hidden=!l.q||mode=='morning';$('asks').innerHTML=(l.q||[]).map(q=>`<li aria-label="${askLine(q)}">${pic(q[1])}<span>${askShort[q[0]]}</span>${q[2]?pic(q[2]):''}</li>`).join('');
 $('tray').innerHTML=queue().map(k=>{const c=left(k);return`<button class="face ${c?'':'none'} ${sel&&sel.from<0&&sel.k==k?'sel':''}" data-k="${k}" ${n?'disabled':''} aria-label="${G[k].n}, ${c} waiting. ${about(k)}">${pic(k)}${c>1?`<b>x${c}</b>`:''}</button>`}).join('');
 const todo=l.g.length-p.filter(Boolean).length;$('clear').disabled=!moved();$('go').disabled=!n&&todo>0;
 $('go').textContent=!n?(todo?`${todo} to place`:'Lights out'):mode=='night'?'Skip to morning':is('long')?(res.win?'Next night':mix.hearts?'Change the rooms':'Start over'):!res.win?'Change the rooms':is('daily')?'Back to the menu':is('party')?'Next party':tut()?(mix.n<TUT.length-1?'Next lesson':(WEB?'Play tonight':done.length?'Done':'Start night 1')):mix?'Make another mix':lv<L.length-1?(l.i==LEN-1?'Next hotel':'Next night'):WEB?'Back to the menu':'Back to the map';if(!n)stash();tickTime();fit()}
// Shrinks the hotel until it fits the space left on the screen.
// Two layouts: stacked for tall screens, and hotel beside the front desk for wide ones.
function fit(){const h=$('hotel'),l=cur(),st=h.style,wide=innerWidth>=560&&innerWidth>innerHeight*1.12,big=innerWidth>=600&&innerHeight>=600;document.body.classList.toggle('wide',wide);document.body.classList.toggle('roomy',big);
 st.width='100%';st.setProperty('--ra',.779);st.setProperty('--gw','62%');const tray=$('tray'),n=queue().length,hatty=false;let fs;document.body.classList.toggle('hatted',hatty);const gw=hatty?54:62;st.setProperty('--gw',gw+'%');
 if(wide){const w=tray.clientWidth,t=tray.clientHeight-(hatty?40:14);for(fs=big?150:104;fs>40&&Math.ceil(n/Math.max(1,Math.floor(w/fs)))*fs*(hatty?1.16:1)>t;fs-=2);}
 else fs=Math.max(64,Math.min((l.R<3?112:l.R<4?92:76)*(big?1.6:1),(innerHeight-(l.R<3?420:470))*.3,tray.clientWidth/n*1.02));
 if(tray.clientWidth)tray.style.setProperty('--fs',Math.round(fs)+'px');
 let w=h.offsetWidth;const room=$('stage').clientHeight-(wide?big?20:6:0),spare=room-h.offsetHeight;
 if(spare>0){const ra=Math.min(1,.779+spare*.85/(l.R*(rooms()[0].offsetWidth||1)));st.setProperty('--ra',ra.toFixed(3));st.setProperty('--gw',gw+(ra-.779)*45+'%')}
 for(let k=0;k<5&&h.offsetHeight>room;k++){w=Math.max(120,w*room/h.offsetHeight-1);st.width=w+'px'}}
addEventListener('resize',()=>fit());
const ro=new ResizeObserver(()=>fit());ro.observe($('stage'));
// ---------- Noise preview ----------
function preview(k,i){unpreview();if(!k||i==null||i<0)return;const l=cur(),r=i/l.C|0,c=i%l.C;if(k=='elephant'&&r==l.R-1)return;
 for(const j of reach(k,i,l)){if(l.x.includes(j))continue;const e=rooms()[j];e.style.setProperty('--x',(c-j%l.C)*100+50+'%');e.style.setProperty('--y',(r-(j/l.C|0))*100+50+'%');e.classList.add(['dog','rabbit','parrot','monkey','penguin','hedgehog','cow','mouse'].includes(k)?'maybe':'warn')}}
function unpreview(){clearTimeout(flash);for(const e of rooms())e.classList.remove('warn','maybe')}
// ---------- Placing guests: drag to move, tap to read. Tap-to-move is a setting (and always works from a keyboard) ----------
let seen='';function inspect(k,i){const id=k+i,again=seen==id;closeCard();if(again){say(tut()?'':intro());return}
 seen=id;cue('pick');$('msg').innerHTML=`<span><b>${G[k].n}</b> ${about(k)}${fixed(i)?' Already checked in.':''}</span>`;preview(k,i);(i<0?document.querySelector(`#tray [data-k="${k}"]`):rooms()[i])?.classList.add('seen')}
function closeCard(){seen='';unpreview();all('.seen').forEach(e=>e.classList.remove('seen'))}
const about=k=>is('party')&&(G[k].w||G[k].pw)||G[k].r,rule=k=>{if(tut()){say('');return}$('msg').innerHTML=`<span><b>${G[k].n}</b> ${about(k)}</span>`};
const stuck1=i=>{sel=null;draw();rooms()[i].classList.add('no');cue('back');say(`The ${nm(p[i])} has already checked in and stays put.`)};
function put(s,i,byHint){if(fixed(i)){stuck1(i);return}const old=p[i];if(s.from==i){draw();return}mark1();if(!byHint){plan=null;tier=0}
 if(s.from>=0)p[s.from]=old;p[i]=s.k;sel=!byHint&&s.tap&&s.from<0&&left(s.k)>0?s:null;cue('drop');draw();rooms()[i].classList.add('land');
 if(coach()){preview(s.k,i);flash=setTimeout(unpreview,tut()&&mix.n==0&&!all4()?6e5:1600)}
 if(p.filter(Boolean).length==cur().g.length)say('Everyone has a room. Ready when you are.');else rule(s.k)}
function back(i){mark1();p[i]=null;plan=null;tier=0;sel=null;cue('back');draw();say(intro())}
function pick(k,i){if(fixed(i)){stuck1(i);return}if(i<0&&!left(k)){rule(k);return}sel=sel&&sel.k==k&&sel.from==i?null:{k,from:i,tap:true};cue('pick');draw();if(sel){rule(k);if(coach())preview(k,i)}}
function tapRoom(i){if(!sel){if(p[i])pick(p[i],i);else if(seen){closeCard();say(tut()?'':intro())}}else if(sel.from==i)back(i);else put(sel,i)}
// Undo steps back through every move, including Clear.
let hist=[];const mark1=()=>{hist.push(p.slice());if(hist.length>60)hist.shift()};
function undo(){if(mode!='plan'||!hist.length)return;p=hist.pop();sel=null;plan=null;tier=0;cue('back');draw();unpreview();say(moved()?'Back one step.':intro())}
let d=null,eat=false;const at=e=>{const r=document.elementFromPoint(e.clientX,e.clientY)?.closest('button.room');return r?+r.dataset.i:-1};
document.addEventListener('pointerdown',e=>{eat=false;if(mode!='plan'||d||e.button||screen)return;const b=e.target.closest('.face,.room.full');if(!b)return;const i=b.dataset.k?-1:+b.dataset.i,k=b.dataset.k||p[i];
 stopDemo();d={id:e.pointerId,k,from:i,b,x:e.clientX,y:e.clientY,to:-1}});
document.addEventListener('pointermove',e=>{if(!d||e.pointerId!=d.id)return;
 if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8||(d.from<0&&!left(d.k)))return;if(fixed(d.from)){const i=d.from;d=null;eat=true;closeCard();stuck1(i);return}d.on=true;closeCard();sel=null;d.b.classList.add('lift');rule(d.k);cue('pick');
  d.g=document.createElement('div');d.g.id='ghost';d.g.innerHTML=pic(d.k,'up');const z=Math.max(96,rooms()[0].offsetWidth*.62);d.g.style.width=z+'px';d.g.style.margin=`${-z*.88}px 0 0 ${-z/2}px`;document.body.append(d.g);for(const r of rooms())if(!r.classList.contains('shut')&&!p[r.dataset.i])r.classList.add('open')}
 d.g.style.transform=`translate(${e.clientX}px,${e.clientY}px) rotate(${Math.max(-18,Math.min(18,(e.movementX||0)*2))}deg)`;
 const to=at(e);if(to!=d.to){d.to=to;for(const r of rooms())r.classList.toggle('over',+r.dataset.i==to);if(coach())preview(d.k,to)}});
function drop(e,cancel){if(!d||e.pointerId!=d.id)return;const x=d;d=null;if(!x.on){if(!cancel&&!set.tapmove){eat=true;inspect(x.k,x.from)}return}eat=true;x.g.remove();const to=at(e);
 if(cancel)draw();else if(to>=0)put({k:x.k,from:x.from},to);else if(x.from>=0)back(x.from);else draw()}
document.addEventListener('pointerup',e=>drop(e));document.addEventListener('pointercancel',e=>drop(e,true));document.addEventListener('contextmenu',e=>{if(e.target.closest('.face,.room'))e.preventDefault()});
// First night: a hand shows the drag.
let dm=null;function stopDemo(keep){if(!keep)touched=true;dm?.remove();dm=null}
function demo(){dm?.remove();dm=null;if(screen||mix||lv||touched||solved(0))return;if(set.calm){say('Drag the bear into a room.');return}
 dm=document.createElement('div');dm.id='demo';dm.innerHTML=pic('bear')+'<svg viewBox="0 0 60 64"><path d="M20 42V10q0-7 6-7t6 7v18l15 3q8 2 7 9l-4 20H25L9 41q3-8 11 1z" fill="#f3e7cf" stroke="#2b2130" stroke-width="3.500" stroke-linejoin="round"/></svg>';document.body.append(dm);
 const c=e=>{const r=e.getBoundingClientRect();return`translate(${r.left+r.width/2}px,${r.top+r.height/2}px)`},loop=()=>{if(!dm)return;const a=c($('tray').children[0]),b=c(rooms()[0]);dm.animate([{transform:a,opacity:0},{transform:a,opacity:1,offset:.15},{transform:b,opacity:1,offset:.7},{transform:b,opacity:0}],{duration:2000,delay:700,easing:'ease-in-out'}).onfinish=loop};loop()}
// Hints come in steps: a nudge, then the right floor, then the exact room (which costs moons).
let tier=0;
const floorName=r=>{const f=cur().R-r;return f==1?'ground floor':f==cur().R?'top floor':`${['','','2nd','3rd','4th'][f]} floor`},the=k=>'the '+G[k].n.toLowerCase(),flat=t=>$('msg').textContent=t,mark=a=>{for(const i of a)rooms()[i].classList.add('look')};
function hint(){stopDemo();$('hint').classList.remove('glow');for(const r of rooms())r.classList.remove('look');
 plan??=cur().sol||solve(cur(),1,p,2e5)[0]||solve(cur(),1)[0];
 const full=p.filter(Boolean).length==cur().g.length,c=mix?.goal?[]:clashes(p,cur()),good=mix?.goal?full&&awake(p,cur())==mix.goal:full&&!c.length,i=plan.findIndex((k,j)=>k&&p[j]!=k);
 if(good){sel=null;draw();flat('This plan works. Turn the lights out.');return}
 const k=plan[i],f=left(k)?-1:p.findIndex((q,j)=>q==k&&plan[j]!=k);
 if(tier==0){window.Track?.hint();tier=1;sel=null;draw();if(c.length){const[a,b]=c[0];mark(c[0]);const w=a==b&&cur().q?.find(q=>q[1]==p[a]&&!met1(q,p,cur()));flat(w?`${askLine(w)} Not there yet.`:a==b?`Look at ${the(p[a])}. ${about(p[a])}`:`Look at ${the(p[a])} and ${p[a]==p[b]?'the other one':the(p[b])}. ${fixed(a)||fixed(b)?`${(t=>t[0].toUpperCase()+t.slice(1))(the(p[fixed(a)?b:a]))} has to move`:'One of them should move'}.`)}else flat(`Think about ${the(k)}. ${about(k)}`)}
 else if(tier==1){tier=2;const r=i/cur().C|0;mark([...Array(cur().C).keys()].map(c=>r*cur().C+c).filter(j=>!cur().x.includes(j)));flat(`Try ${the(k)} on the ${floorName(r)}. Tap Hint again and I will do it${timed()?', but that costs the first-try moon':''}.`)}
 else{tier=0;att.placed++;if(!mix&&!solved(lv)){tally().h++;keep()}put({k,from:f},i,true);flat(`${the(k)[0].toUpperCase()+the(k).slice(1)} goes here.`);rooms()[i].classList.add('sel')}}
// ---------- The night ----------
const wait=ms=>new Promise(r=>{const t=setTimeout(r,ms);skip=()=>{clearTimeout(t);r()}}),mid=e=>{const h=$('hotel').getBoundingClientRect(),r=e.getBoundingClientRect(),s=h.width/$('hotel').offsetWidth;return[(r.left-h.left+r.width/2)/s,(r.top-h.top+r.height/2)/s]};
function sign(n){$('sign').textContent=n?mix?.goal?`${n} of ${mix.goal} up`:`${n} woken`:HOTELS[cur().h].n;$('sign').style.color=n?mix?.goal?'#ffd66b':'#ff8a6b':''}
function zoom(e,s=1){const h=$('hotel');if(set.calm||!e){h.style.transform='';return}const[x,y]=mid(e);h.style.transform=`translate(${(h.offsetWidth/2-x)*(s-1)}px,${(h.offsetHeight/2-y)*(s-1)}px) scale(${s})`}
function burst(el,hits,power,ms){if(set.calm)return;const h=$('hotel'),[x,y]=mid(el),add=(c,t='')=>{const n=document.createElement('div');n.className=c;n.innerHTML=t;n.style.left=x+'px';n.style.top=y+'px';h.append(n);return n};
 for(let j=0;j<3;j++){const n=add('ring');n.animate([{opacity:.9,transform:'translate(-50%,-50%) scale(.5)'},{opacity:0,transform:`translate(-50%,-50%) scale(${2+power*.3}) rotate(40deg)`}],{duration:650,delay:j*110}).onfinish=()=>n.remove()}
 for(const t of hits){if(t==el)continue;const[a,b]=mid(t),g=Math.atan2(b-y,a-x);for(let j=0;j<3;j++){const n=add('wave','<svg viewBox="0 0 34 44" width="30" height="40"><path d="M10 4q18 18 0 36" fill="none" stroke="#f3e7cf" stroke-width="6" stroke-linecap="round"/></svg>'),f=(q,s)=>`translate(-50%,-50%) translate(${(a-x)*q}px,${(b-y)*q}px) rotate(${g}rad) scale(${s})`;
  n.animate([{opacity:0,transform:f(.15,.6)},{opacity:1,transform:f(.4,1),offset:.3},{opacity:0,transform:f(1,1.500)}],{duration:Math.min(460,ms*.7),delay:j*80}).onfinish=()=>n.remove()}}
 if(hits.length){const m=2+Math.min(8,power)*1.700;$('rig').animate(Array.from({length:9},(_,j)=>({transform:j==8?'none':`translate(${(j%2?1:-1)*m*(1-j/9)}px,${(j%3-1)*m*.6}px)`})),{duration:380,delay:120});}}
async function lights(){att.t++;if(!mix?.goal){if(cur().f)log.sawf=1;if(cur().q)log.sawq=log.sawq||0}stash();if(tut())mix.seen=true;else if(mix)log.mix++;else if(!solved(lv))tally().t++;clock();const id=++run,l=cur();mode='night';sel=null;wake={};res=night(p,l);res.win=mix?.goal?Object.keys(res.up).length>=mix.goal:!Object.keys(res.up).length;att.woke.push(Object.keys(res.up).length);res.skip=false;unpreview();draw();say('Lights out.');cue('switch');mood();await wait(1000);let chain=0;
 for(const e of res.ev){if(id!=run)return;if(res.skip)break;if(e.missed){say('1 am. The bear is already awake, so no snoring.');const q=rooms()[e.i];q.classList.add('src');await wait(1900);q.classList.remove('src');continue}chain=e.d?chain+1:0;const loud=e.hit.length,ms=e.d?Math.max(460,1050-chain*150):loud?1350:Math.max(520,1000-res.ev.length*40),n=Object.keys(wake).length+loud,el=rooms()[e.i],nm=G[e.k].n.toLowerCase();
  el.classList.add('src');zoom(el,1.06+Math.min(.14,n*.025));const b=document.createElement('div');b.className='say';b.textContent=e.ask?'WRONG ROOM!':RULE[e.k].say;$('hotel').append(b);const W=$('hotel').offsetWidth,w=b.offsetWidth/2+14,[x,y]=mid(el);b.style.left=Math.max(w,Math.min(W-w,x))+'px';b.style.top=y-el.offsetHeight*.42+'px';
  cue(e.ask?'lose':e.k,Math.min(1,.75+chain*.08),e.k=='elephant'?1:.96+Math.random()*.09);burst(el,e.hit.map(j=>rooms()[j]),n,ms);const who=names(e.hit.filter(j=>j!=e.i).map(j=>p[j]));
  say(e.ask?`10 pm. ${askLine(e.ask)}`:`${e.d?'Then the '+nm:e.t[0].toUpperCase()+e.t.slice(1)+', the '+nm}. ${who?`Wakes ${who}.`:loud?'Wide awake now.':'Nobody stirs.'}`);
  await wait(Math.min(300,ms*.4));if(id!=run){b.remove();return}for(const j of e.hit)wake[j]=1;if(loud)sign(n);
  for(const j of e.hit){const r=rooms()[j];r.innerHTML=pic(p[j],'up')+'<em>!</em>';r.classList.remove('zz');r.classList.add('up','hit')}
  if(!res.skip)await wait(ms);b.remove();el.classList.remove('src')}
 if(id!=run)return;zoom();if(!res.skip)await wait(350);if(id==run)morning()}
const stars=n=>[0,1,2,3,4].map(i=>`<svg viewBox="0 0 24 24"><path d="M12.500 2l2.500 7l7 .4l-5.500 4.800l2 7.300L12 17.700L5.500 21.200l2-7L2 9.800L9 9z" fill="${i<n?'#c4472f':'none'}" stroke="#2b2130" stroke-width="1.500" stroke-linejoin="round"/></svg>`).join('');
let owned0=0;
function morning(){const l=cur();mode='morning';res.win?window.Track?.win():window.Track?.fail();WEB?.onnight?.(webState());if(res.win||(is('long')&&mix.hearts<=1))drop1();else stash();wake={};for(const i in res.up)wake[i]=1;zoom();if(res.win&&!mix&&!solved(lv)){tally().w=1;keep();done.push(l.id);save('quiet-hours',done)}
 let topped=false,was=0;const had=owned0,m=earned();let extra='';if(res.win&&!mix){was=goals[l.id]||0;goals[l.id]=was|m;save('quiet-hours-goals',goals)}
 if(is('daily')&&res.win&&!log.daily[mix.no]){log.daily[mix.no]={m:bits(m),g:m,s:spent(),t:att.t,w:att.woke.slice(0,8)};keep()}
 if(is('long')){if(res.win){if(mix.n+1>log.best){log.best=mix.n+1;topped=mix.n>0;keep()}}else mix.hearts--;log.run=mix.hearts?{n:mix.n+(res.win?1:0),hearts:mix.hearts,seed:mix.seed}:null;keep()}
 if(is('mix')&&res.win){log.mixw=(log.mixw||0)+1;keep()}
 if(is('party')&&res.win&&mix.n>=log.party){log.party=mix.n+1;keep()}
 owned0=owned();if(owned0>had)extra=`<p class="new"><i class="hat" style="background-position:${(owned0-1)/10*100}% 0"></i><b>New hat: ${HATS[owned0-1][0]}.</b> <button class="ask" data-v="hats">Try it on</button></p>`;
 const up=Object.keys(res.up).map(Number),n=up.length,ks=[...kinds()].sort(()=>Math.random()-.5);sign(n);
 const flip=mix?.goal,list=flip?(res.win?up.slice(0,2).map(i=>[p[i],0,res.up[i]]):p.map((k,i)=>k&&!deaf(k)&&!(i in res.up)?[k,2]:0).filter(Boolean).slice(0,1)):res.win?ks.slice(0,timed()?1:2).map(k=>[k,1]):up.slice(0,2).map(i=>[p[i],0,res.up[i],res.ev.find(e=>e.ask&&e.i==i)?.ask]);
 $('rev').innerHTML=`<h2>${flip?(res.win?'Everybody up':`${n>=mix.goal-1?'So close! ':''}${n} of ${mix.goal} up`):is('long')&&!mix.hearts?'You are fired':is('long')&&res.win?`${mix.n+1} night${mix.n?'s':''} survived`:is('daily')&&res.win?(m&2?'First try':'Not a peep'):res.win?tut()&&mix.n==TUT.length-1?'You got the job':(!mix&&l.i==LEN-1?`${HOTELS[l.h].n} sleeps`:'Not a peep'):n==1?'One guest woke up':n+' guests woke up'}</h2>${flip?`<div class="bulbs" role="img" aria-label="${n} of ${mix.goal} guests up">${Array.from({length:mix.goal},(_,i)=>`<i class="${i<n?'lit':''}"></i>`).join('')}</div>`:''}${res.win&&timed()?goalRow(m|was,m&~was,m&4?`${clockText(spent())} of ${clockText(par())}`:`${clockText(spent())}, aim for ${clockText(par())}`):''}`+list.map(([k,ok,by,ask])=>flip?ok?`<article class="doze">${pic(k,'zz')}<div>${(t=>t[0].toUpperCase()+t.slice(1))(names(p.filter((k,i)=>k&&!deaf(k)&&!(i in res.up))))} slept through it. No noise got that far.</div></article>`:`<article>${pic(k,'up')}<div><span class="st gold" role="img" aria-label="5 out of 5 stars">${stars(5)}</span>${G[k].fun||G[k].ok}${by?` <b>Woken by ${by==k?'the other':'the'} ${G[by].n.toLowerCase()}.</b>`:''}</div></article>`:`<article>${pic(k,ok?'day':'up')}<div>${res.win&&timed()?'':`<span class="st" role="img" aria-label="${ok?5:1} out of 5 stars">${stars(ok?5:1)}</span>`}${ok?G[k].ok:ask?askRev(ask):by===null?G[k].mad||G[k].bad:G[k].up||G[k].bad}${by?` <b>Woken by ${by==k?'the other':'the'} ${G[by].n.toLowerCase()}.</b>`:''}</div></article>`).join('')+(is('daily')&&res.win?`${stamps()}<p><button class="ask" id="share">${WEB?'Share my result':'Copy result to share'}</button></p>${WEB?plug():''}`:'')+(is('long')&&!mix.hearts?`<p>You lasted ${mix.n} night${mix.n==1?'':'s'}. Your best is ${log.best}.</p>`:'')+(topped?`<p class="rec">New best: ${log.best} nights</p>`:'')+extra+(flip&&!res.win&&res.ev.some(e=>e.missed)?`<p class="tip">The bear was woken before 1 am, so he never snored. Keep him asleep until then.</p>`:'')+(!res.win&&!flip&&n>2?`<p>Plus ${n-2} more complaint${n>3?'s':''} at the front desk.</p>`:'')+(res.win&&!mix&&[4,14,LEN-1].includes(lv)?'<button class="ask" data-v="fb">Enjoying it? Give feedback</button>':'');
 draw();if(is('daily')&&res.win)$('share').onclick=async e=>{window.Track?.share();let ok=false;const t=shareText(log.daily[mix.no]),b=e.target;if(WEB&&navigator.share&&navigator.maxTouchPoints)try{await navigator.share({text:t});return}catch(q){if(q.name=='AbortError')return}try{await navigator.clipboard.writeText(t);ok=true}catch(q){}b.textContent=ok?'Copied. Paste it to a friend':t;cue('tap')};
 say(flip?(res.win?'6 am. Best party in town.':'6 am. Not quite a full house.'):is('daily')&&res.win?'6 am. A new guest list arrives tomorrow.':res.win?'6 am. Everyone slept through.':'6 am. It was not a quiet night.');cue(res.win?'win':flip?'switch':'lose');if(res.win&&timed())for(let i=0;i<3;i++)if((m&~was)>>i&1)setTimeout(()=>cue('pick',1,1+i*.25),500+i*260);mood()}
function go(){stopDemo();if(mode=='plan')lights();else if(mode=='night'){res.skip=true;skip?.()}else if(is('long')&&(res.win||!mix.hearts)){if(res.win)longRun(mix.n+1,mix.hearts,mix.seed);else longRun()}else if(!res.win){mode='plan';wake={};sign();draw();since=Date.now();const stuck=!mix&&!solved(lv)&&tally().t>=3;$('hint').classList.toggle('glow',stuck||(att.t>=3&&!is('long')));say(mix?.goal?'So close. Move someone and try again.':stuck?(lv<L.length-1?'Tricky one. Tap Hint, or skip ahead from the map.':'Tricky one. Tap Hint for a hand.'):'Same guests, better plan. Move anyone you like.')}else if(is('daily'))view('menu');else if(is('party'))partyRun(mix.n+1);else if(tut()){if(mix.n<TUT.length-1)lesson(mix.n+1);else taught()}else if(mix)view('mix');else if(lv<L.length-1)load(lv+1);else view(WEB?'menu':'map')}
// ---------- Sound ----------
let ac,fx=null,bus,lowpass,tune=null,tuneId=-1,want=-1;const tunes={},sfxBytes=fetch('audio/sfx.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
// Phones only allow sound after a touch, so the audio starts on the first one.
function wake1(){if(!set.snd&&!set.mus)return;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();lowpass=ac.createBiquadFilter();lowpass.type='lowpass';lowpass.frequency.value=16000;bus=ac.createGain();bus.gain.value=.55;lowpass.connect(bus).connect(ac.destination);
  sfxBytes.then(b=>b&&ac.decodeAudioData(b.slice(0))).then(b=>{fx=b||null}).catch(()=>{});mood()}
 if(ac.state!='running'&&!document.hidden)ac.resume().catch(()=>{});music(want)}catch(e){}}
for(const t of['pointerup','click','keydown'])document.addEventListener(t,wake1,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(since)clock()}else if(!screen&&mode=='plan')since=Date.now();if(!ac)return;if(document.hidden)ac.suspend();else ac.resume().catch(()=>{})});
function sfx(k,vol=1,rate=1){if(!set.snd||!ac||!fx||!AUDIO.sfx[k])return;const[s,l]=AUDIO.sfx[k],n=ac.createBufferSource(),v=ac.createGain();n.buffer=fx;n.playbackRate.value=rate;v.gain.value=vol;n.connect(v).connect(ac.destination);n.start(0,Math.max(0,s-.01),l+.08)}
// One looping tune per hotel, crossfaded.
async function music(i){want=i;if(!ac||i==tuneId&&set.mus||i<0)return;if(!set.mus){if(tune)fade(tune);tune=null;tuneId=-1;return}
 tuneId=i;if(tune)fade(tune);tune=null;try{tunes[i]??=fetch(`audio/music${i}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b));const buf=await tunes[i];if(tuneId!=i||!set.mus)return;
  const n=ac.createBufferSource(),v=ac.createGain(),t=ac.currentTime;n.buffer=buf;n.loop=true;n.loopStart=.25;n.loopEnd=.25+AUDIO['music'+i];v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(1,t+1.2);n.connect(v).connect(lowpass);n.start(0,.25);tune={n,v}}catch(e){delete tunes[i];tuneId=-1}}
function fade({n,v}){const t=ac.currentTime;v.gain.cancelScheduledValues(t);v.gain.setValueAtTime(v.gain.value,t);v.gain.linearRampToValueAtTime(0,t+.6);n.stop(t+.7)}
// The band plays behind a closed door once the lights are out.
function mood(){if(!ac)return;const dark=mode=='night'&&!screen,t=ac.currentTime;lowpass.frequency.setTargetAtTime(dark?380:16000,t,.25);bus.gain.setTargetAtTime(dark?.3:.55,t,.3)}
// ---------- Haptics: patterns on Android, a single tick on iPhones that allow it ----------
const BUZZ={pick:8,drop:18,back:12,tap:6,switch:[12,40,22],win:[18,60,18,60,60],lose:[90,70,160],bear:[50,30,50,30,50,30,90],cat:[15,20,40,15,20,25,15],owl:[30,90,60],rooster:[25,30,20,30,40,50,150],skunk:[80,40,30],snake:[8,20,8,20,8,20,8,20,8,20],lion:[40,20,200],monkey:[20,30,20,30,60],cow:[120,150,70],mouse:[8,20,8,20,20],elephant:[260],wolf:[30,20,60,20,110],frog:[25,50,45],penguin:[40,60,80],hedgehog:[10,40,14],bat:[10,20,10,20,10,20,10],dog:[45,110,45],rabbit:[35,90,35],parrot:[20,40,70]};
const tick=(()=>{if(navigator.vibrate||!('switch'in HTMLInputElement.prototype)||!navigator.maxTouchPoints)return null;const l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.display='none';l.innerHTML='<input type="checkbox" switch tabindex="-1">';document.head.append(l);return()=>l.click()})();
function buzz(k){if(!set.vib)return;try{if(navigator.vibrate)navigator.vibrate(BUZZ[k]||10);else tick?.()}catch(e){}}
const cue=(k,vol,rate)=>{sfx(k,vol,rate);buzz(k)};
// ---------- Screens ----------
function apply(){document.body.classList.toggle('calm',set.calm);for(const b of all('[data-s]'))b.setAttribute('aria-checked',!!set[b.dataset.s]);for(const b of all('[data-s=all]'))b.hidden=!!WEB;for(const b of all('[data-s=vib]'))b.hidden=!navigator.vibrate&&!tick;if(tick)$('vibn').textContent='Light taps, on iPhones that allow it'}
const met=k=>open(first[k]);
const total=()=>KS.reduce((n,k)=>n+(crew[k]||0),0);
function drawMix(t){for(const k of KS)if(!met(k))delete crew[k];if(!total())crew={bear:1,rabbit:1};const n=total();$('pick').innerHTML=KS.map(k=>!met(k)?`<div class="locked"><button class="who" data-l="${k}" aria-label="Locked guest">${pic(k)}</button><small>${HOTELS[L[first[k]].h].n}</small></div>`:`<div class="${crew[k]?'':'no'}"><button class="who" data-w="${k}" aria-label="About the ${G[k].n.toLowerCase()}">${pic(k)}</button><div class="n"><button data-k="${k}" data-d="-1" aria-label="One less ${G[k].n.toLowerCase()}" ${crew[k]?'':'disabled'}>−</button><span>${crew[k]||0}</span><button data-k="${k}" data-d="1" aria-label="One more ${G[k].n.toLowerCase()}" ${n<11&&(crew[k]||0)<6?'':'disabled'}>+</button></div></div>`).join('');
 $('mm').textContent=t||(n<2?'Choose at least two guests, up to eleven.':`${n} guests so far. Tap an animal to read about them.`);$('checkin').disabled=n<2}
// Finds the smallest hotel that can keep this guest list quiet, then boards up rooms it can spare.
function build(g){for(const[R,C]of[[2,2],[2,3],[3,2],[2,4],[3,3],[3,4],[4,3]]){if(R*C<g.length)continue;const s=solve({R,C,x:[],g},1)[0];if(!s)continue;const free=s.map((k,i)=>k?-1:i).filter(i=>i>=0).sort(()=>Math.random()-.5),x=free.slice(0,Math.max(0,free.length-1));return{id:'mix',R,C,x,g,h:Math.random()*8|0,i:0}}return null}
const list=c=>KS.flatMap(k=>Array(c[k]||0).fill(k));
let viaMenu=false,viaSet=false,viaGame=false,viaStop=false;
function view(v){if(v=='back')v=screen=='mix'?'games':screen=='fb'||screen=='hats'?(viaGame?null:screen=='fb'||viaMenu?'settings':'menu'):screen=='priv'||screen=='prog'||screen=='book-s'?'settings':screen=='settings'&&viaStop?'stop':'menu';
 if(!screen&&v)viaGame=v!='stop';if(v=='hats')viaMenu=screen=='settings'||(screen=='hats'&&viaMenu);if(v=='settings'&&screen=='stop')viaStop=true;if(v=='settings'&&screen=='menu')viaStop=false;if(v=='menu'||v===null)viaStop=false;if((v=='fb'||v=='hats')&&screen)viaGame=false;document.body.classList.toggle('stopped',v=='stop');
 if(v=='prog'){$('move').hidden=$('moveh').hidden=!codes.ready();if(codes.ready())codes.help($('mycode'))}
 if(v=='fb')viaSet=screen=='settings';
 if(v=='stop'&&mode=='night'){res.skip=true;skip?.()}else if(v&&mode=='night'){run++;mode='plan';wake={};zoom();sign();all('.say').forEach(e=>e.remove());draw();say(intro())}
 if(v&&!screen)clock();if(!v)since=Date.now();if(!(v=='fb'||v=='priv')&&screen!='fb'&&screen!='priv')from=screen||'game';screen=v;stopDemo(true);document.querySelector('main').inert=!!v;for(const e of all('.screen'))e.hidden=e.id!=v;
 if(v=='menu'){document.body.classList.toggle('fresher',!done.length);$('purse').children[1].textContent=total3();$('purse').lastElementChild.style.backgroundPosition=(set.hat??10)/10*100+'% 0';$('daily').classList.toggle('fresh',!log.daily[dayNo()]);$('play').textContent=!done.length?'Start adventure':done.length<L.length?`${saves['a'+L[lastNight()].id]?'Resume':'Continue'}: night ${L[lastNight()].i+1}`:'Adventure';$('tomap').hidden=false;if(WEB)webMenu();
  $('crowd').innerHTML=[['elephant','zz',-6,30,40],['wolf','day',22,42,33],['owl','up',46,42,34],['bat','up',70,40,34],['parrot','day',10,14,33],['bear','zz',34,8,42],['frog','up',66,6,38],['hedgehog','zz',-8,-4,34],['penguin','day',50,-6,30]].map(([k,s,x,y,w])=>`<i class="g" style="${pos(k,s)};left:${x}%;bottom:${y-4}%;width:${w}%;--w:${w}%"></i>`).join('')}
 if(v=='map'){$('tally').innerHTML=`${L.filter((_,i)=>solved(i)).length} of ${L.length} nights`;const c=next();
  $('stops').innerHTML=HOTELS.map((h,hi)=>{const at=hi*LEN,nu=KS.filter(k=>first[k]>=at&&first[k]<at+LEN),dark=!open(at);
   return`<section class="stop hotel"><div class="roof"><b>${h.n}</b></div><div class="walls">${Array.from({length:LEN},(_,i)=>`<button data-l="${at+i}" class="${solved(at+i)?'won':at+i==c?'can cur':open(at+i)?'can':''}" ${open(at+i)?'':'disabled'} aria-label="${h.n}, night ${i+1}${solved(at+i)?', solved':open(at+i)?'':', locked'}">${i+1}${solved(at+i)?`<s class="n${bits(goals[L[at+i].id]||1)}"></s>`:''}</button>`).join('')}</div><div class="ground"></div><div class="cap ${dark?'dark':''}"><span>${dark?'Finish the hotel before to check in.':`<svg class="mn" viewBox="0 0 24 24"><path d="${MOON}"/></svg><b>${L.slice(at,at+LEN).reduce((s,l)=>s+(done.includes(l.id)?bits(goals[l.id]||1):0),0)}</b> of ${LEN*3}`}</span>${nu.slice(0,4).map(k=>pic(k)).join('')}</div></section>`}).join('');
  all('.stop').forEach((e,i)=>dress(e,i));if(c>9)document.querySelector(`#stops [data-l="${c}"]`).scrollIntoView({block:'center'})}
 if(v=='stop'){const b=$('again1');delete b.dataset.sure;b.textContent=is('long')?'Restart run':tut()?'Restart lesson':is('party')?'Restart party':'Restart night';$('list1').hidden=!!WEB||tut()||is('daily');$('list1').textContent=mix?'More games':'Night map';$('st1').textContent=$('lvl').textContent;$('st3').innerHTML=timed()?goalRow(mix?log.daily[mix.no]?.g||0:done.includes(L[lv].id)?goals[L[lv].id]||1:0):'';$('st2').textContent=is('long')?(log.best?`Best: ${log.best} night${log.best==1?'':'s'}`:''):mix?'':HOTELS[cur().h].n}
 if(v=='mix')drawMix();if(v=='games'){const r=log.run,on=r&&(r.n||r.hearts<3||saves.long),pg=saves.party,mg=saves.mix,num=(n,t)=>n?`<div class="best"><b>${n}</b>${t}</div>`:'<div class="best none">Not played yet</div>';
  const card=(k,s,t,d,stat,go,id,again)=>`<section class="game"><div class="pic">${pic(k,s)}</div><div class="say2"><h3>${t}</h3><p>${d}</p></div>${stat}<div class="two"><button class="big" id="${id}">${go}</button>${again?`<button class="big alt" id="${again[0]}">${again[1]}</button>`:''}</div></section>`;
  $('bests').innerHTML=card('bear','up','Long night','The hotel keeps growing. Three complaints and you are fired.',num(log.best,`night${log.best==1?'':'s'}, your best`),on?`Resume night ${r.n+1}`:'Play','longgo',on&&['longnew','Restart'])
  +card('parrot','up','Wake-up party','Everything is backwards. Wake every last guest.',num(log.party,`part${log.party==1?'y':'ies'} thrown`),pg?`Resume party ${pg.n+1}`:log.party?`Play party ${log.party+1}`:'Play','partygo',(pg?.n||log.party)&&['partynew','Restart'])
  +card('frog','day','Mix and match','Invent your own guest list and see if a hotel can take it.',num(log.mixw,`mix${log.mixw==1?'':'es'} solved`),mg?'Resume your mix':'Play',mg?'mixback':'mixgo',mg&&['mixgo','New mix'])}
 if(v=='hats'){const t=total3(),n=owned();$('mt').innerHTML=`<svg class="mn" viewBox="0 0 24 24"><path d="${MOON}"/></svg><b>${t}</b>`;$('hatlist').innerHTML=`<button class="hatb ${set.hat==null?'on':''}" data-hat="-1" aria-pressed="${set.hat==null}"><i class="hat" style="background-position:100% 0"></i>House cap</button>`+HATS.map(([nm,c],i)=>`<button class="hatb ${set.hat===i?'on':''}" data-hat="${i}" ${i<n?'':'disabled'} aria-pressed="${set.hat===i}"><i class="hat" style="background-position:${i/10*100}% 0"></i>${i<n?nm:`${c} moons`}</button>`).join('');$('model').innerHTML=['bear','owl','frog'].map(k=>pic(k)).join('');const nx=HATS[n];$('bar').innerHTML=nx?`<span>${nx[1]-t} moons to the ${nx[0].toLowerCase()}</span><i><b style="width:${Math.round(100*(t-(n?HATS[n-1][1]:0))/(nx[1]-(n?HATS[n-1][1]:0)))}%"></b></i>`:'<span>You have every hat.</span>'}if(v=='fb')form();
 if(v=='book-s')$('book').innerHTML=(WEB?CLASSIC:[...KS].sort((a,b)=>first[a]-first[b])).map(k=>WEB||open(first[k])?`<article><button data-h="${k}" aria-label="Hear the ${G[k].n.toLowerCase()}">${pic(k)}</button><div><h3>${G[k].n}</h3>${G[k].r}${G[k].w&&!WEB?`<br><small>At a wake-up party: ${G[k].w[0].toLowerCase()+G[k].w.slice(1)}</small>`:''}</div></article>`:`<article class="new">${pic(k)}<div><h3>Not here yet</h3>Only found at ${HOTELS[L[first[k]].h].n}, from night ${L[first[k]].i+1}.</div></article>`).join('');
 music(v&&v!='stop'&&!viaStop&&!(v=='mix'&&is('mix'))?0:HOTELS[cur().h].a);mood();if(!v){demo();trk()};if(!v)WEB?.onplay?.(webState())}
// ---------- The website's menu ----------
const webState=()=>({kind:is('tut')?'lesson':is('daily')?'tonight':mix?'other':'warm',n:mix?.n||0,win:!!res?.win,nights:Object.keys(log.daily).length+done.length}); // what track.js is told
if(WEB)WEB.state=webState;
const plug=()=>`<p class="plug">${WEB.app?`<a href="${WEB.app}" target="_blank" rel="noopener">Get the iPhone app</a> for 400 more nights, 20 animals and no waiting.`:WEB.data?'<button class="ask" data-v="wait">Join the waitlist</button> for the iPhone app and 400 more nights.':'An iPhone app with 400 more nights is on the way.'}</p>`;
function webMenu(){const d=log.daily[dayNo()],n=new Date(),left=Math.ceil((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/6e4),h=left/60|0;document.body.classList.add('web');document.body.classList.remove('fresher');
 $('play').textContent=d?'Play it again':log.taught?`Play ${DAYS[n.getDay()]} night`:'Play';$('play').classList.remove('solo');$('tomap').hidden=!log.taught;$('tomap').textContent=done.length<L.length?'Warm up first':'Warm-up nights';
 document.querySelector('#menu p').innerHTML=d?`Solved in ${d.t} ${d.t==1?'try':'tries'}. New guests in ${h?h+' h ':''}${left%60} min.`:'A free logic puzzle, new every night. Give each animal a room so nobody wakes up.'}
// ---------- Feedback ----------
function form(){for(const b of $('again').children)b.setAttribute('aria-pressed',b.textContent==log.again);$('f1').value=log.f1;$('f2').value=log.f2;$('copy').textContent='Copy my report';$('sum').textContent=''}
function report(){const T=s=>s<60?`${s}s`:`${Math.round(s/60)}m`,won=L.filter((_,i)=>solved(i)).length,name=i=>`${HOTELS[L[i].h].n} ${L[i].i+1}`,rows=L.map((l,i)=>[i,log.n[l.id]]).filter(r=>r[1]&&r[1].t);
 const hard=[...rows].sort((a,b)=>b[1].t+b[1].h-a[1].t-a[1].h).slice(0,5).filter(r=>r[1].t+r[1].h>1),quit=rows.filter(r=>!r[1].w).map(r=>name(r[0]));
 return[`Quiet After Ten report`,`Nights solved: ${won} of ${L.length}`,`Furthest night: ${rows.length?name(rows[rows.length-1][0]):'none yet'}`,`Days played: ${log.days.length}`,`Time puzzling: ${T(rows.reduce((s,r)=>s+r[1].s,0))}`,`Mix and match nights: ${log.mix}`,`Nightly puzzles: ${Object.keys(log.daily).length}, long night best: ${log.best}, parties: ${log.party}`,`Moons: ${total3()}`,
  `Tried but not solved: ${quit.join(', ')||'none'}`,`Hardest: ${hard.map(([i,r])=>`${name(i)} (${r.t} tries, ${r.h} hints, ${T(r.s)})`).join('; ')||'none yet'}`,`Play again tomorrow: ${log.again||'no answer'}`,`Smiled at: ${log.f1.trim()||'no answer'}`,`Stuck or bored: ${log.f2.trim()||'no answer'}`].join('\n')}
$('again').onclick=e=>{const b=e.target.closest('button');if(!b)return;log.again=b.textContent;keep();for(const q of $('again').children)q.setAttribute('aria-pressed',q==b);cue('tap')};
for(const f of['f1','f2'])$(f).addEventListener('input',()=>{log[f]=$(f).value;keep()});
$('copy').onclick=async()=>{const t=report();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}$('copy').textContent=ok?'Copied. Now paste it in a message':'Press and hold the text below to copy';$('sum').textContent=t;cue('switch')};
// ---------- Events and start ----------
function on2(id,f){$(id).addEventListener('click',f)}
on2('daily',()=>tonight());
on2('bests',e=>{const b=e.target.closest('button'),id=b?.id;if(!id)return;cue('tap');
 if(id.endsWith('new')&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Sure?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Restart'}},3000);return}
 if(id=='longgo'){const r=log.run;r?longRun(r.n,r.hearts,r.seed):longRun()}if(id=='longnew'){delete saves.long;longRun()}
 if(id=='partygo')partyRun(saves.party?saves.party.n:log.party);if(id=='partynew'){delete saves.party;partyRun(0)}
 if(id=='mixgo')view('mix');if(id=='mixback'){load(0,saves.mix.l);view(null)}});
on2('hatlist',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.dataset.hat;set.hat=i<0?null:i;save('quiet-hours-settings',set);cue('drop');draw();view('hats')});
const on=(id,f)=>$(id).addEventListener('click',e=>{if(eat){eat=false;if(e.detail)return}const b=e.target.closest('button');if(b&&!b.disabled)f(b)});
on('grid',b=>mode=='plan'&&tapRoom(+b.dataset.i));on('tray',b=>mode=='plan'&&pick(b.dataset.k,-1));
$('go').onclick=go;$('hint').onclick=hint;$('skip').onclick=()=>{cue('tap');taught()};$('undo').onclick=undo;$('clear').onclick=()=>{const a=att,q=[...hist,p.slice()];load(lv,mix,true);att=a;hist=q;cue('back');draw()};$('learn').onclick=$('learn2').onclick=()=>{cue('tap');lesson(0)};$('pause').onclick=()=>{cue('tap');view('stop')};
$('resume').onclick=()=>{cue('tap');view(null)};
$('again1').onclick=()=>{const b=$('again1');if(is('long')&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Lose this run?';return}
 if(is('long')){delete saves.long;longRun();return}if(tut()){lesson(mix.n);return}const a=att;load(lv,mix,true);if(is('daily'))att=a;view(null)};
$('list1').onclick=()=>{cue('tap');view(mix?'games':'map')};$('home').onclick=()=>{cue('tap');view('menu')};
document.addEventListener('click',e=>{if(e.target.id=='stop')view(null)});
$('play').onclick=()=>{if(WEB){if(log.taught||log.daily[dayNo()])tonight();else lesson(0);return}if(!done.length&&!log.taught){lesson(0);return}if(done.length==L.length)view('map');else{load(done.length?lastNight():0);view(null)}};$('tomap').onclick=()=>{cue('tap');if(WEB){load(next());view(null)}else view('map')};
on('stops',b=>{load(+b.dataset.l);view(null)});
on('pick',b=>{if(b.dataset.l){$('mm').textContent=`Meet this guest at ${HOTELS[L[first[b.dataset.l]].h].n} first.`;return}if(b.dataset.w){const k=b.dataset.w;$('mm').textContent=`${G[k].n}. ${G[k].r}`;cue(k,.8);return}const k=b.dataset.k;crew[k]=Math.max(0,(crew[k]||0)+ +b.dataset.d);cue(b.dataset.d>0?'pick':'back');drawMix(b.dataset.d>0?`${G[k].n}. ${G[k].r}`:'');document.querySelector(`#pick [data-k=${k}][data-d="${b.dataset.d}"]`)?.focus({preventScroll:true})});
on('book',b=>cue(b.dataset.h,.9));
$('dice').onclick=()=>{for(let t=0;t<60;t++){const c={},n=5+(Math.random()*6|0);while(KS.reduce((s,k)=>s+(c[k]||0),0)<n){const pool=KS.filter(met),k=pool[Math.random()*pool.length|0];if((c[k]||0)<(pool.length<4?5:3))c[k]=(c[k]||0)+1}if(build(list(c))){crew=c;break}}cue('switch');drawMix()};
$('checkin').onclick=()=>{const l=build(list(crew));if(!l){drawMix('No hotel can keep this lot quiet. Swap someone out.');cue('lose',.7);return}load(0,l);view(null)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-v],[data-s]');if(!b)return;if(b.dataset.v){cue('tap');view(b.dataset.v);return}set[b.dataset.s]=!set[b.dataset.s];save('quiet-hours-settings',set);apply();tickTime();cue('switch');if(b.dataset.s=='mus')music(want)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!e.target.closest?.('textarea')&&screen!='menu')view(!screen?'stop':screen=='stop'?null:'back')});
// Progress code: solved nights, moons and records. Adding one never removes anything.
/** Six-digit device codes, the same in every Breezy Dot game. The phone's progress is kept online under its own code.
 *  Storage: the page's own database on claude.ai, or window.BREEZY_CODES (same doc().get/set/delete calls) in an app or on your own site. */
function deviceCodes(game, pack) {
  const KEY = 'breezydot.code.' + game; let mine = '', last = '', db = null, job = null; try { mine = localStorage.getItem(KEY) || ''; } catch { /* a new code each visit */ }
  const inTime = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('offline')), 12000))]);
  const doc = async c => { db ||= window.BREEZY_CODES || (await inTime(window.claude.use('db'))); if (!db) throw new Error('offline'); return db.doc('codes/' + c); };
  const read = async c => { const s = await inTime((await doc(c)).get()); if (!s.exists && s.metadata?.fromCache) throw new Error('offline'); return s.exists ? s.data() : null; };
  const send = async c => { const next = pack(); if (next === last) return; await inTime((await doc(c)).set({ game, save: next, at: Date.now() })); last = next; };
  const make = async () => {
    if (mine) { await send(mine); return mine; }
    for (let k = 0; k < 10; k++) { const c = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); if (await read(c)) continue; await send(c); mine = c; try { localStorage.setItem(KEY, c); } catch { /* still works this visit */ } return c; }
    throw new Error('offline');
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && mine) send(mine).catch(() => {}); });
  return {
    ready: () => !!(window.BREEZY_CODES || window.claude?.use),
    /** Fill the help text under the box with this phone's code. */
    async help(el) {
      el.textContent = 'Getting this phone’s code…';
      try { const c = await (job ||= make().finally(() => (job = null))), b = document.createElement('b'); b.textContent = c.slice(0, 3) + ' ' + c.slice(3); el.replaceChildren('This phone’s code is ', b, '. Enter it on your other phone.'); } catch { el.textContent = 'Connect to the internet to see this phone’s code.'; }
    },
    /** Progress saved under a code from another phone. Throws words the player can read. */
    async take(text) {
      const c = text.replace(/\D/g, ''); if (c.length !== 6) throw new Error('A code has 6 digits.'); if (c === mine) throw new Error('That is this phone’s own code.');
      let d; try { d = await read(c); } catch { throw new Error('No connection. Try again in a moment.'); } if (!d || d.game !== game || typeof d.save !== 'string') throw new Error('No progress found for that code.'); return d.save;
    },
    async forget() { const c = mine; mine = last = ''; try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } if (c && this.ready()) try { await (await doc(c)).delete(); } catch { /* offline */ } },
  };
}
const packCode=()=>btoa(JSON.stringify({game:'quiet',done,goals,n:log.n,daily:log.daily,best:log.best,party:log.party,mixw:log.mixw||0,taught:log.taught}));
function addCode(code){absorb(JSON.parse(atob(code.trim())));if(!mix)load(next());from='menu'}
function absorb(d){const ids=new Set(L.map(l=>''+l.id)),num=v=>Number.isFinite(v)&&v>0?v:0;if(d.game!='quiet'||!Array.isArray(d.done)||!d.goals)throw 0;
 for(const i of d.done)if(ids.has(''+i)&&!done.includes(i))done.push(i);for(const k in d.goals)if(ids.has(k))goals[k]=(goals[k]||0)|(d.goals[k]&7);
 for(const k in d.n||{})if(ids.has(k)&&d.n[k]&&!log.n[k]?.w)log.n[k]={t:num(d.n[k].t),h:num(d.n[k].h),s:num(d.n[k].s),w:num(d.n[k].w)};
 for(const k in d.daily||{}){const q=d.daily[k];if(/^\d+$/.test(k)&&q&&!log.daily[k])log.daily[k]={m:num(q.m),g:num(q.g)&7,s:num(q.s),t:num(q.t),w:Array.isArray(q.w)?q.w.filter(x=>KS.includes(x)):[]}}
 log.best=Math.max(log.best,num(d.best));log.party=Math.max(log.party,num(d.party));log.mixw=Math.max(log.mixw||0,num(d.mixw));log.taught=log.taught||num(d.taught);
 save('quiet-hours',done);save('quiet-hours-goals',goals);keep();owned0=owned()}
const codes=deviceCodes('quiet-after-ten',packCode);
$('addcode').onclick=async()=>{const b=$('addcode');cue('switch');b.disabled=true;try{addCode(await codes.take($('code').value));$('code').value='';b.textContent='Progress added'}catch(x){b.textContent=x.message}b.disabled=false;setTimeout(()=>b.textContent='Add progress',2600)};
$('wipe').onclick=()=>{const b=$('wipe');if(b.dataset.sure){delete b.dataset.sure;codes.forget();cloud.wipe?.();done=[];touched=false;save('quiet-hours',done);Object.assign(log,blank());for(const k in saves)delete saves[k];putSaves();for(const k in goals)delete goals[k];save('quiet-hours-goals',goals);save('quiet-hours-moons',{});set.hat=null;save('quiet-hours-settings',set);owned0=0;since=0;keep();load(0);from='menu';b.textContent='Progress erased'}else{b.dataset.sure=1;b.textContent='Tap again to erase every solved night';setTimeout(()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent='Erase progress'}},4000)}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({v:6,id:cur().id,mix,p,screen,crew}));
// Automatic account save, on claude.ai only. Reads the player's own private copy first, merges it in (never removing
// anything), and only then starts writing, so an empty phone can never overwrite a full save.
(async()=>{if(!window.claude?.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return;
 const id=await user.id();if(!id)return;const ref=db.doc('data/users/'+id+'/quiet-after-ten'),fresh=!done.length,noSet=read('quiet-hours-settings',null)===null;
 let ready=false,busy=false,hold=false,last='',t=0;const pack=()=>JSON.stringify({p:packCode(),set,saves});
 const push=async()=>{clearTimeout(t);t=0;if(!ready||busy||hold)return;const now=pack();if(now===last)return;busy=true;try{await ref.set({save:now,at:Date.now()});last=now;cloud.ok=true}catch(e){t=setTimeout(push,15000)}busy=false;if(!t&&pack()!==last)cloud.soon()};
 cloud.soon=()=>{if(ready&&!t)t=setTimeout(push,1500)};
 cloud.wipe=async()=>{hold=true;try{await ref.delete()}catch(e){}last='';hold=false;cloud.soon()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)push()});
 ref.onSnapshot(s=>{if(hold||(!s.exists&&s.metadata?.fromCache))return;const was=packCode();
  if(s.exists)try{const d=JSON.parse(s.data().save);if(d!==null&&s.data().save!==last){absorb(JSON.parse(atob(d.p)));if(!ready){for(const k in d.saves||{})if(!saves[k])saves[k]=d.saves[k];if(noSet){Object.assign(set,d.set);apply()}putSaves()}}}catch(e){return}
  if(!s.metadata?.fromCache)ready=true;
  if(packCode()!==was||(fresh&&s.exists)){if((screen=='menu'||screen=='map')&&!mix&&!moved()){load(next());from='menu'}if(screen=='menu'||screen=='map')view(screen)}
  cloud.soon()},()=>{});
})().catch(()=>{});
const start=s=>{const ok=s?.v==6;if(ok)crew=s.crew||crew;const n=ok?L.findIndex(l=>l.id===s.id):-1;if(ok&&s.mix&&!(s.mix.id=='daily'&&s.mix.no!=dayNo()))load(0,s.mix);else load(n>=0&&open(n)?n:next());if(ok&&Array.isArray(s.p)&&s.p.length==p.length){p=s.p;draw()}owned0=owned();booted=true;apply();view(ok&&s.screen!==undefined?s.screen:'menu')};
hot?.ready?hot.ready(start):start(hot?.data??{});
window.qh={L,base,view,done:()=>done,p:()=>p,cur,set:a=>{p=a.slice();draw()},bad:()=>{const l=cur(),r=[...p.keys()].filter(i=>!l.x.includes(i)),q=[...l.g];for(const a of l.f||[]){r.splice(r.indexOf(a[0]),1);q.splice(q.indexOf(a[1]),1)}do{p=base();const f=r.slice();for(const k of q)p[f.splice(Math.random()*f.length|0,1)[0]]=k}while(!clashes(p,l).length);draw()}};
}
