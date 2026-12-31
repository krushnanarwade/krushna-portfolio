import * as T from './three.module.min.js';

const V=T.Vector3, up=new V(0,1,0);
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
const skin=0xae694b,white=0xedeff1,jersey=0x15171e,trim=0x343b45;
const axis=new V(),pole=new V(),mid=new V(),dir=new V();

// Two-link inverse kinematics. Project the bend direction into the plane
// perpendicular to the shoulder-to-wrist (or hip-to-ankle) axis.
function joint(a,b,upper,lower,x,y,z,out){
  axis.subVectors(b,a);
  const length=Math.max(.00001,axis.length());
  axis.divideScalar(length);
  pole.set(x,y,z);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const along=(length*length+upper*upper-lower*lower)/(2*length);
  const height=Math.sqrt(Math.max(0,upper*upper-along*along));
  return out.copy(a).addScaledVector(axis,along).addScaledVector(pole,height);
}
function bone(obj,a,b){
  dir.subVectors(b,a);
  obj.position.copy(a);
  obj.scale.y=dir.length();
  obj.quaternion.setFromUnitVectors(up,dir.normalize());
}
function localPoint(out,root,x,y,z){
  return out.set(x,y,z).applyQuaternion(root.quaternion).add(root.position);
}

// Profiles run from the proximal joint (0) to the distal joint (1).
export function players({scene,bat,mesh,group,sphere,plane,texture,low}){
  const shapes=new Map();
  function form(parent,key,color,profile,depth=1){
    if(!shapes.has(key))shapes.set(key,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),low?10:16));
    return mesh(parent,shapes.get(key),color,0,0,0,1,1,depth);
  }
  const oval=(p,color,x,y,z,w,h,l)=>mesh(p,sphere,color,x,y,z,w,h,l);
  const fabric=new T.MeshStandardMaterial({color:jersey,roughness:.88});
  const leather=new T.MeshStandardMaterial({color:white,roughness:.59});
  const badge=texture(128,48,c=>{
    c.fillStyle='#18202b';c.fillRect(0,0,128,48);
    c.fillStyle='white';c.font='italic 900 43px Arial';c.fillText('KN7',13,40);
    c.fillStyle='#bf2830';c.fillRect(112,4,8,40);
  });
  const badgeMat=new T.MeshBasicMaterial({map:badge,side:T.DoubleSide});
  // One instanced draw per hand for the articulated finger pads and seams.
  const padding=new T.SphereGeometry(1,low?8:12,low?6:9);
  const padMaterial=new T.MeshStandardMaterial({roughness:.63});
  const stamp=new T.Object3D();
  function glove(side){
    const hand=group(bat,0,side<0?.052:-.053,0);
    hand.name=side<0?'Left glove · top hand':'Right glove · bottom hand';
    hand.rotation.y=side*.59;
    const pads=new T.InstancedMesh(padding,padMaterial,48);
    let count=0;
    function pad(color,x,y,z,w,h,l,twist=0,slant=0){
      stamp.position.set(x,y,z);stamp.scale.set(w,h,l);
      stamp.rotation.set(0,twist,slant);stamp.updateMatrix();
      pads.setMatrixAt(count,stamp.matrix);pads.setColorAt(count++,new T.Color(color));
    }
    // A cupped leather palm, four curled digits and an opposing thumb.
    pad(0xb2b9c1,side*.024,0,.026,.041,.056,.034);
    pad(white,side*.04,-.005,.045,.043,.053,.038);
    for(let i=0;i<4;i++){
      const y=(1.5-i)*.025;
      const width=i===3?.87:1;
      for(let j=0;j<4;j++){
        const a=.38+j*.83,r=.034;
        const x=side*Math.cos(a)*r,z=-Math.sin(a)*r;
        pad(0x878f99,x,y,z,.016,.0126,.02,a*side);
        pad(white,x*1.14,y+.001,z*1.14,.015,.012*width,.018,a*side);
      }
      pad(0xfdfcf8,side*.055,y,.023,.019,.012*width,.035,-side*.35);
    }
    pad(0xd1d6dc,-side*.017,.009,.036,.022,.042,.021,0,-side*.59);
    pad(white,-side*.031,.027,.016,.018,.027,.023,-side*.3,-side*.52);
    pad(white,-side*.035,.04,-.003,.016,.019,.02);
    pad(0x242a32,side*.042,-.006,.076,.032,.031,.007);
    for(let j=-1;j<=1;j++)pad(white,side*.042,j*.018-.006,.081,.029,.008,.008);
    pads.count=count;hand.add(pads);
    return hand;
  }
  // A continuous ring surface from inside the sleeve to under the cuff.
  // Reuse the vertex arrays so flexing an elbow does not allocate new geometry.
  function armSkin(){
    const rings=[[-.48,.056],[-.3,.055],[-.16,.049],[-.07,.048],[0,.049],[.07,.049],[.16,.053],[.26,.054],[.36,.051],[.49,.044],[.59,.039],[.72,.035],[.81,.033]];
    const n=low?10:16,geo=new T.BufferGeometry(),index=[];
    const positions=new T.BufferAttribute(new Float32Array(rings.length*n*3),3);
    positions.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',positions);
    const colors=new T.BufferAttribute(new Float32Array(rings.length*n*3),3);
    const tone=new T.Color(skin);
    for(let j=0;j<rings.length;j++)for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n;
      if(j)index.push(a-n,b-n,a,b-n,b,a);
      const shade=.94+.052*Math.cos(2*Math.PI*i/n)-.08*Math.exp(-((j-4)**2)/4);
      colors.setXYZ(a,tone.r*shade,tone.g*shade,tone.b*shade);
    }
    geo.setAttribute('color',colors);geo.setIndex(index);
    const surface=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    surface.frustumCulled=false;scene.add(surface);
    const center=new V(),tangent=new V(),across=new V(),normal=new V(),u=new V(),v=new V();
    const point=new V(),basis=new V();
    return function update(a,b,c,visible){
      surface.visible=visible;
      if(!visible)return;
      u.subVectors(b,a).normalize();v.subVectors(c,b).normalize();
      basis.crossVectors(u,v);
      if(basis.lengthSq()<.0001)basis.set(1,0,0);
      basis.normalize();
      for(let j=0;j<rings.length;j++){
        const [t,r]=rings[j];
        center.lerpVectors(b,t<0?a:c,Math.abs(t));
        tangent.lerpVectors(u,v,smooth(.5+t*3.1)).normalize();
        across.crossVectors(tangent,basis).normalize();
        normal.crossVectors(across,tangent);
        for(let i=0;i<n;i++){
          const phi=i*2*Math.PI/n;
          point.copy(center).addScaledVector(across,r*Math.cos(phi)).addScaledVector(normal,.89*r*Math.sin(phi));
          positions.setXYZ(j*n+i,point.x,point.y,point.z);
        }
      }
      positions.needsUpdate=true;
      geo.computeVertexNormals();
    };
  }


  function arm(side){
    const upper=group(scene,0,0,0),lower=group(scene,0,0,0);
    form(upper,'sleeve',fabric,[[-.18,0],[-.09,.061],[.05,.083],[.24,.085],[.55,.075],[.69,.078],[.74,.074],[.745,0]]);
    form(upper,'hem',trim,[[.61,.079],[.68,.08],[.72,.079]]);
    form(upper,'piping',white,[[.64,.081],[.659,.081]]);
    form(lower,'cuff',leather,[[.67,0],[.68,.047],[.73,.055],[.97,.052],[1.04,.049],[1.09,0]]);
    form(lower,'strap',jersey,[[.76,.056],[.93,.055]]);
    form(lower,'stitch',0xadb3bd,[[.725,.0555],[.745,.056]]);
    const socket=oval(scene,fabric,0,0,0,.078,.078,.078);
    const logo=mesh(scene,plane,badgeMat,0,0,0,.058,.02,1);
    return {side,upper,lower,logo,socket,skinMesh:armSkin(),hand:glove(side),shoulder:new V(),elbow:new V(),wrist:new V()};
  }
  const arms=[arm(-1),arm(1)];
  const padShape=[[0,0],[.01,.078],[.34,.086],[.86,.09],[1,.077],[1.02,0]];
  function athlete(isBatter){
    const root=group(scene,0,0,0),color=isBatter?fabric:0x9b252b;
    const body=form(root,'torso',color,[[-.52,0],[-.48,.15],[-.32,.148],[-.15,.193],[-.055,.216],[.012,.192],[.065,.092],[.07,0]],.61);
    body.position.y=0;
    oval(root,jersey,0,-.495,0,.168,.124,.117);
    oval(root,skin,0,.069,0,.065,.105,.064);
    const head=group(root,0,.069,0);
    oval(head,skin,0,.125,0,.093,.132,.104);
    oval(head,0x19191b,0,.196,-.018,.099,.081,.109);
    if(isBatter){
      oval(head,jersey,0,.179,0,.126,.119,.138);
      for(const side of [-1,1]){
        oval(head,trim,side*.103,.115,0,.033,.067,.053);
        oval(root,0xc1c6cf,side*.154,-.026,0,.069,.016,.096);
      }
      const grille=new T.TorusGeometry(.124,.004,5,16,Math.PI);
      for(const h of [.054,.088,.119]){
        mesh(head,grille,0x969ca5,0,h,0,1,1.22,1).rotation.x=-Math.PI/2;
      }
      oval(head,jersey,0,.14,-.13,.14,.015,.096);
      const shirt=texture(256,256,c=>{
        c.clearRect(0,0,256,256);
        c.textAlign='center';c.fillStyle='#eceef1';c.font='bold 44px Arial';c.fillText('KRUSHNA',128,59);
        c.font='bold 160px Arial';c.fillText('07',128,213);
      });
      mesh(root,plane,new T.MeshLambertMaterial({map:shirt,transparent:true,depthWrite:false}),0,-.189,.128,.31,.32,1);
    }else{
      oval(root,0x38241f,0,.13,.053,.076,.055,.053);
      mesh(root,plane,badgeMat,0,-.145,.124,.18,.068,1);
    }
    const legs=[-1,1].map(side=>{
      const thigh=form(scene,'thigh',jersey,[[-.1,0],[-.03,.073],[.13,.09],[.7,.074],[1,.057],[1.12,0]]);
      const calf=form(scene,'calf',trim,[[-.09,0],[.03,.061],[.31,.069],[.7,.044],[1,.039],[1.08,0]]);
      const shoe=oval(scene,leather,0,0,0,.063,.067,.142);
      const guard=isBatter?form(scene,'pad',jersey,padShape,.65):null;
      if(guard){
        for(const y of [.28,.76])oval(guard,0xccced4,0,y,.082,.086,.043,.142);
        for(const x of [-.045,0,.045])oval(guard,trim,x,.48,-.055,.023,.43,.052);
        oval(shoe,trim,0,-.034,0,.064,.025,.143);
        oval(thigh,0x999ea8,side*.071,.4,0,.007,.41,.012);
      }
      return {thigh,calf,guard,shoe,hip:new V(),knee:new V(),foot:new V(),side};
    });
    return {root,legs,head};
  }
  const batter=athlete(true),bowler=athlete(false);
  function legs(actor,visible,phase,stride,shift,step=0,lateral=0){
    const batting=actor===batter;
    actor.root.visible=visible;
    for(const {side,thigh,calf,shoe,guard,hip,knee,foot} of actor.legs){
      thigh.visible=calf.visible=shoe.visible=visible;
      if(guard)guard.visible=visible;
      if(!visible)continue;
      localPoint(hip,actor.root,side*.094,-.49,0);
      if(batting){
        const front=side<0;
        const lift=front?.072*Math.sin(Math.PI*step):.026*step;
        foot.set(-.075+side*.185+(front?lateral*step:0),.078+lift,
          -.59+side*.195+(front?shift*step:0));
        shoe.rotation.x=front?0:-.21*step;
      }
      else foot.set(actor.root.position.x+side*.105,.075+stride*.34*Math.max(0,side*Math.cos(phase)),actor.root.position.z+side*stride*.43*Math.sin(phase));
      joint(hip,foot,.45,.453,side*.2,0,batting?-1:1,knee);
      bone(thigh,hip,knee);bone(calf,knee,foot);
      shoe.position.copy(foot);shoe.position.z+=batting?-.062:.062;shoe.rotation.y=side*.18+(batting&&side>0?.48*(1-step):0);
      if(guard){bone(guard,knee,foot);guard.position.z-=.061}
    }
  }
  const throwing=[-1,1].map(side=>{
    const pivot=group(bowler.root,side*.22,0,0);
    const elbow=group(pivot,0,-.36,0);
    oval(pivot,0x9b252b,0,-.082,0,.077,.157,.077);
    oval(pivot,skin,0,-.25,0,.052,.165,.052);
    oval(elbow,skin,0,-.154,0,.044,.189,.044);
    oval(elbow,skin,0,-.342,0,.045,.074,.053);
    return {pivot,elbow};
  });
  // Local hand offset is exactly the simulation's release point at time zero.
  const release=group(throwing[0].elbow,0,-.44,0);
  function bowl(t,ball,vz,wicketTime=-1){
    const run=clamp((t+1.35)/1.35),stride=1-smooth((t+.39)/.39);
    const follow=smooth(t/.51),back=smooth((t-.55)/1.7);
    const returning=Math.sin(Math.PI*back);
    const phase=t*15+1.2,beat=Math.sin(phase)*(stride+.58*returning);
    const root=bowler.root;
    root.position.set(-.63*(1-run)-.81*follow+.18*back,1.43+.045*Math.abs(beat)-.14*follow*(1-back),-24+5.35*run+1.36*follow-6.71*back);
    root.position.y+=.12*Math.sin(Math.PI*smooth((t+.38)/.31));
    root.rotation.set(.13*stride+.34*follow*(1-back),.24*beat+.45*Math.sin(Math.PI*follow)+Math.PI*smooth((t-.5)/.42),-.09*beat);
    legs(bowler,true,phase,Math.max(stride,.82*returning,.76*Math.sin(Math.PI*smooth((t+.26)/.52))),0);
    const wind=smooth((t+.46)/.46);
    // The hand travels up behind the shoulder and forward over it. Match
    // horizontal release speed to the delivery after subtracting run-up.
    const omega=(vz-5.35/1.35)/.8;
    const before=clamp(1+t/.46),after=clamp(1-t/.51);
    const armAngle=t<0?Math.PI*before**(.46*omega/Math.PI):
      Math.PI*(2-after**(.51*(vz/.8)/Math.PI));
    throwing[0].pivot.rotation.x=-.86*beat+armAngle;
    throwing[0].elbow.rotation.x=-1.19*stride-.46*follow;
    throwing[1].pivot.rotation.x=.86*beat-2.68*smooth((t+.47)/.23)*(1-smooth((t+.24)/.37));
    throwing[1].elbow.rotation.x=-.91+.64*wind;
    if(wicketTime>=0){
      const salute=smooth(wicketTime/.35);
      throwing[1].pivot.rotation.x-=salute*2.6;
      root.rotation.y*=1-salute;
    }
    if(t<=0)release.getWorldPosition(ball);
    return root.position;
  }
  const inverse=new T.Quaternion();
  const start=new V(),tip=new V(),mean=new V(),aim=new V();
  function stance(d,third,still,eye){
    const t=d.time,s=d.swing,dt=s?t-s.pass:0;
    const weight=s?smooth((t-s.start)/(s.pass-s.start))*(1-smooth((dt-.13)/.48)):0;
    const tap=still?0:Math.exp(-(((t+.76)/.17)**2));
    const breath=still?0:Math.sin(t*3)*.009;
    // Open the front shoulder into contact and let the torso finish the stroke.
    const finish=s?smooth((dt+.04)/.24)*(1-smooth((dt-.2)/.5)):0;
    const turn=.49-.42*weight-(s?.cross?.48:.24)*finish;
    const root=batter.root;
    root.position.set(-.147+breath+.48*weight*bat.position.x,
      1.31+breath-.07*tap-(s?.shot==="Sweep"?.29:0)*weight+weight*Math.max(-.26,Math.min(.14,(bat.position.y-1.22)*.51)),
      -.49-(s?.cross?.16:.35)*weight);
    root.rotation.set(-.39-.08*weight,-turn,-.045+breath);
    // Keep the helmet facing the delivery as the torso turns underneath.
    const watch=still?0:smooth(t/d.at)*(1-smooth((t-d.at)/.42));
    batter.head.rotation.set(.12+.16*weight+.23*watch+(d.wicket?.38*smooth((t-d.end)/.5):0),turn-.08*weight-.12*watch*Math.sign(d.target),0);
    const step=s?smooth((t-s.start)/(s.pass-s.start)*1.36)*(1-smooth((dt-.24)/.42)):0;
    const extension=({'Hook':.17,'Pull':.12,'Cut':.07,'Sweep':-.35,'Cover drive':-.38,'Flick':-.24,'Defence':-.18,'Lofted drive':-.34,'Helicopter':-.2})[s?.shot]??-.31;
    const lateral=s?.shot==='Cover drive'?.17:s?.cross?-.08:.035;
    legs(batter,third,0,0,extension,step,lateral);
    bat.updateMatrixWorld(true);
    inverse.copy(bat.quaternion).invert();
    for(const {side,hand,upper,lower,logo,socket,skinMesh,shoulder,elbow,wrist} of arms){
      upper.visible=lower.visible=logo.visible=bat.visible;
      socket.visible=third&&bat.visible;
      if(!bat.visible){skinMesh(shoulder,elbow,wrist,false);continue}
      localPoint(shoulder,root,side*.187,0,0);
      // Rotate the cuff around the grip axis toward its own shoulder.
      aim.copy(shoulder).sub(bat.position).applyQuaternion(inverse);
      hand.rotation.y=Math.atan2(aim.x,aim.z)-side*(.28+.07*tap);
      hand.updateMatrixWorld(true);
      wrist.set(side*.046,-.014,.081).applyMatrix4(hand.matrixWorld);
      // Slide the shoulder girdle forward into a reach, then solve the elbow.
      aim.subVectors(wrist,shoulder);
      const reach=aim.length();
      if(third){
        start.copy(shoulder);
        if(reach>.671)shoulder.addScaledVector(aim,(reach-.671)/reach);
        socket.position.lerpVectors(start,shoulder,.5);
        socket.scale.y=.078+socket.position.distanceTo(start);
        socket.quaternion.setFromUnitVectors(up,aim.normalize());
        joint(shoulder,wrist,.345,.337,side*(.74+weight*.38),-1,.34,elbow);
      }else{
        // In the eye view the sleeve must continue behind the near plane.
        // Fit the projected sleeve length while preserving both wrist anchors.
        shoulder.set(eye.x+side*.226*Math.cos(turn)+.045*weight,
          eye.y-.35-side*.027*(1-weight),eye.z+.226*side*Math.sin(turn)-.115*weight);
        const span=shoulder.distanceTo(wrist);
        const length=Math.max(.36,span*.552);
        joint(shoulder,wrist,length*(1.07+side*.045),length*(.93-side*.045),side*(side<0?1.25:.57),-1.28-side*.32,.05,elbow);
      }
      skinMesh(shoulder,elbow,wrist,true);
      bone(upper,shoulder,elbow);bone(lower,elbow,wrist);
      mean.lerpVectors(elbow,wrist,.84);logo.position.copy(mean);
      aim.subVectors(eye,mean).normalize();dir.subVectors(wrist,elbow).normalize();
      aim.addScaledVector(dir,-aim.dot(dir)).normalize();
      logo.position.addScaledVector(aim,.0565);
      logo.up.copy(dir);logo.lookAt(eye);
    }
    return tip.set(0,-.81,0).applyMatrix4(bat.matrixWorld);
  }
  return {bowl,stance};
}
