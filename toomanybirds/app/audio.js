// All sound is made here in code: a call for every bird, small game sounds, one tune, and vibration.
const Sound=(()=>{
let ac,out,mus,noise,opt={music:true,sfx:true,vib:true},busy=0;
const wake=()=>{try{if(!ac){try{navigator.audioSession.type='auto'}catch(e){}ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.connect(ac.destination);out=ac.createGain();out.gain.value=.9;out.connect(c);mus=ac.createGain();mus.gain.value=0;mus.connect(c);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume();tune()}catch(e){}};
// one voice: pitch path f over t seconds. o: type, gain, at, vib [rate, depth], bp [freq, q], am rate
function v(f,t,o={}){const s=ac.currentTime+(o.at||0),n=ac.createOscillator(),g=ac.createGain();n.type=o.ty||'sine';f=[].concat(f);n.frequency.setValueAtTime(f[0],s);f.slice(1).forEach((x,i)=>n.frequency.exponentialRampToValueAtTime(x,s+t*(i+1)/(f.length-1)));
 const p=o.g||.14;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(p,s+Math.min(.02,t/4));g.gain.setValueAtTime(p,s+t*.6);g.gain.exponentialRampToValueAtTime(.0008,s+t);
 let last=n;if(o.bp){const q=ac.createBiquadFilter();q.type='bandpass';q.frequency.value=o.bp[0];q.Q.value=o.bp[1];n.connect(q);last=q}
 if(o.am){const a=ac.createGain(),l=ac.createOscillator(),d=ac.createGain();a.gain.value=.5;l.frequency.value=o.am;l.type='square';d.gain.value=.5;l.connect(d).connect(a.gain);l.start(s);l.stop(s+t);last.connect(a);last=a}
 if(o.vib){const l=ac.createOscillator(),d=ac.createGain();l.frequency.value=o.vib[0];d.gain.value=o.vib[1];l.connect(d).connect(n.frequency);l.start(s);l.stop(s+t)}
 last.connect(g).connect(out);n.start(s);n.stop(s+t+.02)}
function hiss(t,f,q,g,at=0,to=f){const s=ac.currentTime+at,n=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();n.buffer=noise;n.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,s);b.frequency.exponentialRampToValueAtTime(to,s+t);b.Q.value=q;a.gain.setValueAtTime(g,s);a.gain.exponentialRampToValueAtTime(.0008,s+t);n.connect(b).connect(a).connect(out);n.start(s,Math.random()*.5);n.stop(s+t)}
const chirp=(f,n,gap=.09,to=1.5)=>{for(let i=0;i<n;i++)v([f*(1+i*.05),f*to*(1+i*.05),f*1.1],.075,{at:i*gap,g:.1})};
const quack=(f,n,gap=.16)=>{for(let i=0;i<n;i++)v([f*1.15,f,f*.8],.14,{ty:'sawtooth',bp:[f*4,2.2],g:.5,at:i*gap})};
const coo=(f,n,gap=.24)=>{for(let i=0;i<n;i++)v([f*.9,f*1.12,f*.92],.22,{vib:[22,f*.04],g:.24,at:i*gap})};
const scr=(f,t,g=.13)=>{v([f*.8,f*1.2,f*.7],t,{ty:'sawtooth',bp:[f*2,1.5],g:g*2.4,vib:[32,f*.05]});hiss(t,f*2,2,g*.5)};
const CALL=[()=>v(2600,.22,{am:46,g:.09}),()=>chirp(2100,4,.07,1.25),()=>chirp(1750,2),()=>{v([1500,2100],.1,{g:.1});v([2000,1300],.16,{at:.11,g:.1})},()=>{v([2300,1250],.2,{g:.12});v([2300,1250],.2,{g:.12,at:.22})},()=>scr(1500,.16,.1),
 ()=>v([1900,1500],.3,{am:26,g:.11}),()=>{for(let i=0;i<6;i++)hiss(.03,1500,3,.35,i*.055)},()=>coo(430,2),()=>quack(430,2,.2),()=>{scr(1150,.13,.1);v([900,1400,800],.16,{ty:'sawtooth',bp:[2200,3],g:.3,at:.15})},()=>v([240,300,210,270],.42,{ty:'sawtooth',bp:[700,2],g:.35}),
 ()=>quack(330,2),()=>{scr(1250,.24);scr(1000,.2,.08)},()=>{quack(260,3,.13)},()=>{quack(520,3,.09);v([620,980,520],.24,{ty:'sawtooth',bp:[1700,2],g:.4,at:.28})},()=>coo(330,2,.3),()=>v([300,360,280],.34,{ty:'sawtooth',am:30,bp:[900,2],g:.5}),
 ()=>quack(300,2,.12),()=>{v([300,470],.12,{ty:'sawtooth',bp:[1100,2.500],g:.5});v([470,330],.2,{ty:'sawtooth',bp:[1100,2.500],g:.5,at:.12})},()=>{v([150,120],.3,{ty:'sawtooth',am:18,bp:[500,1.500],g:.6})},()=>{v([2400,1500],.42,{ty:'triangle',vib:[24,120],g:.13})},()=>v([420,560,430],.4,{ty:'triangle',vib:[7,14],g:.22}),
 ()=>{v([620,980,640],.36,{ty:'sawtooth',bp:[1500,2],g:.4})},()=>v([680,430,560,330],.5,{ty:'sawtooth',am:17,bp:[1200,1.700],g:.5}),()=>hiss(.5,900,1.500,.3,0,350),()=>{v([90,120,75],.45,{ty:'triangle',g:.5})},()=>{v([380,250],.2,{ty:'triangle',g:.3});v([300,150],.42,{ty:'triangle',g:.3,at:.22})},
 ()=>{scr(700,.5,.15)},()=>{v([110,180,95],1.1,{ty:'sawtooth',bp:[500,1],g:.4});hiss(1.1,700,1,.25,0,1800)}];
const S={
 drop:()=>v([520,340],.07,{g:.07}),
 land:r=>{v([170/Math.sqrt(r),75/Math.sqrt(r)],.1+r*.04,{ty:'triangle',g:.08+r*.05});if(r>1.3)v([92,70],.22,{ty:'sawtooth',am:24,bp:[260,3],g:.35})},
 // a pop you can feel, then two notes that climb a happy scale with every chain and every good drop in a row
 merge:(k,n,st=0,z=0)=>{const P=[0,2,4,7,9,12,14,16,19,21,24],f=392*Math.pow(2,P[Math.min(10,(n-1)*2+(st>>1))]/12);hiss(.035,2600,1,.3);v([260-z*14,70],.1+z*.012,{g:.2+z*.02});v(f,.16,{ty:'triangle',g:.15});v(f*1.5,.24,{ty:'triangle',g:.13,at:.06});if(n>1)v(f*2,.3,{ty:'sine',g:.1,at:.12});if(z>5)v([110,55],.4,{ty:'triangle',g:.45});setTimeout(()=>{if(ac?.state==='running')CALL[W.ORDER[k]]?.()},70)},
 up:m=>[0,4,7].forEach((q,i)=>v(523*Math.pow(2,(q+m*2-4)/12),.12,{ty:'triangle',at:i*.05,g:.09})),
 goal:()=>[659,784,988,1319].forEach((f,i)=>v(f,.2,{ty:'triangle',at:i*.07,g:.11})),
 best:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>v(f,.2,{ty:'triangle',at:i*.09,g:.12})),
 heart:()=>{v([80,50],.12,{g:.4});v([80,50],.12,{g:.28,at:.16})},
 zoom:()=>{v([180,520],.5,{ty:'triangle',g:.16});[392,494,587,784,988].forEach((f,i)=>v(f,.28,{ty:'triangle',at:.12+i*.08,g:.12}))},
 off:()=>{for(let i=0;i<4;i++)hiss(.06,900,1.500,.12,i*.08)},
 spook:()=>{for(let i=0;i<8;i++)hiss(.07,420+Math.random()*500,1.200,.18,i*.08);[440,392,330].forEach((f,i)=>v([f,f*.97],.16,{ty:'triangle',at:.08+i*.14,g:.12}))},
 found:()=>[523,659,784,1047].forEach((f,i)=>v(f,.24,{ty:'triangle',at:i*.08,g:.12})),
 tap:()=>v([700,900],.05,{ty:'triangle',g:.08}),call:k=>CALL[W.ORDER[k]]?.()};
function cutSound(L){hiss(.7,300,1,.16*L,0,1800);v([330,660],.7,{ty:'triangle',g:.1*L});v([523,1047],.16,{ty:'triangle',at:.75,g:.2*L});
 v([42,60,120],2.05,{ty:'sawtooth',bp:[190,1],g:.5*L,at:.75,vib:[13,9]});v([196,262,392,1175],2.05,{ty:'triangle',g:.13*L,at:.75,vib:[9,12]});let t=.8;while(t<2.75){v([150+t*70,70],.09,{ty:'triangle',g:.22*L,at:t});t+=Math.max(.055,.3-t*.09)}
 v([120,26],1.3,{g:.75*L,at:2.95});v([190,40],.5,{ty:'triangle',g:.4*L,at:2.95});hiss(1.5,1800,.6,.75*L,2.95,160);hiss(1.1,500,1,.4*L,3.05,3200);[262,392,523,659,784].forEach((f,i)=>v(f,1.5,{ty:'triangle',at:3.5+i*.035,g:.085*L}))}
// music: a lazy walk in G for tuba, uke and a whistling bird who often forgets to come in
const N=m=>440*Math.pow(2,(m-69)/12),BPM=104,E8=30/BPM,CH=[[43,[67,71,74]],[40,[67,71,76]],[36,[67,72,76]],[38,[66,69,74]],[43,[67,71,74]],[47,[66,69,75]],[36,[67,72,76]],[38,[66,72,74]]];
const TUNE=['79 . 78 79 . . 74 .','. . 71 . 74 . . .','76 . 76 74 . 72 . .','74 . . . . . . .','79 . 78 79 . . 83 .','. . 81 . 78 . . .','76 . 79 . 76 . 72 .','74 . . 78 79 . . .'].join(' ').split(' ').map(x=>+x||0);
let pl={},beat=0,nextT=0,tm=0;
const pluck=m=>pl[m]??=(()=>{const f=N(m),L=Math.round(ac.sampleRate/f),b=ac.createBuffer(1,ac.sampleRate*.7|0,ac.sampleRate),d=b.getChannelData(0),q=Array.from({length:L},()=>Math.random()*2-1);for(let k=0;k<2;k++)for(let i=0;i<L;i++)q[i]=(q[i]+q[(i+1)%L])/2;for(let i=0;i<d.length;i++){const j=i%L;d[i]=q[j];q[j]=(q[j]+q[(j+1)%L])*.4965}return b})();
const pn=(m,t,g)=>{const s=ac.createBufferSource(),a=ac.createGain();s.buffer=pluck(m);a.gain.value=g;s.connect(a).connect(mus);s.start(t)};
const mn=(f,t,d,g,ty,vb)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.setValueAtTime(vb?f*.96:f,t);if(vb)o.frequency.exponentialRampToValueAtTime(f,t+.05);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.025);a.gain.exponentialRampToValueAtTime(.0008,t+d);if(vb){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=5.500;q.gain.value=f*.008;l.connect(q).connect(o.frequency);l.start(t);l.stop(t+d)}o.connect(a).connect(mus);o.start(t);o.stop(t+d+.02)};
function sched(){if(ac.state!=='running')return;if(nextT<ac.currentTime)nextT=ac.currentTime+.06;while(nextT<ac.currentTime+.4){const i=beat%8,bar=(beat>>3)%8,part=(beat>>6)%4,[b,c]=CH[bar],t=nextT+(i%2?E8*.22:0);
 if(i===0)mn(N(b),t,E8*1.700,.3,'triangle');if(i===4)mn(N(b+(bar%2?-5:7)),t,E8*1.500,.24,'triangle');
 if(i%4===2)c.forEach((m,k)=>pn(m,t+k*.014,.2));if(i===7&&bar%2)pn(c[1],t,.16);
 const m=TUNE[bar*8+i];if(m&&(part===0||part===2)){let n=1;while(n<5&&!TUNE[(bar*8+i+n)%64])n++;mn(N(m+(part===2&&bar>3?12:0)),t,E8*Math.min(n,3)*.95,.085,'sine',1)}
 if(part===3&&i%2===0)pn(c[(i/2+bar)%3]+12,t,.13);
 beat++;nextT+=E8}}
function tune(){if(!ac||!mus)return;const on=opt.music&&!document.hidden;mus.gain.cancelScheduledValues(ac.currentTime);mus.gain.setTargetAtTime(on?.5:0,ac.currentTime,on?.4:.05);if(on&&!tm){nextT=0;tm=setInterval(sched,110)}else if(!on&&tm){clearInterval(tm);tm=0}}
// iOS can leave the sound dead after a trip out of the app, even though it says it is running. Only closing it and starting
// again brings it back, so that happens every time the player returns, and on a tap if the sound's clock has stopped.
let fresh=false,seenT=-1,seenAt=0;
const renew=()=>{if(!ac||fresh)return;fresh=true;const old=ac;if(tm){clearInterval(tm);tm=0}try{talk?.stop()}catch(e){}talk=null;if(words&&words.filter(Boolean).length<VOICE.length)words=null;ac=out=mus=null;const go=()=>{fresh=false;if(!document.hidden)api.wake()};Promise.race([Promise.resolve().then(()=>old.close()),new Promise(f=>setTimeout(f,400))]).catch(()=>{}).then(go)};
const stuck=()=>{const t=performance.now(),dead=ac&&ac.state==='running'&&seenAt&&t-seenAt>400&&ac.currentTime===seenT;if(ac&&(t-seenAt>400||!seenAt)){seenT=ac.currentTime;seenAt=t}if(dead){seenAt=0;renew()}return dead};
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){tune();ac.suspend?.()}else renew()});
addEventListener('appactive',()=>{if(!document.hidden)renew()}); // sent by the iPhone app, also after Control Center or a call
// The phone app's haptics when there is one, otherwise the browser's vibration (Android only).
const BZ={land:6,big:14,merge:12,mid:20,huge:34,fly:[20,50,20,50,60],tap:5,tick:9,boom:[70,30,160],found:[12,50,18]};
// The announcer: four recorded shouts (voice.js), one at a time, with the music dipping under them.
let words=null,talk=null;const loadWords=()=>{if(words||!window.VOICE)return;words=[];VOICE.forEach((b,i)=>{const s=atob(b),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);ac.decodeAudioData(a.buffer,q=>words[i]=q,()=>{})})};
const api={wake(){if(fresh||stuck())return;wake();if(ac)try{loadWords()}catch(e){}},renew,get ctx(){return ac},get said(){return talk?.i},get words(){return words?.filter(Boolean).length|0},
 say(i){if(!opt.sfx||ac?.state!=='running'||!words?.[i])return;try{talk?.stop()}catch(e){}const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=words[i];g.gain.value=.95;s.connect(g).connect(out);s.start();talk=s;talk.i=i;if(opt.music){mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(.2,t,.03);mus.gain.setTargetAtTime(.5,t+s.buffer.duration,.25)}},
 set(o){opt=o;tune()},get ready(){return ac?.state==='running'},
 play(n,...a){if(!opt.sfx||ac?.state!=='running')return;const t=performance.now();if(n==='land'){if(t-busy<45)return;busy=t}try{S[n](...a)}catch(e){}},
 // the whole final merge in one go; returns a way to cut it short
 finale(soft){const M=mus&&ac?.state==='running';if(M)mus.gain.setTargetAtTime(0,ac.currentTime,.12);let g=null;if(opt.sfx&&ac?.state==='running'){const o=out;g=ac.createGain();g.gain.value=1;g.connect(o);out=g;try{cutSound(soft?.5:.75)}catch(e){}out=o}
  return()=>{if(g){g.gain.setTargetAtTime(0,ac.currentTime,.04);g=null}if(M)tune()}},
 buzz(k){if(!opt.vib)return;try{const p=BZ[k];if(Native.on){if(k==='fly'||k==='found'||k==='boom')Native.call('Haptics','notification',{type:'SUCCESS'});else Native.call('Haptics','impact',{style:k==='huge'?'HEAVY':k==='mid'||k==='big'?'MEDIUM':'LIGHT'})}else navigator.vibrate?.(p)}catch(e){}},
 // for tests: render the calls or the tune offline
 async render(secs,what){const o=[ac,out,mus,noise,pl];ac=new OfflineAudioContext(1,44100*secs,44100);out=ac.createGain();mus=ac.createGain();mus.gain.value=.5;out.connect(ac.destination);mus.connect(ac.destination);noise=ac.createBuffer(1,44100,44100);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;pl={};
  if(what==='tune'){const real=ac;beat=0;nextT=.05;ac=new Proxy(real,{get:(t,k)=>k==='state'?'running':k==='currentTime'?secs-.5:typeof t[k]==='function'?t[k].bind(t):t[k]});nextT=secs-.44;const E=nextT;let q=.05;beat=0;nextT=q;const lim=secs-.5;ac=new Proxy(real,{get:(t,k)=>k==='state'?'running':k==='currentTime'?Math.min(nextT,lim):typeof t[k]==='function'?t[k].bind(t):t[k]});while(nextT<lim)sched();ac=real}else if(what==='final')cutSound(1);else S.call(what);const b=await ac.startRendering();[ac,out,mus,noise,pl]=o;return Array.from(b.getChannelData(0))}};
return api;
})();
