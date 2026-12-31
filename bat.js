// Rigid transforms shared by the physics solver and both renderers.
// Vectors are [x,y,z], unit quaternions [x,y,z,w]. Metres and seconds.
const clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function rotation(x,y,z){
  const a=Math.cos(x/2),b=Math.sin(x/2),c=Math.cos(y/2),d=Math.sin(y/2),e=Math.cos(z/2),f=Math.sin(z/2);
  return [b*c*e+a*d*f,a*d*e-b*c*f,a*c*f-b*d*e,a*c*e+b*d*f];
}
function blend(a,b,t){
  const sign=dot(a,b)+a[3]*b[3]<0?-1:1;
  const q=mix(a,b.map(v=>v*sign),t),len=Math.hypot(...q);
  return q.map(v=>v/len);
}
export function rotate([a,b,c,d],[x,y,z],inverse=false){
  if(inverse)d=-d;
  const u=2*(b*z-c*y),v=2*(c*x-a*z),w=2*(a*y-b*x);
  return [x+d*u+b*w-c*v,y+d*v+c*u-a*w,z+d*w+a*v-b*u];
}
export function pose(d,time=d.time){
  const s=d.swing,prep=ease((time+.4)/.8);
  const idle=[.3,1.15+.008*Math.sin(time*3)+.07*prep,-1.06];
  const rest=rotation(-.24*prep,0,.38);
  if(!s||time<s.start)return {pos:idle,q:rest};
  const t=time-s.pass,u=clamp((time-s.start)/(s.pass-s.start));
  const reach=ease(u*1.28)*(1-ease((t-.25)/.38));
  const lift=Math.sin(Math.PI*u);
  const wrist=Math.atan(t*s.rate);
  const follow=ease(t/(s.special?.4:.26)),circle=s.special?follow*Math.PI*2:0;
  const liftFactor=s.soft?.22:s.loft?1.36:1;
  const extension=s.soft?.12:s.cross?-.13:.34;
  const pos=mix(idle,[s.grip[0]+s.side*.37*follow+.23*Math.sin(circle),s.grip[1]+(.15*lift+.32*follow)*liftFactor,s.grip[2]-extension*follow],reach);
  const turn=s.cross?s.side*wrist:s.side*(s.shot==='Flick'?.95:.46)*follow;
  const q=blend(rest,rotation(s.pitch+(s.cross?.18:1)*wrist,s.yaw+turn,s.roll+.58*follow+circle),reach);
  return {pos,q};
}
export const techniques=['Straight drive','Cover drive','Pull','Flick','Cut','Lofted drive','Defence','Helicopter'];
export function suggest(d){
  if(d.manual)return d.manual;
  if(d.defend)return 'Defence';
  if(d.loft)return 'Lofted drive';
  const side=d.side||Math.sign(d.target);
  if(d.height>.93||['Short','Bouncer'].includes(d.type))return side>0?'Cut':'Pull';
  if(d.time>d.at-.16&&d.speed>55)return 'Defence';
  if(d.side||Math.abs(d.target)>.15)return side>0?'Cover drive':'Flick';
  return 'Straight drive';
}
export function swing(d,charge=0,special=false){
  if(d.phase!=='flight'||d.swing||special&&d.score.meter<100)return false;
  if(d.manual==='Helicopter'&&!special)return false;
  const shot=special?'Helicopter':suggest(d);
  if(special)d.score.meter=0;
  const delta=d.time+.27-d.at,error=Math.abs(delta),sign=Math.sign(delta);
  const slip=sign*(error*(.036+.055*d.level)+Math.min(.08,Math.max(0,error-d.window))*2.5);
  const cross=shot==='Cut'||shot==='Pull';
  const soft=shot==='Defence',loft=shot==='Lofted drive'||special;
  const side=shot==='Cover drive'||shot==='Cut'?1:shot==='Flick'||shot==='Pull'?-1:d.side;
  const pitch=special?.4:loft?.34:soft?.045:cross?.17:.113;
  const yaw=-side*(cross?.55:shot==='Flick'?.46:.39)-(d.aim||0);
  const roll=cross?side*1.34:shot==='Cover drive'?.28:shot==='Flick'?-.35:0;
  const offset=rotate(rotation(pitch,yaw,roll),[0,-.58,-.067]);
  const quality=clamp(1-error/(d.window*1.14));
  const miss=Math.min(.064,Math.max(0,error-d.window));
  const grip=sub([d.target+delta*(.23+.23*d.level)+sign*miss*4.8,d.height+Math.max(-.16,delta*.7)+miss*4,-1.65],offset);
  const power=special?(['Full','Yorker'].includes(d.type)?1.45:1.16):soft?.2:cross?1.21:shot==='Flick'?1.09:1;
  const rate=(7+17*quality)*(1+clamp(charge)*.31)*power;
  d.swing={start:d.time,pass:Math.max(d.time+.048,d.at+slip),side,delta,quality,pitch,yaw,roll,rate,grip,charge,shot,cross,soft,special,loft};
  d.feedback=error>d.window?(delta<0?'Too early':'Too late'):error>.12?(delta<0?'Early':'Late'):error>.06?'Good':'Perfect';
  d.swing.timing=d.feedback;
  return true;
}

function local(p,point){return rotate(p.q,sub(point,p.pos),true)}
function world(p,v){return rotate(p.q,v).map((x,i)=>x+p.pos[i])}
function closest([x,y,z]){
  const h=Math.min(.811,Math.max(.245,-y));
  const width=.06-.033*clamp((.29-h)/.045)-.018*clamp((h-.79)/.021);
  const blade=[Math.sign(x)*Math.min(Math.abs(x),width),-h,Math.sign(z)*Math.min(.03,Math.abs(z))];
  const scale=Math.min(1,.02/(Math.hypot(x,z)||1));
  const handle=[x*scale,Math.max(-.25,Math.min(.15,y)),z*scale];
  const point=[x,y,z],a=sub(point,blade),b=sub(point,handle);
  return dot(a,a)<=dot(b,b)?blade:handle;
}
export function zone([x,y]){
  if(y>-.245)return ['Handle',.14];
  if(Math.abs(x)>.053)return [x>0?'Outside edge':'Inside edge',.46];
  if(y<-.735)return ['Toe',.47];
  if(y>-.42)return ['Upper blade',.68];
  if(y<-.515&&y>-.65&&Math.abs(x)<.035)return ['Sweet spot',1];
  return ['Middle blade',.9];
}
// Conservative advancement along the relative swept segment. A 360 Hz step is
// further subdivided when the blade or ball covers more than half a ball radius.
export function collide(d,previous,dt){
  const b=d.ball,s=d.swing,end=[b.x,b.y,b.z];
  const first=pose(d,d.time-dt),last=pose(d);
  const from=local(first,previous),to=local(last,end);
  const length=Math.hypot(...sub(to,from));
  let f=0;
  for(let i=0;i<24&&f<=1;i++){
    const point=mix(from,to,f),face=closest(point),diff=sub(point,face);
    const dist=Math.hypot(...diff);
    if(dist>.037001){f+=Math.min(.018,dist-.037)/(length||1e-9);continue}
    const time=d.time-dt+dt*f,p=pose(d,time);
    const normal=rotate(p.q,diff.map(v=>v/(dist||1)));
    const velocity=sub(world(pose(d,time+.0001),face),world(pose(d,time-.0001),face)).map(x=>x*5000);
    const incoming=[b.vx,b.vy,b.vz],closing=dot(sub(velocity,incoming),normal);
    if(closing<=0)return false;
    const [name,transfer]=zone(face);
    const restitution=(s.soft?.22:.78)*transfer*(.55+.45*s.quality);
    const impulse=closing*(1+restitution);
    const out=incoming.map((v,j)=>(v+impulse*normal[j])*(.58+.42*transfer));
    if(!s.loft&&!s.cross)out[1]*=.74;
    out[0]+=d.turn*.22-face[0]*9;
    [b.vx,b.vy,b.vz]=out;
    [b.x,b.y,b.z]=mix(previous,end,f);
    d.contact={time,point:world(p,face),face,normal,velocity,zone:name,transfer,
      speed:Math.hypot(...out)*3.6,angle:Math.atan2(out[1],Math.hypot(out[0],out[2]))*180/Math.PI,
      direction:Math.atan2(out[0],-out[2])*180/Math.PI};
    if(!s.special)d.score.meter=Math.min(100,d.score.meter+(s.timing==='Perfect'?35:s.timing==='Good'?20:0)+(name==='Sweet spot'?10:0));
    d.spin=(d.turn*.007+face[0]*.15);
    d.phase='hit';d.impact=time;d.dist=0;
    d.feedback=s.timing+' · '+name;
    return true;
  }
  return false;
}
