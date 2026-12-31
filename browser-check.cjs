// Serve the static export, so a missing asset cannot be masked by Flask.
const {chromium} = require('./.qa/node_modules/playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const types = {svg:'image/svg+xml',js:'text/javascript', css:'text/css', html:'text/html', pdf:'application/pdf',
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
  const tags = [];
  await page.route('https://www.googletagmanager.com/**', route=>{
    tags.push(route.request().url());
    return route.fulfill({contentType:'text/javascript',body:''});
  });
  page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  // Hold one lazy asset so the loading state is observable even on localhost.
  let releaseImage;
  if(width===768){
    const gate=new Promise(resolve=>{releaseImage=resolve});
    await page.route('**/foodhub-*.webp',async route=>{await gate;await route.continue()});
  }
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  const skip=page.locator('#skipFilm');
  if(width===768)assert(await skip.isHidden());
  else{
    await skip.waitFor({state:'visible'});
    if(width===390)await skip.waitFor({state:'hidden'});
    else if(mobile)await skip.tap();
    else await page.keyboard.press('Escape');
  }
  await page.locator('#replay').waitFor();
  assert.equal(tags.length,0);
  await page.click('#analyticsNo');
  assert.equal(await page.evaluate(()=>localStorage.knAnalyticsV1),'no');
  assert.equal(await page.locator('#folio').textContent(),'PORTFOLIO');
  assert.equal(await page.locator('.actions a').count(),1);
  assert.equal(await page.locator('.actions a').getAttribute('href'),'#contact');
  assert.equal(await page.locator('footer .copyright').innerText(),'© '+new Date().getFullYear()+' Krushna Narwade. All rights reserved.');
  assert.equal(await page.locator('footer .copyright :is(button,a)').count(),0);
  assert.equal(await page.locator('#commands').innerText(),'Menu');
  assert.equal(await page.locator('#menu').count(),0);
  assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/shoot.js'))));
  assert.equal(await page.locator('#demo').count(),0);
  assert.equal(await page.locator('#bugs,#playground,script[src="game.js"]').count(),0);
  assert.equal(await page.locator('#signature #court').count(),1);
  assert(await page.locator('.actions a[href="#contact"]').isVisible());
  assert(await page.evaluate(()=>{
    const r=document.querySelector('.role').getBoundingClientRect();
    return document.body.scrollWidth<=innerWidth && r.bottom<=innerHeight &&
      [...document.querySelectorAll('.role a')].every(a=>a.getBoundingClientRect().right<=r.right+1);
  }));
  if(process.env.QA_CAPTURE)await page.screenshot({path:'.qa/current'+width+'.jpg'});
  if(width===360){
    await page.click('.actions a');
    await page.waitForFunction(()=>Math.abs(document.querySelector('#contact').getBoundingClientRect().top-96)<4);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  }
  if(width===768){
    const shot=page.locator('img[src="foodhub-1200.webp"]');
    await shot.scrollIntoViewIfNeeded();
    const before=await shot.boundingBox();
    assert(await shot.evaluate(el=>el.classList.contains('skeleton')&&getComputedStyle(el).animationName==='none'));
    releaseImage();
    await shot.evaluate(el=>el.decode());
    assert(await shot.evaluate(el=>!el.classList.contains('skeleton')));
    const after=await shot.boundingBox();
    assert.equal(before.height,after.height);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  }
  if(width===390){
    await page.touchscreen.tap(195,310);
    assert.equal(await page.evaluate(()=>scrollY),0);
    assert.equal(await page.getAttribute('#reveal','aria-pressed'),'true');
    await page.tap('#commands');
    await page.tap('#shortcuts a[href="#skills"]');
    await page.waitForFunction(()=>Math.abs(document.querySelector('#skills').getBoundingClientRect().top)<140);
    await page.waitForSelector('.skill.enter');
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
    assert.equal(await mark.locator('title').textContent(),'KRUSHNA');
    const inspectFooter=async mode=>{
      await mark.scrollIntoViewIfNeeded();
      const bounds=await mark.evaluate(el=>{
        const box=el.querySelector('.plate').getBoundingClientRect();
        return [box.left,box.right];
      });
      assert(bounds[0]>=0 && bounds[1]<=width);
      if(process.env.QA_CAPTURE)await page.locator('footer').screenshot({path:'.qa/footer-'+mode+width+'.jpg'});
    };
    await mark.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await inspectFooter('light');
    const beam=mark.locator('.beam');
    if(mobile){
      await mark.tap();
      assert(await beam.evaluate(el=>el.getAnimations().length>0),'Expected a tap sweep');
    }else{
      await mark.hover();
      assert.equal(await beam.evaluate(el=>el.style.opacity),'1');
    }
    if(process.env.QA_CAPTURE){
      await page.waitForTimeout(210);
      await page.screenshot({clip:await page.locator('footer').boundingBox(),path:'.qa/footer-prism'+width+'.jpg'});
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
    for(const key of ['Control+k','Meta+k']){
      await page.keyboard.press(key);
      assert(await page.locator('dialog').isVisible());
      await page.keyboard.press('Escape');
      await page.locator('dialog').waitFor({state:'hidden'});
    }
    await page.click('#commands');
    await page.click('#close');
    await page.click('.actions a');
    await page.waitForFunction(()=>Math.abs(document.querySelector('#contact').getBoundingClientRect().top)<150);
    for(const id of ['about','skills','work','experience','contact','signature','top']){
      if(mobile)await page.click('#commands');
      await page.click((mobile?'#shortcuts':'#links')+' a[href="#'+id+'"]');
      await page.waitForFunction(id=>{
        const top=document.getElementById(id).getBoundingClientRect().top;
        return id==='signature'?top>=0&&top<innerHeight:Math.abs(top)<150;
      },id);
    }
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#about a[download]')]);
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
    // Mouse hover can open the panel before a synthetic click toggles it closed.
    const backend=page.locator('[aria-controls=tools2]');
    if(mobile)await backend.tap();
    else await backend.press('Enter');
    assert.equal(await page.getAttribute('[aria-controls=tools2]','aria-expanded'),'true');
    await page.click('.draft summary');
    await page.fill('#task','Website & CRM');
    await page.fill('#timeline','Next month');
    const draft=new URL(await page.getAttribute('#contactLink','href'));
    assert.equal(draft.protocol,'mailto:');
    assert.match(draft.searchParams.get('body'),/Website & CRM[\s\S]+Next month/);
    // Score with the accessible controls, then verify skip cannot claim a win.
    await page.click('#hoops');
    await page.click('#launch');
    await page.locator('#grip').press('Space');
    await page.waitForFunction(()=>document.querySelector('#baskets').textContent==='1/7');
    assert.equal(await page.locator('#made path').count(),1);
    assert.equal(await page.locator('#attempts').textContent(),'1 shot');
    await page.click('#bypass');
    await page.locator('#rematch').waitFor();
    assert.equal(await page.locator('#made path').count(),7);
    assert.equal(await page.evaluate(()=>localStorage.getItem('knHoopsBest')),null);
    await page.click('#rematch');
    assert.equal(await page.locator('#made path').count(),0);
    assert.equal(await page.locator('#baskets').textContent(),'0/7');
    await inspectFooter('dark');
    assert.equal(await mark.evaluate(el=>el.getAnimations({subtree:true}).length),0);
    await page.click('nav .logo');
    await page.waitForFunction(()=>scrollY<2);
    if(process.env.QA_CAPTURE){
      await page.locator('#work article').first().evaluate(el=>el.scrollIntoView());
      await page.waitForTimeout(500);
      await page.screenshot({path:'.qa/projects'+width+'.jpg'});
    }
  }
  assert.equal(tags.length,0);
  if(width===390 || width===1440){
    const settings=async()=>{
      await page.click('#commands');
      await page.click('#analyticsOptions');
    };
    await settings();
    await Promise.all([page.waitForRequest('**/gtm.js?*'),page.click('#analyticsYes')]);
    await settings();
    await page.click('#analyticsYes');
    assert.equal(await page.locator('head script[src*="gtm.js"]').count(),1);
    assert.deepEqual(tags,['https://www.googletagmanager.com/gtm.js?id=GTM-MFL9WB98']);
    await settings();
    await Promise.all([page.waitForNavigation(),page.click('#analyticsNo')]);
    assert.equal(await page.evaluate(()=>localStorage.knAnalyticsV1),'no');
    assert.equal(tags.length,1);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'px passed');
}

server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
    for(const width of [360,390,768,1024,1366,1440,1920]){
      await check(browser,'http://127.0.0.1:'+server.address().port,width);
    }
  }catch(err){console.error(err);process.exitCode=1}
  finally{await browser?.close();server.close()}
});
