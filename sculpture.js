// A trefoil swept along a moving orthonormal frame.
function sculpture(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
 if(!gl)return
 const program=gl.createProgram()
 function shader(type,src){
   const s=gl.createShader(type)
   gl.shaderSource(s,src)
   gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 uniform vec3 angles;
 uniform vec2 motion;
 varying vec3 N,P;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 curve(float t){
   float bend=motion.y*.49+.06*sin(motion.x);
   return vec3(sin(t)+2.*sin(2.*t+bend),cos(t)-2.*cos(2.*t+bend),-1.12*sin(3.*t+bend));
 }
 vec3 turn(vec3 p){
   p.xy=rot(angles.z)*p.xy;
   p.yz=rot(angles.x)*p.yz;
   p.xz=rot(angles.y)*p.xz;
   return p;
 }
 void main(){
   float t=uv.x;
   vec3 c=curve(t);
   vec3 d=normalize(curve(t+.001)-curve(t-.001));
   vec3 b=normalize(cross(d,vec3(0,0,1)));
   vec3 n=b*cos(uv.y)+cross(b,d)*sin(uv.y);
   N=turn(n);
   float wave=.105*cos(3.*t+.8+motion.x)+(.04+.14*motion.y)*sin(5.*t-motion.x);
   P=turn(c+n*(.72+wave));
   // Dolly in and track the camera as the hero exits.
   float distanceToCamera=30.-motion.y*7.;
   vec3 eye=P-vec3(.48*motion.y,-.26*motion.y,distanceToCamera);
   gl_Position=vec4(eye.xy*(30./4.25),-P.z*3.,-eye.z);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 N,P;
 float light(float x,float w){return exp(-abs(x)/w);}
 void main(){
   vec3 n=normalize(N);
   vec3 r=reflect(normalize(vec3(P.xy*.055,-1.)),n);
   float y=r.y+.32*r.x+.22*sin(4.*r.x+P.y);
   vec3 violet=vec3(.43,.13,1.);
   vec3 ice=vec3(.04,.77,1.);
   vec3 col=vec3(.032,.024,.072)+vec3(.46,.48,.58)*smoothstep(.01,.88,y);
   col+=vec3(.95,.96,1.)*(light(y-.52,.17)+light(y+.46,.055)+.75*light(y-.07,.018));
   col+=violet*(light(y+.75,.31)+light(r.x+.81,.14));
   col+=ice*light(r.x-.86,.085);
   col+=vec3(.68,.72,.92)*light(r.x+.6,.038);
   col=mix(col,vec3(.025,.015,.065),.85*light(y-.34,.082));
   col*=smoothstep(-2.5,.6,P.z)*.72+.28;
   col+=mix(violet,ice,smoothstep(-.6,.9,n.x))*pow(1.-abs(n.z),3.)*1.6;
   gl_FragColor=vec4(col,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
 gl.useProgram(program)
 const uv=[],indices=[]
 for(let i=0;i<=240;i++)for(let j=0;j<=48;j++){
   uv.push(i*Math.PI/120,j*Math.PI/24)
   let a=i*49+j
   if(i<240&&j<48)indices.push(a,a+1,a+49,a+49,a+50,a+1)
 }
 function buffer(type,data){
   gl.bindBuffer(type,gl.createBuffer())
   gl.bufferData(type,data,gl.STATIC_DRAW)
 }
 buffer(gl.ARRAY_BUFFER,new Float32Array(uv))
 buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices))
 const loc=gl.getAttribLocation(program,'uv')
 gl.enableVertexAttribArray(loc)
 gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 gl.enable(gl.DEPTH_TEST)
 const angles=gl.getUniformLocation(program,'angles')
 const motion=gl.getUniformLocation(program,'motion')
 let x=0,y=0,last=0,frame,slow=0
 function resize(){
   const size=Math.max(400,Math.min(slow>=12?620:900,Math.round(canvas.clientWidth*devicePixelRatio)))
   canvas.width=canvas.height=size
   gl.viewport(0,0,size,size)
 }
 resize()
 addEventListener('resize',resize)
 canvas.addEventListener('webglcontextlost',()=>{canvas.parentElement.style.backgroundImage='';cancelAnimationFrame(frame)})

 function draw(now){
   frame=requestAnimationFrame(draw)
   const delta=now-last
   if(delta<(slow>=12?31:15))return
   if(delta>26&&delta<180&&slow<12&&++slow===12)resize()
   last=now
   x+=(pointer.x-x)*.08
   y+=(pointer.y-y)*.08
   const t=now*.0007
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   const progress=Math.min(1,scrollY/innerHeight)
   gl.uniform2f(motion,t,progress)
   gl.uniform3f(angles,.24+y*.26+.085*Math.sin(t),-.23+x*.33+.12*Math.cos(t),.39+.08*Math.sin(t)+progress*.81)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   if(canvas.parentElement.style.backgroundImage!=='none')canvas.parentElement.style.backgroundImage='none'
   canvas.style.transform='translateY('+10*Math.sin(t)+'px)'
 }
 return run=>{
   cancelAnimationFrame(frame)
   if(run&&!gl.isContextLost())frame=requestAnimationFrame(draw)
   else canvas.parentElement.style.backgroundImage=''
   canvas.style.visibility=run?'visible':'hidden'
 }
}
