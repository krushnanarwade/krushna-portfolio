// Metres, seconds. +Z points towards the striker. No browser or renderer dependencies.
export const step=1/360, contact=-1.65, radius=.037, rope=52;
const gravity=9.81, lead=.27;
export const deliveries=[
  ['Straight',13,2.4,0,0,.44,0],['Good length',14,3.7,0,0,.60,.11],
  ['Full',14,1.6,0,0,.49,-.09],['Slower',12,3,0,0,.56,.06],
  ['In-swing',15,3.4,-.54,0,.61,-.16],['Off-spin',13,3,-.2,.84,.56,.17],
  ['Short',16,5.1,0,0,.74,-.12],['Yorker',16,.43,0,.1,.51,.04],
  ['Full toss',14,0,.16,0,0,.08],['Out-swing',15,3.4,.63,0,.62,.21],
  ['Bouncer',17,6.2,0,.12,.87,.24],['Leg-spin',12,3.3,.22,-.82,.55,-.12]
];
export const clamp=x=>Math.max(0,Math.min(1,x));
export function newScore(){
  return {runs:0,balls:0,hits:0,fours:0,sixes:0,wickets:0,letters:0,meter:0,history:[],accurate:0,longest:0};
}
export function delivery(score,mode='name',config={}){
  const level=Number(config.level||0),n=score.balls;
  const index=config.type??((n*(level===2?7:1)+level*2)%deliveries.length);
  const [type,speed,length,curve,turn,bounce,line]=deliveries[index];
  const vz=config.speed?config.speed/3.6:speed+level*4;
  const t=(17-length)/vz, after=length/(vz*.94);
  const vy=((length?radius:.77)-2.23+gravity*t*t/2)/t;
  const height=radius+after*((gravity*t-vy)*bounce-gravity*after/2);
  const target=line+(level?.025*level*Math.sin(n*3.7):0);
  const seam=length?.06*Math.cos(index*2):0;
  const vx=(target+.22-curve*t*(t/2+after)-(turn+seam)*after)/(t+after);
  const fielders=[[-13,-17],[15,-19],[-32,-34],[34,-35],[-16,-51],[19,-48]].map(([x,z])=>({x,z,homeX:x,homeZ:z}));
  return {type,score,mode,config,level,fielders,releaseSpeed:vz,phase:'run',time:-1.35,ball:{x:-.22,y:2.23,z:-18.65,vx,vy,vz},
    speed:Math.hypot(vx,vy,vz)*3.6,curve,turn:turn+seam,bounce,target,height:length?height:.77,
    at:t+after,window:[.2,.155,.108][level],side:0,loft:false,manual:config.shot||'',
    down:false,ground:false,feedback:'',swing:null,runIntent:false,runClock:0,completedRuns:0,runProgress:0};
}

export {pose,swing} from './bat.js';
import {collide} from './bat.js';
function settle(d,runs,wicket=false){
  const s=d.score;
  d.phase='result';d.runs=runs;d.wicket=wicket;d.end=d.time;
  if(d.contact){
    if(['Perfect','Good'].includes(d.swing.timing))s.accurate++;
    if(runs===6)s.longest=Math.max(s.longest,d.dist);
  }
  s.history.push({runs,wicket,angle:d.contact?.direction,distance:d.dist||0});
  if(s.history.length>60)s.history.shift();
  s.balls++;s.runs+=runs;
  if(wicket)s.wickets++;
  if(runs){
    s.hits++;if(d.mode==='name')s.letters++;
    if(runs===4)s.fours++;
    if(runs===6)s.sixes++;
  }
  d.feedback=d.caught?'Caught':runs===6?'SIX!':runs===4?'FOUR!':runs?runs+(runs===1?' run':' runs'):
    (d.swing?d.feedback:'Missed')+(wicket?' · Bowled':'');
}
function recover(players){
  for(const p of players){
    const dx=p.homeX-p.x,dz=p.homeZ-p.z,r=Math.hypot(dx,dz);
    p.moving=r>.02;
    if(p.moving){p.x+=dx/r*5.5*step;p.z+=dz/r*5.5*step}
  }
}
export function advance(d){
  d.time+=step;
  if(d.phase==='result'){
    // Retreat after the throw. Keep positions through the next run-up.
    if(d.time-d.end>.45)recover(d.fielders);
    return;
  }
  if(d.phase==='run')recover(d.fielders);
  if(d.time<0)return;
  if(d.phase==='run')d.phase='flight';
  const b=d.ball,hit=d.phase==='hit';
  const previous=!hit&&d.swing&&b.z>-3?[b.x,b.y,b.z]:null;
  if(!hit&&!d.down)b.vx+=d.curve*step;
  b.x+=b.vx*step;b.z+=b.vz*step;
  b.y+=(b.vy-gravity*step/2)*step;b.vy-=gravity*step;
  if(hit){
    const speed=Math.hypot(b.vx,b.vz);
    const drag=Math.max(0,1-step*(.078+(d.rolling?5/Math.max(.01,speed):0)));
    const spin=d.ground?0:d.spin*step;
    const vx=b.vx;
    b.vx=b.vx*drag-spin*b.vz;b.vz=b.vz*drag+spin*vx;
    if(b.vz>0&&b.z>=-.04&&b.z<.12&&Math.abs(b.x)<.15&&b.y<.75)return settle(d,0,true);
    d.dist+=speed*step;
    if(Math.hypot(b.x,b.z+10.06)>=rope)return settle(d,d.ground?4:6);
    if(d.runIntent&&d.ground){
      d.runClock+=step;d.runProgress=(d.runClock%1.62)/1.62;
      if(d.runClock>=1.62){d.completedRuns++;d.runClock-=1.62}
    }
    if(d.time-d.impact>.22){
      for(let i=0;i<d.fielders.length;i++){
        const p=d.fielders[i],dx=b.x-p.x,dz=b.z-p.z,r=Math.hypot(dx,dz);
        p.moving=r<19&&r>.38;
        if(p.moving){p.x+=dx/r*5.5*step;p.z+=dz/r*5.5*step}
        if(r<.83&&b.y<2.12&&b.vy<1){
          d.fielder=i;
          if(!d.ground&&b.y>.29){d.caught=true;return settle(d,0,true)}
          const runOut=!!d.runIntent&&d.runProgress>.12&&d.runProgress<.88;
          return settle(d,d.runIntent?d.completedRuns:(d.dist>37?3:d.dist>21?2:1),runOut);
        }
      }
    }
    if(b.y<=radius){
      b.y=radius;b.vy*=-.4;
      if(!d.rolling){b.vx*=.86;b.vz*=.86}
      d.ground=true;
      if(b.vy<.55){d.rolling=true;b.vy=0}
    }
    if(speed<1||d.time-d.impact>4.5)settle(d,d.runIntent?d.completedRuns:(d.dist>37?3:d.dist>21?2:1));
    return;
  }
  if(b.y<=radius&&!d.down){
    d.bounceAt=d.time;d.dust=[b.x,b.z];b.y=radius;b.vy*=-d.bounce;b.vz*=.94;b.vx+=d.turn;d.down=true;
  }
  if(previous&&collide(d,previous,step))return;
  if(b.z>=-.04)settle(d,0,Math.abs(b.x)<.15&&b.y<.75);
}
