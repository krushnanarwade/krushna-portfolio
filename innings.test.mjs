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
    assert.equal(result.runs>0,Math.abs(delta)<.2);
  }
}
assert.equal(s.runs,36);
assert.equal(play(newScore(),null).wicket,true);
assert.equal(play(newScore(),0,true,'over').runs,6);
assert.equal(play(newScore(),0,false,'practice').score.letters,0);
console.log('All delivery, timing, scoring and progression assertions passed.');
