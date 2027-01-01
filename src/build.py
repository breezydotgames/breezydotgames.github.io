import os,html
R='/home/claude/breezydotgames.github.io/'
S='Coming soon to iPhone and iPad'
T='Six free games from Breezydot you can play right here: Dots and Boxes, Minesweeper, Too Many Birds, Almost Across, Lights Apart and Quiet After Ten. Nothing to install, no ads and no account.'
G=[
 dict(id='dots',d='dotsandboxes',n='Dots and Boxes',ph=('play','home'),root=1,ink='#2B2130',sky='#C4DCCB',
  one='The pen and paper classic. Draw a line, close a box, go again.',
  lead='The pen and paper classic. Draw one line at a time. Close a box and you win it, then go again.',
  alt='A tilted board of dots and boxes on a small grassy island, in the morning',
  a=('A game in progress, with blue ahead of red by 6 boxes to 4','The home screen, with a tilted board above the Play button'),
  f=[('Play the computer','Four levels, from a gentle start to one that plans ahead.'),('Pass one phone around','Two to four players on the same device.'),('Solve puzzles','120 to work through, and a new one every day.'),('Play anywhere','It works without a connection.')],support=1),
 dict(id='mines',d='minesweeper',n='Minesweeper',ph=('img/mines-play','img/mines-home'),ink='#2B2130',sky='#A2D3D3',
  one='The one you remember, on boards that never make you guess.',
  lead='The one you remember, with one thing fixed. Every board can be solved without guessing.',
  alt='A Minesweeper board with a red flag on a sandy island at midday',
  a=('A board opened from the middle, with numbers around the edge','The home screen, with a tilted board playing itself'),
  f=[('Never a coin flip','The game checks every board can be solved by thinking before you see it.'),('Hints that explain','A hint shows you why a square is safe, so you spot it yourself next time.'),('Five sizes, or your own','From a quick 9 by 9 to boards you set up yourself.'),('A daily board','One new board every day.')]),
 dict(id='birds',d='toomanybirds',n='Too Many Birds',ph=('img/birds-play','img/birds-home'),ink='#2B2130',sky='#C9DDC0',
  one='Two of the same bird make a bigger bird. The wire is not getting any bigger.',
  lead='Throw birds onto a wire. Two of the same bird make a bigger bird. The wire bends, everyone slides, and nobody apologizes. One bird falls off and it is over.',
  alt='Four round birds sitting on a sagging wire between two poles, on a grassy island in the afternoon',
  a=('A crowded wire, with a robin about to be thrown','The home screen, with four birds sharing a wire'),
  f=[('Endless','No levels and no tutorial. Just your best score.'),('Twelve birds, one line','From a hummingbird up to a pterodactyl, with eighteen more to swap in.'),('Heavy birds bend the wire','Everyone slides toward them. You can use that.'),('Three goals a day','New ones every morning.')]),
 dict(id='span',d='almostacross',n='Almost Across',ph=('img/span-play','img/span-home'),ink='#2B2130',sky='#E3D2A4',
  one='Papo has a towel. Titi Carmen is across the river. Build a bridge.',
  lead='Papo is a beaver with a truck and a towel. Titi Carmen needs the towel. There is a river. Build bridges that hold, and try not to overspend.',
  alt='Papo the beaver driving his truck onto a small steel bridge in the late afternoon',
  a=('Papo’s truck crossing a steel bridge','The home screen, with Papo on one bank and Titi Carmen on the other'),
  f=[('113 crossings','They start with a single plank and end with the Big Order.'),('Six materials','Road, timber, rope, steel, concrete and balloons. Each one breaks in its own way.'),('Watch it hold, or not','Every piece carries real load, so you can see which one gave up.'),('Endless','Three lives and a new river each time.')]),
 dict(id='lights',d='lightsapart',n='Lights Apart',ph=('img/lights-play','img/lights-home'),ink='#F6EDDA',sky='#74456F',
  one='Light every island. Keep the lighthouses apart.',
  lead='Build one lighthouse on every island, and one in every row and column. No two can touch.',
  alt='Red and white lighthouses on small coloured islands at dusk',
  a=('A board of coloured islands with five lighthouses built','The home screen, with lighthouses on a tilted board'),
  f=[('Three rules','They sit above the board as pictures, so there is nothing to memorise.'),('Levels that keep coming','Each one is a little further out to sea.'),('A daily puzzle','Solve it on the day to keep your streak.'),('Lighthouses to collect','New towers to build with as you go.')]),
 dict(id='quiet',d='quietafterten',n='Quiet After Ten',ph=('img/qat-play','img/qat-home'),ink='#F6EDDA',sky='#35495D',
  one='You run the night desk. The bear snores. The rabbit is a light sleeper.',
  lead='You run the night desk of a hotel full of animals. The bear snores. The rabbit wakes at anything. Give everyone a room, turn out the lights and see who makes it to morning.',
  alt='A small hotel on an island at night, with its windows lit',
  a=('A night at The Grand, with animals in their beds','The title screen, with the guests looking over the front desk'),
  f=[('400 nights in eight hotels','Every night has exactly one answer.'),('20 animals','Each one makes its own kind of trouble.'),('A new guest list each night','One puzzle for everyone, once a day.'),('The Long Night','Keep going until three guests complain.')]),
]
SKIP=set()  # ids listed here are left off the site
G=[g for g in G if g['id'] not in SKIP]
e=html.escape
def head(t,desc,up='',og='img/share.jpg',extra=''):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(t)}</title><meta name="description" content="{e(desc)}"><meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="https://breezydotgames.github.io/{og}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="{up}icon.svg"><link rel="apple-touch-icon" href="{up}icon-180.png"><link rel="preload" href="{up}familjen.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{up}site.css">{extra}</head>'''
def join(up,page,line):
    return f'''<section class="signup" data-join="{e(page)}"><div><h2>{line}</h2><p>Leave your email and we will write when the app comes out. Nothing else.</p></div>
<form class="join" novalidate><label for="em">Email address</label><div class="ask"><input id="em" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" maxlength="200" required><button type="submit">Tell me</button></div><input class="trap" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="fine">Under 16? Ask a parent first. <a href="{up}privacy.html">How we use your email</a></p><p role="status"></p></form></section>
<script type="module" src="{up}waitlist.js"></script>
'''
panels=''.join(f'''<a class="panel" href="{g['d']}/play/" data-w="{g['id']}" style="--ink:{g['ink']};--sky:{g['sky']};view-transition-name:w-{g['id']}"><img src="img/world-{g['id']}.webp" width="1600" height="1000" alt="{e(g['alt'])}"><span class="say"><h2>{g['n']}</h2><span class="one">{e(g['one'])}</span><span class="go">Play</span></span></a>
''' for g in G)
priv=''.join(f'<li><a href="{g["d"]}/privacy.html">{g["n"]}</a></li>' for g in G)
open(R+'index.html','w').write(head('Breezydot: free games to play in your browser',T)+f'''<body class="home">
<header class="bar"><a class="logo" href="./"><img src="logo.svg" width="176" height="38" alt="Breezydot"></a><h1>Six free games. Pick one and play.</h1></header>
<main class="show"><canvas aria-hidden="true"></canvas>
{panels}</main>
{join('','Home page','Want them on your phone?')}<footer class="foot"><div><h2>Privacy policies</h2><ul>{priv}<li><a href="privacy.html">Website and waitlist</a></li></ul></div><div><h2>Say hello</h2><p><a href="mailto:breezydotgames@gmail.com">breezydotgames@gmail.com</a></p></div></footer>
<script type="module">
const show=document.querySelector('.show'),P=[...show.querySelectorAll('.panel')],touch=matchMedia('(max-width:860px), (hover:none)');
await document.fonts?.load?.('700 20px Familjen');
const {{start}}=await import('./worlds.js'),w=start(show.querySelector('canvas'),P.map(el=>({{el,id:el.dataset.w}})));
if(w){{show.classList.add('live');
 P.forEach((p,i)=>{{for(const[a,on]of[['pointerenter',1],['focus',1],['pointerleave',0],['blur',0]])p.addEventListener(a,()=>{{if(!touch.matches&&(on||!p.matches(':hover')))w.play(i,on)}})}});
 P.forEach(p=>p.addEventListener('click',()=>p.classList.add('go')));addEventListener('pageshow',()=>P.forEach(p=>p.classList.remove('go')));
 // on a phone, the world in the middle of the screen is the one that plays
 const io=new IntersectionObserver(L=>L.forEach(e=>{{if(touch.matches)w.play(P.indexOf(e.target),e.isIntersecting)}}),{{rootMargin:'-38% 0px -38% 0px'}});P.forEach(p=>io.observe(p));}}
</script>
</body></html>
''')
# Almost Across used to be called Spanworks. Old links still arrive in the right place.
os.makedirs(R+'spanworks',exist_ok=True)
for f,to in (('index.html','../almostacross/'),('privacy.html','../almostacross/privacy.html')):
    open(R+'spanworks/'+f,'w').write(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Almost Across</title><meta http-equiv="refresh" content="0;url={to}"><link rel="canonical" href="https://breezydotgames.github.io/{to[3:]}"></head><body><p>This game is now called <a href="{to}">Almost Across</a>.</p></body></html>')
for i,g in enumerate(G):
    nx=G[(i+1)%len(G)]; im=lambda k:f'../{g["ph"][k]}.webp'
    facts=''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a,b in g['f'])
    sup='<a href="support.html">Support</a>' if g.get('support') else '<a href="mailto:breezydotgames@gmail.com?subject='+g['n'].replace(' ','%20')+'">Support</a>'
    os.makedirs(R+g['d'],exist_ok=True)
    open(R+g['d']+'/index.html','w').write(head(f"{g['n']} by Breezydot",g['lead'],'../',f"img/world-{g['id']}.webp")+f'''<body class="page" style="--ink:{g['ink']};--sky:{g['sky']}">
<main>
<section class="hero" style="view-transition-name:w-{g['id']}"><img class="still" src="../img/world-{g['id']}.webp" width="1600" height="1000" alt="{e(g['alt'])}"><canvas aria-hidden="true"></canvas>
<a class="back" href="../">All games</a>
<div class="title"><h1>{g['n']}</h1><p>{e(g['lead'])}</p><a class="go" href="play/">Play now</a><p class="soon">{S}</p></div></section>
<section class="about"><div class="wrap"><div class="phones"><img src="{im(0)}" width="640" height="1284" alt="{e(g['a'][0])}"><img src="{im(1)}" width="640" height="1284" alt="{e(g['a'][1])}"></div><dl>{facts}</dl></div></section>
<a class="next" href="../{nx['d']}/" style="--ink:{nx['ink']};--sky:{nx['sky']}"><img src="../img/world-{nx['id']}.webp" width="1600" height="1000" alt="" loading="lazy"><span>Next game<b>{nx['n']}</b></span></a>
</main>
{join('../',g['n'],'Want it on your phone?')}<footer class="foot line"><a class="logo" href="../"><img src="../logo.svg" width="176" height="38" alt="Breezydot, all games"></a><nav aria-label="{g['n']}"><a href="privacy.html">Privacy policy</a>{sup}<a href="mailto:breezydotgames@gmail.com">breezydotgames@gmail.com</a></nav></footer>
<script type="module">
const el=document.querySelector('.hero');await document.fonts?.load?.('700 20px Familjen');
const {{start}}=await import('../worlds.js'),w=start(el.querySelector('canvas'),[{{el,id:'{g['id']}',shift:.23,low:{dict(quiet='3.35',birds='3.6').get(g['id'],'3.05')}}}]);
if(w){{el.classList.add('live');let on={'0' if g['id']=='quiet' else '1'};setTimeout(()=>w.play(0,on),500);el.addEventListener('click',e=>{{if(!e.target.closest('a'))w.play(0,on=on?0:1)}});{"el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')w.play(0,on=1)});el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')w.play(0,on=0)});" if g['id']=='quiet' else ''}}}
</script>
</body></html>
''')
# the page each game is played on: a slim bar, the game, and the other games underneath on a big screen
for g in G:
    o=G[G.index(g)+1:]+G[:G.index(g)]
    more=''.join(f'<a href="../../{x["d"]}/play/" style="--ink:{x["ink"]};--sky:{x["sky"]}"><img src="../../img/world-{x["id"]}.webp" width="1600" height="1000" alt="" loading="lazy"><b>{x["n"]}</b></a>' for x in o)
    os.makedirs(R+g['d']+'/play',exist_ok=True)
    open(R+g['d']+'/play/index.html','w').write(head(f"Play {g['n']} free, by Breezydot",g['lead'],'../../',f"img/world-{g['id']}.webp")+f'''<body class="play">
<header><a class="logo" href="../../"><img src="../../logo.svg" width="176" height="38" alt="Breezydot, all games"></a><h1>{g['n']}</h1><nav><a href="../">About</a><a class="all" href="../../">All games</a><button type="button" id="full" hidden>Full screen</button></nav></header>
<main><iframe src="../app/" title="{g['n']}" allow="fullscreen; autoplay; vibrate; web-share; clipboard-write"></iframe></main>
<section class="more"><h2>More games</h2><div>{more}</div></section>
<script>
const f=document.querySelector('iframe'),b=document.getElementById('full');f.addEventListener('load',()=>f.contentWindow.focus());
if(document.fullscreenEnabled&&matchMedia('(min-width:861px)').matches){{b.hidden=false;b.onclick=()=>f.requestFullscreen().then(()=>f.contentWindow.focus()).catch(()=>{{}})}}
</script>
</body></html>
''')
css=open(R+'site.css').read(); k=css.index('.game{') if '.game{' in css else css.index('/* showcase */')
open(R+'site.css','w').write(css[:k]+'''/* showcase */
@view-transition{navigation:auto}
::view-transition-group(*){animation-duration:.45s;animation-timing-function:cubic-bezier(.3,.8,.3,1)}
.home{display:flex;flex-direction:column}
.bar{width:100%;max-width:none;padding:22px 32px;display:flex;align-items:center;justify-content:space-between;gap:12px 32px;flex-wrap:wrap}
.bar h1{font-size:20px;line-height:1.3;font-weight:500;margin:0}
.show{position:relative;display:flex;height:calc(100vh - 84px);height:calc(100svh - 84px);min-height:560px;overflow:hidden;isolation:isolate}
.show canvas,.hero canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0}
.live>canvas{opacity:1}
/* the live picture sits behind the panels; the still comes back for the change of page */
.show.live .panel:not(.go){background:none}.show.live .panel:not(.go)>img{visibility:hidden}
.panel{position:relative;flex:1 1 0;min-width:0;overflow:hidden;color:var(--ink);background:var(--sky);text-decoration:none;transition:flex-grow .6s cubic-bezier(.3,.8,.3,1)}
.panel>img,.hero .still,.next>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.say{position:absolute;z-index:2;left:22px;top:32px;width:320px;max-width:calc(100% - 44px)}
.say h2{text-wrap:balance;font-size:clamp(24px,2.2vw,42px);line-height:.98;letter-spacing:-.04em;margin:0 0 14px;max-width:5.6em}
.one{display:block;font-size:19px;line-height:1.4;font-weight:500;width:290px}
@media(min-width:861px) and (hover:hover){
 .one{opacity:0;transition:opacity .2s}
 .panel:hover,.panel:focus-visible{flex-grow:2.5}
 .panel:hover .one,.panel:focus-visible .one{opacity:1;transition:opacity .3s .22s}
 .show:has(.panel:hover) .panel:focus-visible:not(:hover){flex-grow:1}
}
.panel:focus-visible{outline:4px solid var(--ink);outline-offset:-8px}
.foot{max-width:none;padding:48px 32px 56px;display:flex;flex-wrap:wrap;gap:32px 96px}
.foot h2{font-size:19px;margin:0 0 6px}.foot p{margin:0}.foot ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:0 28px}.foot li a,.foot p a,.foot nav a{display:inline-block;padding:8px 0}
.foot.line{align-items:center;justify-content:space-between}.foot nav{display:flex;flex-wrap:wrap;gap:0 28px}
.hero{position:relative;height:88vh;height:88svh;min-height:600px;overflow:hidden;isolation:isolate;color:var(--ink);background:var(--sky)}
.back{position:absolute;z-index:3;left:32px;top:24px;padding:10px 0;font-weight:500}
.title{position:absolute;z-index:2;left:max(32px,calc(50vw - 640px));top:43%;width:min(43vw,620px);color:#fbf6ea}
.hero:after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,rgba(18,38,50,.62),rgba(18,38,50,.34) 34%,transparent 56%);clip-path:inset(39% 0 0 0)}
.title h1{font-size:clamp(52px,7vw,108px);line-height:.9;letter-spacing:-.05em;margin:0 0 26px;text-wrap:balance}
.title p{font-size:21px;line-height:1.45;margin:0 0 14px;max-width:24em;font-weight:500;text-wrap:pretty}.title .soon{font-weight:700;margin:0}
.about{position:relative;z-index:2;margin-top:-46px;padding:112px 32px 104px;background:#f4eee2;clip-path:polygon(0 38px,14% 8px,31% 44px,52% 14px,68% 46px,86% 4px,100% 34px,100% 100%,0 100%)}
.wrap{max-width:1160px;margin:auto;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:88px;align-items:center}
.phones{display:flex;gap:24px}.phones img{width:calc(50% - 12px);height:auto;align-self:flex-start}.phones img+img{margin-top:64px}
.about dl{margin:0;display:grid;gap:30px}.about dt{font-size:27px;line-height:1.15;letter-spacing:-.025em;font-weight:700}.about dd{margin:6px 0 0;max-width:24em}
.next{position:relative;display:block;height:300px;overflow:hidden;color:var(--ink);background:var(--sky);text-decoration:none}
.next>img{object-position:50% 34%}
.next span{position:absolute;left:32px;top:28px;font-size:19px;font-weight:500}.next b{display:block;font-size:clamp(36px,5vw,68px);line-height:1;letter-spacing:-.045em;margin-top:6px}
.next:hover b,.next:focus-visible b{text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:8px}
.next:focus-visible{outline:4px solid var(--ink);outline-offset:-8px}
@media(max-width:860px){
 .bar{padding:20px}.bar h1{font-size:18px}
 .show{display:block;height:auto}.panel{display:block;height:78vh;height:78svh;min-height:460px;max-height:680px}
 .say{left:20px;top:26px}.say h2{font-size:46px}.one{width:min(300px,78vw)}
 .foot,.foot.line{padding:36px 20px 48px}
 .hero{height:auto;min-height:0;aspect-ratio:auto;padding:84px 20px 0;display:flow-root;height:max(100svh,760px)}
 .back{left:20px;top:18px}.title{position:relative;left:0;top:0;width:auto;color:var(--ink)}.hero:after{content:none}.title h1{font-size:clamp(48px,15vw,72px);margin-bottom:18px}.title p{font-size:19px;margin-bottom:12px}
 .about{padding:88px 20px 72px}.wrap{grid-template-columns:minmax(0,1fr);gap:56px}.phones{gap:14px}.phones img{width:calc(50% - 7px)}.phones img+img{margin-top:36px}
 .next{height:240px}.next>img{object-position:26% 34%}.next span{left:20px;top:18px}
}
.signup{background:#17130f;color:#f4eee2;padding:64px 32px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px 64px;align-items:center}
.signup h2{font-size:clamp(32px,3.6vw,52px);line-height:1;letter-spacing:-.045em;margin:0 0 12px;text-wrap:balance}.signup p{margin:0;max-width:28em}
.join label{display:block;font-weight:700;margin:0 0 6px}.ask{display:flex;gap:8px}.ask input{flex:1;min-width:0;font:500 18px/1.2 Familjen,system-ui,sans-serif;color:#17130f;background:#fffdf7;border:2px solid #17130f;border-radius:0;padding:14px;min-height:54px}
.ask button{font:700 18px/1 Familjen,system-ui,sans-serif;color:#17130f;background:#E8A62E;border:0;border-radius:0;padding:0 24px;min-height:54px;cursor:pointer}.ask button:disabled{opacity:.6}
.ask input:focus-visible,.ask button:focus-visible,.pop .no:focus-visible{outline:3px solid #CF5B45;outline-offset:2px}
.join .fine{font-size:15px;margin:10px 0 0}.join [role=status]{font-weight:700;min-height:1.55em;margin:8px 0 0}.trap{position:absolute;left:-9999px;width:1px;height:1px}.join.sent>:not([role=status]){display:none}
.pop{border:0;margin:auto 0 0;width:100%;max-width:none;padding:34px 20px max(20px,env(safe-area-inset-bottom));background:#f4eee2;color:#17130f;clip-path:polygon(0 14px,31% 3px,67% 12px,100% 0,100% 100%,0 100%)}.pop::backdrop{background:rgba(23,19,15,.6)}
.pop h2{font-size:34px;line-height:1;letter-spacing:-.04em;margin:0 0 8px}.pop>p{margin:0 0 16px}.pop .no{display:block;width:100%;min-height:48px;font:700 18px/1 Familjen,system-ui,sans-serif;background:none;border:0;color:inherit;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
@media(max-width:860px){.signup{grid-template-columns:minmax(0,1fr);padding:48px 20px}}
/* playing */
.go{display:inline-block;background:var(--ink,#17130f);color:var(--sky,#f4eee2);font-weight:700;font-size:19px;line-height:1;padding:15px 24px;text-decoration:none;margin-top:18px}
@media(min-width:861px) and (hover:hover){.panel .say{display:flex;flex-direction:column;align-items:flex-start}.panel .say h2{min-height:1.96em}.panel .go{order:1;margin:0 0 18px}.panel .one{order:2}}
.title .go{background:#E8A62E;color:#17130f;font-size:24px;padding:20px 36px;margin:10px 0 22px}.title .go:hover{background:#f4bb4c}
.play{height:100vh;height:100dvh;background:#17130f;color:#f4eee2;display:flex;flex-direction:column}
.play header{flex:none;width:100%;max-width:none;margin:0;padding:0 24px;height:60px;display:flex;align-items:center;gap:24px}.play .logo img{width:128px;filter:brightness(0) invert(.95)}
.play h1{font-size:19px;font-weight:500;margin:0;white-space:nowrap}.play nav{margin-left:auto;display:flex;align-items:center;gap:22px;white-space:nowrap}.play nav a{padding:12px 0}
.play button{font:700 17px/1 Familjen,system-ui,sans-serif;background:#E8A62E;color:#17130f;border:0;padding:12px 18px;cursor:pointer}.play :is(a,button):focus-visible{outline:3px solid #E8A62E;outline-offset:3px}
.play main{flex:1 0 auto;height:calc(100dvh - 60px)}.play iframe{display:block;width:100%;height:100%;border:0;background:#f4eee2}
.more{padding:36px 24px 48px}.more h2{font-size:27px;letter-spacing:-.025em;margin:0 0 16px}.more div{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.more a{position:relative;display:block;aspect-ratio:8/5;overflow:hidden;background:var(--sky);color:var(--ink);text-decoration:none}.more img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.more b{position:absolute;left:14px;top:11px;font-size:20px;line-height:1.05;letter-spacing:-.02em}.more a:hover b{text-decoration:underline;text-decoration-thickness:2px}
@media(min-width:861px){.play main{height:calc(100dvh - 130px)}.play{display:block}}
@media(max-width:860px){.play{overflow:hidden;position:fixed;inset:0}.title .soon{display:none}.play header{height:48px;padding:0 14px;gap:14px}.play .logo,.play nav a:not(.all),.more{display:none}.play main{flex:1;height:auto;min-height:0}.play nav a{padding:10px 0;font-weight:700}}
@media(prefers-reduced-motion:reduce){.panel,.one{transition:none!important}@view-transition{navigation:none}}
''')
