// Desktop choreography. The page remains usable before this script loads.
gsap.registerPlugin(ScrollTrigger);
let context;
function letters(el){
  if(!el.children.length){
    const chars=[...el.textContent].map(char=>{
      const part=document.createElement('i');
      part.textContent=char;
      part.className='glyph';
      return part;
    });
    el.replaceChildren(...chars);
  }
  return [...el.children];
}
const word=letters(document.querySelector('footer div'));
function setup(){
  const events=new AbortController();
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
  const scroll=(trigger,start='top 94%',end='top 54%')=>({trigger,start,end,scrub:.4});
  gsap.from('#about h2',{y:52,letterSpacing:'-.1em',scrollTrigger:scroll('#about h2')});
  gsap.from('.shot img',{clipPath:'inset(45% 0% 45% 0% round 16px)',scale:1.18,scrollTrigger:scroll('.shot')});
  gsap.from('#work .project>div',{x:-34,scrollTrigger:scroll('#work .project')});
  gsap.utils.toArray('.projects article').forEach((row,i)=>{
    gsap.from(row,{y:40,rotationY:i%2?-7:7,transformPerspective:950,
      scrollTrigger:scroll(row,'top 98%','top 68%')});
  });
  gsap.from('#services .cards>div',{y:42,stagger:.16,scrollTrigger:scroll('#services .cards')});
  gsap.from('figure',{clipPath:'inset(0% 48% 0% 48% round 20px)',scrollTrigger:scroll('figure')});
  gsap.fromTo('figure img',{scale:1.14,yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:scroll('figure','top bottom','bottom top')});
  gsap.utils.toArray('.projects article h3').forEach(title=>{
    gsap.from(title,{clipPath:'inset(0 90% 0 0)',scrollTrigger:scroll(title,'top 99%','top 79%')});
  });
  gsap.from('.orbit',{scale:.89,rotateX:15,transformPerspective:1200,scrollTrigger:scroll('.orbit')});
  gsap.from('#contact h2',{letterSpacing:'-.11em',scrollTrigger:scroll('#contact h2')});
  gsap.from(word,{yPercent:34,stagger:.04,scrollTrigger:scroll('footer','top bottom','max')});
  document.querySelectorAll('details').forEach(el=>listen(el,'toggle',()=>ScrollTrigger.refresh()));

  // A damped spring settles buttons after the pointer leaves.
  const springs=new Set();
  function step(){
    for(const s of springs){
      for(const k of ['x','y']){
        const v='v'+k;
        s[v]=(s[v]+(s['target'+k]-s[k])*.15)*.74;
        s[k]+=s[v];
      }
      s.el.style.translate=s.x+'px '+s.y+'px';
      if(Math.abs(s.vx)+Math.abs(s.vy)+Math.abs(s.targetx-s.x)+Math.abs(s.targety-s.y)<.04)springs.delete(s);
    }
    if(!springs.size)gsap.ticker.remove(step);
  }
  const buttons=gsap.utils.toArray('.button,.actions a,.source');
  for(const el of buttons){
    const s={el,x:0,y:0,vx:0,vy:0};
    function target(x,y){
      s.targetx=x;s.targety=y;
      if(!springs.size)gsap.ticker.add(step);
      springs.add(s);
    }
    listen(el,'pointermove',e=>{
      const r=el.getBoundingClientRect();
      target((e.clientX-r.left-r.width/2)*.18,(e.clientY-r.top-r.height/2)*.24);
    });
    listen(el,'pointerleave',()=>target(0,0));
  }
  const displacement=document.querySelector('feDisplacementMap');
  const images=gsap.utils.toArray('.shot,figure,.preview');
  for(const el of images){
    const img=el.querySelector('img');
    listen(el,'pointerenter',()=>{
      img.style.filter='url(#ripple)';
      gsap.fromTo(displacement,{attr:{scale:28}},{attr:{scale:0},duration:.68,overwrite:true,onComplete:()=>img.style.filter=''});
    });
    listen(el,'pointermove',e=>{
      const r=el.getBoundingClientRect();
      el.style.transform='perspective(950px) rotateY('+((e.clientX-r.left)/r.width-.5)*12+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*10+'deg)';
    });
    listen(el,'pointerleave',()=>{el.style.transform='';img.style.filter=''});
  }
  for(const glyph of [...word]){
    listen(glyph,'pointerenter',()=>gsap.to(glyph,{y:-7,duration:.18,overwrite:'auto'}));
    listen(glyph,'pointerleave',()=>gsap.to(glyph,{y:0,duration:.6,ease:'elastic.out(1,.45)',overwrite:'auto'}));
  }
  return ()=>{
    events.abort();
    gsap.ticker.remove(step);

    gsap.killTweensOf([...word,displacement]);

    buttons.forEach(el=>el.style.translate='');
    images.forEach(el=>{el.style.transform='';el.querySelector('img').style.filter=''});
    [...word].forEach(el=>el.style.transform='');
  };
}
effects=enabled=>{
  if(enabled&&!context)context=gsap.context(setup);
  if(!enabled&&context){context.revert();context=null}
};
effects(desktop.matches&&!still);
