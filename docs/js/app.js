'use strict';

let slide=0, filter='all', toastTimer;
const routes=()=>location.hash.slice(1).split('/');
const brand=()=>`<a class="brand" href="#home" aria-label="Telugu Funny Games"><img src="art/logo.svg" alt=""><span>TELUGU<b>FUNNY GAMES</b></span></a>`;
const iconButton=(action,label,glyph)=>`<button class="icon-btn" data-do="${action}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`;
const navItems=()=>[
  ['home',t('Home','హోమ్')],['games',t('All Games','అన్ని ఆటలు')],
  ['leaderboard',t('Leaderboard','లీడర్‌బోర్డ్')],['about',t('About','మా గురించి')]
];
const link=(id,label)=>`<a href="#${id}" ${(routes()[0]||'home')===id?'aria-current="page"':''}>${label}</a>`;
function chromeUI(){
  document.documentElement.lang=prefs.lang;
  document.documentElement.classList.toggle('light',prefs.light);
  $('meta[name=theme-color]').content=prefs.light?'#f6f6fb':'#0b0b14';
  const nav=navItems().map(pair=>link(...pair)).join('');
  const contact=link('contact',t('Contact','సంప్రదించండి'));
  const getApp=`<a class="btn primary get" href="#download">${androidIcon}${t('Get App','యాప్ పొందు')}</a>`;
  $('#top').innerHTML=`<div class="wrap header-row">
    ${brand()}<nav class="desktop">${nav}</nav>
    <div class="tools">
      <label class="language">${icon('globe',17)}<span>${t('English','తెలుగు')}</span><b>${t('EN','తె')}</b>${icon('chevron-down',14)}
        <select id="language" aria-label="English / తెలుగు"><option value="en">English</option><option value="te" ${te()?'selected':''}>తెలుగు</option></select>
      </label>
      ${iconButton('audio',prefs.audio?t('Mute','సౌండ్ ఆపు'):t('Enable sound','సౌండ్ ఆన్ చెయ్'),prefs.audio?'volume-2':'volume-x')}
      ${iconButton('theme',prefs.light?t('Dark mode','డార్క్ మోడ్'):t('Light mode','లైట్ మోడ్'),prefs.light?'moon':'sun')}
      ${nativeApp?'':getApp}
      ${iconButton('menu',t('Menu','మెనూ'),'menu')}
    </div>
    <nav id="mobile" hidden>${nav}${contact}${nativeApp?'':getApp}</nav>
  </div>`;
  $('#foot').innerHTML=`<div class="wrap footer-row">${brand()}
    <nav>${link('games',t('All Games','అన్ని ఆటలు'))}${link('about',t('About','మా గురించి'))}${contact}${nativeApp?'':link('download',t('Android App','ఆండ్రాయిడ్ యాప్'))}</nav>
    <small>© 2026 Telugu Funny Games</small></div>`;
}
function hero(){
  const game=GAMES[slide];
  const title=t(game.title).split(' '), end=title.pop();
  return `<section class="hero h-${game.id}" aria-label="${t('Featured game','ప్రత్యేక ఆట')}">
    <img class="hero-art" fetchpriority="high" src="art/${slide===0?'hero':game.id}.webp" alt="">
    <div class="hero-copy">
      <span class="featured">${icon('star',15)}${t('Featured Game','ప్రత్యేక ఆట')}</span>
      <h1 class="hero-title">${title.join(' ')} <span>${end}</span></h1>
      <p>${t(game.intro)}</p>
      <div class="actions">${playButton(game.id)}${actionBtn('rules',icon('circle-help',20)+t('How to Play','ఎలా ఆడాలి?'),'glass')}</div>
    </div>
    <div class="dots">${GAMES.map((g,i)=>`<button data-do="slide" data-index="${i}" aria-label="${t(g.title)}" aria-pressed="${i===slide}"></button>`).join('')}</div>
    <div class="arrows">${iconButton('prev',t('Previous game','క్రితం ఆట'),'chevron-left')}${iconButton('next',t('Next game','తర్వాతి ఆట'),'chevron-right')}</div>
  </section>`;
}
const flame=`<svg class="fire" width="31" height="35" viewBox="0 0 32 36" aria-hidden="true">
  <defs><linearGradient id="hot" x2="0" y2="1"><stop stop-color="#ff3655"/><stop offset="1" stop-color="#ff9518"/></linearGradient></defs>
  <path fill="url(#hot)" d="M15 1q1 8-5 14L7 9C2 17-2 26 8 33c6 4 18 3 21-6 2-6-2-14-5-17q1 6-3 8C24 8 18 3 15 1Z"/>
  <path fill="#ffde33" d="M16 34c-7-1-8-6-5-11l2 3c0-3 4-6 4-9 6 7 10 15-1 17Z"/></svg>`;
const people=g=>g.id==='truth'?t('2–6 Players','2–6 ఆటగాళ్లు'):t('1 Player','ఒకరు');
function cards(list=GAMES){
  return `<div class="cards">${list.map(g=>`<article class="game-card" style="--color:${g.color}">
    <a class="cover" href="#game/${g.id}" aria-label="${t(g.title)}"><img src="art/${g.id}.webp" alt=""></a>
    <div class="game-desc"><div><h3><a href="#game/${g.id}">${t(g.title)}</a></h3>
    <span class="meta">${icon(g.icon,15)}${t(g.genre)}<i></i>${people(g)}</span></div>
    <a class="go" href="#play/${g.id}" aria-label="${t('Play','ఆడు')} ${t(g.title)}">${playIcon(17)}</a></div>
    </article>`).join('')}</div>`;
}
function dailyView() {
  const {done,game,target}=daily();
  return `<section class="daily"><div class="emblem">${icon(done?'circle-check':'calendar-days',32)}</div>
    <div><h2>${t('Daily Challenge','ఈ రోజు ఛాలెంజ్')}</h2>
    <p>${done?t('Completed! Come back tomorrow for another challenge.','గెలిచావ్! కొత్త ఛాలెంజ్ కోసం రేపు మళ్లీ రా.'):
    t(`Score ${target}+ points in ${t(game.title)} in one round.`,`${t(game.title)} ఆటలో ఒకే రౌండులో కనీసం ${target} పాయింట్లు తెచ్చుకో.`)}</p></div>
    ${done?`<a class="btn glass" href="#leaderboard/${game.id}">${icon('trophy')}${t('Scores','స్కోర్లు')}</a>`:
      playButton(game.id,t('Take Challenge','ఛాలెంజ్ ఆడు'))}</section>`;
}
function home() {
  return hero()+`<section class="shelf"><div class="row"><h2>${flame}${t('Popular Games','పాపులర్ ఆటలు')}</h2>
    <a class="more" href="#games">${t('View All','అన్నీ చూడు')}${icon('arrow-right',18)}</a></div>
    ${cards()}</section>`+dailyView();
}
function gamesPage(){
  const list=GAMES.filter(g=>filter==='all'||(filter==='party'?['truth','spin'].includes(g.id):g.id!=='truth'));
  return `<div class="row section-title"><h1>${t('All Games','అన్ని ఆటలు')}</h1><div class="filters">
    ${[['all',t('All','అన్నీ')],['solo',t('Solo','ఒంటరిగా')],['party',t('Party','ఫ్రెండ్స్‌తో')]].map(([id,name])=>
    `<button data-do="filter" data-filter="${id}" aria-pressed="${filter===id}">${name}</button>`).join('')}</div></div>`+cards(list)+dailyView();
}
const steps=game=>`<ol class="steps">${game.steps.map(step=>`<li>${t(step)}</li>`).join('')}</ol>`;
function details(game) {
  return `<a class="small-link back" href="#games">${icon('arrow-left')}${t('All Games','అన్ని ఆటలు')}</a>
    <article class="panel detail"><img src="art/${game.id}.webp" alt="">
    <div><div class="meta">${icon(game.icon)}${t(game.genre)} <i></i> ${people(game)}</div>
    <h1>${t(game.title)}</h1><p>${t(game.intro)}</p>
    <h3>${t('How to Play','ఎలా ఆడాలి?')}</h3>${steps(game)}
    <div class="actions">${playButton(game.id)}<a class="btn secondary" href="#leaderboard/${game.id}">${icon('trophy')}${t('Best','రికార్డు')} · ${prefs.best[game.id]??'—'}</a></div>
    </div></article>`;
}
function leaderboard(game) {
  const scores=prefs.scores.filter(s=>s.id===game.id);
  return `<div class="row section-title"><h1>${icon('trophy',32)}${t('Leaderboard','లీడర్‌బోర్డ్')}</h1>
    ${actionBtn('profile',icon('user-round-pen')+esc(player()),'secondary')}</div>
    <div class="boards">
      <section class="panel rankings"><div class="row"><h2>${t('Local top 10','ఇక్కడి టాప్ 10')}</h2>
        <select aria-label="${t('Game','ఆట')}" id="boardGame">${GAMES.map(g=>`<option value="${g.id}" ${game===g?'selected':''}>${t(g.title)}</option>`).join('')}</select></div>
        <p>${t('Scores on this device only. Change your name before handing the phone over.','ఈ పరికరంలో ఆడిన స్కోర్లే ఇక్కడ కనిపిస్తాయి. ఫోన్ ఇచ్చే ముందు పేరు మార్చుకో.')}
        ${game.id==='truth'?t('Team totals count here.','ఇక్కడ టీమ్ మొత్తం స్కోరు కనిపిస్తుంది.'):''}</p>
        ${scores.length?scores.map((s,i)=>`<div class="rank"><b>${i+1}</b><strong>${esc(s.name||t('Guest','అతిథి'))}</strong>
          <small>${new Date(s.date).toLocaleDateString(te()?'te-IN':'en-IN',{day:'numeric',month:'short'})}</small><b>${s.score}</b></div>`).join(''):
          `<div class="empty center">${icon('gamepad-2',52)}<h3>${t('Set the first score!','మొదటి స్కోరు నీదే!')}</h3></div>`}
        ${playButton(game.id,t('Play ','ఆడు · ')+t(game.title))}</section>
      <section class="panel badges"><h2>${t('Achievements','విజయాలు')} <small>${BADGES.filter(b=>b[3](prefs)).length}/6</small></h2>
        ${BADGES.map(([glyph,name,how,isUnlocked])=>`<div class="badge ${isUnlocked(prefs)?'unlocked':''}">
          ${icon(glyph,26)}<div><strong>${t(name)}</strong><small>${t(how)}</small></div>${isUnlocked(prefs)?icon('check'):''}</div>`).join('')}
      </section>
    </div>`+dailyView();
}
function infoPage(route) {
  const email=`<a class="address" href="mailto:${CONTACT}" data-do="email">${icon('mail',18)}${CONTACT}</a>`;
  const panes={
    about:`<h1>${t('About us','మా గురించి')}</h1>
      <p>${t('Telugu Funny Games is a pocket-sized college break. Fold a plane on the last bench, trade dares in the canteen or test a friend with a Telugu riddle.','లాస్ట్ బెంచ్‌లో కాగితం విమానాలు, క్యాంటీన్‌లో ఫ్రెండ్స్‌తో సరదా పందేలు, తెలుగు పొడుపు కథలు… కాలేజీ బ్రేక్‌లో ఆ మజా అంతా ఇక్కడే!')}</p>
      <h3>${t('Free to play, in two languages','రెండు భాషల్లో ఉచితంగా ఆడు')}</h3>
      <p>${t('Switch between English and Telugu mid-game. All five games work offline in the Android app. No login, ads or purchases.','ఆట మధ్యలో కూడా తెలుగు, ఇంగ్లీష్ మార్చుకోవచ్చు. యాప్‌లో ఐదు ఆటలూ ఆఫ్‌లైన్‌లో ఆడొచ్చు. లాగిన్, యాడ్స్, డబ్బులు ఏవీ లేవు.')}</p>
      <h3>${t('Your scores stay with you','నీ స్కోర్లు నీ దగ్గరే')}</h3>
      <p>${t('Player names, scores and settings stay in this browser or app. They do not sync between devices. Clearing site or app data resets them.','పేర్లు, స్కోర్లు, సెట్టింగులు ఈ బ్రౌజర్‌లో లేదా యాప్‌లోనే ఉంటాయి. వేరే పరికరానికి మారవు. డేటా క్లియర్ చేస్తే పోతాయి.')}</p>
      <div class="actions"><a class="btn primary" href="#games">${icon('gamepad-2')}${t('All Games','అన్ని ఆటలు')}</a><a href="#contact" class="btn secondary">${t('Contact','సంప్రదించండి')}</a></div>`,
    contact:`<h1>${t('Contact us','సంప్రదించండి')}</h1>
      <p>${t('Got a campus joke, a game idea or a bug to report? Write to Arun in Telugu or English.','కాలేజీ జోక్, కొత్త ఆట ఐడియా లేదా ఆటలో ఏదైనా సమస్య ఉందా? అరుణ్‌కి తెలుగులో లేదా ఇంగ్లీష్‌లో రాయండి.')}</p>
      ${email}
      <form id="feedback"><label>${t('Your message','మీ సందేశం')}<textarea required maxlength="1800" rows="5" name="message"></textarea></label>
      <div class="actions">${actionBtn('compose',icon('send')+t('Open Email','ఈమెయిల్ తెరువు'))}${actionBtn('copy-mail',icon('copy')+t('Copy Address','చిరునామా కాపీ'),'secondary','type="button"')}</div>
      <small>${t('Review and send the draft in your email app.','ఈమెయిల్ యాప్‌లో డ్రాఫ్ట్ చూసి పంపండి.')}</small></form>`,
    download:`<h1>${t('Play on Android','ఆండ్రాయిడ్‌లో ఆడు')}</h1>
      <p>${t('Five games, no Wi-Fi needed. Get the free Telugu Funny Games app for your next break.','ఐదు ఆటలూ ఇంటర్నెట్ లేకుండా ఆడొచ్చు. తెలుగు ఫన్నీ గేమ్స్ యాప్ ఉచితంగా డౌన్‌లోడ్ చేసుకో.')}</p>
      <div class="meta">${icon('smartphone',18)}Android 7.0+ <i></i> v1.0.0 <i></i> ${icon('wifi-off',17)}${t('Offline','ఆఫ్‌లైన్')}</div>
      ${nativeApp?playButton('student'):`<a class="btn primary apk" href="downloads/TeluguFunnyGames.apk" download>${icon('download')}${t('Download APK','ఏపీకే డౌన్‌లోడ్')}</a>`}
      <h3>${t('How to install','ఇన్‌స్టాల్ చేయడం ఎలా?')}</h3>
      <p>${t('Open the downloaded APK on Android. Review the installation prompt and choose Install. If your device asks, allow installation from this source only if you trust it. You can turn this permission off again afterwards.','ఆండ్రాయిడ్‌లో డౌన్‌లోడ్ చేసిన ఏపీకే తెరువు. వివరాలు చూసి Install నొక్కు. అనుమతి అడిగితే, ఈ సైట్‌ను నమ్మితేనే ఇవ్వు. పని అయ్యాక అనుమతి తీసేయొచ్చు.')}</p>
      <a class="small-link" href="#games">${t('Browse games','ఆటలు చూడు')} ${icon('arrow-right')}</a>`
  };
  return `<article class="panel detail info-page"><img src="art/${route==='about'?'truth':route==='contact'?'quiz':'student'}.webp" alt=""><div>${panes[route]}</div></article>`;
}

function toast(text) {
  clearTimeout(toastTimer);
  $('#toast').textContent=text;
  $('#toast').classList.add('show');
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000);
}
window.campusCopied=()=>toast(t('Copied to clipboard','కాపీ అయింది'));
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); window.campusCopied(); }
  catch {
    const field=document.createElement('textarea');
    field.value=text;
    document.body.append(field);
    field.select();
    const ok=document.execCommand('copy');
    field.remove();
    if(ok) window.campusCopied();
    else window.prompt(t('Copy this text','కాపీ చేసుకో'),text);
  }
}
async function shareScore(r) {
  const text=t(`I scored ${r.score} in ${t(r.game.title)} on Telugu Funny Games! Can you beat me?`,`తెలుగు ఫన్నీ గేమ్స్‌లో ${t(r.game.title)} ఆడి ${r.score} పాయింట్లు తెచ్చా! నన్ను ఓడించగలవా?`);
  if(nativeApp) return CampusApp.postMessage(JSON.stringify({action:'share',text}));
  const url=location.protocol==='https:'?location.href.split('#')[0]+'#game/'+r.id:'';
  try { if(navigator.share) return await navigator.share({text,...(url?{url}:{})}); }
  catch(e) {if(e.name==='AbortError')return;}
  await copyText(text+(url?' '+url:''));
}
function emailDraft(text) {
  if(nativeApp) return CampusApp.postMessage(JSON.stringify({action:'email',text}));
  location.href='mailto:'+CONTACT+'?subject=Telugu%20Funny%20Games&body='+encodeURIComponent(text);
}
function modal(profile=false) {
  const g=round?.game||GAMES[slide];
  if(round&&!round.paused) round.pause();
  $('#popup').innerHTML=iconButton('close',t('Close','మూసివేయి'),'x')+
    (profile?`<form id="profile"><h2>${t('Player name','ఆటగాడి పేరు')}</h2>
      <label>${t('Used for your next scores','తర్వాతి స్కోర్లకు ఈ పేరు కనిపిస్తుంది')}
      <input name="name" maxlength="18" value="${esc(prefs.name)}" placeholder="${t('Guest','అతిథి')}" autofocus></label>
      <button class="btn primary">${t('Save','సేవ్ చెయ్')}</button></form>`:
    `<h2>${t(g.title)}</h2><h3>${t('How to Play','ఎలా ఆడాలి?')}</h3>${steps(g)}
      ${round?actionBtn('close',t('Got it','సరే')):playButton(g.id)}`);
  $('#popup').showModal();
}
function render(newPage=false) {
  const [route,id]=routes(), page=$('#page');
  if(newPage) {
    round?.destroy();
    round=null;
    $('#popup').close();
    filter='all';
    window.scrollTo(0,0);
  }
  chromeUI();
  const game=gameById(id)||GAMES[0];
  document.title=(['play','game'].includes(route)?t(game.title)+' · ':'')+'Telugu Funny Games';
  document.body.classList.toggle('playing',route==='play');
  if(route==='play') round?round.paint():launch(game);
  else if(route==='game') page.innerHTML=details(game);
  else if(route==='games') page.innerHTML=gamesPage();
  else if(route==='leaderboard') page.innerHTML=leaderboard(game);
  else if(['about','contact','download'].includes(route)) page.innerHTML=infoPage(route);
  else page.innerHTML=home();
  if(memoryOnly) toast(t('Storage unavailable. Scores last this session only.','స్టోరేజ్ లేదు. ఈసారి ఆడినంత వరకే స్కోర్లు ఉంటాయి.'));
}
document.addEventListener('change',e=>{
  if(e.target.id==='language'){
    const inputs=[...document.querySelectorAll('main input,main textarea')].map(el=>el.value);
    round?.release();
    prefs.lang=e.target.value;
    save();
    render();
    document.querySelectorAll('main input,main textarea').forEach((el,i)=>el.value=inputs[i]??'');
  }
  if(e.target.id==='boardGame') location.hash='leaderboard/'+e.target.value;
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  if(e.target.id==='profile') {
    prefs.name=data.get('name').trim();
    save();
    $('#popup').close();
    render();
  } else if(e.target.id==='feedback') emailDraft(data.get('message').trim());
  else if(e.target.id==='players') round?.startTeam(data.getAll('name'));
});
function switchSlide(next) {
  slide=(next+GAMES.length)%GAMES.length;
  $('.hero').outerHTML=hero();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');
  const action=el?.dataset.do;
  if(action!=='menu') $('#mobile').hidden=true;
  if(!action) {
    if(e.target===$('#popup')) $('#popup').close();
    return;
  }
  switch(action) {
    case 'menu': $('#mobile').hidden=!$('#mobile').hidden;break;
    case 'prev': switchSlide(slide-1); break;
    case 'next': switchSlide(slide+1); break;
    case 'slide': switchSlide(+el.dataset.index);break;
    case 'filter': filter=el.dataset.filter; render(); break;
    case 'rules': modal(); break;
    case 'profile': modal(true); break;
    case 'close': $('#popup').close(); break;
    case 'audio': prefs.audio=!prefs.audio; save(); sound.sync(); chromeUI(); break;
    case 'theme': prefs.light=!prefs.light; save(); chromeUI(); break;
    case 'copy-mail': copyText(CONTACT); break;
    case 'email': e.preventDefault(); emailDraft(''); break;
    default: round?.act(action,el);
  }
});
window.campusBack=()=>{
  if($('#popup').open) $('#popup').close();
  else if(!$('#mobile').hidden) $('#mobile').hidden=true;
  else if(round&&!round.paused&&!round.over&&!round.setup) round.pause();
  else if(location.hash&&location.hash!=='#home') location.hash=round?'games':'home';
  else return false;
  return true;
};
window.addEventListener('hashchange',()=>render(true));
render(true);

