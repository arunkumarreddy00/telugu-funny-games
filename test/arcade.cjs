// Run with Node and Playwright. Tests run in a temporary browser profile.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const base=process.env.TFG_URL || pathToFileURL(path.resolve(__dirname,'../docs/index.html')).href;
const shotDir=process.env.TFG_SHOTS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.TFG_BROWSER||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true});
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
    const $=s=>page.locator(s);
    const action=a=>page.locator('[data-do="'+a+'"]').first();
    const tap=a=>action(a).click();
    const go=async hash=>{
      await page.evaluate(h=>location.hash=h,hash);
      await page.waitForFunction(h=>location.hash==='#'+h,hash);
      await page.waitForTimeout(110);
    };
    const snap=async(file)=>{
      if(!shotDir) return;
      await page.waitForTimeout(430);
      await page.screenshot({path:path.resolve(shotDir,file+'.png'),fullPage:true});
    };
    const lang=l=>$('#language').selectOption(l);
    const value=expr=>page.evaluate(expr);
    const fits=async label=>assert.ok(await value('document.documentElement.scrollWidth<=innerWidth'),label);
    await page.goto(base);
    await $('.hero').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    for(const width of [320,375,768,1101,1280,1440]){
      await page.setViewportSize({width,height:900});
      for(const l of ['te','en']){
        await lang(l);
        await fits('homepage '+width+l);
        assert.equal(await $('.game-card').count(),5);
        const clipped=await value("[...document.querySelectorAll('.game-desc,.header-row,.hero-copy')].filter(d=>d.scrollWidth>d.clientWidth+2).map(d=>d.innerText)");
        if(clipped.length) console.warn('Width',width,l,clipped);
      }
    }
    await snap('home');
    await tap('next');
    assert.ok(await $('.h-wrong').count());
    await tap('prev');
    await tap('rules');
    assert.ok(await $('dialog').isVisible());
    await tap('close');
    await tap('audio');
    await tap('theme');
    assert.equal(await value('prefs.audio && prefs.light'),true);
    await tap('audio');await tap('theme');
    await $('a.get').first().click();
    const [download]=await Promise.all([page.waitForEvent('download'),$('.apk').click()]);
    assert.equal(download.suggestedFilename(),'TeluguFunnyGames.apk');
    assert.equal(await download.failure(),null);
    await go('games');
    await $('[data-filter="party"]').click();
    assert.equal(await $('.game-card').count(),2);
    await go('leaderboard');
    await tap('profile');
    await $('#profile input').fill('Lucky & Co');
    await $('#profile .btn').click();
    await go('home');
    await page.setViewportSize({width:390,height:844});
    await $('.hero .primary').tap();
    await $('#hold').waitFor();
    const touch=await page.context().newCDPSession(page);
    const holdBox=await $('#hold').boundingBox();
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:holdBox.x+20,y:holdBox.y+20}]});
    await page.waitForTimeout(400);
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(()=>!round.held && round.progress>0);
    await go('home');
    await $('.hero .primary').click();
    await $('#hold').waitFor();
    await snap('classroom');
    const completed=async id=>{
      await $('.result .big-score').waitFor();
      assert.equal(await value('round.id'),id);
      await fits(id+' results');
      console.log('PASS',id,await value('round.score'));
    };
    // Real pointer holds and releases against the running clock.
    for(let level=0;level<3;level++){
      for(let turn=0;turn<8;turn++){
        await page.waitForFunction(()=>round.phase==='safe'||round.over||round.between);
        if(await value('round.between||round.over')) break;
        const box=await $('#hold').boundingBox();
        await page.mouse.move(box.x+40,box.y+25);
        await page.mouse.down();
        await page.waitForFunction(()=>round.phase==='warn'||round.over||round.between);
        await page.mouse.up();
        if(await value('round.between||round.over')) break;
      }
      if(level<2) await tap('level');
    }
    await completed('student');
    assert.ok(await value('round.cleared && round.score>300 && round.lives===3'));
    await tap('replay');
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>round.lives===2);
    await page.keyboard.up('Space');
    await tap('pause');
    await lang('te');
    assert.equal(await value('round.paused'),true);
    await tap('resume');
    // Exercise losing the remaining two lives without waiting for two more cycles.
    await value("for(let i=0;i<2;i++){round.phase='watch';round.caught=false;round.hold()}");
    await completed('student');
    await go('play/wrong');
    await snap('wrong');
    for(let i=0;i<5;i++){
      await $('[data-choice="1"]').click();
      await tap('next-question');
    }
    await completed('wrong');
    assert.equal(await value('round.score'),250);
    await value("Object.defineProperty(navigator,'share',{configurable:true,value:async obj=>window.testShare=obj.text})");
    await tap('share');
    assert.match(await value('window.testShare'),/250/);
    await go('game/quiz');
    await $('.detail .primary').click();
    await $('.choice').first().waitFor();
    const order=await value('round.order.join()');
    await lang('en');
    assert.equal(await value('round.order.join()'),order);
    await snap('quiz');
    for(let i=0;i<5;i++){
      await $('[data-choice="0"]').click();
      await tap('next-question');
    }
    await completed('quiz');
    assert.ok(await value('round.score>=250 && prefs.perfect'));
    await tap('replay');
    await value('round.time=50');
    await $('.feedback').waitFor();
    assert.equal(await value('round.chosen'),-1);
    await go('play/truth');
    await tap('add');
    await $('#players input').first().fill('Ravi <b>');
    await tap('remove');
    await $('#players .primary').click();
    await tap('truth');
    assert.match(await $('.party h2').innerText(),/Ravi <b>/);
    await snap('truth');
    await tap('pass');
    for(const kind of ['dare','truth','dare']){await tap(kind);await tap('done');}
    await completed('truth');
    assert.deepEqual(await value('round.points'),[50,100]);
    await go('play/spin');
    let expected=0;
    await snap('wheel');
    for(let i=0;i<3;i++){
      await tap('spin');
      if(i===0){await lang('te');await tap('pause');await tap('resume');}
      await action('claim').waitFor();
      const state=await value('[round.rotation,round.slot,round.prize[0]]');
      assert.equal(Math.round(state[0]+state[1]*45)%360,0);
      if(i!==1) expected+=state[2];
      await tap(i===1?'skip':'claim');
    }
    await completed('spin');
    assert.equal(await value('round.score'),expected);
    await snap('result');
    await go('leaderboard');
    await page.reload();
    await $('.rankings').waitFor();
    assert.equal(await value('Object.keys(prefs.best).length'),5);
    assert.equal(await value('prefs.name'),'Lucky & Co');
    assert.equal(await value('prefs.lang'),'te');
    assert.equal(await $('.unlocked').count(),6);
    assert.equal(await value('daily().done'),true);
    await snap('rankings');
    await page.setViewportSize({width:320,height:750});
    for(const l of ['te','en']){
      await lang(l);
      for(const r of ['home','games','contact','download','about','leaderboard','game/quiz','play/student','play/wrong','play/truth','play/spin','play/quiz']){
        await go(r);
        await fits(r+l);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS navigation, APK download, profile, achievements, storage, language, layouts, timers and replay');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
