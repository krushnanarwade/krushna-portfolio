import {sharing} from './scorecard.js';
import {situation,accuracy,replayOf,modes} from './match.js';
import {step,advance,delivery,newScore,swing,clamp} from './innings.js';
import {suggest} from './bat.js';
import {flat} from './flat.js';

const $=id=>document.getElementById(id);
const quiet=()=>document.documentElement.classList.contains('still');
function audio(){
  let ctx,noise,gain,enabled=false;
  const volumeScale=Number($('volumeKN').value)/100;
  function note(hz,len,volume,wait=0){
    if(!enabled||!ctx||!volumeScale)return;
    volume*=volumeScale;
    const t=ctx.currentTime+wait,g=ctx.createGain(),src=hz?ctx.createOscillator():ctx.createBufferSource();
    if(hz){src.frequency.value=hz;src.frequency.exponentialRampToValueAtTime(hz*.76,t+len)}
    else src.buffer=noise;
    g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    src.connect(g).connect(ctx.destination);src.start(t);src.stop(t+len);
  }
  function enable(on){
    enabled=on;
    if(!on){ctx?.suspend();return}
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=1;i<data.length;i++)data[i]=.83*data[i-1]+.17*(2*Math.random()-1);
      const bg=ctx.createBufferSource();gain=ctx.createGain();
      bg.buffer=noise;bg.loop=true;gain.gain.value=.036*volumeScale;
      bg.connect(gain).connect(ctx.destination);bg.start();
    }
    ctx.resume();
  }
  return {enable,note,ambience:v=>{if(gain)gain.gain.setTargetAtTime(v*volumeScale,ctx.currentTime,.12)},close:()=>ctx?.close()};
}
export function play({canvas:surface,stadium,arena,mode,demo,config,letters,saved,quit}){
  const score=saved?.score||newScore(),key='knCricket_'+mode;
  const events=new AbortController(),fx=audio();
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  sharing(listen,score,mode,demo);
  let d=saved?.ball||delivery(score,mode,config),best=0,paused=false,finished=false,visible=true;
  let view,raf=0,last=0,carry=0,sound=false,pointer,finishAt=0,skip=false;
  try{best=+localStorage[key]||0}catch{}
  const field=$('field'),hud=$('playHUD'),label=$('resultKN'),bar=$('gauge').firstChild;
  function camera(fallback=false){
    const canvas=fallback?document.createElement('canvas'):surface;
    field.replaceChildren(canvas);
    if(!fallback){
      try{
        view=stadium(canvas,config.quality,config.fov);
        listen(canvas,'webglcontextlost',e=>{
          e.preventDefault();view.dispose();camera(true);draw();
        });
        return;
      }catch{canvas.remove();return camera(true)}
    }
    $('cameraKN').hidden=true;view=flat(canvas);$('angleKN').hidden=true;
  }
  $('cameraKN').hidden=false;$('angleKN').hidden=false;camera(!stadium);
  let intro=3,replay=null,previous=saved?.previous||null;
  if(!saved&&!quiet()&&!arena.dataset.introduced){
    intro=0;arena.dataset.introduced='yes';$('knIntro').hidden=false;
  }
  function finishIntro(){intro=3;$('knIntro').hidden=true;arena.focus({preventScroll:true})}
  listen($('skipKN'),'click',finishIntro);
  function draw(){
    const frame=replay?.copy||d;
    frame.camera=replay?$('angleKN').value:config.camera||'behind';
    view?.draw(frame,quiet(),finished&&!replay?d.time-finishAt:0,intro);
  }
  function display(){
    $('broadcast').hidden=!!replay;
    hud.hidden=paused||finished||!!replay;
    $('freeze').hidden=hud.hidden;
    $('breakKN').hidden=!paused||!!replay;
    $('wonKN').hidden=!finished||!!replay;
    $('progressKN').hidden=mode!=='name'||!!replay;
    $('targetKN').hidden=mode==='name'||!!replay||finished||paused;
    $('cinemaKN').hidden=!replay;
    $('analysisKN').hidden=true;
  }
  function endReplay(){
    replay=null;stop();display();draw();
    if(!paused&&!finished){arena.focus({preventScroll:true});fx.enable(sound);wake()}
    else $(finished?'againKN':'resumeKN').focus({preventScroll:true});
  }
  function startReplay(){
    const source=d.phase==='result'?d:previous;
    if(!source||replay||intro<2.5)return;
    field.querySelectorAll('i').forEach(star=>star.remove());
    release(true);stop();replay=replayOf(source);display();wake();
    $('skipReplay').focus({preventScroll:true});
  }
  listen($('replayKN'),'click',startReplay);
  listen($('skipReplay'),'click',endReplay);listen($('returnKN'),'click',endReplay);
  function review(){
    const shot=d.phase==='result'?d:previous;
    if(!shot)return;
    const impact=shot.contact;
    $('shotKN').textContent=[shot.type+' '+shot.speed.toFixed(1)+' km/h',shot.swing?.shot,shot.swing?.timing,
      impact?.zone,impact&&impact.speed.toFixed(1)+' km/h exit',impact&&impact.angle.toFixed(1)+'° launch',
      impact&&impact.direction.toFixed(1)+'° direction',impact&&shot.dist.toFixed(1)+' m',shot.feedback].filter(Boolean).join(' · ');
    const c=$('wheelKN').getContext('2d');
    c.clearRect(0,0,260,180);c.strokeStyle='#879686';c.beginPath();c.ellipse(130,90,112,82,0,0,Math.PI*2);c.stroke();
    for(const item of score.history){
      if(item.angle==null)continue;
      const theta=item.angle*Math.PI/180,len=Math.min(1,item.distance/61);
      c.strokeStyle=item.runs===6?'#d4af37':item.wicket?'#ed6356':'#dde1e7';
      c.beginPath();c.moveTo(130,106);c.lineTo(130+104*len*Math.sin(theta),106-96*len*Math.cos(theta));c.stroke();
    }
    $('breakKN').hidden=$('wonKN').hidden=true;$('analysisKN').hidden=false;$('backKN').focus();
  }
  for(const id of ['reviewKN','finalReview'])listen($(id),'click',review);
  listen($('backKN'),'click',display);
  function updateTarget(){
    const m=situation(mode,score),tail=score.history.slice(-6).map(x=>x.wicket?'W':x.runs).join(' ');
    d.targetText=m.info;
    $('deliveryKN').textContent=d.type+' · '+d.speed.toFixed(1)+' km/h';
    $('targetKN').textContent=(m.left===1&&m.target?'LAST BALL · ':'')+m.info+(tail?'   /   '+tail:'');
    $('reviewKN').disabled=!previous&&d.phase!=='result';
  }

  const resize=new ResizeObserver(()=>{view?.resize();draw()});resize.observe(field);
  function stats(){
    $('runs').textContent='KN7  '+score.runs+'/'+score.wickets;
    $('balls').textContent=Math.floor(score.balls/6)+'.'+score.balls%6+' OV';
    $('records').textContent=summary()+' · '+score.hits+' hits · '+score.wickets+' wickets';
    letters(score.letters,!!d.runs);updateTarget();
  }
  function summary(){
    const count=(n,word)=>n+' '+word+(n===1?'':'s');
    return [count(score.runs,'run'),count(score.balls,'ball'),count(score.fours,'four'),score.sixes+(score.sixes===1?' six':' sixes'),'Best '+best].join(' · ');
  }
  function cue(){
    const swingTime=d.time+.27-d.at,now=Math.abs(swingTime)<=d.window;
    // Reserve the centre for the airborne ball.
    const opacity=d.phase==='flight'||d.phase==='hit'?'0':'1';
    if($('targetKN').style.opacity!==opacity)$('targetKN').style.opacity=opacity;
    const active=d.phase==='flight'&&!d.swing;
    label.classList.toggle('bowled',!!d.wicket);
    $('gauge').hidden=!config.assist;
    const msg=d.runs===6?'SIX · '+Math.round(d.dist)+' m':d.feedback||(active&&now&&config.assist?'Swing now':d.type);
    if(label.textContent!==msg){
      label.textContent=msg;
      label.style.color=active&&now&&config.assist?'#4ade80':'#f5f5f7';
      if(d.runs>=4&&!quiet())label.animate([{transform:'scale(1.7) translateY(-14px)'},{transform:'none'}],{duration:540});
    }
    const aim=(d.direction&&!d.swing?d.direction+' · ':'')+(demo?'Demo · ':'')+(d.swing?.shot||suggest(d))+' · '+Math.round(d.speed)+' km/h';
    const special=$('specialKN');
    const unavailable=demo||d.phase==='hit'||d.phase==='result';
    $('runKN').hidden=demo||d.phase!=='hit'||!d.ground;
    $('runKN').textContent=d.runIntent?'Run · '+d.completedRuns:'Run';
    for(const id of ['loftKN','defendKN','stickKN'])if($(id).hidden!==unavailable)$(id).hidden=unavailable;
    const status=score.meter===100?'Helicopter shot ready':'The Finisher';
    if(special.title!==status){special.title=status;special.setAttribute('aria-label',status)}
    special.disabled=demo||score.meter<100||!!d.swing||d.phase!=='flight';
    const title=score.meter===100?'H · Ready':'H · '+score.meter+'%';
    if(special.textContent!==title)special.textContent=title;
    if(special.style.getPropertyValue('--fill')!==score.meter+'%')special.style.setProperty('--fill',score.meter+'%');
    if($('aimKN').textContent!==aim)$('aimKN').textContent=aim;
    bar.style.transform='translateX('+Math.round(100*clamp(.5+swingTime*.2/d.window))+'%)';
    const action=finished||['hit','result'].includes(d.phase)?'Skip':'Drive';
    if($('hitKN').textContent!==action)$('hitKN').textContent=action;
    $('hitKN').hidden=demo&&$('hitKN').textContent==='Drive';
  }
  function wake(){
    if(visible&&!paused&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);
  }
  function stop(){
    cancelAnimationFrame(raf);last=raf=0;fx.enable(false);
  }
  function pause(on){
    if(replay){endReplay();if(finished||paused)return}
    if(finished||paused===on)return;
    release(true);paused=on;$('breakKN').hidden=!on;hud.hidden=on;$('freeze').hidden=on;
    display();$('knIntro').hidden=on||intro>=2.5;
    if(on){stop();$('resumeKN').focus({preventScroll:true})}
    else{arena.focus({preventScroll:true});fx.enable(sound);wake()}
  }
  function finish(){
    finished=true;finishAt=d.time;
    $('freeze').hidden=true;hud.hidden=true;$('wonKN').hidden=false;
    const result=situation(mode,score).result,won=result==='Won';
    d.won=won||result==='Complete';
    $('victory').textContent=demo?'DEMO COMPLETE':won?'FINISHED IN STYLE.':result==='Lost'?'CHALLENGE LOST':result==='Tie'?'MATCH TIED':mode==='over'?'SUPER OVER COMPLETE':'WELL PLAYED!';
    $('wonKN').querySelector('strong').textContent=won?'KRUSHNA 07':'KRUSHNA';
    $('wonKN').querySelector('p').textContent=won?"You handled the pressure. Let's build something together.":mode==='name'?"You built my name. Let's build something together.":modes[mode];
    $('totals').textContent=summary()+' · '+accuracy(score)+'% timed';
    $('targetKN').hidden=true;
    $('againKN').textContent=mode==='hero'?'Retry':'Play Again';

    $('againKN').focus({preventScroll:true});
    if(won||result==='Complete')[392,494,587,784].forEach((f,i)=>fx.note(f,.32,.084,.14*i));
    if(!quiet()&&(mode==='name'||won)){
      for(const x of [15,80,35,68]){
        for(let i=0;i<12;i++){
          const star=document.createElement('i');
          star.style.cssText='position:absolute;top:'+ (x%30+8)+'%;left:'+x+'%;width:3px;height:4px;background:'+(i%2?'#d4af37':'white')+';pointer-events:none';
          field.append(star);
          star.animate([{transform:'scale(0)'},{transform:'rotate('+30*i+'deg) translateX(85px)',opacity:0}],{delay:x*9,duration:850}).finished.finally(()=>star.remove());
        }
      }
    }
  }
  function situationLast(){return mode==='hero'||(mode==='finisher'&&score.balls===5)}
  function tick(){
    const prev=d.phase,bounced=d.down;
    if(demo&&!d.swing){d.loft=score.balls%2===0;d.side=score.balls%3-1;if(d.time+.27>=d.at)swing(d)}
    advance(d);
    if(d.time<0&&Math.floor(d.time*2)!==Math.floor((d.time-step)*2))fx.ambience(situationLast()?.009:mode==='finisher'?.045+.01*score.balls:.036);
    if(prev==='run'&&d.phase==='flight')fx.note(330,.065,.035);
    if(prev==='run'&&Math.floor(d.time*6)!==Math.floor((d.time-step)*6))fx.note(76,.09,.024);
    if(situationLast()&&d.time<0&&Math.floor(d.time*2)!==Math.floor((d.time-step)*2))fx.note(64,.22,.125);
    if(!bounced&&d.down)fx.note(135,.14,.12);
    if(d.phase==='hit'&&prev!=='hit'){const v=d.contact.transfer*(d.swing.soft?.35:1);
      // Short leather transient followed by two damped blade resonances.
      fx.note(0,.044,.8*v);fx.note(860-565*v,.126,.19*v);
      fx.note(1460-680*v,.074,.064*v,.003);fx.note(177,.165,.084*v,.005);
      if(d.swing.special)fx.note(150,.24,.25);
      if(config.haptic&&!demo)navigator.vibrate?.(Math.round(32*v))}
    if(d.phase==='result'&&prev!=='result'){
      if(!demo&&mode!=='practice'&&score.runs>best){
        best=score.runs;try{localStorage[key]=best}catch{}
      }
      if(d.wicket&&!d.caught){fx.note(730,.1,.13);fx.note(430,.16,.1,.07)}
      if(d.runs){fx.note(0,.98,d.runs===6?.82:d.runs===4?.57:.23);fx.note(680,.21,.092,.11)}
      stats();
    }
  }
  function frame(ts){
    raf=0;
    const dt=last?Math.min(.09,(ts-last)/1000):0;last=ts;
    if(replay){
      if(replay.play(dt)){endReplay();return}
      draw();wake();return;
    }
    if(intro<2.5){
      intro+=dt;
      if(quiet()||intro>=2.5)finishIntro();
      draw();wake();return;
    }
    if(finished){

      d.time+=dt;draw();
      if(d.time-finishAt>(quiet()?.9:1.85)){stop();return}
    }else{
      const fast=d.phase==='hit'?(d.time-d.impact<.083&&d.swing.loft&&!quiet()?.57:d.swing.special&&!quiet()&&d.time-d.impact<.46?1:3.7):1;
      carry+=dt*fast;
      while(carry>=step){tick();carry-=step}
      if(skip){while(d.phase==='hit')tick()}
      if(d.phase==='result'&&(skip||d.time-d.end>.97)){
        if(situation(mode,score).result)finish();
        else{
          previous=d;
          const next=delivery(score,mode,config);
          next.initialField=d.fielders.map(p=>({...p}));
          next.fielders=next.initialField.map(p=>({...p}));
          next.direction=d.direction;next.bearing=d.bearing;next.side=d.side;next.loft=d.loft;next.defend=d.defend;next.aim=d.aim;d=next;updateTarget();
        }
      }
      skip=false;cue();draw();
    }
    wake();
  }
  function hit(charge=0){
    if(paused||finished||replay||intro<2.5)return;
    arena.focus({preventScroll:true});
    if(['hit','result'].includes(d.phase))skip=true;
    else if(!demo)swing(d,charge);
  }
  function aim(key){
    if((d.swing&&d.phase==='flight')||demo||paused||finished)return;
    d.bearing=null;d.direction='';d.aim=0;
    if(key==='a'||key==='d'){const side=key==='a'?-1:1;d.side=d.side===side?0:side}
    else{d.loft=false;d.defend=key==='s';if(key==='w')d.side=0}
    d.manual='';
  }
  let held=null;
  function begin(){
    if(paused||finished||demo||replay||intro<2.5||held!==null)return;
    held=performance.now();
    $('hitKN').classList.add('holding');
  }
  function release(cancel=false){
    const charge=held===null?0:clamp((performance.now()-held-110)/580);
    held=null;$('hitKN').classList.remove('holding');
    if(cancel)d.loft=d.defend=false;
    if(!cancel){
      hit(charge);
      d.loft=false;d.defend=false;
    }
  }
  function switchCamera(){
    if($('cameraKN').hidden)return;
    config.camera=config.camera==='behind'?'first':'behind';
    $('viewKN').value=config.camera;
    draw();
  }
  listen($('cameraKN'),'click',switchCamera);
  const stick=$('stickKN');
  let thumb=null;
  function direct(e){
    if(e.pointerId!==thumb||paused||finished||demo||replay)return;
    const r=stick.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const length=Math.hypot(x,y),scale=Math.min(1,r.width*.3/(length||1));
    stick.firstChild.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
    const angle=length<9?0:Math.atan2(x,-y);
    d.bearing=Math.max(-2.2,Math.min(2.2,angle));
    d.side=Math.abs(angle)<.2?0:Math.sign(angle);
    const sector=[.2,.5,.87,1.25,1.88].filter(limit=>Math.abs(angle)>=limit).length;
    d.direction=(angle>0?['Straight','Long-off','Extra cover','Cover','Point','Third man']:
      ['Straight','Long-on','Mid-wicket','Mid-wicket','Square leg','Fine leg'])[sector];
  }
  listen(stick,'pointerdown',e=>{thumb=e.pointerId;stick.setPointerCapture(thumb);direct(e)});
  listen(stick,'pointermove',direct);
  listen(stick,'lostpointercapture',e=>{if(thumb===e.pointerId){thumb=null;stick.firstChild.style.transform=''}});
  listen(field,'contextmenu',e=>{if(!paused&&!finished&&!replay)e.preventDefault()});
  function choose(target,button){
    if(target===$('loftKN')||button===2){d.manual='';d.loft=true;d.defend=false}
    else if(target===$('defendKN')){d.manual='';d.loft=false;d.defend=true}
    else if(!d.manual){d.loft=false;if(target===$('hitKN'))d.defend=false}
  }
  for(const target of [field,$('hitKN'),$('loftKN'),$('defendKN')]){
    if(target!==field&&target!==$('hitKN'))listen(target,'click',e=>{if(!e.detail){choose(target,0);hit();d.defend=d.loft=false}});

    listen(target,'pointerdown',e=>{
      if(!pointer&&!paused&&!finished&&!replay&&intro>=2.5&&(e.button===0||e.button===2)){choose(target,e.button);pointer=e;target.setPointerCapture(e.pointerId);begin()}
    });
    listen(target,'pointercancel',()=>{pointer=null;release(true)});
    listen(target,'pointerup',e=>{
      if(pointer?.pointerId!==e.pointerId)return;
      const x=e.clientX-pointer.clientX,y=e.clientY-pointer.clientY;pointer=null;
      if(target===field&&e.pointerType!=='mouse'&&Math.hypot(x,y)>23){
        release(true);aim(Math.abs(x)>Math.abs(y)?x<0?'a':'d':y<0?'w':'s');
      }else release();
    });
  }
  listen(field,'pointermove',e=>{
    if(e.pointerType!=='mouse'||pointer||demo||paused||d.swing||finished)return;
    const box=field.getBoundingClientRect();
    d.direction='';d.bearing=null;
    d.aim=(clamp((e.clientX-box.left)/box.width)-.5)*.32;
  });
  listen(arena,'keyup',e=>{
    if(e.key===' '&&held!==null){e.preventDefault();release()}
  });
  listen(window,'blur',()=>release(true));

  function special(){
    if(!demo&&!paused&&!finished&&!replay&&intro>=2.5&&swing(d,1,true))arena.focus({preventScroll:true});
  }
  listen($('specialKN'),'click',special);
  listen(arena,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select'))return;
    const k=({ArrowUp:'w',ArrowDown:'s',ArrowRight:'d',ArrowLeft:'a'})[e.key]||e.key.toLowerCase();
    if(replay){if(k==='escape'||k==='r')endReplay();return}
    if(!$('shareKN').hidden)return;
    if(k==='c'&&!e.repeat){switchCamera();return}
    if(k==='r'&&!e.repeat){startReplay();return}
    if(finished)return;
    if(k==='h'&&!e.repeat){special();return}
    if(k==='escape'){if(!arena.classList.contains('expanded'))pause(!paused);return}
    if(paused||!['a','d','w','s',' ','m'].includes(k)||k===' '&&e.target!==arena)return;
    e.preventDefault();if(e.repeat)return;
    if(k===' '){if(!d.manual)d.loft=false;begin()}else if(k==='m')$('sound').click();else aim(k);
  });
  listen($('runKN'),'click',()=>{if(d.phase==='hit'&&d.ground)d.runIntent=!d.runIntent});
  listen(arena,'keydown',e=>{if(e.key.toLowerCase()==='r'&&d.phase==='hit'&&d.ground){e.preventDefault();d.runIntent=!d.runIntent}});
  listen($('hitKN'),'click',e=>{if(!e.detail)hit()});listen($('freeze'),'click',()=>pause(true));
  listen($('resumeKN'),'click',()=>pause(false));listen($('quitKN'),'click',quit);
  function visibility(){
    if(!visible||document.hidden){if(replay)endReplay();pause(true);stop()}
    else if(finished&&d.time-finishAt<1.85)wake();
  }
  listen(document,'visibilitychange',visibility);
  listen(window,'pagehide',()=>pause(true));
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')pause(true)},{capture:true,signal:events.signal});
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()});
  observer.observe(arena);
  $('progressKN').hidden=mode!=='name';$('broadcast').hidden=$('freeze').hidden=hud.hidden=false;
  display();arena.focus({preventScroll:true});stats();cue();draw();wake();
  return {
    sound(on){sound=on;fx.enable(on&&!paused&&!finished)},
    save(){if(!finished&&!demo)return {score,ball:d,previous}},
    dispose(){
      stop();events.abort();observer.disconnect();resize.disconnect();view.dispose();view=null;fx.close();$('progressKN').hidden=false;
    }
  };
}
