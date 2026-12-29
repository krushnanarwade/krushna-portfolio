const byId = id => document.getElementById(id);
const people = [
  ["Meera Shah", "Honda City", -2],
  ["Kabir Rao", "Tata Nexon", 1],
  ["Anaya Desai", "Maruti Swift", 3],
  ["Rohan Kulkarni", "Hyundai i20", 7]
];
const contacted = new Set();
let active = 0;

function render() {
  byId("status").textContent = contacted.size === people.length
    ? "All contacts complete" : (people.length - contacted.size) + " remaining";
  byId("rows").replaceChildren(...people.map(([name, car, days], i) => {
    const row = document.createElement("button");
    row.textContent = name;
    row.setAttribute("aria-pressed", String(i === active));
    const badge = document.createElement("small");
    badge.textContent = contacted.has(i) ? "✓ Contacted" :
      days < 0 ? "Expired" : days === 1 ? "Tomorrow" : "In " + days + " days";
    row.append(badge);
    row.onclick = () => {
      active = i;
      render();
      byId("rows").children[i].focus({preventScroll:true});
    };
    return row;
  }));
  const [name, car, days] = people[active];
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + days);
  const lang = byId("lang").value;
  const date = expiry.toLocaleDateString(lang + "-IN", {dateStyle:"long"});
  const messages = {
    en: `Hello ${name}, your ${car} insurance ${days < 0 ? "expired on" : "expires on"} ${date}. Would you like a renewal quote?`,
    hi: `नमस्ते ${name}, आपकी ${car} की बीमा पॉलिसी ${date} को ${days < 0 ? "समाप्त हो गई थी" : "समाप्त होगी"}। क्या आप नवीनीकरण का प्रस्ताव चाहेंगे?`,
    mr: `नमस्कार ${name}, तुमच्या ${car} च्या विम्याची मुदत ${date} रोजी ${days < 0 ? "संपली" : "संपेल"}. नूतनीकरणासाठी दरपत्रक हवे आहे का?`
  };
  byId("copy").lang = lang;
  byId("copy").textContent = messages[lang];
  byId("mark").textContent = contacted.has(active) ? "Undo contact" : "Mark contacted";
}

byId("mark").onclick = () => {
  if (!contacted.delete(active)) {
    contacted.add(active);
    const next = people.findIndex((_, i) => !contacted.has(i));
    if (next >= 0) active = next;
  }
  render();
};
byId("lang").onchange = render;
byId("reset").onclick = () => {
  contacted.clear();
  active = 0;
  byId("lang").value = "en";
  render();
};
render();

const email = byId("contactLink").href;
function buildBrief() {
  const service = byId("service").value;
  const task = byId("task").value.trim() || "I'd like to discuss the scope.";
  const timeline = byId("timeline").value.trim() || "Flexible";
  return ["Hi Krushna,", "", "Project: " + service, task, "Timeline: " + timeline].join("\n");
}
function updateEmail() {
  byId("feedback").textContent = "";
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
    byId("feedback").textContent = "Project brief copied.";
  } catch {
    byId("feedback").textContent = draft;
  }
};
const root=document.documentElement;
const header=document.querySelector('header');
const nav=document.querySelector('nav');
const dialog=document.querySelector('dialog');
const pointer={x:0,y:0};
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const desktop=matchMedia('(min-width:901px)');
let still=motionQuery.matches;
try{still ||= localStorage.knStill==='1'}catch{}

function menu(open){
  nav.classList.toggle('open',open);
  byId('menu').setAttribute('aria-expanded',open);
  byId('menu').textContent=open?'Close':'Menu';
  if(open)byId('links').firstElementChild.focus();
  document.body.classList.toggle('locked',open);
}
byId('menu').onclick=()=>menu(!nav.classList.contains('open'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))menu(false)});
function commands(){
  menu(false);
  dialog.showModal();
}
byId('commands').onclick=commands;
byId('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target.closest('a'))dialog.close()};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){
    menu(false);
    byId('menu').focus();
  }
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
  anchors.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',scrollState,{passive:true});
addEventListener('resize',scrollState);
scrollState();
const art=byId('art');
let visible=false,renderArt,loading=false;
let effects,requested=false;
function loadEffects(){
  if(requested)return;
  requested=true;
  const files=['ScrollTrigger.min.js','motion.js'];
  function next(){
    if(!files.length)return;
    const script=document.createElement('script');
    script.src=files.shift();
    script.onload=next;
    document.head.append(script);
  }
  next();
}
function sync(){
  if(window.gsap&&desktop.matches&&!still)loadEffects();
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
desktop.onchange=()=>{menu(false);sync()};
document.addEventListener('visibilitychange',sync);
sync();
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(target===art){target.classList.toggle('paused',!isIntersecting);visible=isIntersecting;sync()}
    else if(target.matches('.orbit,#contact'))target.classList.toggle('paused',!isIntersecting);
    else if(isIntersecting&&!desktop.matches&&!still){
      target.classList.add('enter');
      target.onanimationend=()=>target.classList.remove('enter');
      observer.unobserve(target);
    }
  }
});
document.querySelectorAll('#art,#contact,.orbit,h2,.shot,article,.journey details,figure').forEach(el=>observer.observe(el));
addEventListener('pointermove',e=>{
  if(still||!desktop.matches)return;
  pointer.x=e.clientX/innerWidth-.5;
  pointer.y=e.clientY/innerHeight-.5;
  if(visible)art.style.setProperty('--x',50+pointer.x*22+'%');
});

// Trace the silhouette in the coordinate system of the original 864 × 747 portrait.
function sampleFace(image,count){
  const surface=document.createElement('canvas');
  surface.width=864;surface.height=748;
  const ctx=surface.getContext('2d',{willReadFrequently:true});
  ctx.scale(2,2);
  ctx.clip(new Path2D('M26 374 L56 264 Q58 249 74 245 L146 220 L163 205 L146 166 Q133 164 134 131 Q134 120 145 126 L141 88 Q144 32 206 32 Q239 34 268 55 Q276 65 268 91 L265 123 Q282 115 279 136 Q276 166 264 166 L253 192 L277 217 L371 253 Q381 257 382 278 L401 374 Z'));
  ctx.drawImage(image,0,0,432,374);
  const pixels=ctx.getImageData(0,0,864,748).data;
  const data=new Float32Array(count*6);
  // Rejection sampling increases density at bright contours without losing shadows.
  for(let i=0;i<count;){
    const x=Math.floor(Math.random()*864),y=Math.floor(Math.random()*748);
    const j=(y*864+x)*4;
    if(!pixels[j+3])continue;
    const l=(.38*pixels[j]+.52*pixels[j+1]+.1*pixels[j+2])/255;
    const edge=Math.min(1,Math.abs(pixels[j+1]-pixels[j-7])/85);
    const hair=y<180&&l<.28;
    const intensity=Math.min(1,.04+l*.98+edge*.31+(hair ? .085 : 0));
    if(Math.random()>intensity+.12)continue;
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
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 target,seed;
    uniform vec2 size,mouse;
    uniform float time,phase,away,height,diameter,force;
    varying vec4 tint;
    void main(){
      float l=target.z;
      float t=smoothstep(0.,1.,(phase-.31*seed.z-.09*abs(target.y-.4))/.63);
      float scatter=1.-t*(1.-away);
      vec2 p=target.xy;
      p.x*=1.+.004*sin(time*1.45);
      p.y+=.004*sin(time*.92)+.0007*sin(seed.x*6.+time);
      p=p*height+vec2(size.x*.5,size.y*mix(.39,.44,smoothstep(500.,950.,size.x))-height*.348);
      p+=(mouse-size*.5)*.017*(seed.z+.4)*force;
      vec2 delta=p-mouse;
      float radius=min(115.,height*.17);
      p+=delta*.52*force*(1.-smoothstep(0.,radius,length(delta)));
      vec2 from=seed.xy*size;
      float angle=seed.z*6.283+time*.84;
      p=mix(p,from,scatter)+vec2(sin(angle),cos(angle))*height*scatter*(1.-scatter)*.79;
      gl_Position=vec4((p/size*2.-1.)*vec2(1.,-1.),0.,1.);
      gl_PointSize=max(1.,diameter*(.72+.56*seed.z)*(1.-scatter*.56));
      vec3 color=mix(vec3(.62,.75,1.),vec3(1.),seed.y);
      tint=vec4(color,mix(.024+l*.74,.1*seed.z,scatter));
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 tint;
    void main(){
      float r=distance(gl_PointCoord,vec2(.5));
      gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.17,.5,r)));
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Portrait shader link failed');
  gl.useProgram(program);
  const max=innerWidth<=600?9800:navigator.hardwareConcurrency>=12?36000:24000;
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,sampleFace(photo,max),gl.STATIC_DRAW);
  for(const [name,offset] of [['target',0],['seed',12]]){
    const id=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,offset);
  }
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const u={};
  for(const key of ['size','mouse','time','phase','away','height','diameter','force'])u[key]=gl.getUniformLocation(program,key);
  let count=max,ratio=1,w=0,h=0,last=0,slow=0,height=0;
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    count=w<=600?Math.min(9800,max):max;
    ratio=Math.min(devicePixelRatio,1.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    height=Math.min(h*(w<=600?.71:.78),w*1.24);
    gl.uniform2f(u.size,w,h);gl.uniform1f(u.height,height);
  }
  resize();
  return {resize,draw(now,phase,away,mouse){
    if(now-last>28&&now-last<130&&++slow>=18){
      count=Math.max(w<=600?8000:Math.min(max,15000),Math.floor(count*.8));slow=0;
    }
    last=now;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.diameter,Math.max(1.4,height*ratio*.77/Math.sqrt(count)));
    gl.uniform1f(u.time,now*.001);
    gl.uniform1f(u.phase,phase);
    gl.uniform1f(u.away,away);
    gl.uniform2f(u.mouse,mouse.x,mouse.y);
    gl.uniform1f(u.force,mouse.strength);
    gl.drawArrays(gl.POINTS,0,count);
  },dispose(){gl.deleteBuffer(buffer);gl.useProgram(null);gl.deleteProgram(program)}};
}

(()=>{
  const hero=document.querySelector('.hero'),canvas=byId('portrait'),photo=byId('fallback');
  const name=byId('name'),folio=byId('folio'),skip=byId('skipFilm'),replay=byId('replay');
  const board=hero.querySelector('.billboard'),kinetic=hero.querySelector('.kinetic');
  const navItems=[...nav.querySelectorAll('.logo,.links a,#commands,#menu')];
  const details=[...hero.querySelectorAll('.role>div')];
  const mouse={x:0,y:0,strength:0,goal:0,speed:0};
  const state={phase:1};
  let renderer,frame,timeline,timeout,inView=true,ready=false,away=0,failed=false;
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
    if(timeline&&timeline.time()<3.25){
      frame=requestAnimationFrame(tick);
      return;
    }
    mouse.speed=(mouse.speed+(mouse.goal-mouse.strength)*.1)*.72;
    mouse.strength+=mouse.speed;
    renderer.draw(now,state.phase,away,mouse);
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!ready||!inView||document.hidden||!art.hidden)return;
    if(!renderer&&!failed&&(!still||timeline)){
      try{renderer=pointRenderer(canvas,photo);failed=!renderer}
      catch{failed=true}
    }
    photo.hidden=!!renderer;
    if(!renderer)return;
    if(still&&!timeline)renderer.draw(0,1,0,{x:0,y:0,strength:0});
    else tick(performance.now());
  }
  function scroll(){
    if(scrollY>8&&timeline)finish();
    away=still?0:Math.min(1,scrollY/(hero.offsetHeight*.78));
    board.style.opacity=1-away;
    if(!timeline)canvas.style.opacity=1-away;
  }
  function finish(){
    clearTimeout(timeout);
    timeline?.kill();timeline=null;
    if(window.gsap)gsap.set([header,...navItems,...details,...source,...destination,byId('pivot'),byId('pivot').firstElementChild,folio,name,canvas,photo,board],{clearProps:'transform,opacity,visibility,clipPath'});
    kinetic.style.visibility='hidden';
    skip.hidden=true;replay.hidden=!window.gsap;
    state.phase=1;
    root.classList.remove('boot');
    scroll();refresh();
  }
  function play(){
    if(!window.gsap)return finish();
    art.hidden=true;canvas.hidden=false;
    byId('alternate').textContent='View original chrome sculpture';
    fit();
    skip.hidden=false;replay.hidden=true;
    kinetic.style.visibility='visible';
    const dot=byId('pivot'),bar=dot.firstElementChild;
    const center=hero.clientWidth/2;
    const rise=hero.clientHeight*.5-board.offsetTop;
    const font=parseFloat(getComputedStyle(folio).fontSize);
    const tl=timeline=gsap.timeline({defaults:{ease:'power3.inOut'},onComplete:finish});
    timeout=setTimeout(finish,7400);
    state.phase=0;
    gsap.set(destination,{opacity:0});
    tl.set(board,{y:rise,scale:.79},0)
      .set(name,{scale:.79},0)
      .fromTo(dot,{y:-font*.52,opacity:0,scale:.08},{y:0,opacity:1,scale:1,duration:.44,ease:'power2.in'},0)
      .to(dot,{scaleX:1.38,scaleY:.62,duration:.09},.44)
      .to(dot,{scale:1,duration:.23,ease:'back.out(2)'},.53)
      .fromTo(bar,{scaleY:0},{scaleY:1,duration:.31,ease:'back.out(1.7)'},.7)
      .to(bar,{rotation:-63,duration:.32},.99)
      .to(bar,{rotation:91,duration:.6},1.4)
      .to(dot,{scale:.01,opacity:0,duration:.23},1.91)
      .set(kinetic,{visibility:'hidden'},3.29)
      .to(board,{scale:1,y:0,duration:.7},3.3)
      .fromTo([canvas,photo],{opacity:0},{opacity:1,duration:.72},3.32)
      .fromTo(header,{opacity:0},{opacity:1,duration:.42},4)
      .fromTo(navItems,{opacity:0,y:-9},{opacity:1,y:0,stagger:.055,duration:.44},4)
      .fromTo(details,{yPercent:110,opacity:0},{yPercent:0,opacity:1,stagger:.1,duration:.55},3.79)
      .to(state,{phase:1,duration:2,ease:'none'},4);
    for(const [i,el] of source.entries()){
      const rect=el.getBoundingClientRect();
      const left=i<3;
      const delay=[.17,.08,0,.27,.34,.41,.48][i];
      tl.fromTo(el,{x:(center-rect.left-rect.width/2)/.79,y:font*.13,scale:.26,rotation:left?-102:90,
        transformOrigin:left?'93% 90%':'7% 90%',opacity:0},
        {x:0,y:0,scale:1,rotation:0,opacity:1,duration:.62,ease:'back.out(1.36)'},1.21+delay);
      tl.to(el,{yPercent:-58,rotation:-12,clipPath:'inset(100% 0% 0%)',opacity:0,duration:.24},2.4+i*.079);
    }
    const oldWidth=name.offsetWidth;
    for(const [i,el] of destination.entries()){
      const shift=(.5-i/8)*(folio.offsetWidth-oldWidth);
      tl.fromTo(el,{x:shift,yPercent:48,rotation:13,opacity:0,clipPath:'inset(0% 0% 100%)'},
        {x:0,yPercent:0,rotation:0,opacity:1,clipPath:'inset(0% 0% 0%)',duration:.26,ease:'power2.out'},2.43+i*.076);
    }
    tl.progress(0);
    root.classList.remove('boot');
    refresh();
  }
  skip.onclick=finish;
  replay.onclick=()=>{window.scrollTo({top:0,behavior:'instant'});play()};
  byId('alternate').onclick=()=>{
    dialog.close();finish();window.scrollTo({top:0,behavior:'instant'});
    art.hidden=!art.hidden;
    canvas.hidden=!art.hidden;photo.hidden=!art.hidden||!!renderer;
    byId('alternate').textContent=art.hidden?'View original chrome sculpture':'Show particle portrait';
    refresh();
  };
  addEventListener('keydown',e=>{if(timeline&&['Escape','Tab'].includes(e.key))finish()});
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',()=>{fit();renderer?.resize();refresh()});
  addEventListener('motionchange',()=>{if(still&&timeline)finish();scroll();refresh()});
  addEventListener('visibilitychange',refresh);
  hero.addEventListener('pointermove',e=>{
    mouse.x=e.clientX;mouse.y=e.clientY+scrollY;mouse.goal=1;
  });
  hero.addEventListener('pointerleave',()=>mouse.goal=0);
  hero.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mouse.goal=0});
  hero.addEventListener('pointercancel',()=>mouse.goal=0);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(hero);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();cancelAnimationFrame(frame);renderer=null;failed=true;photo.hidden=!art.hidden;
  });
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;refresh()});
  addEventListener('pagehide',()=>{cancelAnimationFrame(frame);renderer?.dispose();renderer=null});
  addEventListener('pageshow',refresh);
  photo.decode().then(()=>{ready=true;refresh()}).catch(()=>{});
  fit();document.fonts.ready.then(fit);
  const auto=root.classList.contains('boot')&&!still&&!scrollY;
  try{sessionStorage.knFilm='1'}catch{}
  if(auto)play();else finish();
})();
