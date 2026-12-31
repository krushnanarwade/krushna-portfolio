import assert from 'node:assert/strict';
import * as T from './three.module.min.js';
import {players} from './players.js';
import {newScore,delivery,deliveries,swing,pose} from './innings.js';
import {techniques} from './bat.js';

// Exercise the production transforms without a GPU or DOM.
const scene=new T.Scene(),eye=new T.Vector3(0,1.65,-.195);
function group(parent,x,y,z){
  const child=new T.Group();
  child.position.set(x,y,z);parent.add(child);return child;
}
function mesh(parent,geometry,color,x,y,z,w,h,l){
  const child=new T.Mesh(geometry,color.isMaterial?color:new T.MeshBasicMaterial({color}));
  child.position.set(x,y,z);child.scale.set(w,h,l);parent.add(child);return child;
}
const bat=group(scene,0,0,0);
const rig=players({scene,bat,mesh,group,low:true,sphere:new T.SphereGeometry(),
  plane:new T.PlaneGeometry(),texture:()=>new T.Texture()});
const left=bat.getObjectByName('Left glove · top hand'),right=bat.getObjectByName('Right glove · bottom hand');
const point=new T.Vector3(),past=new T.Vector3();
for(let type=0;type<deliveries.length;type++){
  const d=delivery(newScore(),'practice',{type});
  const h=.00001;
  rig.bowl(-h,past,d.releaseSpeed);
  rig.bowl(0,point,d.releaseSpeed);
  assert(point.distanceTo(new T.Vector3(d.ball.x,d.ball.y,d.ball.z))<1e-6);
  assert(Math.abs((point.z-past.z)/h-d.releaseSpeed)<.01);
}
for(const shot of techniques){
  const score=newScore();score.meter=100;
  const d=delivery(score,'practice',{shot,type:shot==='Pull'?6:0});
  d.time=d.at-.27;d.phase='flight';swing(d,0,shot==='Helicopter');
  for(let i=-36;i<=54;i++){
    d.time=d.at+i/60;
    const p=pose(d);
    bat.position.fromArray(p.pos);bat.quaternion.fromArray(p.q);
    rig.bowl(d.time,point,d.releaseSpeed);
    rig.stance(d,i%2===0,false,eye);
    scene.updateMatrixWorld();
    for(const hand of [left,right]){
      bat.worldToLocal(hand.getWorldPosition(point));
      assert(Math.hypot(point.x,point.z)<1e-6);
      assert(Math.abs(point.y-(hand===left?.052:-.053))<1e-6);
    }
    scene.traverse(obj=>assert(obj.matrixWorld.elements.every(Number.isFinite)));
  }
}
console.log('Bowling position, forward release speed and two-hand grip transforms passed.');
