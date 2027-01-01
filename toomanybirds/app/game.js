{
const $=i=>document.getElementById(i),B=W.BIRDS,NB=B.length,cv=$('cv'),X=cv.getContext('2d'),R=Math.random,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,dlg=$('dlg');
// World: x runs -5 to 5 between the poles, y is up, the wire is tied at y=0 and the pole tops are at y=T.
// The line is twelve birds, each with one fixed size. The board never changes and you are always handed the five smallest,
// so every big bird you make costs room for good. A bird in play is known by its place in the line; I(place) is the bird
// that stands there now, since a player can swap in another one. Swaps change nothing but the look.
const SZ=[.58,.7,.83,.98,1.15,1.34,1.55,1.78,2.03,2.28,2.52,2.75],WIN=SZ.length,HW=5,PW=.62,T=6.4,SAG=2.1,NN=17,G=34,DT=1/120,GAP=.2,SOFT=.915;
const LINE=W.LINE,COST=[100,100,150,150,200,250,300,350,450,600,800,1200];
const KEY='fatbird2',blank=()=>({v:2,best:0,seen:0,made:Array(NB).fill(0),drops:0,flown:0,chain:0,run:null,rules:3,met:Array(NB).fill(0),line:LINE.map(a=>a[0]),lineAt:0,paidB:{},music:true,sfx:true,vib:true,told:false,earned:0,own:[0],paid:{},scene:0,days:0,day:null,fling:true,finals:0});
// Older saves: rules 1 (no number) kept birds in another order, rules 2 had three flocks of ten with a game in each.
// Everything earned comes along, and so does a game in progress: each bird keeps its place in the line.
const carry=q=>q&&Array.isArray(q.b)&&q.b.length?{T:q.T,score:q.score|0,streak:q.streak|0,cur:Math.max(0,Math.min(4,q.cur-q.base|0)),next:Math.max(0,Math.min(4,q.next-q.base|0)),b:q.b.map(([k,x,y,h,z])=>[Math.max(0,Math.min(9,k-q.base)),x,y,h,z])}:null;
const runOf=(s,rules)=>rules===3?s.run||null:rules===2?carry((s.runs||[])[s.flock|0]||(s.runs||[]).find(Boolean)):carry(s.run);
const finOf=s=>s.rules===2?(s.fin||[]).reduce((a,b)=>a+(b|0),0):s.finals|0;
const madeOf=(s,i)=>Math.max(0,s.made?.[s.rules>=2?i:W.ORDER[i]]|0),metOf=(s,i)=>s.rules>=2?!!s.met?.[i]:W.ORDER[i]<(s.seen|0);
const okLine=(l,has)=>LINE.map((a,r)=>a.includes(l?.[r])&&(l[r]===a[0]||has[l[r]])?l[r]:a[0]);
function fix(s){const all=[...Array(NB).keys()];save.made=all.map(i=>madeOf(s,i));save.met=all.map(i=>metOf(s,i)?1:0);save.finals=finOf(s);save.run=runOf(s,s.rules);save.line=okLine(s.line,save.met);if(!save.paidB)save.paidB={};if(s.rules!==3)save.day=null;save.rules=3;for(const k of['runs','flock','fin','told2'])delete save[k]}
let save=blank();try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.v===2){save={...save,...s};fix(s);if(!Array.isArray(save.own)||!save.own.includes(0))save.own=[0]}}catch(e){}
// What you paid for a scene is written down when you buy it, so a new price never touches feathers you already spent.
// Scenes bought before that count at the lowest price they ever had, and feathers can never go below zero.
const birdBill=()=>Object.values(save.paidB).reduce((a,b)=>a+b,0),FIRST=[0,40,60,80,100,130,160];
function settle(p,pb){for(const i in pb||{})if(pb[i]>=0)save.paidB[i]=Math.min(save.paidB[i]??1e9,pb[i]);const o={};for(const i of save.own){const a=[save.paid?.[i],p?.[i]].filter(x=>Number.isFinite(x)&&x>=0);o[i]=a.length?Math.min(...a):FIRST[i]??0}save.paid=o;save.earned=Math.max(save.earned,save.own.reduce((a,i)=>a+o[i],0)+birdBill())}
settle();
const metN=()=>save.met.reduce((a,b)=>a+b,0),met=i=>!!save.met[i],finals=()=>save.finals,I=k=>save.line[k],N=k=>B[I(k)][0],seen=k=>met(LINE[k][0]),newPhone=!metN(),cloud={soon(){},wipe(){}};
const store=()=>{const s=JSON.stringify(save);try{localStorage.setItem(KEY,s)}catch(e){}Native.keep(KEY,s);cloud.soon()};
let mode='menu',birds=[],wire=Array.from({length:NN},()=>({y:0,v:0})),score=0,cur=0,next=0,aim=0,wait=0,queued=null,bits=[],pops=[],fade=[],now=0,t0=0,acc=0,id=0,demoT=0,chain=0,chainT=0,zoomT=-9,news=null,streak=0,merged=false,slow=0,slowBy=1,shake=0,rings=[],toasts=[],shown=0,danger=0,beat=0,swapped=false,over=0,pull=null,safe=0,cut=null,launch=0;
let inset=0,clock=4.2,look=null;let wide=false,big=false,u0=30,ay0=600,kz=1,mx=0,flying=[],full=false,early=null,bull=0,yell=null;let w=0,h=0,d=1,u=30,ay=600,ground=700,bg,cache={},pressed=false;
const size=k=>SZ[Math.max(0,Math.min(WIN-1,k))],TOP=WIN-1;
// One time in three the next bird goes with the one before it: the same again, or one size up.
const pick=p=>{if(p!==undefined&&R()<.34)return Math.min(4,p+(R()<.4));const r=R();return (r<.2?0:r<.42?1:r<.65?2:r<.85?3:4)};
const nx=i=>-HW+i*2*HW/(NN-1);
const wy=x=>{const f=Math.max(0,Math.min(NN-1.001,(x+HW)/(2*HW)*(NN-1))),i=f|0,k=f-i;return wire[i].y*(1-k)+wire[i+1].y*k};
const mk=(k,x,y,o={})=>({id:++id,k,x,y,px:x,py:y,vx:0,vy:0,r:size(k),a:0,sq:0,hit:false,born:now,bl:R()*5,...o});

// ---------- physics
// Where the wire wants to hang: a tight string under every bird's weight, softly capped so it never reaches the ground.
function hang(){const raw=[];let m=0;for(let i=0;i<NN;i++){const x=i*2*HW/(NN-1);let q=.025*x*(2*HW-x);for(const b of birds)if(b.hit&&Math.abs(b.x)<HW){const c=Math.max(.05,Math.min(2*HW-.05,b.x+HW));q+=b.r*b.r*(x<c?x*(2*HW-c):c*(2*HW-x))/(2*HW)}raw.push(q);m=Math.max(m,q)}
 const S=SAG*(.16+.84*(1-Math.exp(-m/16)));return raw.map(q=>-q/m*S)}
function step(){
 now+=DT;{const y=lift();launch=launch?launch+(y-launch)*.05:y}
 for(const b of birds){b.r+=(size(b.k)-b.r)*.045;b.px=b.x;b.py=b.y;b.vy-=(b.line?b.fg||0:G)*DT;const s=Math.hypot(b.vx,b.vy);if(s>24&&!b.line){b.vx*=24/s;b.vy*=24/s}b.x+=b.vx*DT;b.y+=b.vy*DT;if(b.pz){b.pz=b.pz<.02?0:b.pz*.98}if(b.kx||b.ky){const X=(b.kx||0)*DT,Y=(b.ky||0)*DT;b.x+=X;b.y+=Y;b.px+=X;b.py+=Y;b.kx=(b.kx||0)*.9;b.ky=(b.ky||0)*.9;if(Math.abs(b.kx)+Math.abs(b.ky)<.05)b.kx=b.ky=0}if(b.air){wood(b);b.ox=b.vx;b.oy=b.vy}b.sp=Math.hypot(b.vx,b.vy)}
 const to=hang();for(let i=1;i<NN-1;i++){const n=wire[i],av=(wire[i-1].v+wire[i+1].v)/2;n.v+=((to[i]-n.y)*150-n.v*13)*DT;n.v+=(av-n.v)*.12;n.y=Math.max(-SAG-.3,n.y+n.v*DT)}
 for(let it=0;it<7;it++){
  for(let i=0;i<birds.length;i++){const a=birds[i];for(let j=i+1;j<birds.length;j++){const b=birds[j],dx=b.x-a.x,dy=b.y-a.y,q=(a.r*(1-.24*(a.pz||0))+b.r*(1-.24*(b.pz||0)))*SOFT,l2=dx*dx+dy*dy;if(l2<q*q){const l=Math.sqrt(l2)||.001;if(!it&&a.hit&&b.hit){const[t,o]=dy>0?[b,a]:[a,b];o.ld=(o.ld||0)+Math.abs(dy)/l*t.r*t.r/(o.r*o.r+t.r*t.r)}const ma=a.r*a.r,mb=b.r*b.r,p=Math.min(q-l,.045)*.5/(ma+mb)/l;a.x-=dx*p*mb;a.y-=dy*p*mb;b.x+=dx*p*ma;b.y+=dy*p*ma;if(a.hit||b.hit){if(!a.hit&&!bounce(a,-dx/l,-dy/l,.05,b))land(a);if(!b.hit&&!bounce(b,dx/l,dy/l,.05,a))land(b)}}}}
  for(const b of birds)walls(b)}
 // Being pushed out of an overlap may move a bird but never throws it: it cannot leave faster than it came in.
 for(const b of birds){if(b.hit){const mx=b.sp*DT+.035,l=Math.hypot(b.x-b.px,b.y-b.py);if(l>mx){b.x=b.px+(b.x-b.px)*mx/l;b.y=b.py+(b.y-b.py)*mx/l}}
  let vx=(b.x-b.px)/DT,vy=(b.y-b.py)/DT;const s=Math.hypot(vx,vy),m=Math.max(.7,b.sp*.98);if(s>m){vx*=m/s;vy*=m/s}if(b.line)[vx,vy]=[b.ox,b.oy];b.vx=vx*(b.hit?.972:b.line?1:.999);b.vy=vy*(b.line?1:.999);if(b.rv){[b.vx,b.vy]=b.rv;b.rv=null}b.jv=(b.jv||0)-((b.j||0)*190/b.r+(b.jv||0)*11)*DT;b.j=Math.max(-.08,Math.min(.24,(b.j||0)+b.jv*DT));b.sag=(b.sag||0)+(.15*Math.min(1,b.ld||0)-(b.sag||0))*.05;b.ld=0;
  const tilt=b.hit?Math.atan((wy(b.x+.3)-wy(b.x-.3))/.6)*.55-b.vx*.03:0;b.a+=(Math.max(-.6,Math.min(.6,tilt))-b.a)*.05}
 merge();outside();
 if(flying.length){flying=flying.filter(b=>!b.hit&&birds.includes(b));if(!flying.length&&full){full=false;wait=now+.32}}
 if(full&&wait<=now){full=false;flying=[]}
 if(early&&wait<=now){const q=early;early=null;if(now-q.t<.34)drop(tame(q.v))}
 if(queued!==null&&wait<=now){aim=queued;queued=null;drop()}
}
// A bird in flight bounces off the wood itself: the inside of a pole, or its top. Above the poles there is only air.
function wood(b){const s=Math.sign(b.x)||1,X=Math.abs(b.x);if(b.y<=T){if(X>HW-b.r&&X<HW+PW/2){b.x=s*(HW-b.r);b.bank=true;b.vx=-s*Math.abs(b.vx)*(b.line?.9:.5);b.px=b.x-b.vx*DT;if(mode==='play')Sound.play('land',b.r*.7)}return}
 const cx=Math.max(HW,Math.min(HW+PW,X)),dx=X-cx,dy=b.y-T,l=Math.hypot(dx,dy);if(l>=b.r||l<1e-6)return;const nx=s*dx/l,ny=dy/l,vn=b.vx*nx+b.vy*ny;b.x=s*cx+nx*b.r;b.y=T+ny*b.r;if(vn<0){b.vx-=1.25*vn*nx;b.vy-=1.25*vn*ny;b.line=false;poke(b,nx,ny,-vn);if(mode==='play')Sound.play('land',b.r*.7)}b.px=b.x-b.vx*DT;b.py=b.y-b.vy*DT}
// Jelly: a knock along (nx, ny) flattens a bird that way, then it wobbles back. Big birds wobble slower.
function poke(b,nx,ny,v){b.ax=Math.atan2(ny,nx);b.jv=Math.min(5.5,(b.jv||0)+Math.min(5,v*.26))}
// A thrown bird ricochets off the poles. It squashes into birds and the wire and settles.
function shove(b,o,nx,ny,v){const h=Math.max(0,Math.min(1,(v-10)/19)),m=Math.min(1.6,(b.r/o.r)**2*2*(b.r/.9)**.5),k=v*(.1+.44*h)*m;o.kx=(o.kx||0)-nx*Math.min(7.8,k*.6);const low=Math.abs(o.x)<HW&&o.y-o.r<wy(o.x)+.35?.25:1;o.ky=(o.ky||0)-ny*Math.min(13.2,k)*low;if(h<.15)return;
 const z=h*Math.min(1,.25+m*.75);o.pz=Math.max(o.pz||0,z);b.pz=Math.max(b.pz||0,h*.5);for(const q of birds)if(q!==o&&q!==b&&q.hit&&Math.hypot(q.x-o.x,q.y-o.y)<q.r+o.r+.12){q.pz=Math.max(q.pz||0,z*.55);if(q.y<o.y)q.kx=(q.kx||0)+Math.sign(q.x-o.x)*z*1.9}if(mode==='play'&&!calm)shake=Math.max(shake,h*.08);if(mode==='play'&&h>.5)Sound.buzz('mid')}
function bounce(b,nx,ny,e,o){if(b.rv)return true;if(!b.air||b.n>=1||o&&o.k===b.k)return false;const vn=b.ox*nx+b.oy*ny;if(vn>-6)return false;b.n++;b.line=false;poke(b,nx,ny,-vn);if(o)poke(o,nx,ny,-vn*Math.min(1.1,b.r/o.r)*.8);b.rv=[b.ox-(1+e)*vn*nx,b.oy-(1+e)*vn*ny];if(o&&o.hit)shove(b,o,nx,ny,-vn);
 const c=(b.x+HW)/(2*HW)*(NN-1);for(let i=1;i<NN-1;i++)wire[i].v-=Math.exp(-((i-c)**2)/6)*b.r*Math.min(3,-vn*.11);if(mode==='play'){Sound.play('land',b.r);Sound.buzz('land')}return true}
function land(b){b.hit=true;b.air=b.line=false;poke(b,0,1,Math.abs(b.oy??b.vy)*.6);const c=(b.x+HW)/(2*HW)*(NN-1);for(let i=1;i<NN-1;i++)wire[i].v-=Math.exp(-((i-c)**2)/6)*b.r*Math.min(4,Math.abs(b.vy)*.2);if(mode==='play'){Sound.play('land',b.r);Sound.buzz(b.r>1?'big':'land')}}
function walls(b){const r=b.r*(b.hit?SOFT:1)*(1-.24*(b.pz||0));
 for(const s of[-1,1]){const x0=s*HW,x1=s*(HW+PW),cx=s>0?Math.max(x0,Math.min(x1,b.x)):Math.max(x1,Math.min(x0,b.x)),cy=Math.min(T,b.y),dx=b.x-cx,dy=b.y-cy,l=Math.hypot(dx,dy); // each pole is a tall block with a flat top
  if(l<1e-6){b.x=x0-s*r}else if(l<r){b.x+=dx/l*(r-l);b.y+=dy/l*(r-l)}}
 if(Math.abs(b.x)<HW){const f=wy(b.x);let hit=false;if(b.y<f+.02){b.y+=Math.min(.012,f+.03-b.y);hit=true} // squeezed under the wire: ease back, never pop
  const s=2*HW/(NN-1),i0=Math.max(0,Math.floor((b.x-r+HW)/s)),i1=Math.min(NN-2,Math.floor((b.x+r+HW)/s));
  for(let i=i0;i<=i1;i++){const ax=nx(i),a=wire[i].y,ey=wire[i+1].y-a,k=Math.max(0,Math.min(1,((b.x-ax)*s+(b.y-a)*ey)/(s*s+ey*ey))),dx=b.x-ax-s*k,dy=b.y-a-ey*k,l=Math.hypot(dx,dy);if(l<r&&l>1e-6&&b.y>=f+.02){const q=Math.min(r-l,.05);b.x+=dx/l*q;b.y+=dy/l*q;hit=true}}
  if(hit&&!b.hit){const m=(wy(b.x+.2)-wy(b.x-.2))/.4,l=Math.hypot(1,m);if(!bounce(b,-m/l,1/l,.04))land(b)}}}
function merge(){
 for(let i=0;i<birds.length;i++){const a=birds[i];if(now-a.born<.1)continue;for(let j=i+1;j<birds.length;j++){const b=birds[j];if(a.k!==b.k||now-b.born<.1||!(a.hit||b.hit||a.thrown&&b.thrown&&mode==='play'))continue;
  if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+.03)return a.k===TOP?finale(a,b):join(a,b,(a.x+b.x)/2,(a.y+b.y)/2)}}
}
// Long chains get shouted about, louder each step.
const YELL=[['Oh yeah!','#F6D98A'],['Amazing!','#F2B53A'],['Spectacular!','#F0744B'],['Too many birds!','#FFF8E8']];
let sayT=0;
// The whole screen shakes, harder and longer for each step up.
function quake(i){const a=$('app');a.style.setProperty('--q',(4+i*3.6)+'px');a.style.setProperty('--qt',(.38+i*.14)+'s');a.classList.remove('quake');void a.offsetWidth;a.classList.add('quake')}
$('app').addEventListener('animationend',e=>{if(e.animationName==='quake')$('app').classList.remove('quake')});
function shout(n,b){const i=Math.min(3,n-4);yell={i,t:now,n};clearTimeout(sayT);sayT=setTimeout(()=>{if(mode==='play')Sound.say(i)},260);Sound.play(i>1?'best':'up',2+i);Sound.buzz(i>1?'huge':'mid');if(calm)return;quake(i);for(let j=0;j<=i;j++)feathers((R()-.5)*8,b.y+2+R()*3,b.k,5)}
function yellDraw(){const q=now-yell.t;if(q>1.25){yell=null;return}const[t,c]=YELL[yell.i],z=calm?1:Math.min(1,q*8)*(1+.45*Math.exp(-q*8)*Math.cos(q*22)),mw=Math.min(w-24,(2*HW+1)*u);X.setTransform(d,0,0,d,0,0);X.font='900 100px Londrina,Arial';const px=Math.min(100*mw/X.measureText(t).width,u*(1.7+yell.i*.25)),[x,y]=P(0,T-1.1);X.save();X.translate(x,y);if(!calm){const k=(1+yell.i)*Math.exp(-q*2.6);X.translate(Math.sin(q*71)*k*1.5,Math.cos(q*83)*k*1.3);X.rotate(-.05+Math.sin(q*46)*.014*k)}X.scale(z,z);X.globalAlpha=Math.min(1,(1.25-q)*4);X.textAlign='center';X.lineJoin='round';X.font=`900 ${px}px Londrina,Arial`;X.strokeStyle='#2B2130';X.lineWidth=px*.2;X.strokeText(t,0,0);X.fillStyle=c;X.fillText(t,0,0);X.font=`900 ${px*.42}px Londrina,Arial`;X.lineWidth=px*.12;X.strokeText('Chain of '+yell.n,0,px*.62);X.fillStyle='#F6EDDA';X.fillText('Chain of '+yell.n,0,px*.62);X.restore();X.globalAlpha=1}
function join(a,b,x,y){const k=a.k+1,lv=k,n=mk(k,x,y,{hit:true,sq:1.2,r:a.r*1.04,a:(a.a+b.a)/2});birds=birds.filter(q=>q!==a&&q!==b);
   chain=now-chainT<.9?chain+1:1;chainT=now;n.last=a.last||b.last;if(n.last)merged=true;const T0=mode==='play'?[a,b].filter(q=>q.thrown&&now-q.born<2.5):[],air=T0.length>1&&!a.hit&&!b.hit,hit=air||T0.some(q=>q.hits),trick=air||T0.some(q=>q.hits&&q.bank),lucky=mode==='play'&&k===star(),p=lv*(lv+1)/2*chain*mult()*(lucky?2:1)*(trick?2:1);if(hit)bull=trick?2:1;n.pop=now;for(const q of birds){const dx=q.x-x,dy=q.y-y,l=Math.hypot(dx,dy);if(l<q.r+n.r*1.7&&l>.01)poke(q,dx/l,dy/l,9)}score+=p;feathers(n.x,n.y,k,8);pops.push({x:n.x,y:n.y+n.r,s:'+'+p.toLocaleString(),t:now,z:Math.min(1.9,.8+(k)*.07+chain*.1)});if(hit)pops.push({x:n.x,y:n.y+n.r+1.1,s:air?'Mid-air x2':trick?'Trick shot x2':'Bullseye',t:now,z:.75});else if(chain===2||chain===3)pops.push({x:n.x,y:n.y+n.r+1.1,s:'Chain of '+chain,t:now,z:.7});if(mode==='play'&&chain>3)shout(chain,n);rings.push({x:n.x,y:n.y,r:n.r,t:now,c:W.col(TINT[I(k)])});
   if(mode==='play'){save.made[I(k)]++;save.chain=Math.max(save.chain,chain);Sound.play('merge',k,chain,streak,k);Sound.buzz(chain>2||k>6?'huge':k>3?'mid':'merge');if(!calm){const f=Math.max(chain-1,(k-3)/1.6);if(f>0){slow=.05+Math.min(.13,f*.04);slowBy=.18;shake=Math.max(shake,Math.min(.2,f*.045))}}
    bump('merge',1);bump('chain',chain,1);if(k>=6)bump('big',1);bump('score',score,1);if(n.last){if(swapped){swapped=false;bump('swap',1)}if(a.hits||b.hits)bump('aim',1)}
    bump('pts',p);
    const q=save.made[I(k)];if(q===10||q===50||q===200){earn(5);if(seen(k))toast(k,N(k)+', '+(q===10?'1 star':q===50?'2 stars':'3 stars'),'You made '+q+'. +5 feathers','goal')}
    if(lv===BIG)bump('fly',1);if(!seen(k))found(k)}
   birds.push(n);hud()}
// ---------- the final merge: two of the biggest bird. The game holds its breath while this plays, about six seconds.
// Everything it earns is saved the moment it starts, so closing the game halfway loses nothing.
const CUT={join:.75,boom:2.95,card:3.55,tick:3.95,end:6.6};
function finale(a,b,preview){if(mode!=='play'&&!preview){birds=birds.filter(q=>q!==a&&q!==b);return}
 const before=finals(),K=I(TOP),p=preview?0:5000;
 if(!preview){birds=birds.filter(q=>q!==a&&q!==b);score+=p;save.best=Math.max(save.best,score);save.finals++;bump('merge',1);bump('pts',p);earn(200);merged=true;toasts=[];queued=null;pull=null;pressed=false;danger=0;save.run=pack();store()}
 const px=Math.ceil(Math.min(w*.4,h*.27)*d),sp=[1,1.35].map(e=>W.sprite(K,px,e)),wh=W.sprite(K,px,1),x=wh.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle='#FFF8E8';x.fillRect(0,0,wh.width,wh.height);
 cut={t:0,a:P(a.x,a.y),b:P(b.x,b.y),r0:a.r*u,R:px/d,sp,wh,n:before+1,p,preview,bits:[],puffs:[],next:0,boomed:false,ticked:false,stop:Sound.finale(calm)};$('app').classList.add('cut')}
function cutEnd(){const c=cut;cut=null;c.stop();$('app').classList.remove('cut');wait=now+.4;safe=now+2;for(const q of birds)poke(q,0,1,12);if(!calm)shake=.12;hud();if(c.preview&&mode==='menu')menu()}
function cutSkip(){if(cut.t>1&&cut.t<CUT.card){cut.stop();cut.boomed=true;cut.t=CUT.card}else if(cut.t>CUT.tick+.5)cutEnd()}
function cutStep(e){const c=cut;c.t+=e;const t=c.t;
 if(t<CUT.boom-.15&&t>c.next){c.next=t+Math.max(.06,.34-t*.1);Sound.buzz('tick')}
 if(!c.boomed&&t>=CUT.boom){c.boomed=true;Sound.buzz('boom');const C=['cream','coral','cap','metal','lemon','cream'].map(W.col),n=calm?26:120;for(let i=0;i<n;i++){const a=R()*6.283,v=(.25+R()**.6)*c.R*7;c.bits.push({x:w/2,y:h*.43,vx:Math.cos(a)*v,vy:Math.sin(a)*v-c.R,a:R()*6,w:(R()-.5)*14,s:c.R*(.05+R()*R()*.24),c:C[i%6],l:1.2+R()*1.5})}}
 if(!c.ticked&&t>=CUT.tick){c.ticked=true;Sound.play('best');Sound.buzz('found')}
 for(const b of c.bits){b.vx*=1-2.2*e;b.vy=b.vy*(1-2.2*e)+c.R*4.5*e;b.x+=b.vx*e;b.y+=b.vy*e;b.a+=b.w*e;b.l-=e}c.bits=c.bits.filter(b=>b.l>0);
 for(const q of c.puffs)q.l-=e;c.puffs=c.puffs.filter(q=>q.l>0);if(t>=CUT.end)cutEnd()}
const ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function cutDraw(){const c=cut,t=c.t,cx=w/2,cy=h*.43,poly=(x,y,r,n,a)=>{X.beginPath();for(let i=0;i<n;i++)X[i?'lineTo':'moveTo'](x+Math.cos(a+i/n*6.283)*r,y+Math.sin(a+i/n*6.283)*r);X.closePath()};
 X.setTransform(d,0,0,d,0,0);X.globalAlpha=.78*ez(t/.6)*(1-ez((t-CUT.end+.45)/.45));X.fillStyle='#2B2130';X.fillRect(0,0,w,h);const out=1-ez((t-CUT.end+.45)/.45);
 const put=(img,x,y,rad,sx=1,sy=1,rot=0,al=1)=>{const z=rad*3.4;X.save();X.globalAlpha=Math.max(0,Math.min(1,al));X.translate(x,y);X.rotate(rot);X.scale(sx,sy);X.drawImage(img,-z/2,-z/2,z,z);X.restore()};
 // light fanning out behind it, brighter as it swells
 const glow=t<CUT.boom?ez((t-CUT.join)/1.8)*.3:.34*out;if(t>CUT.join){X.fillStyle='#F6D98A';X.globalAlpha=glow;for(let i=0;i<12;i++){const a=i/12*6.283+(calm?0:t*.35),L=Math.hypot(w,h);X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*L,cy+Math.sin(a)*L);X.lineTo(cx+Math.cos(a+.24)*L,cy+Math.sin(a+.24)*L);X.closePath();X.fill()}}
 if(t<CUT.join){const q=ez(t/CUT.join)**2,g=c.r0*(1+.12*q),gap=c.r0*.9*(1-q);for(const[f,s]of[[c.a,-1],[c.b,1]])put(c.sp[1],f[0]+(cx+s*gap-f[0])*q,f[1]+(cy-f[1])*q,g,1,1,calm?0:Math.sin(t*40+s)*.05*q)}
 else if(t<CUT.boom){const q=(t-CUT.join)/(CUT.boom-CUT.join),hold=t>CUT.boom-.16?ez((t-CUT.boom+.16)/.1):0,beat=calm?0:Math.sin(q*q*46)*(.03+.07*q),g=(c.r0*1.12+(c.R-c.r0*1.12)*ez(q)*1)*(1+beat)*(1-.24*hold),k=calm||hold?0:c.R*(.01+.085*q*q),jx=(R()-.5)*k*2,jy=(R()-.5)*k*2;
  put(c.sp[q>.35?1:0],cx+jx,cy+jy,g,1+beat*.6,1-beat*.6,calm?0:(R()-.5)*.16*q*q);const f=t-CUT.join;if(f<.3)put(c.wh,cx,cy,g,1,1,0,1-f/.3);put(c.wh,cx+jx,cy+jy,g,1+beat*.6,1-beat*.6,0,hold||Math.max(0,q-.45)*1.1*(.5+.5*Math.sin(q*q*60)))}
 else{const f=t-CUT.boom,y=cy-(f*f*3.4+f*.25)*h;
  for(let i=0;i<3;i++){const q=(f-i*.09)/.75;if(q>0&&q<1){X.globalAlpha=1-q;X.strokeStyle=['#FFF8E8','#CF5B45','#F6D98A'][i];X.lineWidth=c.R*.34*(1-q);X.lineJoin='miter';poly(cx,cy,c.R*(.6+(1-(1-q)**3)*3.2),11,i*.4);X.stroke()}}
  if(y>-c.R*2){if(!calm&&f<.7)c.puffs.push({x:cx+(R()-.5)*c.R*.5,y:y+c.R*.8,r:c.R*(.16+R()*.2),l:.9,a:R()*6});}
  for(const q of c.puffs){X.globalAlpha=Math.min(.85,q.l)*out;X.fillStyle='#F6EDDA';poly(q.x,q.y,q.r*(1.7-q.l*.7),7,q.a);X.fill()}
  if(y>-c.R*2)put(c.sp[1],cx,y,c.R*(1-.25*Math.min(1,f)),1-.16*Math.min(1,f*4),1+.2*Math.min(1,f*4));
  for(const b of c.bits){X.globalAlpha=Math.min(1,b.l*1.6)*out;X.fillStyle=b.c;poly(b.x,b.y,b.s,3,b.a);X.fill()}
  const fl=1-f/.45;if(fl>0){X.globalAlpha=fl*(calm?.25:.9);X.fillStyle='#FFF8E8';X.fillRect(0,0,w,h)}
  // the number that matters
  if(t>CUT.card){const q=t-CUT.card,z=calm?1:Math.min(1,q*7)*(1+.3*Math.exp(-q*8)*Math.cos(q*16)),n=c.ticked?c.n:c.n-1,k=t-CUT.tick,nz=c.ticked&&!calm?1+.55*Math.exp(-k*7)*Math.cos(k*13):1,F=(wt,px)=>`${wt} ${px}px Londrina,Arial`;X.save();X.globalAlpha=Math.min(1,q*7)*out;X.translate(cx,cy);X.scale(z,z);X.textAlign='center';const fw=Math.min(1,w/393);
   X.fillStyle='#F6EDDA';X.beginPath();X.moveTo(-150*fw,-118);X.lineTo(143*fw,-126);X.lineTo(152*fw,112);X.lineTo(-143*fw,122);X.closePath();X.fill();X.fillStyle='#2B2130';X.font=F(900,40);X.fillText('Final merge',0,-72);
   X.save();X.translate(0,8);X.scale(nz,nz);X.fillStyle='#CF5B45';let px=108;X.font=F(900,px);const s=n.toLocaleString();while(X.measureText(s).width>250*fw&&px>40){px-=8;X.font=F(900,px)}X.fillText(s,0,px*.34);X.restore();
   X.fillStyle='#2B2130';X.font=F(400,23);X.fillText(c.n===1?'time in your life':'times in your life',0,74);X.font=F(400,19);X.fillText(c.preview?'Preview only, nothing is counted':'+'+c.p.toLocaleString()+' points, +200 feathers',0,100);X.restore()}}
 X.globalAlpha=1;X.textAlign='center'}
function found(k){save.met[LINE[k][0]]=1;earn(5);toast(k,N(k),'Bird '+(k+1)+' of '+WIN+'. +5 feathers','found')}
const TINT=(q=>W.ORDER.map(i=>q[i]))(['teal','lemon','main','ember','coral','jay','teal','second','metal','plum','leaf','second','leaf','cream','accent','cream','wood','second','robe','oat','cream','furd','cream','jay','coral','plum','robe','cap','lilac','coral']);
function feathers(x,y,k,n){if(calm)n=Math.min(n,4);for(let i=0;i<n;i++){const a=R()*6.28,s=2+R()*5;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+2,a:R()*6,w:(R()-.5)*9,c:W.col(i%3?TINT[I(k)]:'cream'),t:now,s:.13+R()*.16+(k)*.014})}}
// The one rule: if a bird falls out, the game is over.
function fall(b){fade.push({k:b.k,r:b.r,x:b.x,y:b.y,vx:Math.sign(b.x)*Math.max(3,Math.min(9,Math.abs(b.vx))),vy:b.air?Math.max(-9,Math.min(6,b.vy)):3,t:now,wait:0,fall:1});if(over||now<safe)return;lose(b)}
function lose(b){const was=save.best,best=score>was;save.best=Math.max(was,score);over=now;danger=0;queued=null;pull=null;slow=.5;slowBy=.3;if(calm)slow=0;else shake=.3;hud();Sound.play('spook');Sound.buzz('huge');save.run=null;store();window.Track?.win();
 const top=Math.max(b.k,...birds.map(q=>q.k)),sc=score;setTimeout(()=>{if(!over)return;ended=true;show(`<h2>The ${N(b.k).toLowerCase()} fell off.</h2><div class="end"><b>${sc.toLocaleString()}</b><p>${best&&sc?'New best!':was-sc>0&&was-sc<sc?'Only '+(was-sc).toLocaleString()+' short of your best':'Best '+save.best.toLocaleString()}</p><canvas width="240" height="240"></canvas><p>Biggest bird: ${N(top).toLowerCase()}</p></div><button class="b go" data-a="again2">Play again</button><button class="row mid" data-a="home">Home</button>`);dlg.querySelector('.end canvas').getContext('2d').drawImage(W.sprite(I(top),70,1),0,0,240,240);if(best&&sc>300){Sound.play('best');Sound.buzz('found')}},calm?400:1150)}
let ended=false;
const mult=()=>Math.min(5,1+(streak>>1));
function outside(){let high=false;for(let i=birds.length;i--;){const b=birds[i];if(Math.abs(b.x)>HW+PW/2||b.y>T+14){birds.splice(i,1);if(mode==='play')fall(b);else fade.push({k:b.k,r:b.r,x:b.x,y:b.y,vx:Math.sign(b.x)*2,vy:2,t:now,wait:0})}
  else if(mode==='play'){if(b.hit&&b.y+b.r>T-.4&&now-b.born>.5)high=true}}
 if(mode!=='play')return;if(over)return;if(high){danger=Math.min(3,danger+DT);if(danger>.5&&now>beat){beat=now+.7;Sound.play('heart');Sound.buzz('land')}}else if(danger>0){if(danger>1.6&&birds.every(b=>!b.hit||b.y+b.r<T-1.6)){const p=100;score+=p;danger=0;toast(null,'Close call','+'+p,'goal');hud()}else if(danger<1.6)danger=Math.max(0,danger-DT)}}

// ---------- today: three small goals and one bird worth double. Missing a day costs nothing.
const today=()=>{const t=new Date();return t.getFullYear()*1e4+(t.getMonth()+1)*100+t.getDate()},rnd=(a,n)=>Math.floor(W.hash(a)*n);
const BIG=8;
function day(){const t=today();if(save.day?.t===t){for(const g of save.day.g)return save.day}const b=[2000,2500,3000,4000][rnd(t+3,4)];
 const E=[['merge',60,'Make 60 merges'],['merge',90,'Make 90 merges'],['aim',15,'Land 15 birds right on a match']],M=[['mul',4,'Reach a x4 multiplier'],['chain',3,'Set off a chain of 3'],['chain',4,'Set off a chain of 4'],['swap',6,'Swap, then merge, 6 times']],H=[['big',4,'Make 4 big birds'],['fly',1,'Make bird number '+(BIG+1)],['pts',b,'Score '+b.toLocaleString()+' points today']];
 const g=[E[rnd(t,E.length)],M[rnd(t+7,M.length)],H[rnd(t+19,H.length)]].map(([k,n,s])=>({k,n,s,v:0}));save.days++;save.day={t,g,x:rnd(t+31,4)};store();return save.day}
const star=()=>4+day().x,spent=()=>save.own.reduce((a,i)=>a+(save.paid[i]??0),0)+birdBill(),purse=()=>Math.max(0,save.earned-spent());
function bump(k,v,max){if(mode!=='play')return;const D=day();for(const g of D.g)if(g.k===k&&g.v<g.n){g.v=Math.min(g.n,max?Math.max(g.v,v):g.v+v);if(g.v>=g.n){earn(10);toast(null,g.s,'Goal done. +10 feathers','goal');if(D.g.every(q=>q.v>=q.n)){earn(20);toast(null,'All three done','+20 feathers. New goals tomorrow','goal')}}}}
const earn=n=>{save.earned+=n;store2()};
const toast=(k,a,b,snd)=>{if(toasts.length<4)toasts.push({k,a,b,snd,t:0})};
const SCENES=W.PLACES.map(p=>[p.n,p.c]);
const ink=()=>W.PLACES[save.scene]?.light?'#F6EDDA':'#2B2130';

// ---------- rules
// Birds launch from clear air: this point rises with the pile and never goes above the top of the screen.
const heap=()=>{let y=0;for(const b of birds)if(b.hit&&now-b.born>.3)y=Math.max(y,b.y+b.r);return y},roof=()=>(ground-26-inset)/(u0*.45)-(ground-ay0)/u0-size(cur)*1.35,
 lift=()=>Math.min(roof(),Math.max(T+2.2,heap()+size(cur)+1.5)),spawnY=()=>launch||lift(),lim=k=>{const r=size(k);return Math.max(-HW+r,Math.min(HW-r,aim))};
// What a bird dropped at x would touch first.
function target(k,x){const r0=size(k);let y=wy(x)+r0,b=null;for(const q of birds){if(!q.hit)continue;const dx=Math.abs(q.x-x),R0=q.r+r0;if(dx<R0){const t=q.y+Math.sqrt(R0*R0-dx*dx);if(t>y){y=t;b=q}}}return{y,b}}
const tip=()=>{$('tip').textContent=save.fling?'Drag toward a spot, then let go to throw.':'Slide to aim. Let go to drop.';$('tip').hidden=save.told||mode!=='play'};
const kick=i=>{const e=$(i);if(calm)return;e.classList.remove('kick');void e.offsetWidth;e.classList.add('kick')};
// Throwing. The bird goes the way your finger went, in a straight line, and only ever down.
// A longer drag is a harder throw. The angle stops where it would miss the inside of the poles.
const VMIN=7.5,VMAX=31,hard=p=>Math.max(0,Math.min(1,(p-VMIN)/(VMAX-VMIN))),arc=p=>G*.85*(1-hard(p))**1.5,
 shot=()=>{const dx=pull.x-pull.x0,dy=pull.y-pull.y0,l=Math.hypot(dx,dy);if(l<.4||dy>.35*l)return null;const y=Math.min(dy,-.06*l),n=Math.hypot(dx,y),p=VMIN+(VMAX-VMIN)*Math.min(1,(l-.4)/3.6);return tame({x:dx/n*p,y:y/n*p,p})};
// A throw never goes straight out by itself: one that would is turned down until it stays in.
function tame(v){let a=Math.atan2(v.x,-v.y);for(let i=0;i<40&&flight(cur,v).out;i++){a*=.94;v={x:Math.sin(a)*v.p,y:-Math.cos(a)*v.p,p:v.p}}return v}
function flight(k,v){const r0=size(k),p=[],m=HW-r0,g=arc(v.p);let x=0,y=spawnY(),vx=v.x,vy=v.y,run=0;for(let i=0;i<360;i++){vy-=g*DT;x+=vx*DT;y+=vy*DT;const X=Math.abs(x);if(y>T){if(X>m&&Math.hypot(Math.max(0,HW-X),y-T)<r0||X>HW+PW/2)return{p,b:null,out:true}}else if(X>m){if(X>m+Math.abs(vx)*DT+.02)return{p,b:null,out:true};x=Math.sign(x)*m;vx=-vx*.9}run+=Math.hypot(vx,vy)*DT;if(run>=.54){run-=.54;p.push([x,y])}for(const b of birds)if(b.hit&&Math.hypot(b.x-x,b.y-y)<(b.r+r0)*SOFT)return{p,b};if(y-r0*SOFT<wy(x))return{p,b:null}}return{p,b:null}}
// You have two quick throws, so a second bird can chase the first through the air. Then they have to land before the next two.
// A throw let go up to a third of a second early still counts.
function drop(v){if(mode!=='play'||dlg.open||cut)return;if(over)return;if(wait>now){if(!v)queued=aim;else early={v,t:now};return}early=null;const b=mk(cur,v?0:lim(cur)+(R()-.5)*.02,spawnY());b.vx=v?v.x:0;b.vy=v?v.y:-6;b.air=b.line=!!v;if(v)b.fg=arc(v.p);b.thrown=true;b.n=0;for(const q of birds)q.last=false;b.last=true;chain=0;b.hits=(v?flight(cur,v):target(cur,lim(cur))).b?.k===cur;birds.push(b);save.met[LINE[cur][0]]=1;save.drops++;save.made[I(cur)]++;const m0=mult();streak=bull?Math.min(8,streak+2*bull):merged?streak:Math.max(0,streak-3);merged=false;bull=0;if(mult()>m0){bump('mul',mult(),1);Sound.play('up',mult());kick('mul')}cur=next;next=pick(cur);flying.push(b);full=flying.length>1;wait=now+(full?1.7:GAP);Sound.play('drop');if(!save.told){save.told=true;$('tip').hidden=true}hud();store2()}
let st=0;const store2=()=>{clearTimeout(st);st=setTimeout(()=>{if(mode==='play'&&!over){save.run=pack();store()}},500)};
const pack=()=>({T,score,streak,cur,next,b:birds.map(b=>[b.k,+b.x.toFixed(3),+b.y.toFixed(3),b.hit?1:0,+b.r.toFixed(3)])});
const keep=()=>{if(mode==='play'){save.best=Math.max(save.best,score);save.run=over?null:pack()}store()};
// A new game opens with a small flock already on the wire, so the first throw has something to aim at. One big bird, one
// middle one and three you can match right away, in a new order each time.
function opening(){const sh=a=>{for(let i=a.length;i--;){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},ks=sh([6,5-(R()<.5),3,2,R()<.5?1:4].filter((k,i,a)=>a.indexOf(k)===i)),W0=ks.reduce((a,k)=>a+size(k)*2,0),g=(2*HW-W0)/(ks.length+1);let x=-HW;return ks.map(k=>{const r=size(k);x+=g+r;const b=mk(k,x,r+.6+R()*.8,{hit:false});x+=r;return b})}
function start(fresh){const s=!fresh&&save.run;mode='play';bits=[];pops=[];fade=[];news=null;queued=null;flying=[];full=false;early=null;pull=null;launch=0;over=0;safe=now+2;ended=false;chain=0;streak=0;merged=false;bull=0;toasts=[];rings=[];yell=null;slow=0;danger=0;swapped=false;day();aim=0;wait=now+.2;cache={};
 const ok=s&&Array.isArray(s.b)&&(s.T===T||s.b.every(q=>q[2]+q[4]<T-.3));
 if(ok){score=s.score|0;streak=s.streak|0;shown=score;const c=k=>Math.max(0,Math.min(4,k|0));cur=c(s.cur);next=c(s.next);birds=s.b.filter(q=>q[0]>=0&&q[0]<=TOP).map(([k,x,y,z,r])=>mk(k,x,y,{hit:!!z,r:r||size(k)}));}
 else{score=shown=0;birds=opening();cur=pick();next=pick(cur)}
 // hang the wire exactly where these birds had it, so nothing gets tossed
 hang().forEach((y,i)=>{wire[i].y=y;wire[i].v=0});acc=0;
 $('menu').hidden=true;$('hud').hidden=$('row').hidden=false;rowBase=-1;tip();lay();hud();window.Track?.start('Endless',1)}
function menu(){if(mode==='play'){keep();if(window.Track&&score)Track.win()}mode='menu';pull=null;over=0;ended=false;birds=[];bits=[];pops=[];fade=[];toasts=[];rings=[];danger=0;slow=0;score=shown=0;cache={};wire.forEach(n=>{n.y=0;n.v=0});demoT=0;$('menu').hidden=false;$('row').hidden=$('hud').hidden=$('tip').hidden=true;
 const D=day(),n=D.g.filter(g=>g.v>=g.n).length;$('mb').textContent=metN()?metN()+' of '+NB+' birds collected. Best '+save.best.toLocaleString()+'.':'Two of the same bird make a bigger bird.';$('tdn').textContent=n+'/3';$('purse').textContent=purse().toLocaleString();lay()}
function demo(){if(now<demoT)return;demoT=now+.62;if(birds.length>13||birds.some(b=>b.k>6)){for(const b of birds)fade.push({k:b.k,r:b.r,x:b.x,y:b.y,vx:(R()-.5)*4,vy:2+R()*3,t:now,wait:R()*.4});birds=[];demoT=now+1.8;return}
 const k=pick(),m=birds.find(b=>b.k===k),r=size(k);birds.push(mk(k,Math.max(-HW+r,Math.min(HW-r,m?m.x:(R()-.5)*8)),T*.66))}
const spr=(k,e)=>{const s=size(k),q=k+'_'+e;return cache[q]??=(()=>{const c=W.sprite(I(k),Math.max(18,s*u0*d),[1,.12,1.35,1][e]);if(e===3){const x=c.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle='#FFF8E8';x.fillRect(0,0,c.width,c.height)}return c})()};
// a nine-sided ring
function ring(x,y,r,l,c,a){X.globalAlpha=Math.max(0,a);X.strokeStyle=c;X.lineWidth=l;X.lineJoin='miter';X.beginPath();for(let i=0;i<9;i++){const q=i/9*6.2832+.3;X[i?'lineTo':'moveTo'](...P(x+Math.cos(q)*r,y+Math.sin(q)*r))}X.closePath();X.stroke();X.globalAlpha=1}
// every bird, smallest to biggest, in a row you can swipe; shadows are birds you have not met
let rowKey='';
function rail(){const el=$('row'),st=star(),key=save.line.join()+save.met.join('')+'_'+st;if(key!==rowKey){rowKey=key;if(!el.children.length)el.innerHTML=LINE.map((_,i)=>`<button data-b="${i}"><canvas width="96" height="96"></canvas></button>`).join('');
  [...el.children].forEach((q,i)=>{const c=q.firstChild,x=c.getContext('2d'),m=I(i)+(seen(i)?'y':'n');if(c.dataset.m!==m){c.dataset.m=m;x.clearRect(0,0,96,96);x.drawImage(seen(i)?W.sprite(I(i),28,1):shade(I(i)),0,0,96,96)}q.className=i===st?'star':'';q.setAttribute('aria-label',seen(i)?N(i):'A bird you have not made')})}
 [...el.children].forEach((q,i)=>q.classList.toggle('lure',!seen(i)&&i>0&&birds.some(b=>b.k===i-1)))}
function plan(){const D=day();$('goals').innerHTML='<h2>Today</h2>'+D.g.map(g=>`<div class="${g.v>=g.n?'done':''}"><b>${g.s}</b><span>${g.v>=g.n?'Done':g.v.toLocaleString()+' of '+g.n.toLocaleString()}</span><i><u style="width:${g.v/g.n*100}%"></u></i></div>`).join('')}
function hud(){if(mode==='play'){rail();if(big){const n=LINE.filter((_,i)=>seen(i)).length;$('row').dataset.n='Birds, '+n+' of '+WIN;plan()}}if(score>shown)kick('score');else $('score').textContent=score.toLocaleString();$('mul').textContent=mult()>1?'x'+mult():'';$('best').textContent='Best '+Math.max(save.best,score).toLocaleString();const c=$('nxc').getContext('2d');c.clearRect(0,0,108,108);if(mode==='play'){const f=.75+.25*(size(next)/SZ[4]);c.drawImage(spr(next,0),54-60*f,54-60*f,120*f,120*f)}}

// ---------- drawing
function lay(){const a=$('app');w=a.clientWidth;h=a.clientHeight;if(!w||!h)return;inset=parseFloat(getComputedStyle(a).getPropertyValue('--st'))||0;d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;const m=mode==='menu';wide=w>h*1.1;a.classList.toggle('wide',wide);{const half=(HW+PW+.35)*(h-34)/(T+5.4),side=Math.min(330,w/2-half-44);big=wide&&h>=470&&side>=196;a.classList.toggle('desk',big);a.classList.toggle('roomy',big&&h>=600);a.style.setProperty('--side',side+'px')}
 // Upright, the board fills the width with the birds in a row underneath. Sideways, it fills the height, the row stands at the
 // right, and on the home screen the board sits left of the buttons.
 const low=wide?m?30:24:m?Math.min(300,h*.42):98,head=inset+(wide?m?Math.min(130,h*.33):10:m?120:92);mx=wide&&m?w*.27:w/2;
 const u2=Math.min((wide&&m?w*.5:w)/(2*(HW+PW)+.5),(h-low-head)/((m?5.2:T)+(m?3.4:5.4)));if(u2!==u0){u0=u2;cache={}}u=u0;
 ground=h-low-(SAG+.2)*u;                          // where the hills stand
 ay=m?ground:Math.min(ground,head+(T+2.7)*u+Math.max(0,ground-head-(T+2.7)*u)*.62); // where the wire is tied
 ay0=ay;if(m)kz=1;lens();
 const kk=[w,h,m,save.scene].join();if(lay.k!==kk){lay.k=kk;bg=W.place(save.scene,Math.round(w*d),Math.round(h*d),(ground+u*.6)/h,2*Math.atan(w/2/Math.max(w,Math.min(w*30/16.4,h*2.2)))*180/Math.PI);$('app').style.setProperty('--hud',ink());Native.call('SystemBars','setStyle',{style:W.PLACES[save.scene]?.light?'DARK':'LIGHT'})}}
// When the pile climbs, the view pulls back so there is always clear air to throw from, however short the screen.
// The hills stay put; only the board gets smaller. Birds are drawn at full size once and shrunk, so nothing is redrawn.
const lens=()=>{u=u0*kz;ay=ground-(ground-ay0)*kz},room=()=>{const r=size(cur),top=Math.max(T+2.2,heap()+r+1.5,launch)+r*1.35;return Math.max(.45,Math.min(1,(ground-26-inset)/(top*u0+ground-ay0)))};
function zoomStep(e){if(mode!=='play')return;const k=room();kz=calm?k:kz+(k-kz)*(1-Math.exp(-e*(k<kz?9:2.2)));if(Math.abs(k-kz)<.0005)kz=k;lens()}
const P=(x,y)=>[mx+x*u,ay-y*u];
const tri=(c,...p)=>{X.fillStyle=c;X.beginPath();p.forEach((q,i)=>X[i?'lineTo':'moveTo'](...P(...q)));X.closePath();X.fill()};
function bird(k,x,y,r,a,sx,sy,e,al=1,j=0,ax=0){const n=r*u*3.4,[X0,Y0]=P(x,y);X.save();X.globalAlpha=Math.max(0,al);X.translate(X0,Y0);if(j){X.rotate(-ax);X.scale(1-j,1+j*.8);X.rotate(ax)}X.rotate(-a);X.scale(sx,sy);X.drawImage(spr(k,e),-n/2,-n/2,n,n);X.restore()}
function pole(s){const a=s*HW,b=s*(HW+PW),tp=mode==='menu'?T*.6:T,L=Math.min(a,b),H=Math.max(a,b),M=s<0?-HW-PW*.42:HW+PW*.58,g=wide?-(h-ay)/u-.5:-(ground-ay)/u-SAG-1.3;
 tri('#9C6B40',[L,tp-.05],[M,tp+.1],[M,g],[L-.06,g]);tri('#714C36',[M,tp+.1],[H,tp-.05],[H+.06,g],[M,g]);tri('#B98548',[L,tp-.05],[M,tp+.1],[H,tp-.05],[M,tp-.22]);
 tri('#7F8894',[L-.05,tp-1.1],[H+.05,tp-1.16],[H+.05,tp-1.42],[L-.05,tp-1.36]);
 tri('#86C3DA',[a-s*.02,.28],[a-s*.3,.2],[a-s*.3,-.2],[a-s*.02,-.28]);tri('#5F93A8',[a-s*.02,0],[a-s*.3,0],[a-s*.3,-.2],[a-s*.02,-.28])}
function draw(e){paint(e);if(yell&&mode==='play'&&!cut)yellDraw();if(cut)cutDraw()}
function paint(e){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.fillStyle='#A9D3CF';X.fillRect(0,0,cv.width,cv.height);bg(X,calm?4.2:clock);X.globalAlpha=1;X.setTransform(d,0,0,d,0,0);const sk=shake>.004?shake*u*d:0;if(sk)X.setTransform(d,0,0,d,Math.sin(now*91)*sk,Math.cos(now*77)*sk);const fear=!calm&&danger>.5&&mode==='play'?Math.sin(now*46)*.05:0;ay+=fear*u;pole(-1);ay-=2*fear*u;pole(1);ay+=fear*u;const live=mode==='play',near=new Set();
 for(let i=0;i<birds.length;i++)for(let j=i+1;j<birds.length;j++){const a=birds[i],b=birds[j];if(a.k===b.k&&Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+.7){near.add(a);near.add(b)}}
 X.lineJoin='round';X.lineCap='round';for(const[c,lw,o]of[['#2B2130',.2,0],['#5A4A60',.06,.045]]){X.strokeStyle=c;X.lineWidth=lw*u;X.beginPath();for(let i=0;i<NN;i++)X[i?'lineTo':'moveTo'](...P(nx(i),wire[i].y-.06+o));X.stroke()}
 for(const b of [...birds].sort((a,b)=>b.y-a.y)){const o=now-(b.pop??-9),z=calm||o>.42?1:1+.26*Math.exp(-o*9)*Math.cos(o*26),sg=(b.sag||0)+.03,q=sg*.7,j=calm?0:b.j||0,br=(now+b.bl)%4.3<.13;bird(b.k,b.x,b.y-sg*b.r*.6,b.r,b.a,(1+q)*z,(1-q)*z,b.hit&&(b.y>T-.3||danger>.5&&b.y>T*.5)||cut||near.has(b)?2:br?1:0,1,j,b.ax||0);if(o<.16)bird(b.k,b.x,b.y,b.r,b.a,(1+q)*z,(1-q)*z,3,1-o/.16,j,b.ax||0)}
 for(const g of rings){const t=(now-g.t)/.45,q=1-(1-t)**3;ring(g.x,g.y,g.r*(1+q*.9),u*.3*(1-t),g.c,1-t);ring(g.x,g.y,g.r*(1+q*.55),u*.16*(1-t),'#F6EDDA',1-t)}
 if(live&&!over&&!cut){const r=size(cur),y0=spawnY(),q=Math.min(1,Math.max(0,wait-now)/GAP),th=save.fling,v=th&&pull?shot():null,path=th?(v?flight(cur,v):null):null;let x=th?0:lim(cur),y=y0,hot=null;
  if(th){if(v){x+=v.x*.02;y+=v.y*.02;hot=path.b?.k===cur?path.b:null;const pw=(v.p-VMIN)/(VMAX-VMIN);X.fillStyle=hot?'#F6EDDA':ink();path.p.forEach((c,i)=>{const[a,b]=P(...c);X.globalAlpha=hot?1:.6;X.beginPath();X.arc(a,b,u*(.07+.1*pw),0,7);X.fill()});X.globalAlpha=1}}
  else{const g=target(cur,x),f=g.y-r-.15;hot=g.b?.k===cur?g.b:null;if(y-r>f){X.setLineDash([u*.18,u*.26]);X.strokeStyle=hot?'#F6EDDA':ink()+'55';X.lineWidth=u*(hot?.14:.09);X.beginPath();X.moveTo(...P(x,y-r));X.lineTo(...P(x,f+.2));X.stroke();X.setLineDash([])}}
  if(hot)ring(hot.x,hot.y,hot.r*1.1*(1+(calm?0:Math.sin(now*9)*.03)),u*.14,'#F6EDDA',1);
  bird(cur,x,y+q*.8+(calm||v?0:Math.sin(now*5)*.06),r,v?v.x*.016:0,1,1,v?2:0,1-q*.8)}
 for(const f of fade){const t=now-f.t,g=t>f.wait,q=g&&!calm?Math.sin(t*30)*.07:0;bird(f.k,f.x+(g||calm?0:Math.sin(t*50)*.05),f.y,f.r,f.fall?-f.vx*t*.8:0,f.fall?1:1+q,f.fall?1:1-q,f.fall?2:0)}
 for(const b of bits){const l=1-(now-b.t)/.9;X.globalAlpha=Math.max(0,Math.min(1,l*2));const c=Math.cos(b.a)*b.s,s=Math.sin(b.a)*b.s;tri(b.c,[b.x+c*1.4,b.y+s*1.4],[b.x-s*.6,b.y+c*.6],[b.x-c,b.y-s])}X.globalAlpha=1;
 if(live){X.setTransform(d,0,0,d,0,0);X.textAlign='center';X.lineJoin='round';for(const p of pops){const t=now-p.t;if(t<0)continue;const z=calm?1:Math.min(1,t*9)*(1+.35*Math.exp(-t*11));X.font=`900 ${Math.max(1,Math.round(u*(p.z||.9)*z))}px Londrina,Arial`;X.fillStyle='#2B2130';X.strokeStyle='#F6EDDA';X.lineWidth=u*.2;X.globalAlpha=Math.max(0,1-t/.9);const[a,b]=P(p.x,p.y+t*1.6),m=X.measureText(p.s).width/2+6,c=Math.max(m,Math.min(w-m,a));X.strokeText(p.s,c,b);X.fillText(p.s,c,b)}X.globalAlpha=1;
  if(toasts.length&&!over&&!cut){const q0=toasts[0];if(!q0.t){if(q0.snd)Sound.play(q0.snd);if(q0.snd==='found')Sound.play('call',I(q0.k));Sound.buzz(q0.snd==='goal'?'mid':'found')}q0.t+=e;const t=q0.t,L=toasts.length>1?1.7:2.4;if(t>L)toasts.shift();else sign(q0.a,q0.b,q0.k,Math.min(1,t*6)*Math.min(1,(L-t)*5),calm?0:18*Math.exp(-t*9)*Math.cos(t*20))}}}
function sign(a,b,k,q,up){const y=(wide?h-44:Math.min(h-140,Math.max(ay+(SAG+.6)*u+30,h-146)))-up;X.globalAlpha=Math.max(0,q);X.font='900 24px Londrina,Arial';const wa=X.measureText(a).width;X.font='400 18px Londrina,Arial';const tw=Math.max(wa,X.measureText(b).width),ic=k!=null?70:0,m=Math.min(w/2-8,(tw+ic+36)/2),x0=w/2-m;X.fillStyle='#F6EDDA';X.beginPath();X.moveTo(x0,y-28);X.lineTo(w/2+m-8,y-33);X.lineTo(w/2+m,y+27);X.lineTo(x0+6,y+32);X.closePath();X.fill();if(ic)X.drawImage(spr(k,0),x0+4,y-36,70,70);X.fillStyle='#2B2130';X.textAlign=ic?'left':'center';const tx=ic?x0+ic+6:w/2;X.font='900 24px Londrina,Arial';X.fillText(a,tx,y+1);X.font='400 18px Londrina,Arial';X.fillText(b,tx,y+20);X.textAlign='center';X.globalAlpha=1}
const sh={};function shade(k){return sh[k]??=(()=>{const c=W.sprite(k,40,1),x=c.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle='#3E4F2A';x.fillRect(0,0,c.width,c.height);return c})()}
function frame(t){requestAnimationFrame(frame);const e=Math.min(.034,(t-t0)/1000||0);t0=t;clock+=e;if(look){if(dlg.open&&look.c.isConnected)look.f(look.c.getContext('2d'),calm?4.2:clock);else look=null}if(!w||dlg.open&&mode==='play')return;if(cut){cutStep(e);draw(e);return}const g=slow>0?slowBy:1;slow-=e;shake*=Math.exp(-e*9);acc+=e*g;while(acc>=DT){acc-=DT;step()}
 if(shown!==score){const q=score-shown;shown=score<shown?score:Math.abs(q)<1?score:shown+Math.max(1,q*Math.min(1,e*9));$('score').textContent=Math.floor(shown).toLocaleString()}
 if(mode==='menu')demo();zoomStep(e);
 for(const f of fade){if(f.grow)f.r+=(f.grow-f.r)*Math.min(1,e*6);if(now-f.t<f.wait)continue;f.x+=f.vx*e;f.y+=f.vy*e;f.vy+=f.fall?-G*.6*e:16*e}
 for(const b of bits){b.x+=b.vx*e;b.y+=b.vy*e;b.vy-=9*e;b.vx*=.97;b.a+=b.w*e}
 fade=fade.filter(f=>now-f.t<(f.grow?5:3));bits=bits.filter(b=>now-b.t<.9);pops=pops.filter(p=>now-p.t<.9);rings=rings.filter(p=>now-p.t<.45);draw(e)}

// ---------- progress: this phone, the player's Claude account, and six-digit codes
const prog=()=>JSON.stringify({best:Math.max(save.best,mode==='play'?score:0),rules:3,met:save.met,finals:save.finals,line:save.line,lineAt:save.lineAt,paidB:save.paidB,made:save.made,drops:save.drops,chain:save.chain,earned:save.earned,own:save.own,paid:save.paid,days:save.days,day:save.day});
function mergeIn(p){if(Array.isArray(p.own))save.own=[...new Set([...save.own,...p.own.filter(i=>SCENES[i])])];const num=x=>Math.max(0,Math.floor(+x)||0);for(const k of['drops','chain','earned','days'])save[k]=Math.max(save[k],num(p[k]));settle(p.paid,p.paidB);save.best=Math.max(save.best,num(p.best));if(p.day?.t&&p.day.t===save.day?.t)save.day.g.forEach(g=>{const o=p.day.g?.find(q=>q.k===g.k&&q.n===g.n);if(o)g.v=Math.max(g.v,Math.min(g.n,num(o.v)))});save.made=save.made.map((x,i)=>Math.max(x,madeOf(p,i)));save.met=save.met.map((x,i)=>x||metOf(p,i)?1:0);save.finals=Math.max(save.finals,finOf(p));if(num(p.lineAt)>save.lineAt){save.line=okLine(p.line,save.met);save.lineAt=num(p.lineAt);cache={}}store()}
const codes=deviceCodes('fatbird',prog);
(async()=>{if(!window.claude?.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]),me=db&&user&&await user.id();if(!me)return;
 const ref=db.doc('data/users/'+me+'/fatbird'),pk=()=>JSON.stringify({p:JSON.parse(prog()),run:save.run,set:{music:save.music,sfx:save.sfx,vib:save.vib}});let ready=false,busy=false,hold=false,last='',t=0;
 const push=async()=>{clearTimeout(t);t=0;if(!ready||busy||hold)return;const n=pk();if(n===last)return;busy=true;try{await ref.set({save:n,at:Date.now()});last=n}catch(e){t=setTimeout(push,15000)}busy=false;if(!t&&pk()!==last)cloud.soon()};
 cloud.soon=()=>{if(ready&&!t)t=setTimeout(push,4000)};cloud.wipe=async()=>{hold=true;try{await ref.delete()}catch(e){}last='';hold=false;cloud.soon()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)push()});
 ref.onSnapshot(s=>{if(hold||(!s.exists&&s.metadata?.fromCache))return;if(s.exists&&s.data().save!==last)try{const r=JSON.parse(s.data().save);if(!ready&&newPhone){if(r.set)for(const k of['music','sfx','vib'])save[k]=!!r.set[k];if(!save.run)save.run=runOf(r,r.p?.rules);Sound.set(save)}mergeIn(r.p);if(mode==='menu'&&!dlg.open)menu();else hud()}catch(e){return}if(!s.metadata?.fromCache)ready=true;cloud.soon()},()=>{});
})().catch(()=>{});

// ---------- pages
const show=x=>{dlg.innerHTML='<div class="grab" aria-hidden="true"></div><div class="in">'+x+'</div>';if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.focus()};
const go=(a,n)=>`<button class="b go sm" data-a="${a}">${n}</button>`;
const logo=`<div class="maker" role="img" aria-label="Made by breezydot">${MAKER}</div>`;
// The switches are birds. Awake is on, asleep is off.
const PERCH=[['music',1,'Music'],['sfx',6,'Sounds'],['vib',5,'Buzz']],still=matchMedia('(pointer:fine)').matches&&!window.Capacitor;
const perch=([k,i,n])=>`<button role="switch" aria-checked="${save[k]}" data-k="${k}"><canvas width="220" height="220"></canvas><b>${n}</b></button>`,
 way=(f,n)=>`<button role="radio" aria-checked="${save.fling===!!f}" data-f="${f}"><canvas width="300" height="170"></canvas><b>${n}</b></button>`,lnk=(a,n)=>`<button data-a="${a}">${n}</button>`,two=(a,n)=>`<button class="b" data-a="${a}">${n}</button>`;
function perches(){for(const[k,i]of PERCH){const c=dlg.querySelector(`[data-k=${k}] canvas`);if(!c)continue;const x=c.getContext('2d'),on=save[k];x.clearRect(0,0,220,220);x.filter=on?'none':'grayscale(.75) opacity(.62)';stamp(x,i,110,128,46,on?1:2,on?0:.1);x.filter='none';x.strokeStyle=x.fillStyle='#2B2130';x.lineWidth=5;x.lineCap='round';
  if(!on){x.font='900 34px Londrina';x.fillText('z',158,62);x.font='900 24px Londrina';x.fillText('z',180,38)}
  else if(k==='music')for(const[a,b]of[[168,58],[46,44]]){x.beginPath();x.ellipse(a,b,9,7,-.3,0,7);x.fill();x.beginPath();x.moveTo(a+7,b-2);x.lineTo(a+7,b-32);x.lineTo(a+20,b-25);x.stroke()}
  else for(const s of[-1,1])for(const r of k==='sfx'?[0,1]:[0,1,2]){x.beginPath();if(k==='sfx')x.arc(110,104,82+r*16,s<0?Math.PI*.9:-Math.PI*.1,s<0?Math.PI*1.1:Math.PI*.1);else{const q=110+s*(78+r*12);x.moveTo(q,104+r*6);x.lineTo(q+s*6,120);x.lineTo(q,136-r*6)}x.stroke()}}}
// one bird on a page canvas: place in the line, middle, size, eyes (1 open, 1.35 wide, 2 shut), tilt
const stamp=(x,i,px,py,r,e=1,t=0)=>{const c=W.sprite(I(i),r,e===2?.12:e);x.save();x.translate(px,py);x.rotate(t);x.drawImage(c,-c.width/2,-c.height/2);x.restore()};
function ways(){for(const c of dlg.querySelectorAll('[data-f] canvas')){const x=c.getContext('2d'),f=c.parentNode.dataset.f==='1';x.clearRect(0,0,300,170);rope(x,300,128,10);x.fillStyle='#2B2130';for(let n=1;n<6;n++){const q=n/6,a=f?62+q*142:150,b=f?40+q*q*64:44+q*56;x.beginPath();x.arc(a,b,5.5-n*.5,0,7);x.fill()}stamp(x,2,f?52:150,40,24);stamp(x,3,f?226:150,f?112:116,26)}}
function rope(x,w,y,sag,c=w/2){x.strokeStyle='#2B2130';x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(c,y+sag*2,w,y);x.stroke()}
function settings(){const g=mode==='play',P=PERCH.filter(q=>q[0]!=='vib'||!still);show(`<h2>${g?'Paused':'Settings'}</h2>${g?go('x','Back to the birds')+`<div class="duo">${two('how','How to play')+two('book','Birds')+two('again','Start over')+two('home','Save and leave')}</div>`:''}<p class="say">Tap a bird to ${P.every(q=>!save[q[0]])?'wake it up':'put it to sleep'}.</p><div class="perch" style="--n:${P.length}">${P.map(perch).join('')}</div><div class="ways" role="radiogroup" aria-label="How you play">${way(1,'Throw')}${way(0,'Drop')}</div>${g?'':`<div class="lnks">${lnk('how','How to play')}${lnk('prog','Progress')}${lnk('priv','Privacy policy')}</div>${window.Track?.on?`<button class="share" role="switch" aria-checked="${Track.agreed}" data-share="1"><i></i><span>Share play data. It’s anonymous, and it shows us what to fix.</span></button>`:''}${go('x','Done')}`}${logo}`);perches();ways()}
const stars=i=>(save.made[i]>=10)+(save.made[i]>=50)+(save.made[i]>=200);
const starRow=i=>`<em aria-label="${stars(i)} of 3 stars">${[0,1,2].map(j=>`<svg viewBox="0 0 20 20"><path d="M10 1l2.700 6 6.300.7-4.700 4.400 1.300 6.400L10 15.300 4.400 18.500l1.300-6.400L1 7.700 7.300 7z" fill="${j<stars(i)?'#E8A62E':'#CDBF9F'}"/></svg>`).join('')}</em>`;
const face=(c,i,ok)=>c.getContext('2d').drawImage(ok?W.sprite(i,44,1):shade(i),0,0,150,150),back=()=>go(mode==='play'?'set':'x',mode==='play'?'Back':'Done');
// the twelve in play, smallest to biggest; each opens its swaps
function book(){show(`<h2>Birds</h2><p>${metN()} of ${NB} collected. Tap a bird to swap it for another. It only changes the look.</p><div class="book">${LINE.map((a,r)=>`<button data-r="${r}"><canvas width="150" height="150"></canvas><b>${seen(r)||I(r)!==a[0]?N(r):'?'}</b><small>${a.filter(met).length} of ${a.length}</small>${starRow(I(r))}</button>`).join('')}</div><div class="fin"><canvas width="150" height="150"></canvas><p><b>${finals().toLocaleString()} final merge${finals()===1?'':'s'}</b><br>Lifetime. Merge two of the biggest bird to add one.</p></div>${back()}`);
 dlg.querySelectorAll('.book canvas').forEach((c,r)=>face(c,I(r),seen(r)||I(r)!==LINE[r][0]));face(dlg.querySelector('.fin canvas'),I(TOP),seen(TOP))}
function place(r){show(`<h2>Bird ${r+1} of ${WIN}</h2><p class="ft">${plume}You have ${purse().toLocaleString()} feathers. Make 10, 50 and 200 of a bird to earn its stars.</p><div class="scenes looks">${LINE[r].map((i,n)=>{const own=!n||met(i),kn=n||met(i);return`<button data-l="${r}_${i}" aria-pressed="${I(r)===i}"><canvas width="150" height="150"></canvas><b>${kn?B[i][0]:'?'}</b>${starRow(i)}<small>${I(r)===i?'In use':own?'Use this':plume+COST[r].toLocaleString()}</small></button>`}).join('')}</div>${go('book','Back')}`);dlg.querySelectorAll('.looks canvas').forEach((c,n)=>face(c,LINE[r][n],n||met(LINE[r][0])))}
function buyBird(r,i){const c=COST[r],p=purse(),ok=p>=c;show(`<h2>${B[i][0]}</h2><canvas class="one" width="300" height="300"></canvas><p>Takes the place of the ${seen(r)?B[LINE[r][0]][0].toLowerCase():'bird'} at number ${r+1}. Yours to keep, and you can switch back any time.</p><dl><div><dt>Price</dt><dd>${c.toLocaleString()}</dd></div><div><dt>You have</dt><dd>${p.toLocaleString()}</dd></div><div><dt>${ok?'Left after':'Still to earn'}</dt><dd>${Math.abs(p-c).toLocaleString()}</dd></div></dl>${ok?`<button class="b go sm" data-get="${r}_${i}">Buy for ${c.toLocaleString()} feathers</button><button class="row mid" data-r="${r}">Not now</button>`:`<button class="b go sm" data-r="${r}">Back</button>`}`);dlg.querySelector('.one').getContext('2d').drawImage(W.sprite(i,88,1),0,0,300,300)}
function wear(r,i){save.line[r]=i;save.lineAt=Date.now();cache={};store();if(mode==='play')hud()}
const plume='<svg class="pl" aria-hidden="true" viewBox="0 0 24 24"><path d="M20 3C11 3 5 8 5 15l-2 6 2 .5L7 17c8 0 13-5 13-14z" fill="#CF5B45"/><path d="M6 17L16 7" stroke="#F6EDDA" stroke-width="1.6"/></svg>';
function goals(){const D=day(),b=star();show(`<h2>Today</h2><p>Day ${save.days} on the wire. Three new goals every day at midnight. Missing a day costs nothing.</p><div class="goals">${D.g.map(g=>`<div class="${g.v>=g.n?'done':''}"><b>${g.s}</b><span>${g.v>=g.n?'Done':g.v.toLocaleString()+' of '+g.n.toLocaleString()}</span><i><u style="width:${g.v/g.n*100}%"></u></i></div>`).join('')}</div><p class="ft">${plume}10 feathers each, and 20 more for all three.</p><div class="lucky"><canvas width="150" height="150"></canvas><p><b>Today’s star bird</b><br>${seen(b)?N(b)+'. Every one you make scores':'You haven’t made this one yet. It scores'} double.</p></div>${go('x','Done')}`);dlg.querySelector('.lucky canvas').getContext('2d').drawImage(seen(b)?W.sprite(I(b),44,1):shade(I(b)),0,0,150,150)}
const THUMB={};function thumb(i){return THUMB[i]??=(()=>{const c=document.createElement('canvas');c.width=300;c.height=330;W.place(i,300,330,.86,34)(c.getContext('2d'),4.2);return c})()}
function scenes(){show(`<h2>Scenes</h2><p class="ft">${plume}You have ${purse().toLocaleString()} feathers to spend. Earn them from goals, new birds, stars and final merges.</p><div class="scenes">${SCENES.map((q,i)=>{const own=save.own.includes(i);return`<button data-s="${i}" aria-pressed="${save.scene===i}"><canvas width="300" height="330"></canvas><b>${q[0]}</b><small>${save.scene===i?'In use':own?'Use this':plume+q[1].toLocaleString()}</small></button>`}).join('')}</div>${go('x','Done')}`);
 const cs=[...dlg.querySelectorAll('.scenes canvas')];let i=0;const next=()=>{const c=cs[i];if(!c?.isConnected)return;c.getContext('2d').drawImage(thumb(i++),0,0);if(THUMB[i])next();else setTimeout(next,0)};next()}
function buy(i){const[n,c]=SCENES[i],p=purse(),ok=p>=c;show(`<h2>${n}</h2><canvas class="big" width="640" height="720"></canvas><dl><div><dt>Price</dt><dd>${c.toLocaleString()}</dd></div><div><dt>You have</dt><dd>${p.toLocaleString()}</dd></div><div><dt>${ok?'Left after':'Still to earn'}</dt><dd>${Math.abs(p-c).toLocaleString()}</dd></div></dl>${ok?`<button class="b go sm" data-buy="${i}">Buy for ${c.toLocaleString()} feathers</button><button class="row mid" data-a="sc">Not now</button>`:go('sc','Back')}`);look={c:dlg.querySelector('.big'),f:W.place(i,640,720,.86,34)}}
function progress(){const s=[['Best score',save.best],['Birds collected',metN()+' of '+NB],['Birds dropped',save.drops],['Longest chain',save.chain],['Final merges, lifetime',finals()],['Days on the wire',save.days]];show(`<h2>Progress</h2><p>Saved by itself as you play.</p><dl>${s.map(([a,b])=>`<div><dt>${a}</dt><dd>${b.toLocaleString()}</dd></div>`).join('')}</dl>${codes.ready()?`<h3>Move it to another phone</h3><label class="code">Enter a code<input id="code" inputmode="numeric" maxlength="7" placeholder="000 000" autocomplete="off"></label><p class="my" id="mycode" aria-live="polite"></p><button class="row mid" data-a="add">Add progress</button>`:''}<button class="row mid erase" data-a="reset">Erase progress</button>${go('set','Back')}`);if($('mycode'))codes.help($('mycode'))}
// How to play is four pictures. The words are only there to back them up.
const COMIC=[
 [()=>save.fling?'Drag, let go, and off it goes.':'Slide, let go, and down it goes.',x=>{rope(x,320,176,14);x.fillStyle='#2B2130';for(let n=1;n<8;n++){const q=n/8;x.beginPath();x.arc(save.fling?66+q*150:216,save.fling?56+q*q*88:64+q*66,6.5-n*.45,0,7);x.fill()}stamp(x,2,save.fling?56:216,54,32);stamp(x,4,110,146,38)}],
 [()=>'Two the same make one bigger bird. Nobody knows why.',x=>{rope(x,320,176,10);stamp(x,3,44,152,29);stamp(x,3,102,154,29);x.strokeStyle='#CF5B45';x.lineWidth=9;x.lineJoin='miter';x.beginPath();x.moveTo(146,140);x.lineTo(180,140);x.moveTo(167,125);x.lineTo(182,140);x.lineTo(167,155);x.stroke();stamp(x,4,246,136,50)}],
 [()=>'Big birds bend the wire, and everyone slides in.',x=>{rope(x,320,128,48);stamp(x,seen(9)?9:5,160,122,60);stamp(x,1,52,122,23,1.35,.42);stamp(x,0,272,124,20,1.35,-.42);x.strokeStyle='#CF5B45';x.lineWidth=6;for(const[a,s]of[[34,1],[286,-1]])for(const d of[0,13]){x.beginPath();x.moveTo(a-s*d,82+d*.6);x.lineTo(a+s*(13-d)-s*0,90+d*.2);x.stroke()}}],
 [()=>'One falls off and it’s over. Just one.',x=>{x.fillStyle='#96693F';x.fillRect(196,58,18,182);x.fillStyle='#6B4A35';x.fillRect(206,58,10,182);x.strokeStyle='#2B2130';x.lineWidth=8;x.beginPath();x.moveTo(0,160);x.quadraticCurveTo(110,196,198,160);x.stroke();stamp(x,6,62,126,42,1.35);stamp(x,3,142,142,29,1.35);x.strokeStyle='#2B2130';x.lineWidth=5;for(const a of[246,266,286]){x.beginPath();x.moveTo(a,64+Math.abs(a-266)*.6);x.lineTo(a,92);x.stroke()}stamp(x,2,266,140,34,1.35,2.5)}]];
const TIPS=[[0,()=>'Tap Next to swap the bird you’re holding.'],[3,()=>'Land right on a match and your multiplier goes up. Miss and it goes down.'],[4,()=>'Bounce off a pole onto a match, or make two meet in mid-air, for double points.'],[7,()=>'Chain going? Hands off. Throwing ends it.'],[10,()=>'Get two of the very biggest together. You’ll see.']];
function how(){show(`<h2>How to play</h2><div class="comic">${COMIC.map(q=>`<figure><canvas width="320" height="240"></canvas><figcaption>${q[0]()}</figcaption></figure>`).join('')}</div><h3>Once you’ve got that</h3><div class="tips">${TIPS.filter(q=>save.fling||q[0]!==4).map(q=>`<div><canvas width="120" height="120" data-i="${q[0]}"></canvas><p>${q[1]()}</p></div>`).join('')}</div>${go('set','Got it')}`);
 dlg.querySelectorAll('.comic canvas').forEach((c,n)=>{const x=c.getContext('2d');x.fillStyle=['#B5D6D0','#F0DDB4','#BFDBCB','#EBCDB2'][n];x.fillRect(0,0,320,240);x.fillStyle='#FFFFFF2E';x.beginPath();x.moveTo(0,0);x.lineTo(n%2?320:210,0);x.lineTo(0,n%2?120:190);x.fill();x.fillStyle='#84A04A';x.beginPath();x.moveTo(0,218);x.lineTo(130,208);x.lineTo(320,220);x.lineTo(320,240);x.lineTo(0,240);x.fill();COMIC[n][1](x)});
 dlg.querySelectorAll('.tips canvas').forEach(c=>{const i=+c.dataset.i;if(i<9||seen(i))stamp(c.getContext('2d'),i,60,64,34);else c.getContext('2d').drawImage(shade(I(i)),0,0,120,120)})}
const priv=()=>show(`<h2>Privacy policy</h2><div class="pol"><p>Effective December 29, 2026. Published by Breezydot.</p><p>Too Many Birds has no accounts and no ads. It sends us anonymous play data so we can see what people enjoy and fix what breaks. We never sell it, and you can turn it off.</p><h3>The play data we collect</h3><p>When you play, the game may send us:</p><ul><li>that you played, how many times and for how many minutes</li><li>how often you come back</li><li>the kind of device (phone, tablet or computer), its language and the version of the game</li><li>whether you play in the app or on a website, and which link or site brought you to the website</li><li>a short message about what went wrong, if the game has an error</li><li>a random number made up on your device, so we can tell that two visits came from the same player</li></ul><p>It does not include your name, email address, contacts, location or anything you type. We use it only to understand and improve our games. We do not use it for ads, and we do not follow you across other apps or websites.</p><h3>Turning it off</h3><p>Open Settings in the game and switch off Share play data. The game then stops sending play data and deletes the random number from your device. If your device is set to a time zone in Europe, Share play data is off until you switch it on.</p><h3>Who handles it</h3><p>We keep play data in a private Google Sheet, so Google stores it for us. As with any internet connection, Google receives your internet (IP) address when data is sent. We do not see it or keep it.</p><h3>How long we keep it</h3><p>We keep play data for as long as it helps us improve our games. Because it has no name attached, we usually cannot tell which plays are yours. If you have a question about it, email us.</p><h3>What stays with you</h3><p>Your settings, birds, goals, scenes and best score are stored on your device. They may be included in the device backups you make through Apple or Google. We cannot see them.</p><h3>Deleting your progress</h3><p>From the home screen, open Settings, then Progress, then Erase progress. Deleting the app also deletes its data from the device.</p><h3>Children</h3><p>The game never asks for a child’s name, age or contact details. Play data from children is the same anonymous data described above, and a parent can turn it off in Settings.</p><h3>If you email us</h3><p>We see your email address and what you write, and use them only to reply to you.</p><h3>Changes</h3><p>If a later version changes any of this, we will update this page before that version is released.</p><h3>Contact</h3><p><a href="mailto:breezydotgames@gmail.com">breezydotgames@gmail.com</a></p></div>${go('set','Back to settings')}`);
const ask=(t,p,a,y,n)=>show(`<h2>${t}</h2><p>${p}</p><button class="row mid erase" data-a="${a}">${y}</button>${go('x',n)}`);
dlg.onclick=e=>{if(e.target===dlg)return dlg.close();const b=e.target.closest('button');if(!b)return;Sound.wake();const{a,k,r,l,f,get,share,s:sc,buy:by}=b.dataset;
 if(r){Sound.play('tap');Sound.buzz('tap');return place(+r)}
 if(l||get){const[p,i]=(l||get).split('_').map(Number);if(l&&!met(i)&&i!==LINE[p][0]){Sound.play('tap');Sound.buzz('tap');return buyBird(p,i)}if(get){if(met(i)||purse()<COST[p])return;save.met[i]=1;save.paidB[i]=COST[p];Sound.play('best');Sound.buzz('found');if(mode==='menu')$('purse').textContent=purse().toLocaleString()}else{Sound.play('call',i);Sound.buzz('tap')}wear(p,i);return place(p)}
 if(by){const i=+by;if(save.own.includes(i)||purse()<SCENES[i][1])return;save.own.push(i);save.paid[i]=SCENES[i][1];save.scene=i;store();Sound.play('best');Sound.buzz('found');lay();if(mode==='menu')$('purse').textContent=purse().toLocaleString();return scenes()}
 if(sc){const i=+sc;Sound.play('tap');Sound.buzz('tap');if(!save.own.includes(i))return buy(i);save.scene=i;store();lay();const y=dlg.scrollTop;scenes();dlg.scrollTop=y;return}
 if(share){Track.agree(!Track.agreed);b.setAttribute('aria-checked',Track.agreed);Sound.play('tap');return}
 if(k){save[k]=!save[k];b.setAttribute('aria-checked',save[k]);Sound.set(save);store();perches();dlg.querySelector('.say').textContent=`Tap a bird to ${PERCH.every(q=>!save[q[0]])?'wake it up':'put it to sleep'}.`;if(k==='sfx'&&save.sfx)Sound.play('call',I(6));else Sound.play('tap');Sound.buzz('tap');return}
 if(f){save.fling=f==='1';for(const q of dlg.querySelectorAll('[data-f]'))q.setAttribute('aria-checked',q.dataset.f===f);store();tip();Sound.play('tap');Sound.buzz('tap');return}
 Sound.play('tap');Sound.buzz('tap');
 if(a==='add'){b.disabled=true;codes.take($('code').value).then(t=>{mergeIn(JSON.parse(t));b.textContent='Progress added'}).catch(x=>{b.textContent=x instanceof SyntaxError?'That code did not work.':x.message;setTimeout(()=>b.textContent='Add progress',2600)}).finally(()=>b.disabled=false);return}
 if(a==='see'){dlg.close();const y=1.6;return finale({x:-2.3,y,r:SZ[WIN-1]},{x:2.3,y,r:SZ[WIN-1]},true)}
 const page={sc:scenes,how,book,prog:progress,priv,set:settings}[a];if(page)return page();
 if(a==='again')return ask('Start over?','This game ends. Your best score and birds are kept.','again2','Start over','Keep playing');
 if(a==='reset')return ask('Erase everything?','This removes your birds, feathers, scenes, best score and the game you’re in.','reset2','Erase it all','Keep my progress');
 const was=over;ended=false;dlg.close();if(a==='home')menu();if(a==='again2'){if(!was){save.best=Math.max(save.best,score);window.Track?.win()}save.run=null;start(true)}
 if(a==='reset2'){codes.forget();cloud.wipe();save={...blank(),music:save.music,sfx:save.sfx,vib:save.vib};store();menu()}};
dlg.addEventListener('close',()=>{if(ended&&over)start(true);t0=performance.now();acc=0});

// ---------- popups are drawers: from the top of the page, drag down to close. A short drag springs back.
{let p=null;const shift=y=>{dlg.style.transform=y?`translateY(${y}px)`:''},settle=f=>{dlg.classList.add('back');setTimeout(()=>{dlg.classList.remove('back');f?.()},calm?0:220)};
dlg.addEventListener('touchstart',e=>{p=e.touches.length===1&&dlg.scrollTop<=0&&!e.target.closest('input')&&!dlg.classList.contains('back')?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:performance.now(),d:0,on:false}:null},{passive:true});
dlg.addEventListener('touchmove',e=>{if(!p)return;const q=e.touches[0],y=q.clientY-p.y;if(!p.on){if(Math.abs(y)<8&&Math.abs(q.clientX-p.x)<8)return;if(y<=0||Math.abs(q.clientX-p.x)>y||dlg.scrollTop>0){p=null;return}p.on=true;p.y=q.clientY;p.t=performance.now()}e.preventDefault();p.d=Math.max(0,q.clientY-p.y);shift(p.d)},{passive:false});
const end=()=>{const q=p;p=null;if(!q?.on)return;const v=q.d/Math.max(1,performance.now()-q.t);if(q.d>Math.min(140,dlg.offsetHeight*.28)||q.d>36&&v>.7){Sound.play('tap');Sound.buzz('tap');settle(()=>{dlg.close();shift(0)});shift(dlg.offsetHeight+20)}else{settle();shift(0)}};
dlg.addEventListener('touchend',end);dlg.addEventListener('touchcancel',()=>{if(p?.on){p=null;settle();shift(0)}else p=null})}

// ---------- input
const at=e=>{aim=(e.clientX-cv.getBoundingClientRect().left-mx)/u};
const spot=e=>{const q=cv.getBoundingClientRect();return[(e.clientX-q.left-mx)/u0,(ay0-(e.clientY-q.top))/u0]};
cv.addEventListener('pointerdown',e=>{Sound.wake();if(cut)return cutSkip();try{cv.setPointerCapture(e.pointerId)}catch(_){}pressed=true;at(e);if(save.fling&&mode==='play'){const[x,y]=spot(e);pull={x0:x,y0:y,x,y}}});
cv.addEventListener('pointermove',e=>{if(pull){[pull.x,pull.y]=spot(e);const p=Math.min(4,Math.hypot(pull.x-pull.x0,pull.y-pull.y0)|0);if(p!==pull.p){pull.p=p;Sound.buzz('tap')}}if(pressed||e.pointerType==='mouse')at(e)});
cv.addEventListener('pointerup',e=>{Sound.wake();if(!pressed)return;pressed=false;at(e);if(save.fling){if(!pull)return;[pull.x,pull.y]=spot(e);const v=shot();pull=null;if(v)drop(v)}else drop()});cv.addEventListener('pointercancel',()=>{pressed=false;pull=null});
addEventListener('keydown',e=>{if(cut){if(e.key===' '||e.key==='Escape'){e.preventDefault();cutSkip()}return}if(mode!=='play'||dlg.open)return;if(e.key==='ArrowLeft')aim=Math.max(-HW,aim-.4);else if(e.key==='ArrowRight')aim=Math.min(HW,aim+.4);else if(e.key===' '&&e.target===document.body)drop();else if(e.key==='Escape')settings();else return;e.preventDefault()});
const press=(i,f)=>$(i).onclick=()=>{Sound.wake();Sound.play('tap');Sound.buzz('tap');document.activeElement?.blur();f()};
const dawn=()=>{if(!document.hidden&&save.day&&save.day.t!==today()){if(mode==='menu'){if(!dlg.open)menu()}else{day();hud()}}};setInterval(dawn,20000);document.addEventListener('visibilitychange',dawn);
press('play',()=>start());$('row').onclick=e=>{const q=e.target.closest('button');if(!q)return;const i=+q.dataset.b;Sound.wake();q.blur();if(seen(i)){Sound.play('call',I(i));Sound.buzz('tap');if(!toasts.length)toast(i,N(i),'Bird '+(i+1)+' of '+WIN,'')}};
press('birds',book);press('td',goals);press('sc',scenes);press('sett',settings);$('nx').onclick=()=>{if(mode!=='play'||dlg.open)return;Sound.wake();[cur,next]=[next,cur];swapped=true;Sound.play('tap');Sound.buzz('tap');hud();$('nx').blur()};press('home',()=>{keep();settings()});
new ResizeObserver(lay).observe($('app'));
// When the graphics card resets, the browser wipes every stored picture. Draw them all again.
function heal(){W.forget();cache={};for(const o of[sh,THUMB])for(const k in o)delete o[k];rowKey='';for(const q of $('row').children)delete q.firstChild.dataset.m;lay.k='';lay();hud()}
cv.addEventListener('contextrestored',()=>{heal();setTimeout(heal,500)});document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});addEventListener('pagehide',keep);
Sound.set(save);menu();requestAnimationFrame(frame);document.fonts?.load('900 20px Londrina').catch(()=>{});
window.FB={get view(){return{kz,u,ay,launch,top:ay-spawnY()*u-size(cur)*u,heap:heap()}},shove,arc,get yell(){return yell},shout,get pops(){return pops.map(p=>p.s)},set cur(k){cur=k},set next(k){next=k},get ready(){return wait<=now&&!cut},get now(){return now},tame,purse,dawn,get cut(){return cut},heap,get launch(){return launch},cutStep,toast,day,bump,earn,get toasts(){return toasts},set safe(v){safe=v},get over(){return over},flight,spawnY,step,drop,start,menu,mk,W:WIN,get birds(){return birds},set birds(v){birds=v},get score(){return score},get base(){return 0},get cur(){return cur},get wire(){return wire},get save(){return save},set aim(v){aim=v},set wait(v){wait=v},size};
}
