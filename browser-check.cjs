// Serve the static export, so a missing asset cannot be masked by Flask.
const {chromium} = require('./.qa/node_modules/playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const types = {js:'text/javascript', css:'text/css', html:'text/html', pdf:'application/pdf',
  webp:'image/webp', jpg:'image/jpeg', png:'image/png', woff2:'font/woff2'};
const files = new Set(fs.readdirSync('dist'));
const server = http.createServer((req,res)=>{
  const file = req.url==='/' ? 'index.html' : req.url.slice(1);
  const found = files.has(file);
  res.writeHead(found?200:404,{'Content-Type':found ? types[file.split('.').pop()] || 'text/plain':'text/html'});
  fs.createReadStream('dist/'+(found?file:'404.html')).pipe(res);
});

async function check(browser,origin,width){
  const mobile = width<600;
  const page = await browser.newPage({
    viewport:{width,height:mobile?800:900},
    hasTouch:mobile,isMobile:mobile,
    reducedMotion:width===768?'reduce':'no-preference'
  });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(origin);
  const skip=page.locator('#skipFilm');
  if(width===768)assert(await skip.isHidden());
  else{
    await skip.waitFor({state:'visible'});
    if(width===390)await skip.waitFor({state:'hidden'});
    else if(mobile)await skip.tap();
    else await page.keyboard.press('Escape');
  }
  await page.locator('#replay').waitFor();
  assert.equal(await page.locator('#folio').textContent(),'PORTFOLIO');
  assert.equal(await page.locator('a[download]').count(),1);
  assert.equal(await page.locator('#demo').count(),0);
  assert(await page.locator('.actions a[href="#work"]').isVisible());
  assert(await page.evaluate(()=>{
    const r=document.querySelector('.role').getBoundingClientRect();
    return document.body.scrollWidth<=innerWidth && r.bottom<=innerHeight &&
      [...document.querySelectorAll('.role a')].every(a=>a.getBoundingClientRect().right<=r.right+1);
  }));
  if(process.env.QA_CAPTURE)await page.screenshot({path:'.qa/current'+width+'.jpg'});
  if(width===390){
    await page.touchscreen.tap(195,310);
    assert.equal(await page.evaluate(()=>scrollY),0);
    await page.tap('#menu');
    await page.tap('#links a[href="#skills"]');
    await page.waitForFunction(()=>Math.abs(document.querySelector('#skills').getBoundingClientRect().top)<140);
    await page.waitForSelector('.orbit li.enter');
    if(process.env.QA_CAPTURE){
      await page.waitForTimeout(900);
      await page.screenshot({path:'.qa/mobile-skills.jpg'});
    }
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  }
  const toggle=page.getByRole('button',{name:'Switch to light mode'});
  await toggle.click();
  assert(await page.getByRole('button',{name:'Switch to dark mode'}).isVisible());
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  if(process.env.QA_CAPTURE){
    await page.waitForTimeout(300);
    await page.screenshot({path:'.qa/light'+width+'.jpg'});
  }
  if(width===390||width===1440){
    const mark=page.locator('#wordmark');
    assert.equal(await mark.textContent(),'KRUSHNA');
    const inspectFooter=async mode=>{
      await mark.scrollIntoViewIfNeeded();
      const bounds=await mark.evaluate(el=>{
        const letters=el.children;
        return [letters[0].getBoundingClientRect().left,letters[6].getBoundingClientRect().right];
      });
      assert(bounds[0]>=0 && bounds[1]<=width);
      if(process.env.QA_CAPTURE)await page.locator('footer').screenshot({path:'.qa/footer-'+mode+width+'.jpg'});
    };
    await mark.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await inspectFooter('light');
    const middle=mark.locator('span').nth(3);
    await middle.evaluate(el=>{
      window.waveStarted=false;
      const record=()=>{window.waveStarted=el.getAnimations().length>0};
      el.addEventListener('pointerenter',record);
      el.addEventListener('pointerdown',record);
    });
    if(mobile)await middle.tap();
    else await middle.hover();
    assert(await page.evaluate(()=>window.waveStarted),'Expected a letter wave on pointer interaction');
    if(process.env.QA_CAPTURE){
      await page.waitForTimeout(210);
      await page.screenshot({clip:await page.locator('footer').boundingBox(),path:'.qa/footer-wave'+width+'.jpg'});
    }
    const phase=()=>page.locator('.tree-caption span').first().textContent();
    const visit=async index=>{
      await page.locator('.milestones article').nth(index).evaluate(el=>{
        window.scrollTo({top:el.getBoundingClientRect().top+scrollY-innerHeight*.42,behavior:'instant'});
      });
      await page.waitForTimeout(650);
      if(process.env.QA_CAPTURE)await page.screenshot({path:'.qa/tree'+width+'-'+index+'.jpg'});
    };
    await visit(0);
    const start=await phase();
    assert.match(start,/^01/);
    await visit(1);
    assert.match(await phase(),/^02/);
    await visit(2);
    assert.match(await phase(),/^03/);
    await visit(3);
    assert.match(await phase(),/^04/);
    await visit(0);
    assert.equal(await phase(),start);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.click('#replay');
    await skip.click();
    await page.reload();
    assert(await skip.isHidden());
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    await page.getByRole('button',{name:'Switch to dark mode'}).press('Enter');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const id of ['about','skills','work','experience','contact','top']){
      if(mobile)await page.click('#menu');
      await page.click('#links a[href="#'+id+'"]');
      await page.waitForFunction(id=>Math.abs(document.getElementById(id).getBoundingClientRect().top)<150,id);
    }
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('a[download]')]);
    assert.equal(download.suggestedFilename(),'Krushna-Narwade.pdf');
    assert.equal(fs.readFileSync(await download.path()).subarray(0,5).toString(),'%PDF-');
    for(const row of await page.locator('#work details').all()){
      await row.locator('summary').click();
      assert(await row.locator('p').first().isVisible());
    }
    for(const img of await page.locator('#work img').all()){
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el=>el.decode());
    }
    assert.equal(await page.locator('#work .source').count(),7);
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await page.fill('#task','Website & CRM');
    await page.fill('#timeline','Next month');
    const draft=new URL(await page.getAttribute('#contactLink','href'));
    assert.equal(draft.protocol,'mailto:');
    assert.match(draft.searchParams.get('body'),/Website & CRM[\s\S]+Next month/);
    await inspectFooter('dark');
    assert.equal(await mark.evaluate(el=>el.getAnimations({subtree:true}).length),0);
    await page.click('footer a[href="#top"]');
    await page.waitForFunction(()=>scrollY<2);
    if(process.env.QA_CAPTURE){
      await page.locator('#work article').first().evaluate(el=>el.scrollIntoView());
      await page.waitForTimeout(500);
      await page.screenshot({path:'.qa/projects'+width+'.jpg'});
    }
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'px passed');
}

server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
    for(const width of [360,390,768,1024,1440,1920]){
      await check(browser,'http://127.0.0.1:'+server.address().port,width);
    }
  }catch(err){console.error(err);process.exitCode=1}
  finally{await browser?.close();server.close()}
});
