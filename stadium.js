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
export function stadium(canvas,quality="auto"){
  const context=canvas.getContext('webgl2',{powerPreference:'low-power',antialias:false});
  if(!context)throw new Error('WebGL unavailable');
  const info=context.getExtension('WEBGL_debug_renderer_info');
  const software=info&&/SwiftShader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const low=quality==='low'||quality==='auto'&&(software||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4);
  const high=quality==='high'||quality==='auto'&&!low&&innerWidth>1000;
  const renderer=new T.WebGLRenderer({canvas,context});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.035,180);
  canvas.dataset.engine='webgl';
  let ratio=high?1.45:low?.82:1,last=0,frames=0;
  function resize(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    camera.aspect=w/h;camera.fov=w<h?96:76;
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
  const dirt=paper('#907b62','#ffd49155',26000,1,3);dirt.repeat.set(1,8);dirt.anisotropy=4;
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
  const banner=sign('PYTHON   /   FLASK   /   FASTAPI   /   JAVASCRIPT   /   AWS   /   MYSQL   /   GITHUB','#111317','#f4faff',36);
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
    const caption=d.targetText||('KRUSHNA'.slice(0,d.score.letters)+'   •   '+d.score.balls+' BALLS');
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
  mesh(bat,plane,new T.MeshLambertMaterial({map:sticker}),0,-.407,.031,.099,.21,1);
  for(const y of [-.088,.046]){
    mesh(bat,sphere,0xd8dfe7,0,y,0,.061,.071,.061);
    for(let i=-1;i<3;i++)mesh(bat,sphere,0xfafafa,-.012,y+i*.026-.01,.041,.054,.016,.025);
    block(bat,0x244670,.045,y,0,.041,.099,.077);
  }
  const man=group(scene,0,0,0),skin=0xae6846,kit=0x963036;
  mesh(man,tube,kit,0,1.14,0,.196,.58,.124);
  mesh(man,sphere,skin,0,1.59,0,.118,.153,.118);
  mesh(man,sphere,0x141823,0,1.68,-.02,.13,.089,.14);
  block(man,0xf8fafc,0,1.25,.124,.24,.054,.015);
  const limbs=[];
  for(const sign of [-1,1]){
    const arm=group(man,.22*sign,1.4,0),leg=group(man,.1*sign,.9,0);
    mesh(arm,tube,skin,0,-.42,0,.052,.58,.052);
    mesh(arm,tube,kit,0,-.126,0,.085,.27,.085);
    mesh(arm,sphere,skin,0,-.73,0,.06,.08,.062);
    mesh(leg,tube,0x20232a,0,-.4,0,.09,.81,.092);
    block(leg,0xf0f6ff,0,-.82,.05,.14,.11,.26);limbs.push({arm,leg});
  }
  const hand=group(limbs[0].arm,0,-.83,0);
  const ball=group(scene,0,0,0);
  mesh(ball,sphere,new T.MeshPhongMaterial({color:0xb91c1c,shininess:30,emissive:0x520009}),0,0,0,.037,.037,.037);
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
  const shirt=texture(256,256,c=>{
    c.fillStyle='#15161a';c.fillRect(0,0,256,256);c.textAlign='center';
    c.fillStyle='#dde1e7';c.font='bold 43px Arial';c.fillText('KRUSHNA',128,60);
    c.font='bold 158px Arial';c.fillText('07',128,210);
  });
  const player=group(scene,-.37,0,-.65);
  block(player,0x17191e,0,1.13,0,.42,.58,.25);
  mesh(player,plane,unlit(0xffffff,shirt),0,1.13,.129,.4,.45,1);
  mesh(player,sphere,skin,0,1.55,0,.13,.15,.13);
  mesh(player,sphere,0x1b2029,0,1.63,0,.158,.13,.17);
  block(player,0x191b22,0,1.61,-.18,.26,.035,.17);
  const arms=[];
  for(const side of [-1,1]){
    const leg=group(player,side*.12,.88,0);
    leg.rotation.x=side*.26;
    mesh(leg,tube,0x24262f,0,-.4,0,.105,.86,.094);
    block(leg,0xe0e0d9,0,-.56,-.07,.18,.5,.1);
    block(leg,0xf1f1ef,0,-.84,-.03,.19,.1,.29);
    arms.push({side,upper:mesh(scene,tube,0x17191e,0,0,0,.077,1,.077),lower:mesh(scene,tube,skin,0,0,0,.054,1,.054)});
  }
  const up=new T.Vector3(0,1,0),axis=new T.Vector3(),elbow=new T.Vector3(),start=new T.Vector3();
  function link(obj,a,b){
    obj.visible=player.visible;
    axis.subVectors(b,a);obj.scale.y=axis.length();
    obj.position.lerpVectors(a,b,.5);obj.quaternion.setFromUnitVectors(up,axis.normalize());
  }
  const defenders=Array.from({length:6},()=>{
    const root=group(scene,0,0,0);
    mesh(root,sphere,skin,0,1.57,0,.12,.15,.12);
    block(root,kit,0,1.15,0,.39,.57,.22);
    const limbs=[];
    for(const side of [-1,1]){
      const arm=group(root,.22*side,1.37,0),leg=group(root,side*.096,.88,0);
      block(leg,0x1e232b,0,-.43,0,.155,.86,.155);
      block(arm,kit,0,-.31,0,.11,.62,.12);
      limbs.push({side,arm,leg});
    }
    return {root,limbs,base:shade(0,0,1,.65)};
  });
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
    banner.map.offset.x=still?0:Math.min(0,t)*.08;
    d.fielders.forEach(({x,z,moving},i)=>{
      const {root,limbs,base}=defenders[i];
      root.position.set(x,0,z);base.position.set(x,.02,z);
      root.rotation.y=Math.atan2(d.ball.x-x,d.ball.z-z);
      const reach=Math.hypot(d.ball.x-x,d.ball.z-z)<2;
      for(const {side,leg,arm} of limbs){
        leg.rotation.x=moving?side*.59*Math.sin(t*15):0;
        arm.rotation.x=d.fielder===i?-3*Math.sin(Math.PI*clamp((t-d.end)*2)):reach?-2: -leg.rotation.x+(still?0:.08*Math.sin(t+i));
      }
    });
  }

  const look=new T.Vector3();
  function draw(d,still,win,intro=3){
    const t=d.time,b=d.ball,p=pose(d),run=clamp((t+1.35)/1.35),follow=clamp(t/.5),back=clamp((t-.5)/.85);
    const stride=Math.sin(15*t)*(1-clamp((t+.36)/.36));
    man.position.set(-.69*(1-run)-.84*follow,Math.abs(stride)*.063,-24+5.35*run+follow-6.35*back);
    limbs[0].leg.rotation.x=.55*stride+.45*follow*(1-back);
    limbs[1].leg.rotation.x=-limbs[0].leg.rotation.x;
    limbs[0].arm.rotation.x=-stride*.6-Math.PI*clamp((t+.42)/.42)-Math.PI*follow;
    limbs[1].arm.rotation.x=.5*stride+1.7*clamp((t+.45)/.25)*(1-clamp((t+.2)/.32));
    if(t<0)hand.getWorldPosition(ball.position);
    else ball.position.set(b.x,b.y,b.z);
    ball.rotation.set(t*17,t*(5+d.turn*3),1+(d.spin||0)*t*22);
    ball.visible=!win&&(!d.wicket||t-d.end<.2);
    const size=1+Math.min(3.5,Math.max(0,-b.z-2)*.19);
    ball.scale.setScalar(size);
    shadow.position.set(ball.position.x,.02,ball.position.z);shadow.material.opacity=1/(1+.6*b.y);
    foot.position.z=man.position.z;batShade.position.set(p.pos[0],.02,p.pos[2]);
    bat.position.fromArray(p.pos);
    bat.quaternion.fromArray(p.q);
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
    wicket.rotation.x=d.wicket&&!d.caught?clamp((t-d.end)*5)*1.38:0;
    const elapsed=t-(d.impact??t);
    const tracking=d.impact!=null&&!still&&!win?clamp(elapsed*.95)*(1-clamp((t-(d.end??t)-.18)/.72)):0;
    const push=still?0:Math.sin(clamp(win/1.7)*Math.PI/2);
    const impact=still||!d.impact?0:(d.swing.soft?.005:d.swing.special?.046:.031)*d.contact.transfer*Math.sin(clamp(elapsed/.32)*Math.PI);
    camera.position.set(b.x*.78*tracking,1.65+(still?0:.009*Math.sin(t*3))+impact+tracking*(2+b.y*.67)+push*8,
      -.13+Math.min(0,b.z+7)*tracking-40*push);
    look.set(b.x*tracking,(-1.35+(still?0:Math.sin(t)*.04))*(1-tracking)+b.y*tracking+push*13,
      -12*(1-tracking)+(b.z-1)*tracking-54*push);
    const angle=d.camera||'first';
    if(angle==='behind'){camera.position.set(1.2,2.1,3.1);look.set(0,1,-7)}
    if(angle==='side'){camera.position.set(4,1.1,-1.6);look.set(0,1,-2)}
    if(angle==='follow'){camera.position.set(b.x+2,b.y+1.6,b.z+4);look.copy(ball.position)}
    const opening=clamp((2.5-intro)/.7);
    if(opening){
      const mix=opening*opening*(3-2*opening);
      camera.position.y+=mix*7;camera.position.z+=mix*10;
      look.set(0,8*mix,-22);
    }
    banks.forEach((tower,i)=>tower.visible=intro>.5+i*.13);
    camera.lookAt(look);
    player.visible=angle!=='first'||opening>.4;
    const transfer=d.swing?clamp((t-d.swing.start)*6)*(1-clamp((t-d.swing.pass-.17)*2)):0;
    player.position.x=-.37+(p.pos[0]-.3)*.2;
    player.position.z=-.65+transfer*(d.swing?.cross?.17:-.19);
    player.rotation.y=(d.swing?.side||0)*transfer*.37;
    for(const {upper,lower,side} of arms){
      start.copy(player.position);start.x+=side*.2;start.y=1.36;
      elbow.lerpVectors(start,bat.position,.45);elbow.x+=side*.16;elbow.y-=.1;
      link(upper,start,elbow);link(lower,elbow,bat.position);
    }
    bat.visible=(angle!=="first"||tracking<.55)&&!win;
    trail.forEach((part,i)=>{
      part.visible=!still&&d.phase==='hit'&&d.swing.loft;
      if(part.visible)part.position.set(b.x-b.vx*i*.011,b.y-b.vy*i*.011,b.z-b.vz*i*.011);
    });
    const flash=!still&&(win&&d.won!==false||d.runs>=4)?1+.35*Math.sin(10*t):0;
    banner.color.setScalar(1+flash*3);haze.opacity=.68+flash*.33;light.intensity=2+flash;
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
