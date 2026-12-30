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
export function stadium(canvas){
  const context=canvas.getContext('webgl2',{powerPreference:'low-power',antialias:false});
  if(!context)throw new Error('WebGL unavailable');
  const info=context.getExtension('WEBGL_debug_renderer_info');
  const software=info&&/SwiftShader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const low=software||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  const high=!low&&innerWidth>1000;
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
  scene.background=new T.Color(0x091126);scene.fog=new T.FogExp2(0x223556,.006);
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
    return mesh(scene,geo,mat,0,y,-10.06,1,1,1);
  }
  function sign(words,bg,fg,size=38){
    const map=texture(1024,96,(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle=fg;
      c.font='bold '+size+'px Arial';c.fillText(words,w/2,48+size*.34,990);
    });
    return unlit(0xffffff,map);
  }
  const sky=texture(16,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#020515');g.addColorStop(.65,'#0a162f');g.addColorStop(1,'#527295');
    c.fillStyle=g;c.fillRect(0,0,16,256);
  });
  ring(102,102,50,unlit(0xffffff,sky));
  const grass=paper('#387544','#b1d75a32',32000,1,4);
  grass.repeat.set(20,20);grass.anisotropy=4;
  ground(new T.MeshLambertMaterial({map:grass}),0,-10,130,130,0);
  for(let i=-6;i<=6;i++)ground(new T.MeshBasicMaterial({color:0x90c865,opacity:.125,transparent:true}),0,i*10-10,126,5,.002);
  const dirt=paper('#bc976c','#ffd49155',26000,1,3);dirt.repeat.set(1,8);dirt.anisotropy=4;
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
  const banner=sign('PYTHON   /   FLASK   /   FASTAPI   /   JAVASCRIPT   /   AWS   /   MYSQL   /   GITHUB','#163e70','#f4faff',36);
  banner.map.repeat.set(-13,1);ring(54,1.5,.8,banner);
  const strip=sign('KRUSHNA NARWADE     ✦     PYTHON FULL STACK DEVELOPER     ✦     BAT MY NAME','#0c1a2a','#bddcff',36);
  strip.map.repeat.set(-9,1);
  const crowdMap=texture(512,128,(c,w,h)=>{
    c.fillStyle='#0e1728';c.fillRect(0,0,w,h);
    for(let y=0;y<128;y+=9)for(let x=0;x<512;x+=7){
      c.fillStyle=['#82a0b7','#47637e','#b7d5ff','#29435b','#172538','#977579'][Math.floor(Math.random()*6)];
      c.fillRect(x,y,5,5);c.fillRect(x+1,y-3,3,3);
    }
  });
  crowdMap.repeat.set(12,1);
  const crowd=unlit(0x92a9c9,crowdMap),trim=unlit(0xb4dbff);
  for(let i=0;i<(low?1:2);i++){
    ring(56+i*7,7,5+i*8,crowd,63+i*7);
    ring(63+i*7,1.1,9+i*8,strip);ring(63+i*7,.14,9.62+i*8,trim);
  }
  const n=low?180:380,seats=new T.InstancedMesh(box,material(0x48759c),n*3);
  const m=new T.Object3D();
  for(let i=0;i<n*3;i++){
    const a=i*tau/n,r=55+Math.floor(i/n)*.55;
    m.position.set(Math.sin(a)*r,1+Math.floor(i/n)*.44,Math.cos(a)*r-10.06);
    m.rotation.y=a;m.scale.set(.74,.62,.38);m.updateMatrix();seats.setMatrixAt(i,m.matrix);
  }
  scene.add(seats);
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
    block(tower,bulb,0,top,0,10,3.75,.4);
    place(tower,new T.Sprite(haze),0,top,1).scale.set(29,24,1);
  }
  const board=texture(512,180,()=>{}),boardMat=unlit(0xffffff,board);
  block(scene,0x151925,0,12,-66,20,7.6,1);
  mesh(scene,plane,boardMat,0,12,-65.4,19,6.7,1);
  let boardText;
  function scoreboard(d,won){
    const text=won?'KRUSHNA':d.runs>=4?d.feedback:d.score.runs+'   /   '+d.score.wickets;
    if(boardText===text)return;
    boardText=text;const c=board.image.getContext('2d');
    c.fillStyle='#07152a';c.fillRect(0,0,512,180);c.textAlign='center';
    c.font='bold 28px Arial';c.fillStyle='#99cfff';c.fillText('K N   S T A D I U M',256,40);
    c.font='bold 86px Arial';c.fillStyle='white';c.fillText(text,256,139,475);board.needsUpdate=true;
  }

  const bat=group(scene,0,0,0),wood=paper('#e3bc82','#fff3bf38',900,1,80);
  const shape=new T.Shape();shape.moveTo(-.055,-.79);shape.quadraticCurveTo(0,-.825,.055,-.79);
  shape.lineTo(.055,-.29);shape.lineTo(.022,-.25);shape.lineTo(-.022,-.25);shape.lineTo(-.055,-.29);
  shape.closePath();
  const blade=new T.ExtrudeGeometry(shape,{depth:.048,bevelSize:.005,bevelThickness:.006,bevelSegments:3});
  wood.repeat.set(8,1);
  mesh(bat,blade,new T.MeshLambertMaterial({map:wood}),0,0,-.024,1,1,1);
  mesh(bat,tube,0x142537,0,-.055,0,.02,.41,.02);
  const sticker=texture(128,256,c=>{
    c.fillStyle='#11283c';c.fillRect(0,0,128,256);c.fillStyle='#96dcff';c.fillRect(0,15,128,10);
    c.fillStyle='#fff';c.font='italic 900 68px Arial';c.fillText('KN',8,110,111);
    c.font='bold 23px Arial';c.fillText('ELITE',26,150);
    c.fillStyle='#98cbea';c.beginPath();c.moveTo(0,165);c.lineTo(64,239);c.lineTo(128,165);c.fill();
  });
  mesh(bat,plane,new T.MeshLambertMaterial({map:sticker}),0,-.407,.031,.099,.21,1);
  for(const y of [-.088,.046]){
    mesh(bat,sphere,0xd8dfe7,0,y,0,.061,.071,.061);
    for(let i=-1;i<3;i++)mesh(bat,sphere,0xfafafa,-.012,y+i*.026-.01,.041,.054,.016,.025);
    block(bat,0x244670,.045,y,0,.041,.099,.077);
  }
  const man=group(scene,0,0,0),skin=0xae6846,kit=0x126ada;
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
    mesh(leg,tube,0x173873,0,-.4,0,.09,.81,.092);
    block(leg,0xf0f6ff,0,-.82,.05,.14,.11,.26);limbs.push({arm,leg});
  }
  const hand=group(limbs[0].arm,0,-.83,0);
  const ball=group(scene,0,0,0);
  mesh(ball,sphere,new T.MeshPhongMaterial({color:0xde1822,shininess:30,emissive:0x520009}),0,0,0,.037,.037,.037);
  for(const z of [-.003,.003])mesh(ball,new T.TorusGeometry(.0368,.0013,5,36),0xffebdf,0,0,z,1,1,1);
  const trail=Array.from({length:low?2:7},(_,i)=>mesh(scene,sphere,unlit(0xfbbbae),0,0,0,.036-i*.004,.036-i*.004,.036-i*.004));
  const look=new T.Vector3();
  function draw(d,still,win){
    const t=d.time,b=d.ball,p=pose(d),run=clamp((t+1.35)/1.35),follow=clamp(t/.5),back=clamp((t-.5)/.85);
    const stride=Math.sin(15*t)*(1-clamp((t+.36)/.36));
    man.position.set(-.69*(1-run)-.84*follow,Math.abs(stride)*.063,-24+5.35*run+follow-6.35*back);
    limbs[0].leg.rotation.x=.55*stride+.45*follow*(1-back);
    limbs[1].leg.rotation.x=-limbs[0].leg.rotation.x;
    limbs[0].arm.rotation.x=-stride*.6-Math.PI*clamp((t+.42)/.42)-Math.PI*follow;
    limbs[1].arm.rotation.x=.5*stride+1.7*clamp((t+.45)/.25)*(1-clamp((t+.2)/.32));
    if(t<0)hand.getWorldPosition(ball.position);
    else ball.position.set(b.x,b.y,b.z);
    ball.rotation.set(t*17,t*5,1);
    ball.visible=!win&&(!d.wicket||t-d.end<.2);
    const size=1+Math.min(3.5,Math.max(0,-b.z-2)*.19);
    ball.scale.setScalar(size);
    shadow.position.set(ball.position.x,.02,ball.position.z);shadow.material.opacity=1/(1+.6*b.y);
    foot.position.z=man.position.z;batShade.position.set(p.x,.02,p.z);
    bat.position.set(p.x,p.y,p.z);
    bat.quaternion.setFromEuler(new T.Euler(p.angle,0,p.tilt,'ZXY'));
    wicket.rotation.x=d.wicket?clamp((t-d.end)*5)*1.38:0;
    const elapsed=t-(d.impact??t);
    const tracking=d.impact!=null&&!still&&!win?clamp(elapsed*.95)*(1-clamp((t-(d.end??t)-.18)/.72)):0;
    const push=still?0:Math.sin(clamp(win/1.7)*Math.PI/2);
    const impact=still||!d.impact?0:.032*Math.sin(clamp(elapsed/.32)*Math.PI);
    camera.position.set(b.x*.78*tracking,1.65+(still?0:.009*Math.sin(t*3))+impact+tracking*(2+b.y*.67)+push*8,
      -.13+Math.min(0,b.z+7)*tracking-40*push);
    look.set(b.x*tracking,(-1.35+(still?0:Math.sin(t)*.04))*(1-tracking)+b.y*tracking+push*13,
      -12*(1-tracking)+(b.z-1)*tracking-54*push);
    camera.lookAt(look);
    bat.visible=tracking<.55&&!win;
    trail.forEach((part,i)=>{
      part.visible=!still&&d.phase==='hit'&&d.loft;
      if(part.visible)part.position.set(b.x-b.vx*i*.011,b.y-b.vy*i*.011,b.z-b.vz*i*.011);
    });
    const flash=!still&&(win||d.runs>=4)?1+.35*Math.sin(10*t):0;
    banner.color.setScalar(1+flash*3);haze.opacity=.68+flash*.33;light.intensity=2+flash;
    scoreboard(d,win);
    renderer.render(scene,camera);
    const now=performance.now();
    if(!frames)last=now;
    if(++frames===40){
      if(now-last>1350&&ratio>.64){ratio=Math.max(.62,ratio*.78);resize()}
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

// Same simulation projected onto Canvas for browsers without WebGL2.
export function flat(canvas){
  canvas.dataset.engine='canvas';
  const c=canvas.getContext('2d');
  function resize(){canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight}
  resize();
  function draw(d){
    const w=canvas.width,h=canvas.height,f=Math.min(w*.88,h*.68),mid=w/2,line=h*.37;
    const xy=(x,y,z)=>[mid+x*f/Math.max(.32,-z),line+(1.65-y)*f/Math.max(.32,-z)];
    function stroke(color,width,...points){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(p=>c.lineTo(...p));c.stroke();
    }
    function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
    const sky=c.createLinearGradient(0,0,0,line);sky.addColorStop(0,'#030716');sky.addColorStop(1,'#4672a1');
    c.fillStyle=sky;c.fillRect(0,0,w,line);c.fillStyle='#132335';c.fillRect(0,line*.66,w,line*.34);
    for(let x=0;x<w;x+=9)for(let j=0;j<6;j++)dot(x,line*.72+6*j,1,'#99a4bf');
    c.fillStyle='#427043';c.fillRect(0,line,w,h);
    c.fillStyle='#c09e71';c.beginPath();
    for(const pt of [[-1.52,0,-21],[1.52,0,-21],[1.52,0,-.4],[-1.52,0,-.4]])c.lineTo(...xy(...pt));
    c.fill();
    for(const z of [-19,-1.22])stroke('#fff',2,xy(-1.52,0,z),xy(1.52,0,z));
    const body=xy(0,1,-18.65),arm=d.time<0?Math.PI*clamp(1+d.time/.45):Math.PI*(1+clamp(d.time/.5));
    const hand=xy(-.22,1.4-.83*Math.cos(arm),-18.65-.83*Math.sin(arm));
    stroke('#1763be',9,xy(0,0,-18.65),xy(0,1.5,-18.65));
    stroke('#b37b61',4,body,hand);dot(...xy(0,1.65,-18.65),4,'#c58862');
    const p=pose(d),b=d.ball;
    const end=xy(p.x+.8*Math.sin(p.tilt),p.y-.8*Math.cos(p.angle),p.z-.8*Math.sin(p.angle));
    stroke('#e3bd84',f*.092,xy(p.x,p.y,p.z),end);
    dot(...xy(p.x,p.y,p.z),f*.057,'#fff');
    dot(...(d.time<0?hand:xy(b.x,b.y,b.z)),Math.max(4,f*.04/Math.max(.3,-b.z)),'#f41528');
  }
  return {draw,resize,dispose(){canvas.width=0}};
}
