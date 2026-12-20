'use strict';

let round;
const pointLabel = n => `${n} ${t('pts','పాయింట్లు')}`;
const playButton = (id, label=t('Play Now','ఆడదాం')) => `<a class="btn primary" href="#play/${id}">${playIcon(20)}${label}</a>`;
const actionBtn = (action,label,kind='primary',attrs='') => `<button class="btn ${kind}" data-do="${action}" ${attrs}>${label}</button>`;

class Round {
  constructor(game) {
    this.game = game;
    this.id = game.id;
    this.score = 0;
    this.index = 0;
    this.last = performance.now();
    this.paused = false;
    this.over = false;
    this.pausedByUser = false;
  }
  start() {
    if(this.id==='student') this.initStudent();
    else this.initParty();
    this.paint();
    this.clock = setInterval(()=>this.tick(),40);
  }
  destroy() {
    clearInterval(this.clock);
    this.held=false;
  }
  tick() {
    const now=performance.now();
    const dt=Math.min(200,now-this.last);
    this.last=now;
    if(this.paused || this.over || document.hidden) return;
    if(this.id==='student') this.tickStudent(dt);
    else this.tickParty(dt);
  }
  finish() {
    if(this.over) return;
    this.destroy();
    this.over=true;
    this.saved=record(this.id,this.score,this.id==='quiz' && this.hits===5);
    sound.cue(this.score?'win':'bad');
    this.paint();
  }
  pause() {
    if(this.over || this.setup) return;
    this.held=false;
    this.paused=true;
    this.paint();
  }
  paint() {
    const {id,game}=this;
    const content=this.over?this.results():this.paused?
      `<div class="center result">${icon('pause',48)}<h2>${t('Paused','ఆట ఆగింది')}</h2>
      ${actionBtn('resume',playIcon()+t('Resume','కొనసాగించు'))}</div>`:
      id==='student'?this.studentView():this.partyView();
    $('#page').innerHTML=`<div class="arena" style="--color:${game.color}">
      <div class="arena-head"><a href="#games" class="small-link">${icon('arrow-left')}${t('All Games','అన్ని ఆటలు')}</a>
      <strong>${t(game.title)}</strong>
      <div class="tools">${!this.over&&!this.setup&&!this.paused?iconButton('pause',t('Pause','ఆపు'),'pause'):''}
      ${iconButton('rules',t('How to Play','ఎలా ఆడాలి?'),'circle-help')}</div></div>
      <section class="panel play-area">${content}</section>
    </div>`;
    if(id==='student'&&!this.over&&!this.paused&&!this.between) this.updateStudent();
  }
  results() {
    const {high,bonus,badges}=this.saved;
    const title=this.id==='student'?this.cleared?t('Class dismissed!','క్లాస్ అయిపోయింది!'):
      !this.lives?t('Busted!','దొరికిపోయావ్!'):t('There goes the bell!','బెల్ కొట్టేశారు!'):
      this.id==='truth'?t('Team score','టీమ్ స్కోరు'):t('Round complete!','ఆట పూర్తయింది!');
    return `<div class="result center">
      <div class="medallion">${icon(this.score?'trophy':'alarm-clock',38)}</div>
      <h1>${title}</h1><div class="big-score">${pointLabel(this.score)}</div>
      <p>${this.id==='quiz'||this.id==='wrong'?this.hits+' / 5 '+t('challenges won','ఛాలెంజ్‌లు గెలిచావ్')+' · ':''}
      ${high?t('New high score!','కొత్త రికార్డు!'):t('Best','రికార్డు')+' '+pointLabel(prefs.best[this.id])}</p>
      ${this.id==='truth'?this.playerScores(true):''}
      ${bonus?`<div class="earned">${icon('calendar-days')}${t('Daily challenge complete!','ఈ రోజు ఛాలెంజ్ పూర్తయింది!')}</div>`:''}
      ${badges.map(b=>`<div class="earned">${icon(b[0])}${t('Unlocked','గెలిచావ్')} · ${t(b[1])}</div>`).join('')}
      <div class="actions">${actionBtn('replay',icon('rotate-ccw')+t('Play Again','మళ్లీ ఆడు'))}
      ${actionBtn('share',icon('share-2')+t('Share Score','స్కోరు పంచుకో'),'secondary')}</div>
      <a class="small-link" href="#leaderboard/${this.id}">${t('Leaderboard','లీడర్‌బోర్డ్')} ${icon('arrow-right',17)}</a></div>`;
  }
  act(action,el) {
    if(action==='pause') return this.pause();
    if(action==='resume') {
      this.paused=false;
      this.last=performance.now();
      this.paint();
      return;
    }
    if(action==='replay') return launch(this.game);
    if(action==='share') return shareScore(this);
    if(this.paused||this.over) return;
    if(this.id==='student') {
      if(action==='level'&&this.between) {
        this.index++;
        this.resetLevel();
        this.paint();
      }
    } else this.actParty(action,el);
  }

  // Each prank has a different duration and a shorter reaction window.
  initStudent() {
    this.lives=3;
    this.time=45000;
    for(const img of ['safe','warn','watch']) new Image().src=`art/${img}.webp`;
    this.resetLevel();
  }
  resetLevel() {
    this.between=false;
    this.started=false;
    this.held=false;
    this.progress=0;
    this.phase='safe';
    this.untilTurn=2000+Math.random()*900;
    this.caught=false;
  }
  get goal(){return [3600,4800,5600][this.index]}
  studentView() {
    if(this.between) return `<div class="center result"><div class="medallion">${icon('check',40)}</div>
      <h2>${t('Prank complete!','పని అయిపోయింది!')}</h2><p>${t('Next up','తర్వాత')} · ${t(PRANKS[this.index+1][0])}</p>
      ${actionBtn('level',t('Next level','తర్వాతి లెవల్')+icon('arrow-right'))}</div>`;
    return `<div class="hud"><b>${t('Level','లెవల్')} ${this.index+1}/3</b>
      <span id="hearts"></span><b class="time">${icon('timer',18)}<span id="count"></span></b></div>
      <div id="scene" class="scene"><img id="sceneArt" alt="" src="art/${this.phase}.webp" draggable="false">
      <span class="mission mission-${this.index}">${icon(['send','mail','send'][this.index],25)}</span>
      <div id="dialogue"></div></div>
      <div class="prank-body">
        <div class="row"><strong>${t(PRANKS[this.index][0])}</strong><b id="percent"></b></div>
        <div class="meter"><div id="progress"></div></div>
        <button type="button" id="hold"></button>
        <p class="hint">${t('Hold the button or Space on green. Release on yellow!','ఆకుపచ్చలో బటన్ లేదా స్పేస్ నొక్కి పట్టుకో. పసుపు రాగానే వదిలేయ్!')}</p>
      </div>`;
  }
  hold() {
    if(this.over||this.between||this.paused||this.held||this.id!=='student') return;
    this.started=true;
    this.held=true;
    if(this.phase==='watch') this.catchStudent();
    else this.updateStudent();
  }
  release() {
    if(!this.held) return;
    this.held=false;
    this.updateStudent();
  }
  catchStudent() {
    if(this.caught||this.over) return;
    this.lives--;
    this.held=false;
    this.caught=true;
    this.progress=Math.max(0,this.progress-550);
    sound.cue('bad');
    if(!this.lives) this.endStudent();
    else this.updateStudent();
  }
  endStudent() {
    this.score=this.index*100+Math.floor(100*this.progress/this.goal);
    if(this.cleared) this.score=300+Math.ceil(this.time/1000);
    this.finish();
  }
  tickStudent(dt) {
    if(!this.started||this.between) return;
    this.time=Math.max(0,this.time-dt);
    if(!this.time) return this.endStudent();
    this.untilTurn-=dt;
    if(this.untilTurn<=0) {
      if(this.phase==='safe'){
        this.phase='warn';
        this.untilTurn=[1100,900,720][this.index];
        sound.cue('warn');
      } else if(this.phase==='warn'){
        this.phase='watch';
        this.untilTurn=1350+Math.random()*700;
        if(this.held) return this.catchStudent();
      } else {
        this.phase='safe';
        this.untilTurn=1550+Math.random()*1100-this.index*180;
        this.caught=false;
        sound.cue('click');
      }
    }
    if(this.held&&this.phase==='safe') {
      this.progress+=dt;
      if(this.progress>=this.goal) {
        this.held=false;
        if(this.index===2) {this.cleared=true;return this.endStudent();}
        this.between=true;
        sound.cue('good');
        return this.paint();
      }
    }
    this.updateStudent();
  }
  updateStudent() {
    const hold=$('#hold');
    if(!hold) return;
    const percent=Math.min(100,Math.floor(100*this.progress/this.goal));
    $('#progress').style.width=percent+'%';
    $('.mission').style.left=(5+percent*.8)+'%';
    $('#percent').textContent=percent+'%';
    $('#count').textContent=Math.ceil(this.time/1000)+'s';
    const state=[this.phase,this.held,this.caught,this.lives].join();
    if(hold.dataset.state===state) return;
    hold.dataset.state=state;
    $('#scene').className='scene '+this.phase+(this.caught?' caught':'')+(this.held?' holding':'');
    $('#sceneArt').src='art/'+this.phase+'.webp';
    $('#hearts').innerHTML=[0,1,2].map(i=>`<span class="${i<this.lives?'live':''}">${icon('heart',21)}</span>`).join('');
    const safe=this.phase==='safe',warn=this.phase==='warn';
    $('#dialogue').textContent=safe?t(PRANKS[this.index][1]):warn?t('Psst! Sir is turning!','ఒరేయ్! సార్ తిరుగుతున్నారు!'):
      this.caught?t('Last bench! Stand up!','లాస్ట్ బెంచ్! లేచి నిలబడు!'):t('Me, sir? Just studying!','నేనా సార్? చదువుకుంటున్నా!');
    hold.className='btn hold '+this.phase;
    hold.innerHTML=icon(safe?'hand':warn?'triangle-alert':'eye')+
      (safe?this.held?t('Keep holding…','అలాగే పట్టుకో…'):t('Hold to prank','అల్లరి చేయడానికి నొక్కి పట్టుకో'):warn?t('Release now!','వెంటనే వదిలేయ్!'):t('Stay still!','సైలెంట్‌గా ఉండు!'));
  }
}
function launch(game) {
  round?.destroy();
  round=new Round(game);
  round.start();
}
document.addEventListener('pointerdown',e=>{
  const button=e.target.closest('#hold');
  if(!button||!e.isPrimary||e.button!==0) return;
  e.preventDefault();
  button.setPointerCapture(e.pointerId);
  round?.hold();
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) {
  document.addEventListener(type,e=>{if(e.isPrimary) round?.release();});
}
document.addEventListener('keydown',e=>{
  if(!round||round.id!=='student'||$('#popup').open||!$('#hold')) return;
  if((e.code==='Space'&&!e.target.closest('button:not(#hold),a,input,select'))||(e.key==='Enter'&&e.target.id==='hold')) {
    e.preventDefault();
    if(!e.repeat) round.hold();
  }
});
document.addEventListener('keyup',e=>{if(['Space','Enter'].includes(e.code)) round?.release();});
window.addEventListener('blur',()=>round?.release());
window.campusPause = paused => {
  sound.sync(paused);
  if(paused && round && ['student','quiz'].includes(round.id)) round.pause();
};
document.addEventListener('visibilitychange',()=>window.campusPause(document.hidden));

