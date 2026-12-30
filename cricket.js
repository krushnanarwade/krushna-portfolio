import {step,advance,delivery,newScore,swing,clamp} from './innings.js';
import {stadium,flat} from './stadium.js';

const $=id=>document.getElementById(id);
const quiet=()=>document.documentElement.classList.contains('still');
function audio(){
  let ctx,noise,enabled=false;
  function note(hz,len,volume,wait=0){
    if(!enabled||!ctx)return;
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
      const bg=ctx.createBufferSource(),gain=ctx.createGain();
      bg.buffer=noise;bg.loop=true;gain.gain.value=.036;
      bg.connect(gain).connect(ctx.destination);bg.start();
    }
    ctx.resume();
  }
  return {enable,note,close:()=>ctx?.close()};
}
export function play({arena,mode,demo,letters,saved,quit}){
  const score=saved?.score||newScore(),key='knCricket_'+mode;
  const events=new AbortController(),fx=audio();
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  let d=saved?.ball||delivery(score,mode),best=0,paused=false,finished=false,visible=true;
  let view,raf=0,last=0,carry=0,sound=false,pointer,finishAt=0,skip=false;
  try{best=+localStorage[key]||0}catch{}
  const field=$('field'),hud=$('playHUD'),label=$('resultKN'),bar=$('gauge').firstChild;
  function camera(fallback=false){
    const canvas=document.createElement('canvas');
    field.replaceChildren(canvas);
    if(!fallback){
      try{
        view=stadium(canvas);
        listen(canvas,'webglcontextlost',e=>{
          e.preventDefault();view.dispose();camera(true);draw();
        });
        return;
      }catch{canvas.remove();return camera(true)}
    }
    view=flat(canvas);
  }
  camera();
  function draw(){view?.draw(d,quiet(),finished?d.time-finishAt:0)}
  const resize=new ResizeObserver(()=>{view?.resize();draw()});resize.observe(field);
  function stats(){
    $('runs').textContent=score.runs+' runs';
    $('balls').textContent=score.balls+(mode==='over'?'/6':'')+(score.balls===1&&mode!=='over'?' ball':' balls');
    $('records').textContent=summary()+' · '+score.hits+' hits · '+score.wickets+' wickets';
    letters(score.letters,!!d.runs);
  }
  function summary(){
    return score.runs+' runs · '+score.balls+' balls · '+score.fours+' fours · '+score.sixes+' sixes · Best '+best;
  }
  function cue(){
    const swingTime=d.time+.27-d.at,now=Math.abs(swingTime)<=d.window;
    const active=d.phase==='flight'&&!d.swing;
    label.classList.toggle('bowled',!!d.wicket);
    const msg=d.feedback||(active&&now?'Swing now':d.type);
    if(label.textContent!==msg){
      label.textContent=msg;
      label.style.color=active&&now?'#4ade80':'#f5f5f7';
      if(d.runs>=4&&!quiet())label.animate([{transform:'scale(1.7) translateY(-14px)'},{transform:'none'}],{duration:540});
    }
    const aim=(demo?'Demo · ':'')+['Left','Straight','Right'][1+d.side]+' · '+(d.loft?'Loft':'Ground');
    if($('aimKN').textContent!==aim)$('aimKN').textContent=aim;
    bar.style.transform='translateX('+Math.round(100*clamp(.5+swingTime*.2/d.window))+'%)';
    const action=finished||['hit','result'].includes(d.phase)?'Skip':'HIT';
    if($('hitKN').textContent!==action)$('hitKN').textContent=action;
    $('hitKN').hidden=demo&&$('hitKN').textContent==='HIT';
  }
  function wake(){
    if(visible&&!paused&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);
  }
  function stop(){
    cancelAnimationFrame(raf);last=raf=0;fx.enable(false);
  }
  function pause(on){
    if(finished||paused===on)return;
    paused=on;$('breakKN').hidden=!on;hud.hidden=on;$('freeze').hidden=on;
    if(on){stop();$('resumeKN').focus({preventScroll:true})}
    else{arena.focus({preventScroll:true});fx.enable(sound);wake()}
  }
  function finish(){
    finished=true;finishAt=d.time;
    $('freeze').hidden=true;hud.hidden=true;$('wonKN').hidden=false;
    $('victory').textContent=demo?'DEMO COMPLETE':mode==='over'?'SUPER OVER COMPLETE':'WELL PLAYED!';
    $('wonKN').querySelector('p').textContent=mode==='over'?"Let's build something together.":"You built my name. Let's build something together.";
    $('totals').textContent=summary();
    $('againKN').focus({preventScroll:true});
    [392,494,587,784].forEach((f,i)=>fx.note(f,.32,.084,.14*i));
    if(!quiet()&&mode==='name'){
      for(const x of [15,80,35,68]){
        for(let i=0;i<12;i++){
          const star=document.createElement('i');
          star.style.cssText='position:absolute;top:'+ (x%30+8)+'%;left:'+x+'%;width:3px;height:4px;background:white;pointer-events:none';
          field.append(star);
          star.animate([{transform:'scale(0)'},{transform:'rotate('+30*i+'deg) translateX(85px)',opacity:0}],{delay:x*9,duration:850}).finished.finally(()=>star.remove());
        }
      }
    }
  }
  function tick(){
    const prev=d.phase,bounced=d.down;
    if(demo&&!d.swing){d.loft=score.balls%2===0;d.side=score.balls%3-1;if(d.time+.27>=d.at)swing(d)}
    advance(d);
    if(!bounced&&d.down)fx.note(135,.14,.12);
    if(d.phase==='hit'&&prev!=='hit'){fx.note(0,.1,.88);fx.note(305,.11,.18)}
    if(d.phase==='result'&&prev!=='result'){
      if(!demo&&mode!=='practice'&&score.runs>best){
        best=score.runs;try{localStorage[key]=best}catch{}
      }
      if(d.wicket){fx.note(730,.1,.13);fx.note(430,.16,.1,.07)}
      if(d.runs){fx.note(0,.98,d.runs>=4?.6:.23);fx.note(680,.21,.092,.11)}
      stats();
    }
  }
  function frame(ts){
    raf=0;
    const dt=last?Math.min(.09,(ts-last)/1000):0;last=ts;
    if(finished){
      d.time+=dt;draw();
      if(d.time-finishAt>(quiet()?.9:1.85)){stop();return}
    }else{
      const fast=d.phase==='hit'?(d.time-d.impact<.083&&d.loft&&!quiet()?.57:3.7):1;
      carry+=dt*fast;
      while(carry>=step){tick();carry-=step}
      if(skip){while(d.phase==='hit')tick()}
      if(d.phase==='result'&&(skip||d.time-d.end>.97)){
        if(score.letters===7||mode==='over'&&score.balls===6)finish();
        else{
          const next=delivery(score,mode);next.side=d.side;next.loft=d.loft;d=next;
        }
      }
      skip=false;cue();draw();
    }
    wake();
  }
  function hit(){
    if(paused||finished)return;
    arena.focus({preventScroll:true});
    if(['hit','result'].includes(d.phase))skip=true;
    else if(!demo)swing(d);
  }
  function aim(key){
    if((d.swing&&d.phase==='flight')||demo||paused||finished)return;
    if(key==='a'||key==='d'){const side=key==='a'?-1:1;d.side=d.side===side?0:side}
    else d.loft=key==='w';
  }
  listen(field,'pointerdown',e=>{
    if(e.isPrimary&&e.button===0){pointer=e;field.setPointerCapture(e.pointerId)}
  });
  listen(field,'pointercancel',()=>pointer=null);
  listen(field,'pointerup',e=>{
    if(pointer?.pointerId!==e.pointerId)return;
    const x=e.clientX-pointer.clientX,y=e.clientY-pointer.clientY;pointer=null;
    if(Math.hypot(x,y)<23)hit();
    else aim(Math.abs(x)>Math.abs(y)?x<0?'a':'d':y<0?'w':'s');
  });
  listen(arena,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||finished)return;
    const k=({ArrowUp:'w',ArrowDown:'s',ArrowRight:'d',ArrowLeft:'a'})[e.key]||e.key.toLowerCase();
    if(k==='escape'){pause(!paused);return}
    if(paused||!['a','d','w','s',' ','m'].includes(k)||k===' '&&e.target!==arena)return;
    e.preventDefault();if(e.repeat)return;
    if(k===' ')hit();else if(k==='m')$('sound').click();else aim(k);
  });
  listen($('hitKN'),'click',hit);listen($('freeze'),'click',()=>pause(true));
  listen($('resumeKN'),'click',()=>pause(false));listen($('quitKN'),'click',quit);
  function visibility(){
    if(!visible||document.hidden){pause(true);stop()}
    else if(finished&&d.time-finishAt<1.85)wake();
  }
  listen(document,'visibilitychange',visibility);
  listen(window,'pagehide',()=>pause(true));
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')pause(true)},{capture:true,signal:events.signal});
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()});
  observer.observe(arena);
  $('progressKN').hidden=mode!=='name';$('broadcast').hidden=$('freeze').hidden=hud.hidden=false;
  arena.focus({preventScroll:true});stats();cue();draw();wake();
  return {
    sound(on){sound=on;fx.enable(on&&!paused&&!finished)},
    save(){if(!finished&&!demo)return {score,ball:d}},
    dispose(){
      stop();events.abort();observer.disconnect();resize.disconnect();view.dispose();view=null;fx.close();$('progressKN').hidden=false;
    }
  };
}
