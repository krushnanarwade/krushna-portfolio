const $=id=>document.getElementById(id);
const css=document.createElement('link');
css.rel='stylesheet';css.href='cricket.css';document.head.append(css);
$('games').innerHTML=`
<div id="choices">
 <div><strong>THE PLAYGROUND</strong><p>Seven letters. Two games. Your shot.</p></div>
 <div role="group" aria-label="Choose a game">
  <button id="batting" aria-pressed="true" aria-label="01 Cricket, Bat My Name"><svg viewBox="0 0 24 24"><path d="M3 16 13 6l5 5L8 21zM15 9l6-6"/><circle cx="18" cy="19" r="2.5"/></svg>01 Cricket</button>
  <button id="hoops" aria-pressed="false" aria-label="02 Basketball, Shoot My Name"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M5 5l14 14M5 19 19 5M2 10q10 0 12 12M10 2q1 11 12 12"/></svg>02 Basketball</button>
 </div>
</div>
<div id="arena" tabindex="-1" aria-label="Bat My Name cricket">
 <div id="field"></div>
 <div id="broadcast" hidden><strong id="runs"></strong><span id="balls"></span></div>
 <div id="tools"><button id="sound">Sound off</button><button hidden id="freeze">Pause</button><button id="expand">Fullscreen</button></div>
 <div id="progressKN" aria-label="KRUSHNA">${[...'KRUSHNA'].map(c=>'<b>'+c+'</b>').join('')}</div>
 <div id="lobby" class="inset">
   <small>KN STADIUM &nbsp; / &nbsp; NIGHT SESSION</small>
   <strong class="chrome">BAT MY NAME</strong>
   <p>Seven successful shots. One name to complete.</p>
   <select aria-label="Cricket mode" id="format"><option value="name">Bat My Name</option><option value="over">Super Over</option><option value="practice">Practice</option></select>
   <div class="kn-actions"><button id="startKN" class="primary">Play Cricket</button><button id="guide">How to Play</button><button id="watch">Watch Demo</button></div>
   <span id="loadKN" role="status"></span>
 </div>
 <div id="rules" class="inset" hidden>
 <strong>How to Play</strong>
 <p>Click, tap or press Space when the marker reaches blue. Aim with A / D or ← / →. Select loft with ↑ / W or ground with ↓ / S. Swipe to choose on touchscreens.</p>
 <p>Each scoring shot fills one letter in Bat My Name. Unlimited balls. Wickets cost no letters. Super Over lasts six balls. Practice is unlimited.</p>
 <p>Up to 21 m earns one run, over 21 earns two, over 37 earns three. Cross the rope on a bounce for four or on the full for six. Escape pauses. M toggles sound.</p>
 <button class="primary" id="understood">Got it</button></div>
 <div id="playHUD" hidden>
 <div id="readout"><strong id="resultKN" role="status"></strong><div id="gauge"><i></i></div><span id="aimKN"></span></div>
 <button id="hitKN">HIT</button></div>
 <div id="breakKN" hidden class="inset"><strong>Paused</strong><p id="records"></p><div class="kn-actions"><button id="resumeKN" class="primary">Resume</button><button id="quitKN">End game</button></div></div>
 <div id="wonKN" hidden class="inset"><small id="victory"></small><strong class="chrome">KRUSHNA</strong><p>You built my name. Let's build something together.</p><span id="totals"></span><div class="kn-actions"><a class="primary" href="#contact">Contact Me</a><button id="againKN">Play Again</button><button id="switchKN">Play Basketball</button></div></div>
</div>`;
const arena=$('arena'), lobby=$('lobby'),mark=$('wordmark'),made=$('made');
const shapes=$('letterforms').getAttribute('d').trim().split(/\s+(?=M(?:113|222|330|439|549|657) )/);
function letters(n,animate=false){
  if(made.childElementCount>n)made.replaceChildren();
  while(made.childElementCount<n){
    const path=document.createElementNS(mark.namespaceURI,'path');
    path.setAttribute('d',shapes[made.childElementCount]);made.append(path);
  }
  $('signature').classList.toggle('complete',n===7);
  [...$('progressKN').children].forEach((el,i)=>el.classList.toggle('silver',i<n));
  $('progressKN').setAttribute('aria-label',n+' of 7 letters');
  if(!animate||!n||document.documentElement.classList.contains('still'))return;
  const el=$('progressKN').children[n-1];
  el.animate([{transform:'translateY(60px) scale(2)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'});
  made.lastChild.animate([{opacity:0},{opacity:1}],{duration:600});
  for(let i=0;i<10;i++){
    const dot=document.createElement('i');el.append(dot);
    dot.animate([{transform:'rotate('+i*36+'deg) translateX(0)'},{transform:'rotate('+i*36+'deg) translateX(40px)',opacity:0}],{duration:500}).finished.finally(()=>dot.remove());
  }
  mark.dispatchEvent(new CustomEvent('basket-sweep'));
}
let session,active='batting',version=0,hoopScore,match,muted=true;
try{muted=localStorage.knCricketSound!=='on'}catch{}
function sound(){
  $('sound').textContent=muted?'Sound off':'Sound on';
  $('sound').setAttribute('aria-pressed',!muted);
  session?.sound?.(!muted);
}
sound();
$('sound').onclick=()=>{muted=!muted;try{localStorage.knCricketSound=muted?'off':'on'}catch{}sound()};
$('guide').onclick=()=>{lobby.hidden=true;$('rules').hidden=false;$('understood').focus()};
$('understood').onclick=()=>{$('rules').hidden=true;lobby.hidden=false;$('guide').focus()};
function expand(on){
  arena.classList.toggle('expanded',on);
  $('expand').textContent=on?'Exit':'Fullscreen';
  document.documentElement.classList.toggle('gameFull',on);
}
function shrink(){
  if(document.fullscreenElement===arena)document.exitFullscreen().catch(()=>{});
  expand(false);
}
$('expand').onclick=async()=>{
  if(arena.classList.contains('expanded'))return shrink();
  try{await arena.requestFullscreen()}catch{}
  if(active==='batting')expand(true);
};
document.addEventListener('fullscreenchange',()=>expand(document.fullscreenElement===arena));
arena.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&arena.classList.contains('expanded')){e.stopImmediatePropagation();shrink()}
});
function reset(){
  version++;session?.dispose();session=null;
  $('field').replaceChildren();arena.classList.remove('playing');
  for(const id of ['playHUD','broadcast','freeze','breakKN','wonKN','rules'])$(id).hidden=true;
  lobby.hidden=false;$('startKN').disabled=$('watch').disabled=$('guide').disabled=false;
  $('loadKN').textContent='';letters(match?.score.letters||0);
  $('startKN').textContent=match?'Continue':'Play Cricket';
}
$('format').onchange=()=>{match=null;reset()};
async function start(demo){
  const ticket=++version;
  const mode=demo?'name':$('format').value;
  $('startKN').disabled=$('watch').disabled=$('guide').disabled=true;
  $('loadKN').textContent='Opening stadium…';
  try{
    const {play}=await import('./cricket.js');
    if(ticket!==version)return;
    if(!demo&&mode!==$('format').value)return reset();
    if(demo&&!match)$('format').value='name';
    lobby.hidden=$('rules').hidden=true;arena.classList.add('playing');
    if(!arena.classList.contains('expanded'))arena.scrollIntoView({block:'center',behavior:'instant'});
    session=play({arena,mode,demo,letters,saved:demo?null:match,quit:()=>{if(!demo)match=null;reset();$('startKN').focus()}});
    sound();
    if(!demo)match=null;
  }catch(err){
    if(ticket===version){reset();$('loadKN').textContent='Could not start. Check your connection and retry.';console.warn(err)}
  }
}
$('startKN').onclick=()=>start(false);
$('watch').onclick=()=>start(true);
$('againKN').onclick=()=>{match=null;reset();start(false)};
$('switchKN').onclick=()=>{$('hoops').click();$('hoops').focus()};
$('wonKN').querySelector('a').onclick=shrink;
async function select(next){
  if(next===active)return;
  if(active==='hoops')hoopScore=session?.dispose();
  else{match=session?.save()||match;session?.dispose();shrink()}
  session=null;reset();letters(0);
  active=next;
  const basket=active==='hoops';
  $('hoops').setAttribute('aria-pressed',basket);
  $('batting').setAttribute('aria-pressed',!basket);
  arena.hidden=basket;$('basketball').hidden=!basket;
  if(!basket){reset();return}
  const ticket=version;
  try{
    const {basketball}=await import('./shoot.js');
    if(ticket===version)session={dispose:basketball(hoopScore)};
  }catch{select('batting');$('loadKN').textContent='Basketball unavailable. Please retry.'}
}
for(const id of ['batting','hoops'])$(id).onclick=()=>select(id);
window.addEventListener('pagehide',e=>{if(!e.persisted)session?.dispose()});
letters(0);
