import assert from 'node:assert/strict';
import {advance,delivery,newScore,swing,step} from './innings.js';
function play(score,delta,loft=false,mode='name'){
  const d=delivery(score,mode);
  d.loft=loft;
  const balls=score.balls,letters=score.letters;
  let bounced=false;
  while(d.phase!=='result'){
    assert(d.time<8);
    if(delta!==null&&!d.swing&&d.time>=d.at-.27+delta){
      assert(swing(d));assert(!swing(d));
    }
    advance(d);
    if(!bounced&&d.down){
      assert(d.ball.vy>0);
      bounced=true;
    }
  }
  assert(bounced);
  for(let i=0;i<1/step;i++)advance(d);
  assert.equal(score.balls,balls+1);
  assert.equal(score.letters,letters+(d.runs&&mode==='name'?1:0));
  return d;
}
const s=newScore();
for(let i=0;i<7;i++){
  const ball=play(s,0,i%2===0);
  assert.equal(ball.runs,i%2?4:6);
  assert.equal(s.letters,i+1);
  for(const delta of [-.24,.24,-.11,.11,-.05,.05]){
    const result=play({...newScore(),balls:i,hits:i},delta);
    assert.equal(!!result.contact,Math.abs(delta)<.2);
    if(result.contact)assert(result.runs>0||result.caught);
  }
}
assert.equal(s.runs,36);
assert.equal(play(newScore(),null).wicket,true);
assert.equal(play(newScore(),0,true,'over').runs,6);
assert.equal(play(newScore(),0,false,'practice').score.letters,0);
console.log('All delivery, timing, scoring and progression assertions passed.');

import {situation,replayOf} from './match.js';
import {techniques,zone} from './bat.js';
import {deliveries} from './innings.js';
for(const [runs,balls,wickets,expected] of [[16,4,0,'Won'],[15,6,0,'Tie'],[3,3,1,'Lost'],[14,6,0,'Lost'],[12,4,0,'']]){
  const m=situation('finisher',{runs,balls,wickets});
  assert.equal(m.result,expected);assert.equal(m.need,Math.max(0,16-runs));
}
assert.equal(situation('hero',{runs:4,balls:1}).result,'Lost');
assert.equal(situation('hero',{runs:6,balls:1}).result,'Won');
assert.equal(zone([.059,-.6])[0],'Outside edge');
assert.equal(zone([-.059,-.6])[0],'Inside edge');
function stroke(type,shot,level,charge=0,offset=0){
  const score=newScore();score.meter=100;
  const d=delivery(score,'practice',{type,level,shot});
  while(d.phase!=='result'){
    assert(d.time<9);
    if(!d.swing&&d.time>=d.at-.27+offset)swing(d,charge,shot==='Helicopter');
    advance(d);
  }
  if(shot==='Helicopter')assert.equal(score.meter,0);
  return d;
}
for(let level=0;level<3;level++)for(let type=0;type<deliveries.length;type++)for(const shot of techniques){
  const d=stroke(type,shot,level);
  assert(d.contact,shot+' '+type);
  assert.equal(d.score.balls,1);
  assert(d.contact.speed>0&&Number.isFinite(d.contact.angle));
}
const fired=stroke(2,'Straight drive',0,1);
assert(fired.contact.speed>stroke(2,'Straight drive',0).contact.speed);
assert.equal(fired.contact.zone,'Sweet spot');
assert.equal(stroke(7,'Helicopter',0,1,.24).runs,0);
assert(stroke(2,'Flick',0).caught);
const frozen=JSON.stringify(fired),replay=replayOf(fired);
for(let i=0;i<1000&&!replay.play(1/60);i++);
assert.equal(replay.copy.runs,fired.runs);
assert.equal(JSON.stringify(fired),frozen);
console.log(techniques.length*deliveries.length*3,'shot combinations, power, edges, catch, match outcomes and replay passed');

// Identical input time, different bat positions. A timing grade cannot award runs.
function displaced(offset){
  const d=delivery(newScore());
  while(d.phase!=='result'){
    if(!d.swing&&d.time+.27>=d.at){swing(d);d.swing.grip[0]+=offset}
    advance(d);
  }
  return d;
}
const centre=displaced(0),outside=displaced(-.068),inside=displaced(.068);
assert.equal(outside.contact.zone,'Outside edge');
assert.equal(inside.contact.zone,'Inside edge');
for(const edge of [outside,inside])assert(edge.contact.speed<centre.contact.speed);
assert.equal(displaced(.4).runs,0);
assert.equal(displaced(-.4).contact,undefined);
console.log('Equal timing produced two edge deflections, a sweet spot and two misses');
