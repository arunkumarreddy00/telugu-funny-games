'use strict';

// Additional game modes share the same round clock, pause and results screens.
Object.assign(Round.prototype,{
  initParty() {
    if(this.id in DECKS) {
      this.cards=shuffle(DECKS[this.id]).slice(0,5);
      this.hits=0;
      this.nextQuestion();
    } else if(this.id==='truth') {
      this.setup=true;
      this.names=['',''];
      this.stacks={truth:shuffle(PROMPTS.truth),dare:shuffle(PROMPTS.dare)};
    } else {
      this.rotation=0;
      this.spinDeck=shuffle(SPINS.map((_,i)=>i));
    }
  },
  tickParty(dt) {
    if(this.id==='quiz'&&!this.answered) {
      this.time=Math.max(0,this.time-dt);
      $('#count').textContent=Math.ceil(this.time/1000)+'s';
      $('#progress').style.width=this.time/150+'%';
      if(this.time<=0) this.answer(-1);
    }
    if(this.spinning) {
      this.elapsed+=dt;
      const fraction=Math.min(1,this.elapsed/this.duration);
      this.rotation=this.from+(this.to-this.from)*(1-Math.pow(1-fraction,4));
      $('#wheel').style.transform=`rotate(${this.rotation}deg)`;
      const tick=Math.floor((this.rotation+22.5)/45);
      if(tick!==this.lastTick) sound.cue('click');
      this.lastTick=tick;
      if(fraction===1) {
        this.spinning=false;
        this.prize=SPINS[this.slot];
        sound.cue('good');
        this.paint();
      }
    }
  },
  partyView(){
    if(this.setup) return this.setupView();
    const total=this.id==='truth'?this.names.length*2:this.id==='spin'?3:5;
    const label=this.id==='truth'?t('Turn','వంతు'):this.id==='spin'?t('Spin','స్పిన్'):t('Question','ప్రశ్న');
    return `<div class="hud"><strong>${label} ${this.index+1}/${total}</strong>
      <strong class="time">${icon('star',17)}${pointLabel(this.score)}</strong></div>`+
      (this.id in DECKS?this.questionView():this.id==='truth'?this.truthView():this.wheelView());
  },
  actParty(action,el){
    if(action==='choice') this.answer(+el.dataset.choice);
    if(action==='next-question'&&this.answered) {
      if(++this.index>=5) return this.finish();
      this.nextQuestion();
      this.paint();
    }
    if(this.id==='truth') this.actTruth(action);
    if(this.id==='spin') this.actSpin(action);
  },
  nextQuestion(){
    this.time=15000;
    this.order=shuffle([0,1,2,3]);
    this.answered=false;
    this.chosen=null;
    this.last=performance.now();
  },
  answer(choice) {
    if(this.answered) return;
    this.answered=true;
    this.chosen=choice;
    this.hit=choice!==-1 && (this.id==='wrong'?choice!==0:choice===0);
    this.gain=this.hit?50+(this.id==='quiz'?Math.ceil(this.time/1000):0):0;
    this.score+=this.gain;
    if(this.hit) this.hits++;
    sound.cue(this.hit?'good':'bad');
    this.paint();
  },
  questionView() {
    const quiz=this.id==='quiz';
    const [q,...answers]=t(this.cards[this.index]);
    const feedback=this.chosen===-1?t('Time’s up!','టైమ్ అయిపోయింది!'):this.hit?
      quiz?t('Correct!','కరెక్ట్!'):t('Beautifully wrong!','అబ్బా! భలే తప్పు చెప్పావ్!'):
      quiz?t('Oops!','అయ్యో!'):t('Too sensible!','నిజం చెప్పేశావే!');
    return `<div class="question">
      ${quiz?`<div class="timer-row"><div class="meter"><div id="progress" style="width:${this.time/150}%"></div></div>
        <b class="time">${icon('timer',18)}<span id="count">${Math.ceil(this.time/1000)}s</span></b></div>`:
        `<div class="reminder">${icon('laugh')}${t('Pick any wrong answer','ఏదైనా తప్పుడు జవాబు ఎంచుకో')}</div>`}
      <h2>${q}</h2>
      <div class="choices">${this.order.map((choice,i)=>{
        const picked=this.chosen===choice;
        const valid=quiz?choice===0:choice!==0;
        const state=this.answered?(picked||choice===0?valid?'good':'bad':'dim'):'';
        return `<button data-do="choice" data-choice="${choice}" class="choice ${state}" ${this.answered?'disabled':''}>
          <b>${String.fromCharCode(65+i)}</b><span>${answers[choice]}</span>${picked?icon(valid?'circle-check':'circle-x'):''}</button>`;
      }).join('')}</div>
      ${this.answered?`<div class="feedback"><div><strong>${feedback} +${this.gain}</strong>
        <p>${t('Real answer','అసలు జవాబు')} · ${answers[0]}</p></div>
        ${actionBtn('next-question',(this.index===4?t('Results','ఫలితాలు'):t('Next','తర్వాత'))+icon('arrow-right',18))}</div>`:''}
    </div>`;
  },
  setupView() {
    return `<form id="players" class="party">
      <h2>${t('Who’s playing?','ఎవరెవరు ఆడుతున్నారు?')}</h2>
      <p>${t('2–6 friends · Two turns each · Pass the phone','2–6 మంది · ఒక్కొక్కరికి రెండు ఛాన్సులు · ఒకే ఫోన్')}</p>
      <div class="players">${this.names.map((n,i)=>`<label>${t('Player','ప్లేయర్')} ${i+1}
        <input type="text" name="name" value="${esc(n)}" maxlength="16" placeholder="${t('Player','ప్లేయర్')} ${i+1}"></label>`).join('')}</div>
      <div class="actions">${this.names.length<6?actionBtn('add',t('+ Add player','+ ఇంకొకరు'),'secondary','type="button"'):''}
      ${this.names.length>2?actionBtn('remove',t('Remove last','చివరి పేరు తీసేయ్'),'secondary','type="button"'):''}</div>
      <button class="btn primary">${playIcon()}${t('Start Game','ఆట మొదలెట్టు')}</button>
    </form>`;
  },
  nameAt(i){return esc(this.names[i] || t('Player ','ప్లేయర్ ')+(i+1));},
  startTeam(names) {
    this.names=names.map(name=>name.trim());
    this.points=names.map(()=>0);
    this.setup=false;
    this.paint();
  },
  playerScores(final=false) {
    const high=Math.max(...this.points);
    return `<div class="team">${this.points.map((p,i)=>`<span class="${final?p===high?'leader':'':this.index%this.names.length===i?'leader':''}">
      ${final&&p===high?icon('crown',17):''}${this.nameAt(i)} · ${p}</span>`).join('')}</div>`;
  },
  truthView(){
    const name=this.nameAt(this.index%this.names.length);
    return `<div class="party center">
      ${this.playerScores()}<h2>${name}${t(', your turn!',', నీ వంతు!')}</h2>
      ${this.prompt?`<div class="prompt"><b>${this.kind==='truth'?t('Truth','నిజం'):t('Dare','సాహసం')}</b>
        <h3>${t(this.prompt)}</h3></div>
        <div class="actions">${actionBtn('done',icon('check')+t('Done +50','పూర్తయింది +50'))}${actionBtn('pass',t('Pass','వదిలేయ్'),'secondary')}</div>`:
      `<p>${t('Pick one. You can always pass.','ఏదో ఒకటి ఎంచుకో. నచ్చకపోతే వదిలేయొచ్చు.')}</p>
      <div class="truth-cards"><button data-do="truth">${icon('messages-square',43)}${t('Truth','నిజం')}</button>
      <button data-do="dare">${icon('zap',43)}${t('Dare','సాహసం')}</button></div>`}
    </div>`;
  },
  actTruth(action) {
    if(this.setup) {
      if(action!=='add'&&action!=='remove') return;
      this.names=new FormData($('#players')).getAll('name');
      if(action==='add'&&this.names.length<6) this.names.push('');
      if(action==='remove'&&this.names.length>2) this.names.pop();
      return this.paint();
    }
    if(['truth','dare'].includes(action)&&!this.prompt) {
      this.kind=action;
      this.prompt=this.stacks[action].pop();
      sound.cue('click');
      this.paint();
    } else if(this.prompt&&['done','pass'].includes(action)) {
      if(action==='done') {
        this.points[this.index%this.names.length]+=50;
        this.score+=50;
        sound.cue('good');
      }
      this.prompt=null;
      if(++this.index>=this.names.length*2) return this.finish();
      this.paint();
    }
  },
  wheelView(){
    const gradient=SPINS.map((s,i)=>s[1]+' '+(i*45)+'deg '+((i+1)*45)+'deg').join(',');
    return `<div class="wheel-wrap center">
      <div class="rotor ${this.prize?'small':''}"><div id="wheel" style="background:conic-gradient(from -22.5deg,${gradient});transform:rotate(${this.rotation}deg)">
        ${SPINS.map((s,i)=>`<b style="transform:rotate(${i*45}deg)">${s[0]}</b>`).join('')}
      </div><span class="hub">${icon('star',24)}</span></div>
      ${this.prize?`<div class="prompt"><b>${pointLabel(this.prize[0])}</b><h3>${t(this.prize[2])}</h3></div>
      <div class="actions">${actionBtn('claim',icon('gift')+t('Claim','తీసుకో')+' +'+this.prize[0])}
      ${actionBtn('skip',t('Skip','వదిలేయ్'),'secondary')}</div>`:
      `<p>${t('Complete the challenge to collect your points.','ఛాలెంజ్ పూర్తి చేసి పాయింట్లు తీసుకో.')}</p>
        ${actionBtn('spin',icon('refresh-cw')+(this.spinning?t('Spinning…','తిరుగుతోంది…'):t('Spin Now','చక్రం తిప్పు')),'primary',this.spinning?'disabled':'')}`}
    </div>`;
  },
  actSpin(action) {
    if(this.spinning) return;
    if(action==='spin'&&!this.prize) {
      this.slot=this.spinDeck[this.index];
      this.from=this.rotation;
      this.to=this.from+5*360+(360-this.slot*45-this.from%360+360)%360;
      this.spinning=true;
      this.elapsed=0;
      this.duration=matchMedia('(prefers-reduced-motion: reduce)').matches?250:3200;
      this.paint();
    } else if(this.prize&&['claim','skip'].includes(action)) {
      if(action==='claim'){this.score+=this.prize[0];sound.cue('good');}
      this.prize=null;
      if(++this.index===3) return this.finish();
      this.paint();
    }
  }
});
