// Rules of the hotel. Guests are kinds ("bear"); a plan is an array of kinds or null, one per room.
const RULE={
bear:{at:'1 am',say:'SNORRRE!'},cat:{at:'3 am',say:'CRASH!'},owl:{at:'11 pm',say:'HOO!'},rooster:{at:'5 am',say:'COCK-A-DOODLE!'},
elephant:{at:'10 pm',say:'KABOOM!'},wolf:{at:'midnight',say:'AWOOO!'},frog:{at:'midnight',say:'RIBBIT!'},
penguin:{at:'11 pm',say:'SO LONELY!'},hedgehog:{at:'10 pm',say:'EEP! PEOPLE!'},bat:{at:'10 pm',say:'TOO LOW!'},
dog:{at:'11 pm',say:'WOOF!'},rabbit:{say:'THUMP!'},parrot:{at:'10 pm',say:'SQUAWK!'},sloth:{},
skunk:{at:'2 am',say:'PFFFT!'},snake:{at:'4 am',say:'RATTLE!'},lion:{at:'4 am',say:'ROOOAR!'},monkey:{at:'10 pm',say:'OOK! OOK!'},cow:{at:'10 pm',say:'MOO! BUMP!'},mouse:{at:'2 am',say:'A CAT!'}};
const ORDER=['elephant','bat','hedgehog','cow','parrot','monkey','penguin','dog','owl','wolf','frog','bear','skunk','mouse','cat','lion','snake','rooster'];
// Fussy guests wake themselves up; loud ones wake others. In a wake-up party (l.party) the echo guests drop their own
// rule and pass noise along instead: on a normal night one woken guest already loses, so a chain would mean nothing.
const FUSSY=['elephant','bat','hedgehog','penguin','cow','mouse','dog','parrot','monkey'],LOUDS=['bear','cat','owl','rooster','wolf','frog','skunk','snake','lion'],ECHO=['dog','rabbit','parrot','monkey'];
const deaf=k=>k=='sloth'||k=='owl';
// Rooms a guest's noise reaches (or, for the hedgehog and penguin, the rooms they care about).
function reach(k,i,l){const r=i/l.C|0,c=i%l.C,o=[],a=(y,x)=>{if(y>=0&&y<l.R&&x>=0&&x<l.C)o.push(y*l.C+x)};
 if(!l.party&&ECHO.includes(k)){if(k=='dog'){a(r,c-1);a(r,c+1)}if(k=='parrot')for(let x=0;x<l.C;x++)x!=c&&a(r,x);if(k=='monkey'){a(r-1,c);a(r+1,c)}return o}
 if(['bear','dog','hedgehog','penguin','skunk','mouse'].includes(k)){a(r,c-1);a(r,c+1)}
 if(['dog','owl','cow','skunk','mouse'].includes(k))a(r-1,c);
 if(['dog','cat','rabbit','elephant','skunk','mouse'].includes(k))a(r+1,c);
 if(k=='snake'){a(r,c-2);a(r,c+2)}
 if(k=='lion')for(let x=0;x<l.C;x++)a(r+1,x);
 if(k=='rooster'||k=='parrot')for(let x=0;x<l.C;x++)x!=c&&a(r,x);
 if(k=='wolf')for(let y=0;y<l.R;y++)y!=r&&a(y,c);
 if(k=='frog'||k=='monkey')for(const y of[-1,1])for(const x of[-1,1])a(r+y,c+x);
 return o}
// Is this guest unhappy where they are, before any noise?
function upset(k,i,l,p){const r=i/l.C|0;if(l.party&&ECHO.includes(k))return false;
 if(k=='elephant')return r<l.R-1;if(k=='bat')return r>0;
 if(k=='hedgehog'||k=='cow')return reach(k,i,l).some(j=>p[j]);
 if(k=='mouse'||k=='dog')return reach(k,i,l).some(j=>p[j]=='cat');
 if(k=='parrot')return reach(k,i,l).some(j=>p[j]=='parrot');
 if(k=='penguin'||k=='monkey')return!reach(k,i,l).some(j=>p[j]);return false}
// Extra clues a night can carry. l.f lists guests who are already checked in and cannot move, as [room, kind].
// l.q lists requests, as [what, who, about whom]. A guest whose request is ignored is up complaining at 10 pm.
const ASK={top:(a,b,l)=>a<l.C,low:(a,b,l)=>a>=(l.R-1)*l.C,end:(a,b,l)=>a%l.C==0||a%l.C==l.C-1,mid:(a,b,l)=>a%l.C>0&&a%l.C<l.C-1,
 next:(a,b,l)=>(a/l.C|0)==(b/l.C|0)&&Math.abs(a-b)==1,same:(a,b,l)=>(a/l.C|0)==(b/l.C|0),off:(a,b,l)=>(a/l.C|0)!=(b/l.C|0),over:(a,b,l)=>(a/l.C|0)<(b/l.C|0)};
const met1=(q,p,l)=>{const a=p.indexOf(q[1]),b=q[2]?p.indexOf(q[2]):0;return a<0||b<0||ASK[q[0]](a,b,l)};
function night(p,l){const up={},ev=[];
 for(const q of l.q||[])if(!met1(q,p,l)){const i=p.indexOf(q[1]);if(i in up)continue;up[i]=null;ev.push({i,k:q[1],t:'10 pm',d:0,hit:[i],ask:q})}
 const fire=(i,t,d=0)=>{const k=p[i],hit=[],self=FUSSY.includes(k)&&!(l.party&&ECHO.includes(k));
  if(self&&!(i in up)){up[i]=null;hit.push(i)}
  if(!self||k=='elephant')for(const j of reach(k,i,l))if(p[j]&&!deaf(p[j])&&!(j in up)){up[j]=k;hit.push(j)}
  ev.push({i,k,t,d,hit});
  if(l.party)for(const j of hit)if(ECHO.includes(p[j]))fire(j,t,d+1)};
 for(const k of ORDER)for(let i=0;i<p.length;i++){if(p[i]!=k)continue;
  if(FUSSY.includes(k)&&(i in up||!upset(k,i,l,p)))continue;
  if(k=='bear'&&i in up){ev.push({i,k,t:RULE[k].at,d:0,hit:[],missed:1});continue} // awake bears do not snore
  fire(i,RULE[k].at)}
 return{up,ev}}
// Finds plans where nobody wakes. Fills room by room and backs out as soon as two guests clash.
// want: try this plan's guests first. rnd: shuffle the order, for a random answer.
function solve(l,max=1,want,cap=3e6,rnd){const n=l.R*l.C,p=Array(n).fill(null),cnt={},fix={};l.g.forEach(k=>cnt[k]=(cnt[k]||0)+1);
 const kinds=Object.keys(cnt),out=[],hits=Array.from({length:n},()=>({}));for(const[i,k]of l.f||[]){fix[i]=p[i]=k;cnt[k]--}
 for(let i=0;i<n;i++)for(const k of kinds)hits[i][k]=reach(k,i,l);
 const loud=k=>LOUDS.includes(k),asks={};for(const q of l.q||[]){(asks[q[1]]??=[]).push(q);if(q[2])(asks[q[2]]??=[]).push(q)}
 const clash=(k,i,q,j)=>(loud(k)&&!deaf(q)&&hits[i][k].includes(j))||((k=='hedgehog'||k=='cow'||((k=='mouse'||k=='dog')&&q=='cat')||(k=='parrot'&&q=='parrot'))&&hits[i][k].includes(j));
 let empty=n-l.x.length-l.g.length,steps=0;
 const lone=j=>j>=0&&(p[j]=='penguin'||p[j]=='monkey')&&upset(p[j],j,l,p);
 const bad=(k,i)=>{if((k=='elephant'&&i<(l.R-1)*l.C)||(k=='bat'&&i>=l.C))return true;for(let j=0;j<n;j++)if(j!=i&&p[j]&&(clash(k,i,p[j],j)||clash(p[j],j,k,i)))return true;return false};
 for(const i in fix)if(bad(fix[i],+i))return out;
 (function f(i){if(out.length>=max)return;if(++steps>cap){out.capped=true;return}if((p[i-2]=='penguin'&&lone(i-2))||(p[i-1-l.C]=='monkey'&&lone(i-1-l.C)))return;
  if(i==n){for(let j=0;j<n;j++)if(lone(j))return;if((l.q||[]).every(q=>met1(q,p,l)))out.push(p.slice());return}
  if(l.x.includes(i)||fix[i]){f(i+1);return}
  let opts=want?[want[i],...kinds.filter(k=>k!=want[i]),null]:[...kinds,null];if(rnd){opts=opts.map(k=>[rnd(),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])}
  const seen=new Set();
  for(const k of opts){if(seen.has(k))continue;seen.add(k);
   if(!k){if(empty>0){empty--;f(i+1);empty++}continue}
   if(!cnt[k]||bad(k,i))continue;
   p[i]=k;if(!asks[k]||asks[k].every(q=>met1(q,p,l))){cnt[k]--;f(i+1);cnt[k]++}p[i]=null}})(0);
 return out}
