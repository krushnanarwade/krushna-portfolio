const {chromium}=require('./.qa/node_modules/playwright-core'),http=require('node:http'),fs=require('node:fs');
const assets=new Set(fs.readdirSync('dist'));
const server=http.createServer((req,res)=>{
 const path='dist'+(req.url==='/'?'/index.html':req.url);
 if(!assets.has(path.slice(5))){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({svg:'image/svg+xml',html:'text/html',css:'text/css',js:'text/javascript'})[path.split('.').pop()]||'application/octet-stream');
 fs.createReadStream(path).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const assert=require('node:assert/strict');
try{
const errors=[];
for(const width of [390,1440,360,430,768,1024,1366,1920]){
 const phone=width<500;
 const p=await b.newPage({viewport:{width,height:phone?800:width===1366?768:900},hasTouch:phone,isMobile:phone,acceptDownloads:true});
 p.on('pageerror',e=>{console.log('error',e.message);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await p.addInitScript(()=>{localStorage.knAnalyticsV1='no';sessionStorage.knFilm='1'});
 await p.goto('http://127.0.0.1:'+server.address().port);
 // Wait for text reflow before scrolling to the lazy-loaded game.
 await p.evaluate(async()=>{
   await document.fonts.ready;
   document.querySelector('#signature').scrollIntoView({behavior:'instant'});
 });
 await p.locator('#games').scrollIntoViewIfNeeded();
 await p.waitForSelector('#format');
 const snap=async id=>process.env.QA_CAPTURE&&p.locator('#arena').screenshot({path:'.qa/'+id+width+'.jpg'});
 const test=width===390||width===1440;
 if(test)await snap('lobby');
 await p.selectOption('#format',test?'hero':'practice');
 await p.click('#settingsKN');
 await p.selectOption('#qualityKN','low');
 await p.selectOption('#techKN','Lofted drive');
 if(!test){await p.selectOption('#typeKN',{label:'Yorker'});await p.selectOption('#paceKN','80')}
 assert.equal(await p.inputValue('#viewKN'),'behind');
 await p.click('#setKN');await p.click('#startKN');
 await p.waitForSelector('#field canvas');
 if(await p.isVisible('#skipKN'))await p.click('#skipKN');
 const check=await p.evaluate(()=>{
  const boxes=['#tools','#broadcast','#targetKN','#readout','#specialKN','#hitKN','#stickKN','#loftKN','#defendKN'].map(id=>document.querySelector(id).getBoundingClientRect());
  const overlaps=[];
  boxes.forEach((a,i)=>boxes.forEach((b,j)=>{if(i<j&&a.x<b.right&&b.x<a.right&&a.y<b.bottom&&b.y<a.bottom)overlaps.push([i,j])}));
  return [document.body.scrollWidth,overlaps,document.querySelector('#field canvas').dataset.engine];
 });
 assert.equal(check[0],width);
 assert.deepEqual(check[1],[]);
 console.log(width,check);
 if(width===430){
  await p.keyboard.press('c');
  assert.equal(await p.inputValue('#viewKN'),'first');
  await p.keyboard.press('c');
  assert.equal(await p.inputValue('#viewKN'),'behind');
  const pad=await p.locator('#stickKN').boundingBox();
  const loft=await p.locator('#loftKN').boundingBox();
  const session=await p.context().newCDPSession(p);
  const finger={id:1,x:pad.x+pad.width*.79,y:pad.y+pad.height*.18};
  const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
  await touch('touchStart',[finger]);
  await p.waitForFunction(()=>document.querySelector('#aimKN').textContent.includes('Extra cover'));
  await p.waitForFunction(()=>document.querySelector('#resultKN').textContent==='Swing now');
  await touch('touchStart',[finger,{id:2,x:loft.x+20,y:loft.y+20}]);
  await touch('touchEnd',[]);
  await p.waitForFunction(()=>document.querySelector('#aimKN').textContent.includes('Lofted drive'));
 }
 if(test){
  await p.waitForFunction(()=>document.querySelector('#resultKN').textContent==='Swing now'&&parseInt(document.querySelector('#gauge i').style.transform.slice(11))>=45);
  if(phone)await p.tap('#hitKN');else await p.keyboard.press('Space');
  await p.waitForSelector('#againKN');console.log('game',await p.innerText('#totals'));
  await snap('end');
  const before=await p.innerText('#totals');
  await p.click('#finalReview');await snap('review');
  await p.click('#replayKN');
  if(await p.isVisible('#angleKN'))await p.selectOption('#angleKN','behind');
  await snap('behind');
  await p.click('#skipReplay');assert.equal(await p.innerText('#totals'),before);
  await p.click('#cardKN');await p.fill('#nicknameKN','Tester');
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#pngKN')]);
  assert(fs.readFileSync(await file.path()).subarray(1,4).equals(Buffer.from('PNG')));
  await p.click('#closeShare');await p.click('#againKN');await p.waitForSelector('#hitKN');
  assert(await p.locator('#knIntro').isHidden());
  await p.click('#freeze');await p.click('#quitKN');
  await p.selectOption('#format','finisher');await p.click('#startKN');await p.waitForSelector('#targetKN');
  console.log('match',await p.innerText('#targetKN'));await snap('match');
  if(phone){await p.setViewportSize({width:800,height:390});await p.click('#expand');await snap('land')}
 }else if(width===360||width===768)await snap('nets');
 await p.close();
}
assert.deepEqual(errors,[]);
}finally{await b.close();server.close()}
});
