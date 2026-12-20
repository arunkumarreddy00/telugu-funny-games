'use strict';
const $ = s => document.querySelector(s);
const storageKey = 'tfg.campus.v1';
let prefs = {lang:'en', light:false, audio:false, name:'', best:{}, rounds:0, scores:[], daily:{}, perfect:false};
let memoryOnly = false;
try { Object.assign(prefs,JSON.parse(localStorage.getItem(storageKey))); }
catch { memoryOnly = true; }
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(prefs)); }
  catch { memoryOnly = true; }
}
const te = () => prefs.lang === 'te';
const t = (en,telugu) => Array.isArray(en) ? en[+te()] : te() ? telugu : en;
const esc = text => String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const gameById = id => GAMES.find(g=>g.id===id);
const player = () => prefs.name || t('Guest','అతిథి');
const nativeApp = !!window.CampusApp;
const icon = (name,size=20) => `<svg class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const playIcon = (size=18) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4.4A2 2 0 0 1 8 2.7l13 7.6a2 2 0 0 1 0 3.4L8 21.3a2 2 0 0 1-3-1.7Z"/></svg>`;
const androidIcon = `<svg width="21" height="21" class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M4.6 4.4a.7.7 0 0 1 1.2-.7l2.1 3.7a13 13 0 0 1 8.2 0l2.1-3.7a.7.7 0 1 1 1.2.7l-2 3.5C21 9.6 23.5 13 24 17.8H0C.5 13 3 9.6 6.6 7.9Zm2.2 7a1.2 1.2 0 1 0 .01 2.4 1.2 1.2 0 0 0-.01-2.4Zm10.4 0a1.2 1.2 0 1 0 .01 2.4 1.2 1.2 0 0 0-.01-2.4Z"/></svg>`;
function shuffle(list) {
  const items = list.slice();
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
function daily() {
  const d = new Date();
  const day = Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  const index = day%5;
  return {day, game:GAMES[index], target:[200,150,150,100,50][index], done:!!prefs.daily[day]};
}
function record(id,score,perfect=false) {
  const previous = prefs.best[id] ?? -1;
  const badges = BADGES.filter(b=>!b[3](prefs));
  const today = daily();
  const bonus = today.game.id===id && !today.done && score>=today.target;
  if (bonus) prefs.daily[today.day]=true;
  prefs.perfect ||= perfect;
  prefs.rounds++;
  prefs.best[id]=Math.max(score,previous);
  prefs.scores.push({id,score,name:prefs.name,date:Date.now()});
  prefs.scores.sort((a,b)=>b.score-a.score || b.date-a.date);
  const counts={};
  prefs.scores=prefs.scores.filter(s=>(counts[s.id]=(counts[s.id]||0)+1)<=10);
  save();
  return {bonus,high:score>previous && score>0,badges:badges.filter(b=>b[3](prefs))};
}

// Generate a light chiptune loop and cues locally. Audio starts only after a gesture.
const sound = (() => {
  let ctx, loop, beat=0;
  const tune=[262,330,392,494,440,392,330,294,220,262,330,392,349,330,294,247];
  function tone(hz,length=.1,volume=.04,delay=0,type='sine') {
    if(!ctx || !prefs.audio || ctx.state!=='running') return;
    const when=ctx.currentTime+delay, osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.frequency.value=hz;
    osc.type=type;
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(volume,when+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,when+length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when+length+.02);
  }
  function cue(name) {
    const notes={win:[392,523,659,784],bad:[210,140],good:[523,784],warn:[440,440],click:[660]};
    notes[name].forEach((n,i)=>tone(n,.18,.076,i*.095,'triangle'));
  }
  function sync(paused=false) {
    if(paused || document.hidden || !prefs.audio) {
      clearInterval(loop); loop=null;
      ctx?.suspend();
      return;
    }
    if (!window.AudioContext && !window.webkitAudioContext) return;
    ctx ??= new (window.AudioContext||window.webkitAudioContext)();
    ctx.resume();
    loop ??= setInterval(()=>{
      tone(tune[beat],.27,.024,0,'triangle');
      if(beat%4===0) tone(tune[beat]/2,.56,.018);
      beat=(beat+1)%tune.length;
    },265);
  }
  return {sync,cue};
})();
document.addEventListener('pointerdown',()=>sound.sync(),{once:true});
document.addEventListener('keydown',()=>sound.sync(),{once:true});
