// Desktop choreography. The page remains usable before this script loads.
gsap.registerPlugin(ScrollTrigger);
let context;
function setup(){
  const events=new AbortController();
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
  const scroll=(trigger,start='top 94%',end='top 54%')=>({trigger,start,end,scrub:.4});
  gsap.from('#about h2',{y:52,letterSpacing:'-.1em',scrollTrigger:scroll('#about h2')});
  gsap.from('#about p',{y:22,clipPath:'inset(100% 0 0)',stagger:.15,scrollTrigger:scroll('#about')});
  for(const row of document.querySelectorAll('.feature')){
    gsap.from(row.querySelector('.studio'),{y:48,rotateX:12,transformPerspective:950,
      scrollTrigger:scroll(row,'top 95%','top 60%')});
    gsap.from(row.querySelectorAll('.copy>*'),{y:28,opacity:.15,stagger:.1,scrollTrigger:scroll(row,'top 97%','top 56%')});
  }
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
  gsap.from('.skills',{scale:.89,rotateX:15,transformPerspective:1200,scrollTrigger:scroll('.skills')});
  gsap.from('#contact h2',{letterSpacing:'-.11em',scrollTrigger:scroll('#contact h2')});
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
  const images=gsap.utils.toArray('.device,figure');
  for(const el of images){
    const img=el.querySelector('img');
    listen(el,'pointerenter',()=>{
      if(!img)return;
      img.style.filter='url(#ripple)';
      gsap.fromTo(displacement,{attr:{scale:28}},{attr:{scale:0},duration:.68,overwrite:true,onComplete:()=>img.style.filter=''});
    });
    listen(el,'pointermove',e=>{
      const r=el.getBoundingClientRect();
      el.style.transform='perspective(950px) rotateY('+((e.clientX-r.left)/r.width-.5)*12+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*10+'deg)';
    });
    listen(el,'pointerleave',()=>{el.style.transform='';if(img)img.style.filter=''});
  }
  return ()=>{
    events.abort();
    gsap.ticker.remove(step);

    gsap.killTweensOf(displacement);

    buttons.forEach(el=>el.style.translate='');
    images.forEach(el=>{el.style.transform='';if(el.querySelector('img'))el.querySelector('img').style.filter=''});
  };
}
effects=enabled=>{
  if(enabled&&!context)context=gsap.context(setup);
  if(!enabled&&context){context.revert();context=null}
};
effects(desktop.matches&&!still);
