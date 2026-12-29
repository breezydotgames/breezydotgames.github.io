// The birds from Too Many Birds, copied from the game. Only the ones on the wire.
window.W ||= {};
W.birdPal = {slate:'#5D6B7C',teal:'#4C8C86',plum:'#4A3A48',oat:'#C2A37E',lilac:'#8F78A8',violet:'#6C5784',lemon:'#EBCB52',ember:'#D9793F',jay:'#4F7FB5'};
{
const {ball,box,lathe,put,o}=W,Q=Math.PI/2;
const eyes=(e,x=.3,y=.3,z=.86,s=1)=>o(30,...[-1,1].map(d=>{const k=(d<0?.82:1)*s;return put(box('second',.17*k,.27*k*e,.05),[d*x,y,z])}));
const beak=(c,y=.1,z=.8,w=.17,l=.34,h=.75,r=.15,t=0)=>o(31,put(lathe(c,[[0,w],[l,w*.12]],4),[0,y,z],[Q+r,t,0],[1,1,h]));
const body=(c,lv=1)=>o(4,put(ball(c,[.98,.98,.9],lv,.03),[0,0,0],[0,.3,0]));
const belly=(c,y=-.32,w=.62,h=.55)=>o(9,put(ball(c,[w,h,.25],1,.03),[0,y,.68]));
const wings=(c,w=.26,h=.56)=>o(8,...[-1,1].map(d=>put(ball(c,[w,h,.5],0,.04),[d*.86,-.14,.12],[0,0,d*.2])));
const feet=(c='coral')=>o(2,...[-1,1].map(d=>put(box(c,.26,.16,.34),[d*.3,-.95,.2])));
const cap=(c,y=.62,w=.7,h=.36)=>o(10,put(ball(c,[w,h,.66],1,.03),[0,y,.12]));
const band=(c,y,w,h=.13)=>o(12,put(lathe(c,[[0,w],[h,w*.97]],9),[0,y,0],[0,0,0],[1,1,.93]));
const ruff=(c,y=.3)=>o(12,put(lathe(c,[[0,.42],[.2,.3]],7),[0,y,.6]));
const neck=(c,w=.22)=>o(13,put(lathe(c,[[0,w],[.8,w*.8]],6),[0,.35,.7])),head=(c,w=.38)=>o(14,put(ball(c,[w,w*.88,w*.9],0,.03),[0,1.16,.74],[0,.3,0]));
const crest=(c,h=.7,x=.05,t=-.22,w=.4)=>o(3,put(lathe(c,[[0,w],[h,.02]],4),[x,.78,-.05],[0,.4,t]));
const fan=(a,b,tip,n=9,L=1.25,st=.33)=>[...o(0,...Array.from({length:n},(_,i)=>{const q=(i-(n-1)/2)*st;return put(box(i%2?a:b,.38,L,.08),[Math.sin(q)*L*.53,Math.cos(q)*L*.53,-.4],[0,0,-q])})),...o(1,...Array.from({length:n},(_,i)=>{const q=(i-(n-1)/2)*st;return put(tip==='eye'?ball('accent',[.15,.17,.08],0,.02):box(tip,.39,.12,.09),[Math.sin(q)*L*.985,Math.cos(q)*L*.985,-.34],[0,0,-q])}))];
const patch=(c,w,h,y,z=.76)=>o(12,put(ball(c,[w,h,.2],1,.02),[0,y,z]));
// Every bird. Their order in play is set by FLOCKS and ORDER below.
W.BIRDS = Object.fromEntries([
 ['Canary',e=>[...feet('robe'),...body('lemon'),...belly('cream',-.45,.55,.42),...wings('accent'),...eyes(e,.3,.26),...beak('coral',.06,.88,.14,.26)]],
 ['Sparrow',e=>[...feet(),...body('main'),...belly('tan',-.2,.7,.68),...wings('furd'),...cap('furd',.66,.74,.34),...eyes(e,.3,.2),...beak('accent',.0,.88)]],
 ['Robin',e=>[...feet('furd'),...body('slate'),...belly('ember',-.3,.74,.64),...wings('plum'),...eyes(e,.34,.4),...beak('accent',.2,.9,.14,.3)]],
 ['Blue jay',e=>[...feet('second'),...crest('jay',.72,-.1,.3),...body('jay'),...belly('cream',-.3,.72,.62),...wings('jay'),...eyes(e,.32,.4),...beak('second',.18,.86,.13,.36)]],
 ['Pigeon',e=>[...feet(),...body('metal'),...wings('slate'),...cap('slate',.5,.84,.5),...band('teal',.0,1.0,.16),...band('robe',-.16,1.0,.16),...eyes(e,.32,.42),...o(32,put(box('cream',.2,.1,.1),[0,.27,1])),...beak('second',.18,.86,.12,.3)]],
 ['Duck',e=>[...feet('accent'),...body('oat'),...wings('dirt'),...o(10,put(ball('leaf',[.86,.62,.8],1,.03),[0,.42,.1])),...band('cream',-.16,.99,.14),...eyes(e,.33,.46),...o(31,put(box('accent',.62,.13,.4),[0,.14,1.02],[.15,0,0]),put(box('accent',.5,.09,.34),[0,.03,.98],[.15,0,0]))]],
]);
}
