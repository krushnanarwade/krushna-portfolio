const $=id=>document.getElementById(id);
const css=document.createElement('link');
css.rel='stylesheet';css.href='cricket.css';document.head.append(css);
$('games').innerHTML=`
<div id="choices">
 <div><strong>THE PLAYGROUND</strong><p>Seven letters. Two games. Your shot.</p></div>
 <div role="group" aria-label="Choose a game">
  <button id="batting" aria-pressed="true" aria-label="01 Cricket, Bat My Name"><svg viewBox="0 0 24 24"><path d="M3 16 13 6l5 5L8 21zM15 9l6-6"/><circle cx="18" cy="19" r="2.5"/></svg><span>Cricket<small>Bat My Name</small></span></button>
  <button id="hoops" aria-pressed="false" aria-label="02 Basketball, Shoot My Name"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M5 5l14 14M5 19 19 5M2 10q10 0 12 12M10 2q1 11 12 12"/></svg><span>Basketball<small>Shoot My Name</small></span></button>
 </div>
</div>
<div id="arena" tabindex="-1" aria-label="Bat My Name cricket">
 <div id="field"></div> <div id="knSetup" class="inset" hidden>
 <strong>Match settings</strong>
 <div class="knGrid">
 <label>Difficulty<select id="levelKN"><option value="0">Beginner</option><option value="1">Professional</option><option value="2">Expert</option></select></label>
 <label>Graphics<select id="qualityKN"><option value="auto">Auto</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
 <label>Camera<select id="viewKN"><option value="behind">Third person</option><option value="first">First person</option></select></label>
 <label>First-person FOV<select id="fovKN"><option value="60">60°</option><option value="66" selected>66°</option><option value="70">70°</option></select></label>
 <label>Technique<select id="techKN"><option value="">Automatic</option><option>Straight drive</option><option>Cover drive</option><option>Pull</option><option>Hook</option><option>Sweep</option><option>Flick</option><option>Cut</option><option>Lofted drive</option><option>Defence</option></select></label>
 <label class="nets">Delivery<select id="typeKN"><option>Mixed</option><option>Straight</option><option>Good length</option><option>Full</option><option>Slower</option><option>In-swing</option><option>Off-spin</option><option>Short</option><option>Yorker</option><option>Full toss</option><option>Out-swing</option><option>Bouncer</option><option>Leg-spin</option></select></label>
 <label class="nets">Speed<select id="paceKN"><option value="">Automatic</option><option value="48">48 km/h</option><option value="64">64 km/h</option><option value="80">80 km/h</option><option value="96">96 km/h</option></select></label>
 <label>Volume<input id="volumeKN" type="range" min="0" max="100" value="70"></label>
 <label><input type="checkbox" id="assistKN" checked> Timing guide</label>
 <label><input type="checkbox" id="vibrateKN"> Haptics</label>
 </div><button id="setKN" class="primary">Done</button></div>
 <div id="knIntro" hidden><small>KN7 CRICKET</small><strong>THE FINISHER EXPERIENCE</strong><button id="skipKN">Skip Intro</button></div>
 <div id="targetKN" hidden></div>
 <div id="cinemaKN" hidden><select id="angleKN" aria-label="Replay camera"><option value="broadcast">Broadcast</option><option value="side">Side angle</option><option value="first">First person</option><option value="behind">Behind batter</option><option value="follow">Ball camera</option></select><button id="skipReplay">Skip replay</button><button id="returnKN">Return to game</button></div>
 <div id="analysisKN" class="inset" hidden><strong>Shot analysis</strong><canvas id="wheelKN" width="260" height="180"></canvas><p id="shotKN"></p><div class="kn-actions"><button id="replayKN">Replay</button><button id="backKN">Back</button></div></div>
 <div id="shareKN" class="inset" hidden><strong>KN7 scorecard</strong><input id="nicknameKN" maxlength="24" aria-label="Player nickname" placeholder="Nickname (optional)"><p id="shareMessage" role="status"></p>
 <div class="kn-actions"><button id="pngKN">Download PNG</button><button id="nativeKN">Share score</button><button id="waKN">WhatsApp</button><button id="linkKN">Copy challenge link</button><button id="friendKN">Challenge a friend</button><button id="closeShare">Back</button></div></div>

 <div id="broadcast" hidden><strong id="runs"></strong><span id="balls"></span></div>
 <div id="tools"><button id="sound">Sound off</button><button hidden id="freeze">Pause</button><button id="expand">Fullscreen</button></div>
 <div id="progressKN" aria-label="KRUSHNA">${[...'KRUSHNA'].map(c=>'<b>'+c+'</b>').join('')}</div>
 <div id="lobby" class="inset">
   <small>KN7 CRICKET &nbsp; / &nbsp; THE FINISHER EXPERIENCE</small>
   <strong class="chrome">BAT MY NAME</strong>
   <p>Seven successful shots. One name to complete.</p>
   <select aria-label="Cricket mode" id="format"><option value="name">Bat My Name</option><option value="finisher">The Finisher</option><option value="hero">Last Ball Hero</option><option value="over">Super Over</option><option value="practice">Practice Nets</option></select>
   <div class="kn-actions"><button id="startKN" class="primary">Play Cricket</button><button id="settingsKN">Settings</button><button id="guide">How to Play</button><button id="watch">Watch Demo</button></div>
   <span id="loadKN" role="status"></span>
 </div>
 <div id="rules" class="inset" hidden>
 <strong>How to Play</strong>
 <p>Click, tap or press Space when the marker reaches blue. Aim with A / D or ← / →. Hold and release for power. W aims straight. S defends. Right click to loft. Drag the joystick to aim. C switches camera. H or the gold button swings a charged helicopter. R replays.</p>
 <p>Each scoring shot fills one letter in Bat My Name. Unlimited balls. Wickets cost no letters. Super Over lasts six balls. Practice is unlimited.</p>
 <p>Up to 21 m earns one run, over 21 earns two, over 37 earns three. Cross the rope on a bounce for four or on the full for six. Escape pauses. M toggles sound.</p>
 <button class="primary" id="understood">Got it</button></div>
 <div id="playHUD" hidden><span id="deliveryKN"></span>
 <div id="readout"><strong id="resultKN" role="status"></strong><div id="gauge"><i></i></div><span id="aimKN"></span></div>
 <div id="stickKN" role="group" aria-label="Drag to aim or use arrow keys"><i></i></div>
 <button id="loftKN">Loft</button><button id="defendKN">Defend</button>
 <button id="specialKN" disabled>Finisher 0%</button><button id="hitKN">Drive</button><button id="runKN" hidden>Run</button></div>
 <div id="breakKN" hidden class="inset"><strong>Paused</strong><p id="records"></p><div class="kn-actions"><button id="cameraKN">Switch camera</button><button id="resumeKN" class="primary">Resume</button><button id="reviewKN">Analysis</button><button id="quitKN">End game</button></div></div>
 <div id="wonKN" hidden class="inset"><small id="victory"></small><strong class="chrome">KRUSHNA</strong><p>You built my name. Let's build something together.</p><span id="totals"></span><div class="kn-actions"><a class="primary" href="#contact">Contact Me</a><button id="againKN">Play Again</button><button id="finalReview">Analysis</button><button id="cardKN">Share score</button><button id="changeKN">Change game</button><button id="switchKN">Play Basketball</button></div></div>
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
try{
  muted=localStorage.knCricketSound!=='on';
  $('volumeKN').value=localStorage.knCricketVolume??70;
}catch{}
$('volumeKN').oninput=()=>{try{localStorage.knCricketVolume=$('volumeKN').value}catch{}};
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
  for(const id of ['knSetup','analysisKN','shareKN','knIntro','targetKN','cinemaKN','playHUD','broadcast','freeze','breakKN','wonKN','rules'])$(id).hidden=true;
  lobby.hidden=false;$('startKN').disabled=$('watch').disabled=$('settingsKN').disabled=$('guide').disabled=false;
  $('loadKN').textContent='';letters(match?.score.letters||0);
  $('startKN').textContent=match?'Continue':'Play Cricket';
}
const descriptions={
 name:'Seven successful shots. One name to complete.',
 finisher:'16 runs. 6 balls. 1 wicket. The crowd is watching. The pressure is yours.',
 hero:'Six to win. One ball. Time a lofted drive.',
 over:'Six deliveries. Set your personal best.',
 practice:'Unlimited deliveries. Choose your line and pace in Settings.'
};
const params=new URLSearchParams(location.search);
if(Object.hasOwn(descriptions,params.get('kn7')))$('format').value=params.get('kn7');
function describe(){
 const mode=$('format').value;
 lobby.querySelector('p').textContent=descriptions[mode];
 document.querySelectorAll('.nets').forEach(node=>node.hidden=mode!=='practice');
}
describe();
$('format').onchange=()=>{match=null;reset();describe()};
$('settingsKN').onclick=()=>{lobby.hidden=true;$('knSetup').hidden=false;$('levelKN').focus()};
$('setKN').onclick=()=>{$('knSetup').hidden=true;lobby.hidden=false;$('settingsKN').focus()};
function settings(mode){
 const practice=mode==='practice',type=$('typeKN').selectedIndex-1;
 return {level:+$('levelKN').value,quality:$('qualityKN').value,fov:+$('fovKN').value,camera:$('viewKN').value,shot:$('techKN').value,
   type:practice&&type>=0?type:undefined,speed:practice?+$('paceKN').value:0,
   assist:$('assistKN').checked,haptic:$('vibrateKN').checked};
}

async function start(demo){
  const ticket=++version;
  const mode=demo?'name':$('format').value;
  $('startKN').disabled=$('watch').disabled=$('settingsKN').disabled=$('guide').disabled=true;
  $('loadKN').textContent='Opening stadium…';
  try{
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl2',{powerPreference:'low-power',antialias:false});
    const [{play},render]=await Promise.all([import('./cricket.js'),gl?import('./stadium.js').catch(()=>null):null]);
    if(ticket!==version||!render)gl?.getExtension('WEBGL_lose_context')?.loseContext();
    if(ticket!==version)return;
    if(!demo&&mode!==$('format').value)return reset();
    if(demo&&!match){$('format').value='name';describe()}
    lobby.hidden=$('rules').hidden=true;arena.classList.add('playing');
    if(!arena.classList.contains('expanded'))arena.scrollIntoView({block:'center',behavior:'instant'});
    session=play({canvas,stadium:render?.stadium,arena,mode,demo,config:demo?{camera:"behind",level:0,assist:true,quality:settings(mode).quality,fov:settings(mode).fov}:settings(mode),letters,saved:demo?null:match,quit:()=>{if(!demo)match=null;reset();$('startKN').focus()}});
    sound();
    if(!demo)match=null;
  }catch(err){
    if(ticket===version){reset();$('loadKN').textContent='Could not start. Check your connection and retry.';console.warn(err)}
  }
}
$('startKN').onclick=()=>start(false);
$('watch').onclick=()=>start(true);
$('changeKN').onclick=()=>{match=null;reset();describe();$('format').focus()};
$('againKN').onclick=()=>{match=null;reset();start(false)};
$('switchKN').onclick=()=>{$('hoops').click();$('hoops').focus()};
$('wonKN').querySelector('a').onclick=shrink;
let switching=false,queued=null;
async function select(next){
  if(switching){queued=next;return}
  if(next===active)return;
  const old=active==='hoops'?$('basketball'):arena;
  if(document.startViewTransition&&!document.documentElement.classList.contains('still')){
    switching=true;old.style.viewTransitionName='kn-switch';
    const transition=document.startViewTransition(()=>{old.style.viewTransitionName='';return swap(next)});
    transition.finished.finally(()=>{switching=false;arena.style.viewTransitionName=$('basketball').style.viewTransitionName='';if(queued){const id=queued;queued=null;select(id)}});
  }else swap(next);
}
async function swap(next){
  if(active==='hoops')hoopScore=session?.dispose();
  else{match=session?.save()||match;session?.dispose();shrink()}
  session=null;reset();letters(0);
  active=next;
  const basket=active==='hoops';
  $('hoops').setAttribute('aria-pressed',basket);
  $('batting').setAttribute('aria-pressed',!basket);
  arena.hidden=basket;$('basketball').hidden=!basket;
  (basket?$('basketball'):arena).style.viewTransitionName='kn-switch';
  if(!basket){reset();return}
  const ticket=version;
  try{
    const {basketball}=await import('./shoot.js');
    if(ticket===version)session={dispose:basketball(hoopScore)};
  }catch{swap('batting');$('loadKN').textContent='Basketball unavailable. Please retry.'}
}
for(const id of ['batting','hoops'])$(id).onclick=()=>select(id);
window.addEventListener('pagehide',e=>{if(!e.persisted)session?.dispose()});
letters(0);
