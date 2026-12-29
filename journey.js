// The existing intro owns playback. Pause the phrase loop while it runs.
(()=>{
  const hero=document.querySelector('.hero');
  const words=[...hero.querySelectorAll('.statement strong')];
  const pairs=[['ideas','applications.'],['data','insights.'],['tasks','workflows.'],['problems','solutions.']];
  let shown=false, timer, index=0;
  function rotate(){
    index=(index+1)%pairs.length;
    words.forEach((word,i)=>{
      word.textContent=pairs[index][i];
      word.animate([
        {opacity:0,transform:'translateY(30%)',clipPath:'inset(0 0 100%)'},
        {opacity:1,transform:'none',clipPath:'inset(0)'}
      ],{duration:550,delay:i*80,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1)'});
    });
  }
  function syncWords(){
    clearInterval(timer);
    if(shown&&!still&&!document.hidden&&!hero.classList.contains('playing')){
      timer=setInterval(rotate,4000);
    }
  }
  new MutationObserver(syncWords).observe(hero,{attributeFilter:['class']});
  new IntersectionObserver(([entry])=>{
    shown=entry.isIntersecting;
    syncWords();
  }).observe(hero);
  document.addEventListener('visibilitychange',syncWords);
  window.addEventListener('motionchange',syncWords);

  // Connect each skill to the central mark, using the actual responsive layout.
  const orbit=document.querySelector('.orbit');
  const hub=orbit.querySelector('svg');
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('aria-hidden','true');
  lines.classList.add('connections');
  const skills=[...orbit.querySelectorAll('li')];
  skills.forEach(item=>{
    const path=document.createElementNS(lines.namespaceURI,'path');
    lines.append(path);
    for(const event of ['focus','pointerenter','blur','pointerleave']){
      item.addEventListener(event,()=>path.classList.toggle('lit',item.matches(':focus,:hover')));
    }
  });
  orbit.append(lines);
  function connect(){
    if(!desktop.matches)return;
    const x=orbit.clientWidth/2,y=orbit.clientHeight/2;
    skills.forEach((item,i)=>{
      const endX=item.offsetLeft+item.offsetWidth/2;
      const endY=item.offsetTop+item.offsetHeight/2;
      const dx=endX-x,dy=endY-y;
      const k=Math.min(.72,Math.max(0,1-105/Math.hypot(dx,dy)));
      lines.children[i].setAttribute('d','M'+x+' '+y+' Q'+(x+dx*.34)+' '+(y+dy*.58)+' '+(x+dx*k)+' '+(y+dy*k));
    });
  }
  new ResizeObserver(connect).observe(orbit);
  for(const mark of [hub,document.querySelector('.signature'),document.querySelector('.logo')]){
    mark.addEventListener('pointermove',event=>{
      if(still)return;
      const box=mark.getBoundingClientRect();
      mark.style.setProperty('--yaw',(event.clientX-box.left-box.width/2)/box.width*48+'deg');
      mark.style.setProperty('--pitch',(event.clientY-box.top-box.height/2)/box.height*-36+'deg');
    });
    mark.addEventListener('pointerleave',()=>{mark.style.removeProperty('--yaw');mark.style.removeProperty('--pitch')});
  }
})();

// Draw one stable tree into a cached layer. Scrolling reveals the branches
// from the roots upwards and the only continuous work is the moving light.
(()=>{
  const panel=document.querySelector('.tree-panel');
  const canvas=byId('tree'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const layer=document.createElement('canvas'),ink=layer.getContext('2d');
  const rows=[...document.querySelectorAll('.milestones article')];
  const [number,label]=panel.querySelectorAll('span');
  const meter=panel.querySelector('i');
  const lights=[];
  let active=-1,progress=0,goal=0,frame=0,visible=false,last=0,ratio=0;
  let seed;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  function dot(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function limb(x,y,angle,length,width,depth){
    const endX=x+Math.sin(angle)*length,endY=y-Math.cos(angle)*length;
    const bow=(random()-.5)*length*.36;
    const cx=(x+endX)/2+bow,cy=(y+endY)/2+length*.075;
    ink.beginPath();ink.moveTo(x,y);ink.quadraticCurveTo(cx,cy,endX,endY);
    ink.strokeStyle=depth>3?'#a9caeeae':'rgba(166,203,246,'+(.22+random()*.52)+')';
    ink.lineWidth=width;ink.stroke();
    dot(ink,endX,endY,.55+random()*.85,'#cde9ff');
    if(depth){
      const a=angle*.84;
      for(const side of [-1,1]){
        limb(endX,endY,a+side*(.21+random()*.62),length*(.63+random()*.19),Math.max(.45,width*.74),depth-1);
      }
    }else{
      const color=random()>.34?'#a7daff':'#c3baff';
      for(let i=0;i<5;i++){
        const r=random()*26,phi=random()*6.28;
        ink.globalAlpha=.22+random()*.71;
        dot(ink,endX+r*Math.cos(phi),endY+r*Math.sin(phi),.34+random()*.8,color);
      }
      ink.globalAlpha=1;
      if(random()<.17)lights.push([endX,endY,random()*6.28]);
    }
  }
  function prepare(){
    const next=Math.min(1.5,devicePixelRatio,Math.max(.7,canvas.clientWidth*devicePixelRatio/620));
    if(next===ratio)return;
    ratio=next;seed=7781;lights.length=0;
    canvas.width=layer.width=Math.ceil(620*ratio);
    canvas.height=layer.height=Math.ceil(600*ratio);
    ink.scale(ratio,ratio);ctx.scale(ratio,ratio);
    ink.lineCap='round';
    for(let i=0;i<440;i++)dot(ink,random()*620,random()*570,random()*.9,'#adccff66');
    // Several fine, twisted filaments form the trunk and spread into roots.
    for(let i=0;i<32;i++){
      const x=310+(random()-.5)*285;
      ink.beginPath();ink.moveTo(x,555+random()*25);
      ink.bezierCurveTo(x,541,310,566,310+(random()-.5)*10,500);
      ink.bezierCurveTo(287+random()*48,450,329,392,310,344);
      ink.strokeStyle='rgba(143,199,255,'+(.1+random()*.38)+')';
      ink.lineWidth=.65;ink.stroke();
    }
    for(const [y,a,len,d] of [[410,-1.12,91,5],[401,1.14,92,5],[385,-.84,108,6],[369,.81,109,6],[348,-.43,99,6],[348,.37,92,6],[344,.04,96,6]]){
      limb(y>380?314:310,y,a,len,1.65,d);
    }
  }
  function draw(time){
    const edge=565-progress*622;
    ctx.clearRect(0,0,620,600);
    ctx.drawImage(layer,0,0,620,600);
    ctx.globalCompositeOperation='destination-in';
    const mask=ctx.createLinearGradient(0,edge-24,0,edge+42);
    mask.addColorStop(0,'transparent');mask.addColorStop(1,'black');
    ctx.fillStyle=mask;ctx.fillRect(0,0,620,600);
    ctx.globalCompositeOperation='source-over';
    for(const [x,y,offset] of lights){
      if(y<edge)continue;
      const intensity=.63+.35*Math.sin(time*.0018+offset);
      ctx.globalAlpha=intensity;
      dot(ctx,x,y,6,'#85caff23');dot(ctx,x,y,2.1,'#f7fbff');
    }
    ctx.globalAlpha=1;
    dot(ctx,310,532,10,'#72bbff35');dot(ctx,310,532,3.4,'white');
    meter.style.transform='scaleX('+progress+')';
  }
  function update(){
    if(!visible||document.hidden)return;
    const focus=innerHeight*(desktop.matches ? .51 : .52);
    const tops=rows.map(row=>row.getBoundingClientRect().top);
    const first=tops[0];
    // Interpolate between real milestones, including wrapped copy on phones.
    let position=0;
    for(let i=1;i<tops.length;i++){
      position+=Math.max(0,Math.min(1,(focus-tops[i-1])/Math.max(1,tops[i]-tops[i-1])));
    }
    position/=tops.length-1;
    goal=still?1:Math.min(1,Math.max(.035,.27+.73*position+Math.min(0,(focus-first)/innerHeight)*.52));
    const stage=Math.round(position*(rows.length-1));
    if(stage!==active){
      active=stage;
      number.textContent='0'+(stage+1)+' / 04';
      label.textContent=rows[stage].dataset.stage;
      rows.forEach((row,i)=>row.classList.toggle('current',i===stage));
    }
    if(still){progress=1;draw(0)}
  }
  function loop(now){
    if(now-last>32){
      progress+=(goal-progress)*.18;
      draw(now);last=now;
    }
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(!visible||document.hidden)return;
    prepare();update();
    if(!still)frame=requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(panel);
  new ResizeObserver(sync).observe(panel);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',sync);
  window.addEventListener('motionchange',sync);
  document.addEventListener('visibilitychange',sync);
})();
