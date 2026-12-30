// Shoot my name. All distances are in court coordinates, independent of pixel density.
export function basketball(saved){
  const $=id=>document.getElementById(id);
  const footer=$('signature'), panel=$('shoot'), court=$('court'), grip=$('grip');
  const mark=$('wordmark'), made=$('made'), ns=mark.namespaceURI;
  const letters='KRUSHNA',centers=[54.5,163.5,271.5,379.5,488.5,599.5,710.5];
  const shapes=$('letterforms').getAttribute('d').trim().split(/\s+(?=M(?:113|222|330|439|549|657) )/);
  const events=new AbortController();
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  const attr=(el,values)=>{for(const [key,value] of Object.entries(values))el.setAttribute(key,value)};
  const place=(id,x,y)=>$(id).setAttribute('transform','translate('+x+' '+y+')');
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  const dt=1/180,g=1060,radius=19,floor=380,rimY=165,startY=300;
  let width,origin,hoop,scale,angle,power,score=0,shots=0,misses=0,best=0;
  let state='ready',drag,ball,frame=0,last=0,elapsed=0,carry=0,visible=false;
  let demo=false,shown=false,sound=false,audio,round=0;
  const quiet=()=>document.documentElement.classList.contains('still');
  const tell=message=>$('callout').textContent=message;
  try{best=Number(localStorage.knHoopsBest)||0}catch{}
  function stats(){
    $('attempts').textContent=shots+(shots===1?' shot':' shots');
    $('baskets').textContent=score+'/7';
    $('record').textContent=best?'Best '+best+' shots':'Best —';
  }
  function tone(hz,length=.1){
    if(!sound||!audio)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    osc.connect(gain);gain.connect(audio.destination);
    osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*.58,t+length);
    gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.start();osc.stop(t+length);
  }
  function target(){
    // Pick a flight time and solve y(t) for a descending center shot.
    const time=1.1,vx=(hoop-origin)/time,up=(startY-rimY)/time+g*time/2;
    return [Math.atan2(up,vx),Math.hypot(vx,up)];
  }
  function position(x,y,rotation=0){
    $('shot-letter').setAttribute('transform','translate('+x+' '+y+') rotate('+rotation+')');
    attr($('landing'),{cx:x,cy:floor-6,opacity:clamp(y/floor*.22,0,.22)});
  }
  function layout(){
    if(panel.hidden)return;
    width=clamp(court.clientWidth,560,1200);
    court.setAttribute('viewBox','0 0 '+width+' 410');
    scale=court.clientWidth/width;
    origin=width*.24;hoop=width*.72;
    place('basket',hoop,rimY);place('paint',hoop,0);
    $('floor-lines').setAttribute('d','M0 380H'+width+' M0 364H'+width);
    const size=Math.max(48,78*scale);
    Object.assign(grip.style,{left:court.getBoundingClientRect().left-panel.getBoundingClientRect().left+origin*scale+'px',top:court.getBoundingClientRect().top-panel.getBoundingClientRect().top-panel.clientTop+startY*scale+'px',width:size+'px',height:size+'px'});
    if(state!=='placing'&&state!=='finished')ready();
  }
  function ready(){
    state='ready';demo=false;drag=null;
    panel.classList.remove('aiming');
    $('path-dots').removeAttribute('d');
    [angle,power]=target();
    for(const path of $('glyph').children)path.setAttribute('d',shapes[score]);
    $('glyph').setAttribute('transform','scale(.46) translate('+(-centers[score])+' -72)');
    $('shot-letter').style.opacity='';
    position(origin,startY);
    grip.disabled=false;
    grip.setAttribute('aria-label','Shoot '+letters[score]+'. Arrow keys adjust angle and power. Space shoots.');
    if(keyPlay&&misses&&document.activeElement===document.body)grip.focus({preventScroll:true});
    if(misses>=3){preview();tell('Aim assist on · Space or tap the letter for a guided shot.')}
  }
  function projectile(){
    return {x:origin,y:startY,vx:power*Math.cos(angle),vy:-power*Math.sin(angle),spin:0,ground:0};
  }
  // Both the dotted line and the live shot call this exact fixed-step solver.
  function advance(p){
    const oldY=p.y;
    p.x+=p.vx*dt;p.y+=p.vy*dt+g*dt*dt/2;p.vy+=g*dt;p.spin+=p.vx*dt*.69;
    let hit='';
    function contact(x,y,r,kind){
      const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);
      if(d>=r||!d)return;
      const nx=dx/d,ny=dy/d,v=p.vx*nx+p.vy*ny;
      p.x=x+nx*r;p.y=y+ny*r;
      if(v<0){p.vx-=1.68*v*nx;p.vy-=1.68*v*ny;hit=kind}
    }
    contact(clamp(p.x,hoop+72,hoop+82),clamp(p.y,rimY-112,rimY+24),radius,'board');
    for(const side of [-54,54])contact(hoop+side,rimY,radius+3,'rim');
    if(!p.ground&&oldY<rimY&&p.y>=rimY&&p.vy>0&&Math.abs(p.x-hoop)<54-radius)return 'score';
    if(p.x<radius||p.x>width-radius){p.x=clamp(p.x,radius,width-radius);p.vx*=-.56}
    if(p.y>floor-radius){
      p.y=floor-radius;p.vy*=-.48;p.vx*=.69;p.ground++;hit='floor';
    }
    return hit;
  }
  function preview(){
    const p=projectile();
    let dots='';
    for(let i=1;i<=360;i++){
      const hit=advance(p);
      if(i%9===0&&p.y>2)dots+='M'+p.x+' '+p.y+'h.01';
      if(hit==='score'||p.ground)break;
    }
    $('path-dots').setAttribute('d',dots);
  }
  function wake(){
    if(!frame&&visible&&!document.hidden&&['flight','demo','return'].includes(state))frame=requestAnimationFrame(tick);
  }
  function fire(){
    if(state!=='ready'&&state!=='demo')return;
    const box=panel.getBoundingClientRect();
    visible=box.bottom>0&&box.top<innerHeight;
    state='flight';elapsed=carry=last=0;ball=projectile();
    panel.classList.remove('aiming');grip.disabled=!demo;
    $('path-dots').removeAttribute('d');
    if(!demo){shots++;stats();tell('');tone(310)}
    wake();
  }
  function showDemo(){
    if(state!=='ready'||drag)return;
    shown=demo=true;state='demo';elapsed=last=0;
    [angle,power]=target();preview();tell('Demo · Pull away from the hoop, then release.');
    wake();
  }
  function tick(now){
    frame=0;
    const delta=last?Math.min(.05,(now-last)/1000):0;last=now;elapsed+=delta;
    if(state==='demo'){
      if(elapsed>.92)fire();
    }else if(state==='return'){
      const t=Math.min(1,elapsed/.42),ease=1-(1-t)**3;
      position(ball.x+(origin-ball.x)*ease,ball.y+(startY-ball.y)*ease,ball.spin*(1-ease));
      if(t===1)ready();
    }else if(state==='flight'){
      carry+=delta;
      while(carry>=dt){
        carry-=dt;
        const hit=advance(ball);
        if(hit==='score'){position(ball.x,ball.y);basket();return}
        if(hit&&!demo)tone(hit==='rim'?530:150,.065);
        if(ball.ground>=3||elapsed>3.2){
          if(!demo){misses++;tell('Try again · '+letters[score]+' is still in play.')}
          if(quiet())ready();else{state='return';elapsed=0}
          break;
        }
      }
      position(ball.x,ball.y,quiet()?0:ball.spin);
    }
    wake();
  }
  function burst(x,y,count){
    if(quiet())return;
    for(let i=0;i<count;i++){
      const bit=document.createElement('i');
      bit.className='spark';bit.style.cssText='left:'+x+'px;top:'+y+'px;background:'+(i%3?'#dde1e7':'#ff6b21');
      footer.append(bit);
      const dx=(Math.random()-.5)*(count>20?footer.clientWidth:160);
      bit.animate([{transform:'translate(0,0)'},{transform:'translate('+dx*.65+'px,-'+(20+Math.random()*76)+'px) rotate(160deg)',offset:.38},{transform:'translate('+dx+'px,90px) rotate(430deg)',opacity:0}],{duration:520+Math.random()*540}).finished.finally(()=>bit.remove()).catch(()=>{});
    }
  }
  function fill(index){
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',shapes[index]);made.append(path);
    return path;
  }
  async function basket(){
    state='placing';
    const token=round;
    if(!quiet())$('net').animate([{transform:'none'},{transform:'translateX(6px) scaleY(1.45)'},{transform:'none'}],{duration:470});
    if(demo){ready();tell('Your turn · Drag the letter or choose Play Game.');return}
    tone(880,.22);
    const path=fill(score),box=path.getBoundingClientRect(),base=footer.getBoundingClientRect();
    const x=court.getBoundingClientRect().left-base.left+ball.x*scale,y=court.getBoundingClientRect().top-base.top+ball.y*scale;
    burst(x,y,12);$('shot-letter').style.opacity=0;
    if(!quiet()){
      path.style.opacity=0;
      const flying=document.createElementNS(ns,'svg');
      flying.classList.add('flying');
      attr(flying,{viewBox:(centers[score]-50)+' 22 100 100',width:box.height,height:box.height,'aria-hidden':true});
      const glyph=path.cloneNode();glyph.style.opacity=1;attr(glyph,{fill:'url(#chrome-shot)','fill-rule':'evenodd'});
      flying.append(glyph);footer.append(flying);
      const left=box.left-base.left+(box.width-box.height)/2,top=box.top-base.top;
      Object.assign(flying.style,{left:left+'px',top:top+'px'});
      const dx=x-left-box.height/2,dy=y-top-box.height/2;
      await flying.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+46*scale/box.height+')'},{transform:'none'}],{duration:610,easing:'cubic-bezier(.28,.05,.17,1)'}).finished.catch(()=>{});
      flying.remove();
      if(token!==round)return;
      path.style.opacity=1;
      path.animate([{opacity:.3},{opacity:1}],{duration:200});
      mark.dispatchEvent(new CustomEvent('basket-sweep'));
    }
    score++;misses=0;stats();
    if(score===7)finish(true);
    else{
      ready();tell(letters.slice(0,score)+' · '+letters[score]+' is next.');
      if(!quiet())$('shot-letter').animate([{opacity:0},{opacity:1}],{duration:320});
      if(keyPlay)grip.focus({preventScroll:true});
    }
  }
  function stop(){
    round++;cancelAnimationFrame(frame);frame=last=0;drag=null;
    footer.querySelectorAll('.flying,.spark').forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.remove()});
    panel.getAnimations({subtree:true}).forEach(a=>a.cancel());
  }
  async function finish(won){
    stop();state='finished';shown=true;
    const token=round;
    if(won&&(!best||shots<best)){best=shots;try{localStorage.knHoopsBest=best}catch{}}
    while(made.childElementCount<7)fill(made.childElementCount);
    for(const path of made.children)path.style.opacity=1;
    if(!quiet()){
      $('rig').animate([{transform:'none'},{transform:'translateY(-90px)',opacity:0}],{duration:430,fill:'forwards'});
      await panel.animate([{opacity:1},{opacity:0}],{duration:450,fill:'forwards'}).finished.catch(()=>{});
      if(token!==round)return;
    }
    panel.hidden=true;$('finish').hidden=false;
    $('finish-label').textContent=won?'7/7 — Perfect Finish.':'KRUSHNA';
    $('finish').querySelector('h2').hidden=!won;
    footer.classList.add('complete');
    if(!quiet()){
      mark.dispatchEvent(new CustomEvent('basket-sweep'));
      made.animate([{opacity:0},{opacity:1}],{duration:560});
      if(won)burst(footer.clientWidth/2,mark.getBoundingClientRect().top-footer.getBoundingClientRect().top+50,46);
    }
    $('rematch').focus({preventScroll:true});
  }
  let keyPlay=false;
  function reset(){
    stop();shown=true;state='ready';score=shots=misses=0;
    footer.classList.remove('complete');made.replaceChildren();
    panel.hidden=false;$('finish').hidden=true;
    stats();tell('');layout();
    grip.focus({preventScroll:true});
  }
  function interrupt(){
    shown=true;
    if(demo){stop();ready();tell('')}
  }
  listen(grip,'pointerdown',e=>{
    if(e.button!==0||drag)return;
    interrupt();if(state!=='ready')return;
    keyPlay=false;grip.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};
    panel.classList.add('aiming');preview();
  });
  function aim(e){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=(drag.x-e.clientX)/scale,dy=(e.clientY-drag.y)/scale;
    drag.distance=Math.hypot(dx,dy);
    if(drag.distance<5)return;
    const [ideal,speed]=target(),assist=misses>=3?.72:0;
    angle=clamp(Math.atan2(dy,dx),.15,1.55)*(1-assist)+ideal*assist;
    power=clamp(drag.distance*9,120,Math.min(1150,Math.sqrt(2*g*275)/Math.sin(angle)))*(1-assist)+speed*assist;
    preview();
  }
  listen(grip,'pointermove',aim);
  listen(grip,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    aim(e);const launch=drag.distance>=5||misses>=3;
    drag=null;
    if(launch)fire();else ready();
  });
  listen(grip,'lostpointercapture',()=>{if(drag)ready()});
  listen(grip,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape','Enter',' '].includes(e.key))return;
    e.preventDefault();interrupt();keyPlay=true;
    if(state!=='ready')return;
    if(e.key==='Escape'){ready();return}
    if(e.key==='Enter'||e.key===' '){if(!e.repeat)fire();return}
    angle=clamp(angle+(e.key==='ArrowLeft'?.025:e.key==='ArrowRight'?-.025:0),.2,1.52);
    power=clamp(power+(e.key==='ArrowUp'?12:e.key==='ArrowDown'?-12:0),120,Math.min(1150,760/Math.sin(angle)));
    preview();tell(Math.round(angle*180/Math.PI)+'° · Power '+Math.round(power/10));
  });
  listen(grip,'click',e=>{if(!e.detail&&state==='ready'){keyPlay=true;fire()}});
  listen($('launch'),'click',()=>{interrupt();if(state==='ready'){keyPlay=true;grip.focus();preview();tell('Adjust with arrows or press Space to shoot.')}});
  listen($('demo-shot'),'click',showDemo);
  listen($('retry'),'click',reset);listen($('rematch'),'click',reset);
  listen($('bypass'),'click',()=>{if(state!=='finished')finish(false)});
  listen($('mute'),'click',()=>{
    if(!window.AudioContext){tell('Audio is unavailable in this browser.');return}
    audio??=new AudioContext();audio.resume();sound=!sound;
    attr($('mute'),{'aria-pressed':sound});$('mute').textContent=sound?'Sound on':'Sound off';tone(490);
  });
  function sync(){
    if(!visible||document.hidden){cancelAnimationFrame(frame);frame=last=0;return}
    if(!shown&&!quiet()&&state==='ready')showDemo();
    wake();
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible&&!quiet())$('rig').animate([{transform:'translateY(-30px)',opacity:0},{transform:'none',opacity:1}],{duration:620});
    sync();
  });
  if(saved){
    ({score,shots,misses,shown}=saved);
    for(let i=0;i<score;i++)fill(i);
  }
  $('mute').textContent='Sound off';$('mute').setAttribute('aria-pressed','false');
  tell('');panel.hidden=false;$('finish').hidden=true;
  panel.inert=false;layout();stats();observer.observe(panel);
  const resize=new ResizeObserver(()=>{if(!panel.hidden&&Math.abs(court.clientWidth-width*scale)>.1)layout()});
  resize.observe(court);
  document.fonts.ready.then(()=>{if(!events.signal.aborted&&state==="ready")layout()});
  listen(document,'visibilitychange',sync);
  listen(window,'motionchange',()=>{if(quiet()&&demo)interrupt()});
  if(saved?.finished)finish(score===7);
  return ()=>{
    stop();events.abort();observer.disconnect();resize.disconnect();audio?.close();panel.inert=true;
    return {score,shots,misses,shown,finished:state==="finished"};
  };
};
