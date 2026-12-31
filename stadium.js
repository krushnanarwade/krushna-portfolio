import {players} from './players.js';
import * as T from './three.module.min.js';

import {pose,clamp,rope} from './innings.js';

const tau=Math.PI*2;
function texture(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}
function paper(color,grain,count,wide=1,tall=1){
  return texture(256,256,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h);
    for(let i=0;i<count;i++){
      c.fillStyle=i%2?grain:'#0001';
      c.fillRect(Math.random()*w,Math.random()*h,wide,tall*Math.random());
    }
  });
}
export function stadium(canvas,quality="auto",fov=66){
  const context=canvas.getContext('webgl2',{powerPreference:'low-power',antialias:false});
  if(!context)throw new Error('WebGL unavailable');
  const info=context.getExtension('WEBGL_debug_renderer_info');
  const software=info&&/SwiftShader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const low=quality==='low'||quality==='auto'&&(software||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4);
  const high=quality==='high'||quality==='auto'&&!low&&innerWidth>1000;
  const renderer=new T.WebGLRenderer({canvas,context});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,1,.035,180);
  canvas.dataset.engine='webgl';
  let ratio=high?1.45:low?.82:1,last=0,frames=0;
  function resize(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    camera.aspect=w/h;camera.fov=fov;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,ratio,Math.sqrt(1700000/w/h)));
    renderer.setSize(w,h,false);
  }
  resize();
  scene.background=new T.Color(0x050505);scene.fog=new T.FogExp2(0x292d33,.006);
  scene.add(new T.HemisphereLight(0xeaf5ff,0xb8a08e,1.7));
  const light=new T.DirectionalLight(0xfffaf5,2);light.position.set(6,10,-4);scene.add(light);
  if(high){const rim=new T.DirectionalLight(0xa3ccff,1.3);rim.position.set(-5,6,3);scene.add(rim)}
  const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),tube=new T.CylinderGeometry(1,1,1,12),plane=new T.PlaneGeometry();
  const mats=new Map();
  function material(color){
    if(color.isMaterial)return color;
    if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
    return mats.get(color);
  }
  const unlit=(color,map)=>new T.MeshBasicMaterial({color,map:map||null,fog:false});
  function place(parent,obj,x,y,z){obj.position.set(x,y,z);parent.add(obj);return obj}
  const group=(parent,x,y,z)=>place(parent,new T.Group(),x,y,z);
  function mesh(parent,geo,color,x,y,z,w,h,l){
    const o=place(parent,new T.Mesh(geo,material(color)),x,y,z);o.scale.set(w,h,l);return o;
  }
  const block=(parent,...v)=>mesh(parent,box,...v);
  function ground(color,x,z,w,h,y=.005){
    const obj=mesh(scene,plane,color,x,y,z,w,h,1);obj.rotation.x=-Math.PI/2;return obj;
  }
  function ring(r,h,y,mat,top=r){
    const geo=new T.CylinderGeometry(top,r,h,80,1,true);mat.side=T.BackSide;
    return mesh(scene,geo,mat,0,y,-10.06,r>=56?1.08:1,1,1);
  }
  function sign(words,bg,fg,size=38){
    const map=texture(1024,96,(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle=fg;
      c.font='bold '+size+'px Arial';c.fillText(words,w/2,48+size*.34,990);
    });
    return unlit(0xffffff,map);
  }
  const sky=texture(16,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#050505');g.addColorStop(.65,'#101114');g.addColorStop(1,'#424751');
    c.fillStyle=g;c.fillRect(0,0,16,256);
  });
  ring(102,102,50,unlit(0xffffff,sky));
  const grass=paper('#173b2b','#b1d75a32',32000,1,4);
  grass.repeat.set(20,20);grass.anisotropy=4;
  ground(new T.MeshLambertMaterial({map:grass}),0,-10,130,130,0);
  for(let i=-6;i<=6;i++)ground(new T.MeshBasicMaterial({color:0x90c865,opacity:.125,transparent:true}),0,i*10-10,126,5,.002);
  const dirt=paper('#a18a6d','#efcc9540',26000,1,3);dirt.repeat.set(1,8);dirt.anisotropy=4;
  const soil=dirt.image.getContext('2d');
  for(let i=0;i<38;i++){
    const x=Math.random()*dirt.image.width,y=Math.random()*dirt.image.height;
    const stain=soil.createRadialGradient(x,y,0,x,y,8+Math.random()*49);
    stain.addColorStop(0,i%3?'#492e1633':'#edd39930');stain.addColorStop(1,'transparent');
    soil.fillStyle=stain;soil.fillRect(x-60,y-60,120,120);
  }
  ground(new T.MeshLambertMaterial({map:dirt}),0,-10.06,3.05,22.6,.009);
  for(const end of [0,-20.12]){
    const dir=end?1:-1;
    for(const z of [end,end+dir*1.22])ground(0xf9f9ec,0,z,3.05,.048,.013);
    for(const x of [-1.32,1.32])ground(0xf9f9ec,x,end, .04,2.44,.014);
  }
  const shadowMap=texture(64,64,c=>{
    const grad=c.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'#000c');grad.addColorStop(1,'#0000');
    c.fillStyle=grad;c.fillRect(0,0,64,64);
  });
  function shade(x,z,w,h){
    return ground(new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),x,z,w,h,.019);
  }
  const shadow=shade(0,0,.18,.14),foot=shade(0,0,1.1,.62),batShade=shade(0,0,.3,.87);
  const wicket=group(scene,0,0,0);
  for(const z of [0,-20.12]){
    const parent=z?scene:wicket;
    for(const x of [-.095,0,.095])mesh(parent,tube,0xf3ca8e,x,.356,z,.019,.712,.019);
    for(const x of [-.048,.048])block(parent,0xfff4cc,x,.726,z,.105,.025,.023);
    shade(0,z,.62,.25);
  }
  const ropeMesh=mesh(scene,new T.TorusGeometry(rope,.092,6,112),0xf5f6d9,0,.09,-10.06,1,1,1);
  ropeMesh.rotation.x=Math.PI/2;
  const banner=sign('KN7 ARENA   /   PYTHON   /   FLASK   /   FASTAPI   /   JAVASCRIPT   /   AWS   /   MYSQL   /   GITHUB','#111317','#f4faff',36);
  banner.map.repeat.set(-13,1);ring(54,1.5,.8,banner);
  const strip=sign('KRUSHNA NARWADE     ✦     PYTHON FULL STACK DEVELOPER     ✦     KN7    /    BAT MY NAME','#08090b','#dde1e7',36);
  strip.map.repeat.set(-9,1);
  const crowdMap=texture(512,128,(c,w,h)=>{
    c.fillStyle='#0e1728';c.fillRect(0,0,w,h);
    for(let y=0;y<128;y+=9)for(let x=0;x<512;x+=7){
      c.fillStyle=['#82a0b7','#47637e','#b7d5ff','#29435b','#172538','#977579'][Math.floor(Math.random()*6)];
      c.fillRect(x,y,5,5);c.fillRect(x+1,y-3,3,3);
    }
  });
  crowdMap.repeat.set(12,1);
  const crowd=unlit(0x828994,crowdMap),trim=unlit(0xdde1e7);
  for(let i=0;i<(low?1:2);i++){
    ring(56+i*7,7,5+i*8,crowd,63+i*7);
    ring(63+i*7,1.1,9+i*8,strip);ring(63+i*7,.14,9.62+i*8,trim);
  }
  const n=low?180:380,seats=new T.InstancedMesh(box,material(0x33383f),n*3);
  const m=new T.Object3D();
  for(let i=0;i<n*3;i++){
    const a=i*tau/n,r=55+Math.floor(i/n)*.55;
    m.position.set(Math.sin(a)*r*1.08,1+Math.floor(i/n)*.44,Math.cos(a)*r-10.06);
    m.rotation.y=a;m.scale.set(.74,.62,.38);m.updateMatrix();seats.setMatrixAt(i,m.matrix);
  }
  scene.add(seats);
  const rimY=low?10:18;
  ring(74,2,rimY+1,unlit(0x202228),58);
  ring(58,.36,rimY+2,trim);
  ring(58,.72,rimY+1.5,unlit(0x090b0e));
  const trusses=new T.InstancedMesh(box,material(0x31353a),64);
  for(let i=0;i<64;i++){
    const a=i*tau/64;
    m.position.set(71*Math.sin(a),rimY+1,-10+66*Math.cos(a));
    m.rotation.set(.12,a,0,'YXZ');m.scale.set(.31,.48,17);
    m.updateMatrix();trusses.setMatrixAt(i,m.matrix);
  }
  scene.add(trusses);
  const banks=[];
  const lamp=texture(256,96,c=>{
    c.fillStyle='#6695c4';c.fillRect(0,0,256,96);
    c.fillStyle='white';for(let i=0;i<16;i++)for(let j=0;j<6;j++)c.fillRect(i*16+1,j*16+1,14,14);
  });
  const bulb=unlit(0xffffff,lamp);
  const haze=new T.SpriteMaterial({map:texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#e1f6ffcc');g.addColorStop(.35,'#90c8ff55');g.addColorStop(1,'#557eff00');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  }),blending:T.AdditiveBlending,depthWrite:false});
  for(const a of [-.67,.67,-1.68,1.68,-.24,.24]){
    const tower=group(scene,Math.sin(a)*67,0,-10-Math.cos(a)*67);tower.rotation.y=-a;
    const top=Math.abs(a)<.3?21:24;
    block(tower,0x647c93,0,top/2,0,.72,top,.72);
    banks.push(tower);block(tower,bulb,0,top,0,10,3.75,.4);
    place(tower,new T.Sprite(haze),0,top,1).scale.set(29,24,1);
  }
  const board=texture(512,180,()=>{}),boardMat=unlit(0xffffff,board);
  block(scene,0x151925,0,12,-66,20,7.6,1);
  mesh(scene,plane,boardMat,0,12,-65.4,19,6.7,1);
  let boardText;
  function scoreboard(d,won){
    const text=won&&d.won!==false?'KRUSHNA 07':d.runs>=4?d.feedback:d.score.runs+'   /   '+d.score.wickets;
    const caption=d.targetText||('KRUSHNA'.slice(0,d.score.letters)+'   •   '+d.score.balls+(d.score.balls===1?' BALL':' BALLS'));
    if(boardText===text+caption)return;
    boardText=text+caption;const c=board.image.getContext('2d');
    c.fillStyle='#08090a';c.fillRect(0,0,512,180);c.textAlign='center';
    c.font='bold 28px Arial';c.fillStyle='#dde1e7';c.fillText('K N 7    A R E N A',256,40);
    c.font='bold 73px Arial';c.fillStyle='white';c.fillText(text,256,116,475);c.font="bold 26px Arial";c.fillText(caption,256,163,490);board.needsUpdate=true;
  }

  const bat=group(scene,0,0,0),wood=paper('#e3bc82','#fff3bf38',900,1,80);
  const shape=new T.Shape();shape.moveTo(-.055,-.79);shape.quadraticCurveTo(0,-.825,.055,-.79);
  shape.lineTo(.055,-.29);shape.lineTo(.022,-.25);shape.lineTo(-.022,-.25);shape.lineTo(-.055,-.29);
  shape.closePath();
  const blade=new T.ExtrudeGeometry(shape,{depth:.048,bevelSize:.005,bevelThickness:.006,bevelSegments:3});
  wood.repeat.set(8,1);
  mesh(bat,blade,new T.MeshLambertMaterial({map:wood}),0,0,-.024,1,1,1);
  mesh(bat,tube,0x080808,0,-.055,0,.02,.41,.02);
  const sticker=texture(128,256,c=>{
    c.fillStyle='#11283c';c.fillRect(0,0,128,256);c.fillStyle='#dde1e7';c.fillRect(0,15,128,10);
    c.fillStyle='#fff';c.font='italic 900 68px Arial';c.fillText('KN7',8,110,111);
    c.font='bold 23px Arial';c.fillText('ELITE',26,150);
    c.fillStyle='#d4af37';c.beginPath();c.moveTo(0,165);c.lineTo(64,239);c.lineTo(128,165);c.fill();
  });
  mesh(bat,plane,new T.MeshLambertMaterial({map:sticker}),0,-.407,.031,.099,.21,1).rotation.z=Math.PI;
  const rig=players({scene,bat,mesh,group,sphere,plane,texture,low});
  const kit=0x963036,skin=0xae6846;
  const ball=group(scene,0,0,0);
  mesh(ball,sphere,new T.MeshPhongMaterial({color:0xa40f21,shininess:19,specular:0x71353a,emissive:0x430009}),0,0,0,.037,.037,.037);
  for(const z of [-.003,.003])mesh(ball,new T.TorusGeometry(.0368,.0013,5,36),0xffebdf,0,0,z,1,1,1);
  const stitches=new T.InstancedMesh(box,material(0xfff7ee),48);
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    m.position.set(.037*Math.cos(a),.037*Math.sin(a),0);
    m.scale.set(.0016,.0015,.008);m.rotation.set(0,.25,a);
    m.updateMatrix();stitches.setMatrixAt(i,m.matrix);
  }
  ball.add(stitches);
  const trail=Array.from({length:low?2:7},(_,i)=>mesh(scene,sphere,unlit(0xdde1e7),0,0,0,.036-i*.004,.036-i*.004,.036-i*.004));
  // Six fielders share a single draw, with joints expressed in team-local space.
  const squad=new T.InstancedMesh(new T.SphereGeometry(1,8,6),material(0xffffff),6*16);
  squad.frustumCulled=false;
  scene.add(squad);
  let slot=0;
  const defenders=Array.from({length:6},()=>{
    const root=new T.Group(),parts=[],limbs=[];
    function part(parent,color,x,y,z,w,h,l){
      const node=group(parent,x,y,z);
      node.scale.set(w,h,l);
      squad.setColorAt(slot++,new T.Color(color));
      parts.push(node);
    }
    const shirt=group(root,0,.86,0);
    shirt.rotation.x=.26;
    part(shirt,kit,0,.29,0,.215,.36,.15);
    part(shirt,0xf0eeee,0,.48,0,.207,.028,.133);
    part(shirt,skin,0,.755,.04,.108,.143,.112);
    part(shirt,kit,0,.835,.075,.124,.069,.165);
    for(const side of [-1,1]){
      const arm=group(shirt,.212*side,.515,0),leg=group(root,side*.103,.86,0);
      leg.rotation.z=side*.17;
      part(leg,0x1e232b,0,-.218,0,.1,.257,.103);
      const knee=group(leg,0,-.424,0);
      part(knee,0x242830,0,-.2,0,.074,.24,.079);
      part(knee,0xeeeeee,0,-.414,.044,.084,.057,.155);
      part(arm,kit,0,-.145,0,.079,.2,.083);
      const elbow=group(arm,0,-.299,0);
      elbow.rotation.x=-.66;
      part(elbow,skin,0,-.15,0,.059,.18,.064);
      part(elbow,skin,0,-.34,0,.057,.08,.044);
      limbs.push({side,arm,leg,knee});
    }
    return {root,parts,limbs,base:shade(0,0,1,.65)};
  });
  // Shared low-detail match officials and support players.
  function support(x,z,role){
    const root=group(scene,x,0,z),keeper=role==='keeper',ump=role==='umpire';
    const body=group(root,0,keeper?.57:.9,0),arms=[];
    const legs=[];
    const shirt=ump?0x24252a:keeper?kit:0x17191f;
    mesh(body,sphere,shirt,0,.31,0,.232,.392,.158);
    mesh(body,sphere,skin,0,.77,0,.108,.14,.117);
    mesh(body,sphere,jerseyColor,0,.855,0,.124,.085,.137);
    if(ump)mesh(body,sphere,jerseyColor,0,.818,0,.203,.02,.201);
    for(const side of [-1,1]){
      const arm=group(body,.2*side,.52,0);
      mesh(arm,sphere,shirt,0,-.16,0,.072,.208,.075);
      mesh(arm,sphere,ump?shirt:skin,0,-.436,.075,.054,.177,.059).rotation.x=-.38;
      mesh(arm,sphere,ump?skin:0xfafafa,0,-.58,.14,.079,.097,.084);
      arms.push(arm);
      const leg=group(body,.1*side,0,0);
      legs.push(leg);
      leg.rotation.z=side*(keeper?.68:.09);
      mesh(leg,sphere,0x18191e,0,-.22,0,.096,.27,.099);
      mesh(leg,sphere,role==='partner'?0x41434a:0x202128,0,-.61,0,.081,.237,.08);
      mesh(leg,sphere,0xf6f6f6,0,-.834,.062,.086,.064,.141);
    }
    if(role==='partner'){
      const spare=group(body,.2,-.05,.14);
      mesh(spare,tube,0x222222,0,-.08,0,.019,.37,.019);
      block(spare,0xe0bd85,0,-.54,0,.11,.55,.05);
      root.rotation.y=-.38;
    }
    if(keeper)root.rotation.y=Math.PI;
    return {body,arms,legs,root,shadow:shade(x,z,1,.7)};
  }
  const jerseyColor=0x101114;
  const umpire=support(.65,-21.55,'umpire'),partner=support(-2.72,-18.4,'partner'),keeper=support(0,7,'keeper');
  function officials(d,t){
    const signal=d.phase==='result'?clamp((t-d.end)*3):0;
    const backing=clamp((t+.4)/1.5)*(1-clamp((t-(d.end??t))/.85));
    partner.root.position.z=-18.4+backing*.92;
    partner.shadow.position.z=partner.root.position.z;
    partner.body.rotation.x=.06+.018*Math.sin(t*3)+.06*backing;
    partner.legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*Math.sin(backing*Math.PI*3)*.23);
    keeper.body.rotation.x=-.33;
    for(let i=0;i<2;i++){
      const arm=umpire.arms[i];
      arm.rotation.z=(i?1:-1)*signal*(d.runs===6?2.94:d.wicket&&i?3.1:d.runs===4&&i?1.56:0);
      arm.rotation.x=d.runs===4&&i?-signal*Math.sin((t-d.end)*9):0;
      keeper.arms[i].rotation.x=.66+clamp((d.ball.z+1)*.8)*.72;
    }
  }
  const stanceShadow=shade(-.08,-.59,1.24,1.04);
  const dust=Array.from({length:low?4:10},()=>mesh(scene,sphere,0xbca682,0,0,0,.012,.012,.012));
  const lights=new T.InstancedMesh(box,unlit(0xf5f5f7),low?48:150);
  for(let i=0;i<lights.count;i++){
    const a=i*2.4,r=58+i%5;
    m.position.set(Math.sin(a)*r*1.08,3+i%5,-10+Math.cos(a)*r);
    m.scale.setScalar(.14);m.updateMatrix();lights.setMatrixAt(i,m.matrix);
  }
  scene.add(lights);
  function animateGround(d,t,still,flash){
    const age=t-d.bounceAt;
    dust.forEach((o,i)=>{
      o.visible=!still&&age>=0&&age<.25;
      if(o.visible)o.position.set(d.dust[0]+Math.sin(i*8)*age,.03+age*(1.3-age*5),d.dust[1]+Math.cos(i)*age);
    });
    lights.visible=!still&&(flash||Math.sin(3*t)>.8);
    crowdMap.offset.y=still?0:Math.sin(t*(flash?14:3))*(flash?.022:.003);
    banner.map.offset.x=!still&&d.runs>=4?(t-d.end)*.16:0;
    let index=0;
    d.fielders.forEach(({x,z,moving},i)=>{
      const {root,limbs,base,parts}=defenders[i];
      root.position.set(x,0,z);base.position.set(x,.02,z);
      root.rotation.y=Math.atan2(d.ball.x-x,d.ball.z-z);
      const gathering=clamp(1-Math.hypot(d.ball.x-x,d.ball.z-z)/4);
      root.rotation.x=.19*gathering;
      root.position.y=-.07*gathering;
      const reach=Math.hypot(d.ball.x-x,d.ball.z-z)<2;
      for(const {side,leg,arm,knee} of limbs){
        const stride=moving?side*.59*Math.sin(t*15):0;
        leg.rotation.x=stride-.25;
        knee.rotation.x=.48+Math.max(0,stride);
        arm.rotation.x=d.fielder===i?-3*Math.sin(Math.PI*clamp((t-d.end)*2)):reach?-2:
          -.52-stride+(still?0:.08*Math.sin(t+i));
      }
      root.updateMatrixWorld(true);
      for(const part of parts)squad.setMatrixAt(index++,part.matrixWorld);
    });
    squad.count=index;squad.instanceMatrix.needsUpdate=true;
  }

  let previousAngle='',transition=-1,previousLens=fov;
  const previousEye=new T.Vector3(),previousLook=new T.Vector3(),lastLook=new T.Vector3();
  const look=new T.Vector3(),followEye=new T.Vector3(),followTarget=new T.Vector3();
  function draw(d,still,win,intro=3){
    d.viewWidth=d.camera==="behind"?1.25:camera.aspect*Math.tan(fov*Math.PI/360)/.6494;
    const t=d.time,b=d.ball;
    if(previousAngle&&previousAngle!==d.camera&&!still){
      transition=performance.now();
      previousEye.copy(camera.position);previousLook.copy(lastLook);previousLens=camera.fov;
    }
    previousAngle=d.camera;
    // Preview the tap while the match clock is stopped for the intro.
    const p=pose(d,intro<2.5?-1.35+.59*Math.exp(-(((intro-1.94)/.26)**2)):t);
    if(win&&d.won){
      p.pos[1]+=clamp(win/.72)*.32;
    }
    officials(d,t);
    const bowler=rig.bowl(t,ball.position,d.releaseSpeed,d.wicket?t-d.end:-1);
    if(t>=0)ball.position.set(b.x,b.y,b.z);
    ball.rotation.set(t*17,t*(5+d.turn*3),1+(d.spin||0)*t*22);
    ball.visible=!win&&(!d.wicket||t-d.end<.2);
    const size=1+Math.min(camera.aspect<1?2.6:1.65,Math.max(0,-b.z-2)*.16)*
      (d.impact==null?1:1-clamp((t-d.impact)*1.5));
    ball.scale.setScalar(size);
    shadow.position.set(ball.position.x,.02,ball.position.z);shadow.material.opacity=1/(1+.6*b.y);
    foot.position.set(bowler.x,.02,bowler.z);
    bat.position.fromArray(p.pos);
    bat.quaternion.fromArray(p.q);
    for(let i=0;i<3;i++){
      const post=wicket.children[i],fall=d.wicket&&!d.caught?clamp((t-d.end)*4):0;
      post.rotation.x=fall*(i===1?1.1:.24);
      post.position.y=.356*Math.cos(post.rotation.x);
      post.position.z=.356*Math.sin(post.rotation.x);
    }
    if(d.wicket&&!d.caught){
      for(const [i,bail] of wicket.children.slice(3).entries()){
        const jump=clamp((t-d.end)*2.5);
        bail.position.y=.726+.38*Math.sin(Math.PI*jump);
        bail.position.x=(i?1:-1)*(.048+.36*jump);
        bail.rotation.z=jump*7;
      }
    }else{
      wicket.children[3].position.set(-.048,.726,0);wicket.children[4].position.set(.048,.726,0);
      wicket.children[3].rotation.z=wicket.children[4].rotation.z=0;
    }

    const elapsed=t-(d.impact??t);
    const tracking=d.impact!=null&&!still&&!win?clamp((elapsed-.28)*1.48)*(1-clamp((t-(d.end??t)-.18)/.72)):0;
    const push=still?0:Math.sin(clamp(win/1.7)*Math.PI/2);
    const impact=still||!d.impact?0:(d.swing.soft?.005:d.swing.special?.046:.031)*d.contact.transfer*Math.sin(clamp(elapsed/.32)*Math.PI);
    const lean=-.026*Math.min(1,d.viewWidth)*(1-tracking)*(1-push);
    camera.position.set(lean+b.x*.78*tracking+(still?0:.009*Math.sin(t*2)*(1-tracking)),1.65+(still?0:.007*Math.sin(t*3)-.045*Math.exp(-(((t+.76)/.17)**2)))+impact+tracking*(2+b.y*.67)+push*8,
      -.195+Math.min(0,b.z+7)*tracking-40*push);
    // Lift the sightline at release, then follow the bounce with a small nod.
    const descent=clamp((t/d.at-.44)/.54);
    const sightline=still?-1.72:-1.52-.86*descent*descent*(3-2*descent);
    look.set(b.x*tracking,(sightline+(still?0:Math.sin(t)*.04))*(1-tracking)+b.y*tracking+push*13,
      -12*(1-tracking)+(b.z-1)*tracking-54*push);
    const angle=d.camera||'behind';
    let lens=fov;
    const smooth=x=>clamp(x)**2*(3-2*clamp(x));
    const chase=smooth(tracking);
    const third=angle==='behind';

    if(third){
      const phone=1-smooth((camera.aspect-.6)/.65);
      const lead=still?0:smooth((t+.9)/1.4);
      lens=29+11*phone+9*chase;
      camera.position.set(.27,2.67-.09*lead,5.72-.18*lead);
      look.set(.05,-.86+phone*.26,-10);
      if(chase){
        camera.position.lerp(followEye.set(b.x*.79+1.4,3+b.y*.73,b.z+6),chase);
        look.lerp(followTarget.set(b.x,b.y,b.z),smooth((elapsed-.27)/.34)*
          (1-smooth((t-(d.end??t)-.53)/.37)));
      }
    }
    if(angle==='broadcast'){
      lens=38;
      const pan=smooth((t-(d.impact??t))/.65);
      camera.position.set(-9+b.x*pan,4.6+b.y*pan,-6+(b.z+1)*pan);
      look.set(b.x*pan,1+(b.y-1)*pan,-1+(b.z+1)*pan);
    }
    if(angle==='side'){camera.position.set(4,1.1,-1.6);look.set(0,1,-2)}
    if(angle==='follow'){camera.position.set(b.x+2,b.y+1.6,b.z+4);look.copy(ball.position)}
    const opening=1-smooth((intro-1.75)/.75);
    if(opening||win){
      const wide=1-smooth((intro-.55)/.9);
      const close=opening||smooth(win/.72);
      camera.position.lerp(followEye.set(-.84,1.54+wide*8,1.24+wide*10),close);
      look.lerp(followTarget.set(-.05,1.2+wide*5,-.54-wide*20),close);
      lens+=(39-lens)*close;
    }

    if(transition>=0){
      const mix=smooth((performance.now()-transition)/340);
      camera.position.lerp(previousEye,1-mix);
      look.lerp(previousLook,1-mix);
      lens=previousLens+(lens-previousLens)*mix;
      if(mix>=1)transition=-1;
    }
    lastLook.copy(look);
    if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix()}
    banks.forEach((tower,i)=>tower.visible=intro>.5+i*.13);
    camera.lookAt(look);
    bat.visible=angle!=='first'||tracking<.55;
    const tip=rig.stance(d,angle!=='first'||opening>.4||!!win,still,camera.position);
    stanceShadow.visible=angle!=='first'||opening>.4;
    batShade.visible=bat.visible;
    batShade.position.set(tip.x+.05,.021,tip.z+.045);
    batShade.material.opacity=.72/(1+Math.max(0,tip.y)*5);
    batShade.scale.set(.19+tip.y*.08,.32+Math.abs(tip.z-p.pos[2]),1);
    trail.forEach((part,i)=>{
      part.visible=!still&&d.phase==='hit'&&d.swing.loft;
      if(part.visible)part.position.set(b.x-b.vx*i*.011,b.y-b.vy*i*.011,b.z-b.vz*i*.011);
    });
    const flash=!still&&(win&&d.won!==false||d.runs>=4)?1+.35*Math.sin(10*t):0;
    banner.color.setScalar(1+flash*3);haze.opacity=.68+flash*.33;light.intensity=2+flash+(win&&d.won?1:0);
    animateGround(d,t,still,flash);
    light.intensity*=clamp((intro-.45)/.9);
    scoreboard(d,win);
    renderer.render(scene,camera);
    const now=performance.now();
    if(!frames)last=now;
    if(++frames===40){
      if(quality==="auto"&&now-last>1350&&ratio>.64){ratio=Math.max(.62,ratio*.78);resize()}
      frames=0;
    }
  }
  function dispose(){
    const resources=new Set();
    scene.traverse(obj=>{
      if(obj.isInstancedMesh)obj.dispose();
      for(const item of [obj.geometry,obj.material,obj.material?.map])if(item)resources.add(item);
    });
    resources.forEach(item=>item.dispose());renderer.dispose();if(!context.isContextLost())renderer.forceContextLoss();
  }
  return {draw,resize,dispose};
}
