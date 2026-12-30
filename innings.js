// Metres, seconds. +Z points towards the striker. No browser or renderer dependencies.
export const step=1/360, contact=-1.65, radius=.037, rope=52;
const gravity=9.81, lead=.27;
const deliveries=[
  // name, speed, distance from bounce to contact, lateral acceleration, turn, restitution
  ['Straight',13,2.4,0,0,.44],['Good length',14,3.7,0,0,.60],
  ['Full',14,1.6,0,0,.49],['Slower',12,3,0,0,.56],
  ['Swing',15,3.4,.54,0,.61],['Spin',13,3,-.2,.84,.56],['Short',16,5.1,0,0,.74]
];
export const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
export function newScore(){
  return {runs:0,balls:0,hits:0,fours:0,sixes:0,wickets:0,letters:0};
}
export function delivery(score,mode='name'){
  const n=score.balls, level=mode==='practice'?1:Math.min(1,score.hits/5);
  const index=n<7?n:(n*5+3)%7;
  const [type,speed,length,curve,turn,bounce]=deliveries[index];
  const vz=speed+level, t=(17-length)/vz, after=length/(vz*.94);
  const vy=(radius-2.23+gravity*t*t/2)/t;
  const height=radius+after*((gravity*t-vy)*bounce-gravity*after/2);
  const target=[0,.11,-.09,.06,-.16,.17,-.12][index];
  const vx=(target+.22-curve*t*(t/2+after)-turn*after)/(t+after);
  return {type,score,mode,phase:'run',time:-1.35,ball:{x:-.22,y:2.23,z:-18.65,vx,vy,vz},
    curve,turn,bounce,target,height,at:t+after,window:.20-.023*level,side:0,loft:false,
    down:false,ground:false,feedback:'',swing:null};
}
export function swing(d){
  if(d.phase!=='flight'||d.swing)return false;
  const delta=d.time+lead-d.at, error=Math.abs(delta);
  // Assist the downswing duration, retaining a small contact offset for edges.
  const residual=Math.sign(delta)*(error>d.window?.083+(error-d.window)*.8:0)+delta*.005;
  d.swing={start:d.time,pass:d.at+residual,delta,side:d.side,loft:d.loft};
  d.feedback=error>d.window?(delta<0?'Too early':'Too late'):error>.12?(delta<0?'Early':'Late'):error>.06?'Good':'Perfect';
  return true;
}
// Same grip, X rotation and blade dimensions drive both the mesh and collision box.
export function pose(d){
  const s=d.swing, t=s?d.time-s.pass:0;
  const reach=s?ease((d.time-s.start)/(s.pass-s.start))*(1-ease((t-.17)/.42)):0;
  const lift=s?Math.sin(Math.PI*clamp((d.time-s.start)/(s.pass-s.start))):0;
  const angle=s?(t<0?-.93*lift:1.85*ease(t/.23)*(1-ease((t-.23)/.4))):0;
  return {x:.30+(d.target-.30)*reach+(s?.side||0)*.32*ease(t/.26)*reach,
    y:1.15+(d.height-.56)*reach+.13*lift+.21*ease(t/.18)*reach,
    z:-1.06+(contact+.067+1.06)*reach,angle,tilt:.38*(1-reach)};
}
function touches(d){
  const p=pose(d), b=d.ball, x=b.x-p.x,y=b.y-p.y,z=b.z-p.z;
  const u=x*Math.cos(p.tilt)+y*Math.sin(p.tilt), v=y*Math.cos(p.tilt)-x*Math.sin(p.tilt);
  const h=v*Math.cos(p.angle)+z*Math.sin(p.angle), w=z*Math.cos(p.angle)-v*Math.sin(p.angle);
  return Math.hypot(Math.max(0,Math.abs(u)-.055),Math.max(0,Math.abs(h+.535)-.285),Math.max(0,Math.abs(w)-.03))<=radius;
}
function strike(d){
  const b=d.ball,s=d.swing;
  const quality=clamp(1-Math.abs(s.delta)/.235);
  const speed=10+24*quality, direction=s.side*.58+s.delta*.9+b.x*.18;
  const elevation=s.loft?.53:.125;
  b.vx=speed*Math.sin(direction)*Math.cos(elevation);
  b.vz=-speed*Math.cos(direction)*Math.cos(elevation);
  b.vy=speed*Math.sin(elevation);
  d.phase='hit';d.impact=d.time;d.dist=0;
  d.feedback= Math.abs(s.delta)<=.06?'Perfect timing':Math.abs(s.delta)<=.12?'Good shot':s.delta<0?'Early':'Late';
}
function settle(d,runs,wicket=false){
  const s=d.score;
  d.phase='result';d.runs=runs;d.wicket=wicket;d.end=d.time;
  s.balls++;s.runs+=runs;
  if(wicket)s.wickets++;
  if(runs){
    s.hits++;if(d.mode==='name')s.letters++;
    if(runs===4)s.fours++;
    if(runs===6)s.sixes++;
  }
  d.feedback=runs===6?'SIX!':runs===4?'FOUR!':runs?runs+(runs===1?' run':' runs'):
    (d.swing?d.feedback:'Missed')+(wicket?' · Bowled':'');
}
export function advance(d){
  d.time+=step;
  if(d.phase==='result')return;
  if(d.time<0)return;
  if(d.phase==='run')d.phase='flight';
  const b=d.ball,hit=d.phase==='hit';
  if(!hit&&!d.down)b.vx+=d.curve*step;
  b.x+=b.vx*step;b.z+=b.vz*step;
  b.y+=(b.vy-gravity*step/2)*step;b.vy-=gravity*step;
  if(hit){
    const speed=Math.hypot(b.vx,b.vz);
    const drag=Math.max(0,1-step*(.078+(d.rolling?5/Math.max(.01,speed):0)));
    b.vx*=drag;b.vz*=drag;
    d.dist+=speed*step;
    if(Math.hypot(b.x,b.z+10.06)>=rope)return settle(d,d.ground?4:6);
    if(b.y<=radius){
      b.y=radius;b.vy*=-.4;
      if(!d.rolling){b.vx*=.86;b.vz*=.86}
      d.ground=true;
      if(b.vy<.55){d.rolling=true;b.vy=0}
    }
    if(speed<1||d.time-d.impact>4.5)settle(d,d.dist>37?3:d.dist>21?2:1);
    return;
  }
  if(b.y<=radius&&!d.down){
    b.y=radius;b.vy*=-d.bounce;b.vz*=.94;b.vx+=d.turn;d.down=true;
  }
  if(d.swing&&Math.abs(d.time-d.swing.pass)<.052&&touches(d))return strike(d);
  if(b.z>=-.04)settle(d,0,Math.abs(b.x)<.15&&b.y<.75);
}
