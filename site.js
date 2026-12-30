// Reserve the image box while loading. Cached images bypass the skeleton.
for(const image of document.querySelectorAll('#fallback, #about figure img, #work .shot img')){
  if(image.complete)continue;
  const settle=()=>{
    image.classList.remove('skeleton');
    image.removeEventListener('load',settle);
    image.removeEventListener('error',settle);
  };
  image.classList.add('skeleton');
  image.addEventListener('load',settle);
  image.addEventListener('error',settle);
}

const byId = id => document.getElementById(id);
const email = byId("contactLink").href;
function buildBrief() {
  const service = byId("service").value;
  const task = byId("task").value.trim() || "I'd like to discuss the scope.";
  const timeline = byId("timeline").value.trim() || "Flexible";
  return ["Hi Krushna,", "", "Project: " + service, task, "Timeline: " + timeline].join("\n");
}
function updateEmail() {
  byId("briefFeedback").textContent = "";
  byId("contactLink").href = email + "?subject=" + encodeURIComponent(byId("service").value + " enquiry") +
    "&body=" + encodeURIComponent(buildBrief());
}
byId("enquiry").oninput = updateEmail;
byId("enquiry").onsubmit = event => event.preventDefault();
updateEmail();
byId("brief").onclick = async () => {
  const draft = buildBrief();
  try {
    await navigator.clipboard.writeText(draft);
    byId("briefFeedback").textContent = "Project brief copied.";
  } catch {
    byId("briefFeedback").textContent = draft;
  }
};
const root=document.documentElement;
const themeButton=byId('theme');
function setTheme(light){
  root.dataset.theme=light?'light':'dark';
  const label=light?'Switch to dark mode':'Switch to light mode';
  themeButton.setAttribute('aria-label',label);
  themeButton.title=label;
  window.dispatchEvent(new Event('themechange'));
}
setTheme(root.dataset.theme==='light');
themeButton.onclick=()=>{
  setTheme(root.dataset.theme!=='light');
  try{localStorage.knTheme=root.dataset.theme}catch{}
};
window.addEventListener('storage',event=>{
  if(event.key==='knTheme')setTheme(event.newValue==='light');
});
const header=document.querySelector('header');
const nav=document.querySelector('nav');
const dialog=document.querySelector('dialog');
const pointer={x:0,y:0};
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const desktop=matchMedia('(min-width:901px)');
let still=motionQuery.matches;
try{still ||= localStorage.knStill==='1'}catch{}

const shortcuts=byId('links').cloneNode(true);
shortcuts.id='shortcuts';
dialog.insertBefore(shortcuts,byId('close').nextSibling);
function commands(){
  [...shortcuts.children].forEach((link,i)=>{
    if(anchors[i].hasAttribute('aria-current'))link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  dialog.showModal();
}
byId('commands').onclick=commands;
byId('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target.closest('a'))dialog.close()};
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    dialog.open?dialog.close():commands();
  }
});
byId('copyEmail').onclick=byId('copyCommand').onclick=async()=>{
  const output=dialog.open?dialog.querySelector('output'):byId('feedback');
  try{
    await navigator.clipboard.writeText(email.slice(7));
    output.textContent='Email copied.';
  }catch{output.textContent=email.slice(7)}
};

// Resolve the final layout before the browser computes the native anchor destination.
document.addEventListener('click',event=>{
  if(!desktop.matches&&event.target.closest('a[href^="#"]'))root.classList.add('anchor-layout');
},true);
const anchors=[...nav.querySelectorAll('a:not(.logo)')];
function scrollState(){
  header.classList.toggle('compact',scrollY>32);
  const progress=scrollY/Math.max(1,root.scrollHeight-innerHeight);
  header.style.setProperty('--progress',progress*100+'%');
  let current=anchors[0];
  let latest=-Infinity;
  if(scrollY>0)for(const a of anchors){
    const offset=document.querySelector(a.hash).getBoundingClientRect().top;
    if((offset<innerHeight*.4||progress>=.999)&&offset>=latest){latest=offset;current=a}
  }
  if(!current.hasAttribute('aria-current')){
    anchors.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
}
let scrollFrame=0;
addEventListener('scroll',()=>{
  if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;scrollState()});
},{passive:true});
addEventListener('resize',scrollState);
if(scrollY)scrollState();
const art=byId('art');
let visible=false,renderArt,loading=false;
// Share the intro request with Replay and desktop scroll effects.
function loadScript(src){
  return new Promise(resolve=>{
    const script=document.createElement('script');
    script.src=src;
    script.onload=()=>resolve(true);
    script.onerror=()=>resolve(false);
    document.head.append(script);
  });
}
function animationLibrary(){
  if(window.gsap)return Promise.resolve(true);
  return window.introReady??=loadScript('gsap.min.js');
}
const nearFooter=new IntersectionObserver(([entry],observer)=>{
  if(!entry.isIntersecting)return;
  observer.disconnect();
  loadScript('shoot.js').then(ok=>{if(!ok)byId('shoot').hidden=true});
},{rootMargin:'900px 0px'});
nearFooter.observe(byId('signature'));

let effects,requested=false;
async function loadEffects(){
  if(requested||!desktop.matches||still)return;
  requested=true;
  if(await animationLibrary()&&await loadScript('ScrollTrigger.min.js'))await loadScript('motion.js');
}
addEventListener('scroll',loadEffects,{passive:true,once:true});
function sync(){
  if(scrollY>0||(location.hash&&location.hash!=="#top"))loadEffects();
  effects?.(desktop.matches&&!still);

  root.classList.toggle('still',still);
  window.dispatchEvent(new Event('motionchange'));
  byId('motion').textContent=still?'Enable motion':'Reduce motion';
  const run=desktop.matches&&visible&&!still&&!document.hidden;
  if(renderArt)return renderArt(run);
  if(!run||loading)return;
  loading=true;
  const script=document.createElement('script');
  script.src='sculpture.js';
  script.onload=()=>{
    renderArt=sculpture(art.querySelector('canvas'));
    if(renderArt)sync();
  };
  document.head.append(script);
}
byId('motion').onclick=()=>{
  still=!still;
  try{localStorage.knStill=still?'1':'0'}catch{}
  sync();
};
motionQuery.onchange=()=>{still=motionQuery.matches;sync()};
desktop.onchange=sync;
document.addEventListener('visibilitychange',sync);
sync();
// Draw the signature once per entry. The moving reflection is clipped to the lettering.
(()=>{
  const mark=byId('wordmark');
  if(!mark.animate)return;
  const beam=mark.querySelector('.beam');
  const trace=mark.querySelector('.trace');
  const plate=mark.querySelector('.plate');
  let reflection;
  function stop(){
    mark.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
    beam.style.opacity='';
  }
  function sweep(reverse=false,delay=0){
    reflection?.cancel();
    reflection=beam.animate([
      {transform:'translateX(-12px)',opacity:0},
      {opacity:1,offset:.14},
      {opacity:1,offset:.86},
      {transform:'translateX(1030px)',opacity:0}
    ],{duration:1350,delay,direction:reverse?'reverse':'normal',easing:'ease-in-out'});
  }
  new IntersectionObserver(([entry])=>{
    stop();
    if(still||document.hidden||!entry.isIntersecting)return;
    trace.animate([
      {strokeDasharray:'0 680',stroke:'#77ccff'},
      {strokeDasharray:'680 680',stroke:'var(--rim)'}
    ],{duration:1050,easing:'ease-out'});
    plate.animate([{opacity:.08},{opacity:1}],{duration:780,delay:340,fill:'backwards'});
    sweep(false,380);
  },{threshold:.24}).observe(mark);
  mark.addEventListener('basket-sweep',()=>{if(!still)sweep()});
  mark.addEventListener('pointermove',event=>{
    if(still||event.pointerType!=='mouse')return;
    reflection?.cancel();
    const box=mark.getBoundingClientRect();
    const x=(event.clientX-box.left)*768/box.width;
    beam.style.transform='translateX('+(x+122)+'px)';
    beam.style.opacity='1';
  });
  mark.addEventListener('pointerleave',()=>beam.style.opacity='');
  mark.addEventListener('pointerdown',event=>{
    if(still)return;
    const box=mark.getBoundingClientRect();
    beam.style.opacity='';
    sweep(event.clientX>box.left+box.width/2);
  },{passive:true});
  window.addEventListener('motionchange',()=>{if(still)stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(target.matches('h2,.hero,img'))target.classList.toggle('lit',isIntersecting);
    if(target===art){target.classList.toggle('paused',!isIntersecting);visible=isIntersecting;sync()}
    else if(target.matches('#contact'))target.classList.toggle('paused',!isIntersecting);
    else if(!desktop.matches&&!target.matches('.hero,img')){
      target.classList.toggle('enter',isIntersecting&&!still);
    }
  }
});
document.querySelectorAll('.hero,img.skeleton,#art,#contact,.feature,h2,.shot,.projects article,figure,.skill,#services .cards>div,.milestones article,.signature').forEach(el=>observer.observe(el));
addEventListener('pointermove',e=>{
  if(still||!desktop.matches)return;
  pointer.x=e.clientX/innerWidth-.5;
  pointer.y=e.clientY/innerHeight-.5;
  if(visible)art.style.setProperty('--x',50+pointer.x*22+'%');
});

// Trace the silhouette in the coordinate system of the original 864 × 747 portrait.
function sampleFace(image,count){
  const surface=byId('original');
  surface.width=864;surface.height=748;
  const ctx=surface.getContext('2d',{willReadFrequently:true});
  ctx.scale(2,2);
  ctx.clip(new Path2D('M26 374 L56 264 Q58 249 74 245 L146 220 L163 205 L146 166 Q133 164 134 131 Q134 120 145 126 L141 88 Q144 32 206 32 Q239 34 268 55 Q276 65 268 91 L265 123 Q282 115 279 136 Q276 166 264 166 L253 192 L277 217 L371 253 Q381 257 382 278 L401 374 Z'));
  ctx.drawImage(image,0,0,432,374);
  const pixels=ctx.getImageData(0,0,864,748).data;
  const data=new Float32Array(count*6);
  // Low-discrepancy sampling keeps coverage even when slower devices
  // render only the first part of the buffer. Reserve 3 of 4 points for the head.
  let headIndex=0,bodyIndex=0;
  for(let i=0;i<count;){
    const head=i%4!==3;
    const sample=head ? ++headIndex : ++bodyIndex;
    const x=Math.floor((head?264:0)+(sample*.754877666%1)*(head?300:864));
    const y=Math.floor((head?62:384)+(sample*.569840296%1)*(head?400:364));
    const j=(y*864+x)*4;
    if(!pixels[j+3])continue;
    const l=(.38*pixels[j]+.52*pixels[j+1]+.1*pixels[j+2])/255;
    const hair=y<182 && l<.26;
    // Feather the dense portrait into the coarser shoulder particles.
    const fade=Math.min(1,Math.max(0,(y-384)/78));
    const blend=fade*fade*(3-2*fade);
    const taper=head ? 1-blend : blend;
    const intensity=taper*((head ? .095 : .05)+.92*l+(hair ? .11 : 0));
    const k=i++*6;
    data[k]=(x-414)/748;data[k+1]=y/748;
    data[k+2]=intensity;data[k+3]=Math.random();
    data[k+4]=Math.random();data[k+5]=Math.random();
  }
  return data;
}

function pointRenderer(canvas,photo){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl)return null;
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);gl.deleteProgram(program);throw Error('Portrait shader compilation failed')}
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 target,seed;
    uniform vec2 size,mouse;
    uniform vec3 tap;
    uniform float time,phase,away,height,diameter,force,light;
    varying vec4 tint;
    void main(){
      float l=target.z;
      float face=1.-smoothstep(.54,.63,target.y);
      float t=smoothstep(0.,1.,(phase-.23*seed.z-.12*(1.-face))/.62);
      float scatter=1.-t*(1.-away);
      vec2 p=target.xy;
      p.x*=1.+.004*sin(time*1.45);
      p.y+=.0025*sin(time*.92)+.00042*sin(seed.x*6.+time);
      float center=mix(.39,.44,smoothstep(500.,950.,size.x));
      if(size.x>900.)center-=min(20.,size.y*.021)/size.y;
      if(size.y<581. && size.x>size.y)center=.38;
      p=p*height+vec2(size.x*.5,size.y*center-height*.348);
      p+=(mouse-size*.5)*.011*(1.+.25*(seed.z-.5))*force;
      vec2 delta=p-mouse;
      float radius=min(115.,height*.17);
      p+=delta*mix(.5,.105,face)*force*(1.-smoothstep(0.,radius,length(delta)));
      // A short outward ripple on a tap, independent of portrait parallax.
      float ripple=0.;
      if(tap.z>=0. && tap.z<1.){
        vec2 d=p-tap.xy;
        float r=length(d);
        ripple=(1.-smoothstep(0.,height*.075,abs(r-height*.52*tap.z)))*(1.-tap.z);
        p+=d/max(1.,r)*ripple*height*.024;
      }
      vec2 from=seed.xy*size;
      float angle=seed.z*6.283+time*.84;
      if(phase<1. && seed.z<.68){
        from=vec2(size.x*(.12+.76*seed.x),size.y*(.64+.07*seed.y));
      }
      p=mix(p,from,scatter)+vec2(sin(angle),cos(angle))*height*scatter*(1.-scatter)*.53;
      gl_Position=vec4((p/size*2.-1.)*vec2(1.,-1.),0.,1.);
      gl_PointSize=max(1.,diameter*(.86+.28*seed.z)*(1.-scatter*.56));
      vec3 color=mix(vec3(.73,.84,1.),vec3(1.),seed.y);
      // On paper, place more ink in shadow areas to retain facial detail.
      float ink=clamp(1.14-l,.14,1.)*smoothstep(0.,.10,l);
      ink*=1.-.72*smoothstep(.50,.62,target.y);
      float density=mix(l*.86,ink,light);
      tint=vec4(mix(color,vec3(.025,.064,.13),light),mix(density,.18*seed.z,scatter));
      tint.a=min(1.,tint.a+.35*ripple);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 tint;
    void main(){
      vec2 edge=abs(gl_PointCoord-.5);
      float r=max(edge.x,edge.y);
      gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.20,.49,r)));
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);throw Error('Portrait shader link failed')}
  gl.useProgram(program);
  const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  const max=innerWidth<=600?9000:modest?18000:navigator.hardwareConcurrency>=12?36000:24000;
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,sampleFace(photo,max),gl.STATIC_DRAW);
  for(const [name,offset] of [['target',0],['seed',12]]){
    const id=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,offset);
  }
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const u={};
  for(const key of ['size','mouse','time','phase','away','height','diameter','force','light','tap'])u[key]=gl.getUniformLocation(program,key);
  let count=max,ratio=1,w=0,h=0,last=0,slow=0,height=0;
  function resize(){
    if(w===canvas.clientWidth&&h===canvas.clientHeight&&ratio===Math.min(devicePixelRatio,w<=600?1.3:1.5,modest?1.15:1.5))return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    count=w<=600?Math.min(9800,max):max;
    ratio=Math.min(devicePixelRatio,w<=600?1.3:1.5,modest?1.15:1.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    const portraitScale=w<=600 ? .71 : .78;
    const compactLandscape=h<581 && w>h;
    height=Math.min(h*portraitScale*(compactLandscape ? .9 : 1),w*1.24);
    // Mirror the shader's smoothstep and crop for a registered photo fade.
    const t=Math.max(0,Math.min(1,(w-500)/450));
    const center=compactLandscape?h*.38:h*(.39+.05*t*t*(3-2*t))-(w>900?Math.min(20,h*.021):0);
    Object.assign(byId('original').style,{left:w/2-height*414/748+'px',top:center-height*.348+'px',height:height+'px',width:height*864/748+'px'});
    Object.assign(byId('reveal').style,{top:center+'px',width:height*.34+'px',height:height*.47+'px'});
    gl.uniform2f(u.size,w,h);gl.uniform1f(u.height,height);
  }
  resize();
  return {resize,draw(now,phase,away,mouse,active){
    if(active&&now-last<130)slow=Math.max(0,slow+(now-last>28?1:-1));
    if(slow>=18){
      count=Math.max(w<=600?7400:Math.min(max,14000),Math.floor(count*.84));slow=0;
      if(ratio>1){
        ratio=1;canvas.width=w;canvas.height=h;
        gl.viewport(0,0,w,h);
      }
    }
    last=now;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.diameter,Math.max(1.4,height*ratio*.73/Math.sqrt(count)));
    gl.uniform1f(u.time,now*.001);
    gl.uniform1f(u.phase,phase);
    gl.uniform1f(u.away,away);
    gl.uniform2f(u.mouse,mouse.x,mouse.y);
    gl.uniform1f(u.force,mouse.strength);
    gl.uniform3f(u.tap,mouse.tapX||0,mouse.tapY||0,mouse.tapped?(now-mouse.tapped)/780:-1);
    gl.uniform1f(u.light,root.dataset.theme==='light'?1:0);
    gl.drawArrays(gl.POINTS,0,count);
  },dispose(){gl.deleteBuffer(buffer);gl.useProgram(null);gl.deleteProgram(program)}};
}

(()=>{
  const hero=document.querySelector('.hero'),canvas=byId('portrait'),photo=byId('fallback');
  const name=byId('name'),folio=byId('folio'),skip=byId('skipFilm'),replay=byId('replay');
  const board=hero.querySelector('.billboard'),kinetic=hero.querySelector('.kinetic');
  const navItems=[...nav.querySelectorAll('.logo,.links a,#commands,#theme')];
  const details=[...hero.querySelectorAll('.role>div')];
  const phrases=[...hero.querySelectorAll('.statement span')];
  const reveal=byId('reveal');
  let hoverTimer,photoVisible=false;
  canvas.addEventListener('transitionend',event=>{
    if(event.propertyName==='opacity'&&reveal.getAttribute('aria-pressed')==='true')photoVisible=true;
  });
  function showPhoto(show){
    clearTimeout(hoverTimer);
    reveal.setAttribute('aria-pressed',show);
    if(!show&&photoVisible){photoVisible=false;if(inView)refresh()}
  }
  reveal.onpointerenter=e=>{
    if(e.pointerType==='mouse')hoverTimer=setTimeout(()=>showPhoto(true),520);
  };
  reveal.onpointerleave=e=>{if(e.pointerType==='mouse')showPhoto(false)};
  reveal.onclick=()=>showPhoto(reveal.getAttribute('aria-pressed')!=='true');
  reveal.onblur=()=>showPhoto(false);
  reveal.onkeydown=e=>{if(e.key==='Escape')showPhoto(false)};
  const mouse={x:0,y:0,strength:0,goal:0,speed:0};
  const state={phase:1};
  let renderer,frame,timeline,inView=false,ready=false,away=0,failed=false;
  let lastDraw=0;
  const statement=hero.querySelector('.statement');
  const split=el=>{
    const chars=[...el.textContent].map(c=>{const b=document.createElement('b');b.textContent=c;return b});
    el.replaceChildren(...chars);
    return chars;
  };
  const source=split(name),destination=split(folio);
  function fit(){
    const width=hero.querySelector('.role').offsetWidth;
    const size=parseFloat(getComputedStyle(folio).fontSize);
    if(folio.offsetWidth)hero.style.setProperty('--size',size*width/folio.offsetWidth+'px');
  }
  function tick(now){
    mouse.speed=(mouse.speed+(mouse.goal-mouse.strength)*.1)*.72;
    mouse.strength+=mouse.speed;
    // Keep motion fluid under input, limit idle GPU work to 30 draws per second.
    const active=!!timeline||mouse.strength>.01||now-mouse.tapped<800||away>0;
    if(away===1||photoVisible)return;
    if(active||now-lastDraw>=32||!lastDraw){
      renderer.draw(now,state.phase,away,mouse,active);
      lastDraw=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!inView&&reveal.getAttribute('aria-pressed')==='true')showPhoto(false);
    if(!ready||!inView||document.hidden||!art.hidden||root.classList.contains('boot'))return;
    // Build buffers just before the particle reveal, after the opening text.
    if(timeline && timeline.time()<2.6)return;
    if(!renderer&&!failed&&(!still||timeline)){
      try{renderer=pointRenderer(canvas,photo);failed=!renderer}
      catch{failed=true}
    }
    photo.hidden=!!renderer;
    reveal.hidden=byId('original').hidden=!renderer;

    if(!renderer)return;
    if(still&&!timeline)renderer.draw(0,1,0,{x:0,y:0,strength:0});
    else tick(performance.now());
  }
  function scroll(){
    if(scrollY>8&&(timeline||root.classList.contains('boot')))return finish();
    const next=still||!scrollY?0:Math.min(1,scrollY/(hero.offsetHeight*.78));
    if(away===next&&!timeline)return;
    const resume=away===1&&next<1;
    away=next;
    if(resume)refresh();
    board.style.opacity=1-away;
    statement.style.opacity=1-away;
    if(!timeline)canvas.style.opacity=1-away;
  }
  function finish(){
    timeline?.kill();timeline=null;
    hero.classList.remove('playing');
    if(window.gsap)gsap.set([header,...navItems,...details,...phrases,...source,...destination,byId('pivot'),byId('pivot').firstElementChild,folio,name,canvas,photo,board],{clearProps:'transform,opacity,visibility,clipPath'});
    kinetic.style.visibility='hidden';
    skip.hidden=true;replay.hidden=false;
    state.phase=1;
    root.classList.remove('boot');
    away=-1;scroll();refresh();
  }
  function play(){
    if(!window.gsap)return finish();
    art.hidden=true;canvas.hidden=false;
    hero.classList.add('playing');
    byId('alternate').textContent='View original chrome sculpture';
    fit();
    skip.hidden=false;replay.hidden=true;
    kinetic.style.visibility='visible';
    const dot=byId('pivot'),bar=dot.firstElementChild;
    const center=hero.clientWidth/2;
    const rise=hero.clientHeight*.5-board.offsetTop;
    const font=parseFloat(getComputedStyle(folio).fontSize);
    // Measure the full line before GSAP mutates any letter styles.
    const sourceBoxes=source.map(el=>el.getBoundingClientRect());
    const widthChange=folio.offsetWidth-name.offsetWidth;
    // Delay tween setup until its cue. Hidden starting frames prevent flashes.
    const tl=timeline=gsap.timeline({defaults:{ease:'power3.inOut',immediateRender:false},onComplete:finish});

    state.phase=0;
    for(const el of [header,...navItems,...source,...destination,...details,...phrases,canvas,photo,dot,bar])el.style.opacity='0';
    tl.fromTo('.film-meter div',{scaleX:0},{scaleX:1,duration:6,ease:'none'},0)
      .set(board,{y:rise,scale:.79},0)
      .set(name,{scale:.79},0)
      .fromTo(dot,{y:-font*.52,opacity:0,scale:.08},{y:0,opacity:1,scale:1,duration:.44,ease:'power2.in'},0)
      .to(dot,{scaleX:1.38,scaleY:.62,duration:.09},.44)
      .to(dot,{scale:1,duration:.23,ease:'back.out(2)'},.53)
      .fromTo(bar,{opacity:1,scaleY:0},{opacity:1,scaleY:1,duration:.31,ease:'back.out(1.7)'},.7)
      .to(bar,{opacity:.08,duration:.075,repeat:1,yoyo:true},.94)
      .to(bar,{rotation:-63,duration:.32},.99)
      .to(bar,{rotation:91,duration:.6},1.4)
      .to(dot,{scale:.01,opacity:0,duration:.23},1.91)
      .set(kinetic,{visibility:'hidden'},3.29)
      .call(refresh,[],2.8)
      .to(board,{scale:1,y:0,duration:.7},3.3)
      .fromTo([canvas,photo],{opacity:0},{opacity:1,duration:.72},3.32)
      .fromTo(header,{opacity:0},{opacity:1,duration:.42},4)
      .fromTo(navItems,{opacity:0,y:-9},{opacity:1,y:0,stagger:.055,duration:.44},4)
      .fromTo(details,{yPercent:110,opacity:0},{yPercent:0,opacity:1,stagger:.1,duration:.55},3.79)
      .fromTo(phrases,{opacity:0},{opacity:1,duration:.55,stagger:.15},5.22)
      .to(state,{phase:1,duration:2.22,ease:'none'},3.65);
    for(const [i,el] of source.entries()){
      const rect=sourceBoxes[i];
      const left=i<3;
      const delay=[.17,.08,0,.27,.34,.41,.48][i];
      tl.fromTo(el,{x:(center-rect.left-rect.width/2)/.79,y:font*.13,scale:.26,rotation:left?-102:90,
        transformOrigin:left?'93% 90%':'7% 90%',opacity:0},
        {x:0,y:0,scale:1,rotation:0,opacity:1,duration:.62,ease:'back.out(1.36)'},1.21+delay);
      tl.to(el,{yPercent:-58,rotation:-12,clipPath:'inset(100% 0% 0%)',opacity:0,duration:.24},2.4+i*.079);
    }

    for(const [i,el] of destination.entries()){
      const shift=(.5-i/8)*widthChange;
      tl.fromTo(el,{x:shift,yPercent:48,rotation:13,opacity:0,clipPath:'inset(0% 0% 100%)'},
        {x:0,yPercent:0,rotation:0,opacity:1,clipPath:'inset(0% 0% 0%)',duration:.26,ease:'power2.out'},2.43+i*.076);
    }
    tl.progress(0);
    root.classList.remove('boot');
    refresh();
  }
  // Hand over the boot shortcut without depending on GSAP's network timing.
  if(window.endBoot){
    window.endBoot(true);
    delete window.endBoot;
  }
  skip.onclick=finish;
  replay.onclick=async()=>{
    if(timeline||replay.disabled)return;
    replay.disabled=true;
    const loaded=await animationLibrary();
    replay.disabled=false;
    if(loaded&&!timeline){window.scrollTo({top:0,behavior:'instant'});play()}
  };
  byId('alternate').onclick=()=>{
    dialog.close();finish();window.scrollTo({top:0,behavior:'instant'});
    art.hidden=!art.hidden;
    canvas.hidden=!art.hidden;photo.hidden=!art.hidden||!!renderer;
    byId('alternate').textContent=art.hidden?'View original chrome sculpture':'Show particle portrait';
    refresh();
  };
  addEventListener('keydown',e=>{if((timeline||root.classList.contains('boot'))&&['Escape','Tab'].includes(e.key))finish()});
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',()=>{fit();renderer?.resize();refresh()});
  addEventListener('motionchange',()=>{if(still&&timeline)finish();scroll();refresh()});
  document.addEventListener('visibilitychange',refresh);
  addEventListener('themechange',refresh);
  hero.addEventListener('pointerdown',e=>{
    if(still||timeline||e.pointerType==='mouse'||e.target.closest('a,button'))return;
    mouse.tapX=e.clientX;
    mouse.tapY=e.clientY-hero.getBoundingClientRect().top;
    mouse.tapped=performance.now();
  },{passive:true});
  hero.addEventListener('pointermove',e=>{
    mouse.x=e.clientX;mouse.y=e.clientY+scrollY;mouse.goal=1;
  });
  hero.addEventListener('pointerleave',()=>mouse.goal=0);
  hero.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mouse.goal=0});
  hero.addEventListener('pointercancel',()=>mouse.goal=0);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(hero);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();cancelAnimationFrame(frame);renderer=null;failed=true;reveal.hidden=byId('original').hidden=true;photo.hidden=!art.hidden;
  });
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;refresh()});
  addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer?.dispose();renderer=null});
  addEventListener('pageshow',refresh);
  photo.decode().then(()=>{
    // Let a cached visit paint the real fallback before compiling WebGL.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ready=true;refresh()}));
  }).catch(()=>{});
  // Read layout after the first paint, once the hero font is available.
  document.fonts.load('900 1em Inter').then(()=>requestAnimationFrame(fit)).catch(()=>requestAnimationFrame(fit));
  const auto=root.classList.contains('boot')&&!still&&!scrollY;
  if(auto){
    animationLibrary().then(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!root.classList.contains('boot'))return;
      root.classList.remove('boot');
      if(ok&&!still&&!scrollY)play();else finish();
    })));
  }else finish();
})();
