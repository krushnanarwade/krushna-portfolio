// Fixed logical coordinates keep collisions identical on phones and desktops.
(()=>{
  const board=document.querySelector('#bugs'), ctx=board.getContext('2d');
  ctx.scale(1.5,1.5);
  const play=document.querySelector('#play'), status=document.querySelector('#score');
  const glyphs={H:[17,17,31,17,17],E:[31,16,30,16,31],L:[16,16,16,16,31],
    O:[14,17,17,17,14],W:[17,17,21,21,10],R:[30,17,30,18,17],D:[30,17,17,17,30]};
  let bricks, dust, x,y,vx,vy,paddle,score,lives,state,frame,last;
  const keys=new Set();
  function reset(active){
    bricks=[];dust=[];score=0;lives=3;
    ['HELLO','WORLD'].forEach((word,line)=>[...word].forEach((letter,i)=>{
      glyphs[letter].forEach((bits,row)=>{
        for(let col=0;col<5;col++)if(bits&(16>>col))
          bricks.push({x:11+20*(i*6+col),y:36+line*96+row*16});
      });
    }));
    serve();
    change(active?'running':'idle');
  }
  function serve(){paddle=x=300;y=349;vx=143;vy=-246}
  function change(next){
    cancelAnimationFrame(frame);
    state=board.dataset.state=next;
    keys.clear();
    play.textContent=({idle:'Play',running:'Pause',paused:'Resume',won:'Play again',lost:'Try again'})[next];
    status.textContent=next==='won'?'All bugs fixed. Ready to deploy!':
      (next==='lost'?'Game over · ':next==='paused'?'Paused · ':'')+'Score '+score+' / Lives '+lives;
    if(next==='won'&&!still)status.animate([{transform:'scale(.8)',opacity:.1},{transform:'scale(1)',opacity:1}],{duration:600});
    draw();
    last=performance.now();
    if(next==='running')frame=requestAnimationFrame(tick);
  }
  function move(value){paddle=Math.max(58,Math.min(542,value))}
  function step(dt){
    move(paddle+(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*480*dt);
    const oldY=y;
    x+=vx*dt;y+=vy*dt;
    if(x<6||x>594){vx=-vx;x=Math.max(6,Math.min(594,x))}
    if(y<6){vy=Math.abs(vy);y=6}
    if(oldY<=354&&y>=354&&Math.abs(x-paddle)<64){
      vx=(x-paddle)*4.1;vy=-Math.sqrt(96000-vx*vx);y=354;
    }
    if(y>396){
      lives--;serve();
      change(lives?'paused':'lost');return;
    }
    for(let i=bricks.length-1;i>=0;i--){
      const b=bricks[i];
      if(x<=b.x-6||x>=b.x+24||y<=b.y-6||y>=b.y+20)continue;
      if(oldY<=b.y-6||oldY>=b.y+20)vy=-vy;else vx=-vx;
      bricks.splice(i,1);
      if(!still)for(let j=0;j<9;j++)dust.push({x,y,dx:Math.random()*6-3,dy:Math.random()*6-3,t:1});
      score+=10;
      status.textContent='Score '+score+' / Lives '+lives;
      if(!bricks.length)change('won');
      break;
    }
  }
  function draw(){
    ctx.clearRect(0,0,600,390);
    ctx.fillStyle='#dde4ed';
    for(const b of bricks)ctx.fillRect(b.x,b.y,18,14);
    ctx.fillStyle='#a5d8ff';
    for(const p of dust){
      ctx.globalAlpha=p.t;ctx.fillRect(p.x,p.y,4,4);
      p.x+=p.dx;p.y+=p.dy;p.t-=.045;
    }
    dust=dust.filter(p=>p.t>0);ctx.globalAlpha=1;
    ctx.fillRect(paddle-58,360,116,7);
    ctx.shadowColor='#a5d8ff';ctx.shadowBlur=14;ctx.fillStyle='white';
    ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  function tick(now){
    let elapsed=Math.min(.05,(now-last)/1000);last=now;
    while(elapsed>0&&state==='running'){step(Math.min(elapsed,.006));elapsed-=.006}
    if(state==='running'){draw();frame=requestAnimationFrame(tick)}
  }
  function start(){reset(true);board.focus({preventScroll:true})}
  function pause(){if(state==='running')change('paused')}
  play.onclick=()=>{
    if(state==='running')pause();
    else if(state==='paused'){change('running');board.focus({preventScroll:true})}
    else start();
  };
  document.querySelector('#restart').onclick=start;
  document.querySelector('#exit').onclick=()=>{reset(false);play.focus({preventScroll:true})};
  function point(e){
    if(state!=='running')return;
    const r=board.getBoundingClientRect();
    move((e.clientX-r.left)*600/r.width);
  }
  board.onpointermove=board.onpointerdown=point;
  board.onkeydown=e=>{
    if(e.key==='Escape')pause();
    if(e.key===' '){e.preventDefault();if(!e.repeat)play.click()}
    if(state==='running'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();keys.add(e.key)}
  };
  board.onkeyup=e=>keys.delete(e.key);
  board.onblur=()=>keys.clear();
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  new IntersectionObserver(([entry])=>{if(entry.intersectionRatio<.35)pause()},{threshold:.35}).observe(board);
  reset(false);
})();
