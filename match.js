import {advance,delivery,newScore,step} from './innings.js';
export const modes={name:'Bat My Name',finisher:'The Finisher',hero:'Last Ball Hero',over:'Super Over',practice:'Practice Nets'};
export function situation(mode,s){
  const target=mode==='hero'?6:mode==='finisher'?16:0;
  const left=(mode==='hero'?1:6)-s.balls;
  const need=Math.max(0,target-s.runs);
  const result=target?(!need?'Won':left<=0||s.wickets?(need===1&&mode==='finisher'?'Tie':'Lost'):''):
    mode==='name'&&s.letters>=7||mode==='over'&&left<=0?'Complete':'';
  const info=target?('Target '+target+' · '+need+' off '+left+' · '+(1-s.wickets)+' wkt'+(left?' · RR '+(need*6/left).toFixed(1):'')):
    mode==='over'?left+' balls left':mode==='practice'?'Practice Nets':'';
  return {target,left,need,result,info};
}
export const accuracy=s=>Math.round(100*s.accurate/Math.max(1,s.balls));
// Store one release and input record. Fixed steps regenerate all poses, rotations,
// contact and camera motion without stepping or mutating the live match.
export function replayOf(d){
  const score={...newScore(),...d.score,history:[]};
  score.runs-=d.runs;score.balls--;score.wickets-=Number(d.wicket);
  if(d.runs&&d.mode==='name')score.letters--;
  const copy=delivery(score,d.mode,d.config);
  if(d.initialField)copy.fielders=d.initialField.map(p=>({...p}));
  copy.side=d.side;copy.loft=d.loft;copy.targetText=d.targetText;
  const stroke=d.swing?{...d.swing,grip:[...d.swing.grip]}:null;
  function tick(){
    if(stroke&&copy.time>=stroke.start-step/2)copy.swing=stroke;
    advance(copy);
  }
  while(copy.time<-.54)tick();
  let rest=0;
  return {copy,play(seconds){
    const slow=copy.time>d.at-.09&&copy.time<d.at+.22;
    rest+=seconds*(slow?.32:copy.phase==='hit'?2:1);
    while(rest>=step){tick();rest-=step}
    return copy.phase==='result'&&copy.time-copy.end>.65;
  }};
}
