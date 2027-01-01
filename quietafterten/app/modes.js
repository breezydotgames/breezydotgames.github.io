// The nightly puzzle and the long night come from stored nights (src/gen5.js made them, each with one answer).
// The wake-up party is dealt from a seed: the same number always gives the same party.
const dice=s=>{s=s*2654435761>>>0;return()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const STARTERS=LOUDS,CLASSIC=Object.keys(RULE).slice(0,14); // the shared nightly puzzle sticks to the first fourteen guests
// Clashes in a plan, as pairs of rooms.
function clashes(p,l){const o=[];for(let i=0;i<p.length;i++){const k=p[i];if(!k)continue;if(STARTERS.includes(k)){for(const j of reach(k,i,l))if(p[j]&&!deaf(p[j]))o.push([i,j])}else if(k=='hedgehog'||k=='cow'){for(const j of reach(k,i,l))if(p[j])o.push([i,j])}else if(k=='mouse'||k=='dog'||k=='parrot'){for(const j of reach(k,i,l))if(p[j]==(k=='parrot'?k:'cat'))o.push([i,j])}else if(['elephant','bat','penguin','monkey'].includes(k)&&upset(k,i,l,p))o.push([i,i])}for(const q of l.q||[])if(!met1(q,p,l)){const i=p.indexOf(q[1]);o.push([i,i])}return o}
// Stored nights are short strings: size, closed rooms, answer (a letter per room, capital = already checked in), requests, difficulty.
const KINDS=Object.keys(RULE),ASKS=Object.keys(ASK);
function unpack(s){const[size,x,ans,q,d]=s.split('|'),R=+size[0],C=+size[1],sol=[...ans].map(c=>c=='.'?null:KINDS[c.toLowerCase().charCodeAt(0)-97]),f=[...ans].map((c,i)=>/[A-Z]/.test(c)?[i,sol[i]]:0).filter(Boolean),
 asks=q?q.split(',').map(a=>[ASKS[+a[0]],KINDS[a.charCodeAt(1)-97],...(a[2]?[KINDS[a.charCodeAt(2)-97]]:[])]):[];
 return{R,C,x:x?x.split(',').map(Number):[],g:KINDS.filter(k=>sol.includes(k)).flatMap(k=>Array(sol.filter(a=>a==k).length).fill(k)),...(f.length?{f}:{}),...(asks.length?{q:asks}:{}),d:+d,sol}}
// Two years of nights, gentle on Monday and a monster on Sunday, then round again.
const daily=no=>unpack(DAYBANK[(no-1)%DAYBANK.length]);
const longNight=(n,seed)=>unpack(LONGBANK[Math.min(LONGBANK.length/16-1,n)*16+(seed+n*7)%16]);
// Wake-up party: the goal is reversed. Every guest who can wake has to wake.
const awake=(p,l)=>Object.keys(night(p,l).up).length;
function climb(l,rnd,tries){const rooms=[...Array(l.R*l.C).keys()].filter(i=>!l.x.includes(i)),goal=l.g.filter(k=>!deaf(k)).length;let steps=0;
 for(let r=0;r<tries;r++){const p=Array(l.R*l.C).fill(null),f=rooms.slice();for(const k of l.g)p[f.splice(rnd()*f.length|0,1)[0]]=k;let s=awake(p,l);
  for(let t=0;t<130;t++){if(s==goal)return{sol:p,steps};steps++;const a=rooms[rnd()*rooms.length|0],b=rooms[rnd()*rooms.length|0];if(p[a]==p[b])continue;[p[a],p[b]]=[p[b],p[a]];const q=awake(p,l);if(q>=s||rnd()<.04)s=q;else[p[a],p[b]]=[p[b],p[a]]}}return null}
function party(n){const rnd=dice(90000+n),pick=a=>a[rnd()*a.length|0],sh=n<2?[2,2]:n<5?[2,3]:n<9?pick([[2,3],[3,2],[2,4]]):n<18?pick([[2,4],[3,3]]):n<30?pick([[3,3],[3,4],[4,3]]):pick([[3,4],[4,3],[4,4]]),[R,C]=sh,N=R*C,want=8+n*9;let best=null,gap=1e9;
 for(let t=0,got=0;t<300&&got<7;t++){const x=[],shut=N<5?0:1+(rnd()*(N>8?3:2)|0);while(x.length<shut){const v=rnd()*N|0;if(!x.includes(v))x.push(v)}x.sort((a,b)=>a-b);const m=N-shut-(rnd()<.5&&N>4?1:0),st=n<3?1:1+(rnd()<.45?1:0),g=[];
  while(g.length<st){const k=pick(n<3?['bear','cat']:['bear','cat','wolf','frog','owl','owl']);if(!g.includes(k))g.push(k)}if(n>7&&rnd()<.4)g.push('sloth');while(g.length<m)g.push(pick(n<4?['dog','rabbit']:n<8?['dog','rabbit','rabbit','parrot']:['dog','rabbit','rabbit','parrot','bear','cat']));if(g.length!=m)continue;
  g.sort((a,b)=>Object.keys(RULE).indexOf(a)-Object.keys(RULE).indexOf(b));const l={R,C,x,g,party:1},c=climb(l,rnd,14);if(!c)continue;got++;const e=Math.abs(Math.log((c.steps+4)/want));if(e<gap){gap=e;best={...l,sol:c.sol}}}return best}
