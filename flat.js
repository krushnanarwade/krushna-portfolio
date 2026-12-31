import {clamp} from './innings.js';
import {pose,rotate} from './bat.js';
const tau=2*Math.PI;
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
    const tip=rotate(p.q,[0,-.81,0]).map((x,i)=>x+p.pos[i]);
    stroke('#e3bd84',f*.092,xy(...p.pos),xy(...tip));
    dot(...xy(...p.pos),f*.057,'#fff');
    dot(...(d.time<0?hand:xy(b.x,b.y,b.z)),Math.max(4,f*.04/Math.max(.3,-b.z)),'#f41528');
  }
  return {draw,resize,dispose(){canvas.width=0}};
}
