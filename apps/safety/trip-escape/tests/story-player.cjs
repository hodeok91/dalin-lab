/* 이야기를 실제 화면에서 끝까지 진행하는 검사 도우미. */
const assert=require('node:assert/strict');
const C=require('../content'),S=require('../story'),A=require('../activities');
function findQuestion(a){const ids=[...a.doc.querySelectorAll('[data-action=question-find-target]')].map(e=>e.dataset.id);assert.ok(ids.length);ids.forEach((id,i)=>{a.click('question-find-target','[data-id="'+id+'"]');if(i<ids.length-1)feedback(a);});}
function feedback(a){a.until(()=>!a.doc.querySelector('dialog[open]'));}
function missionNumber(a){return a.doc.querySelector('.story-progress>span')?.textContent;}
function solve(a,id,m,index){a.until(()=>!a.doc.querySelector('.freeze-screen,.rpg-layer'));const before=missionNumber(a),done=()=>!!a.doc.querySelector('.stage-unlocked,.card-door')||missionNumber(a)!==before;
 if(m.kind==='find'){for(const t of A.finds[id].targets){a.click('find-target',`[data-id="${t.id}"]`);assert.match(a.doc.querySelector('#dialog-title').textContent,/잘했어요/);feedback(a);}}
 else if(m.kind==='difference'){for(const key of ['board','bag','cup']){a.click('difference-region',`[data-id="${key}"]`);feedback(a);}}
 else if(m.kind==='prep'){for(const t of a.w.SafetyScenePrep.specs[id].targets){a.click('game-card',`[data-id="${t.id}"]`);feedback(a);}}
 else if(m.kind==='choice'||m.kind==='quiz'){
  const list=m.kind==='quiz'?C.places[id].quizzes:[m.question];for(const q of list){const prompt=a.doc.querySelector('.q-text').textContent;if(a.doc.querySelector('[data-question-scene]')){findQuestion(a);}else{const answer=q.kind==='support'?1:m.kind==='quiz'?q.answer:q.correct;if(index===0&&q.kind!=='support'){a.click('answer',`[data-index="${m.kind==='quiz'?!answer:answer?0:1}"]`);assert.ok(a.doc.querySelector('.feedback.retry'));a.click('try-again');}a.click('answer',`[data-index="${answer}"]`);}assert.ok(a.doc.querySelector('dialog.praise-cinematic[open] .praise-word'));a.until(()=>!!a.doc.querySelector('dialog[open] .celebration-explanation'));a.until(()=>done()||!a.doc.querySelector('dialog[open]')&&a.doc.querySelector('.q-text')?.textContent!==prompt);}
 }
 else if(m.kind==='jump'){a.click('mini-wait');const media=a.w.__media.song();assert.ok(media);media.currentTime=a.w.SafetySong.notes[0].t/1000;a.click('mini-jump');assert.match(a.doc.querySelector('#rhythm-jumps').textContent,/점프 1회/);assert.equal(a.doc.querySelector('[data-action="mini-rest"]'),null);a.w.__media.endSong();assert.ok(a.doc.querySelector('[data-action="mini-rest"]'));a.click('mini-rest');}
 else if(a.w.SafetyArcade.has(m.kind)){require('./arcade-helpers.cjs').playArcade(a,m.kind);}
 else if(a.w.SafetyPlaceGames.has(m.kind)){
  const P=a.w.SafetyPlaceGames;
  if(m.kind==='maze'){for(const dir of P.mazeRoute(P.create(id,'maze')))a.click('pg-move','[data-value="'+dir+'"]');}
  if(m.kind==='compare'){for(const t of P.compareTargets)a.click('pg-find','[data-value="'+t.id+'"]');}
  if(m.kind==='sort'){for(let i=0;i<4;i++){const card=a.doc.querySelector('[data-pg-drag]'),t=P.tools.find(t=>t.id===card.dataset.value);a.click('pg-select','[data-value="'+t.id+'"]');a.click('pg-drop','[data-value="'+t.bin+'"]');}}
  if(m.kind==='dress'){for(const t of P.gear.filter(t=>t.zone)){a.click('pg-select','[data-value="'+t.id+'"]');a.click('pg-drop','[data-value="'+t.zone+'"]');}}
  if(m.kind==='wash'){a.click('pg-water');a.click('pg-soap');for(let i=0;i<6;i++){a.doc.dispatchEvent(new a.w.KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));a.tick(5050);a.doc.dispatchEvent(new a.w.KeyboardEvent('keyup',{code:'Space',key:' ',bubbles:true}));a.click('pg-next');}a.click('pg-water');a.click('pg-dry');}
  if(m.kind==='signal'){a.click('pg-start');for(let i=0;i<3;i++){a.doc.dispatchEvent(new a.w.KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));a.tick(3024);a.doc.dispatchEvent(new a.w.KeyboardEvent('keyup',{code:'Space',key:' ',bubbles:true}));a.tick(2016);}}
  if(m.kind==='whack'){a.click('pg-start');for(let n=0;n<16&&a.doc.querySelector('[data-place-game="whack"]')&&!a.doc.querySelector('dialog[open]');n++){const b=a.doc.querySelector('.pop-hole.is-up'),alt=b?.querySelector('img')?.alt;if(alt&&/물기|풀숲|젖은|벌/.test(alt))b.click();else a.tick(3220);}}
  if(m.kind==='voice'){a.click('pg-picture');a.click('pg-level','[data-value="0.15"]');a.tick(7000);}
 }
 else if(m.kind==='path'){for(let i=0;i<3;i++)a.click('mini-move',`[data-index="${i}"]`);}
 else if(m.kind==='dodge'){a.click('dodge-start');for(let i=0;i<3;i++){let field=a.doc.querySelector('#survival-field');const round=+field.dataset.round,lane=a.w.SafetyMiniGames.dodgeRounds[round%8][0].lane;while(+field.dataset.lane!==lane){a.click(+field.dataset.lane<lane?'dodge-right':'dodge-left');field=a.doc.querySelector('#survival-field');}a.tick(+field.dataset.duration+32);a.tick(800);}assert.ok(a.doc.querySelector('[data-action="dodge-finish"]'));a.click('dodge-finish');}
 else if(m.kind==='matching'){for(let i=0;i<3;i++){a.click('mini-match-left',`[data-index="${i}"]`);a.click('mini-match-right',`[data-index="${i}"]`);}}
 else if(m.kind==='memory'){const g=a.w.SafetyMiniGames.create(id,'memory');for(const key of new Set(g.cards.map(c=>c.key)))for(const i of g.cards.map((c,i)=>c.key===key?i:-1).filter(i=>i>=0))a.click('mini-flip',`[data-index="${i}"]`);}
 else if(m.kind==='torch'){for(const t of a.w.SafetyMiniGames.targets){a.click('mini-find',`[data-id="${t.id}"]`);feedback(a);}}
 else if(['evac-order','call-order','ride-order'].includes(m.kind)){for(let i=0;i<a.w.SafetyMiniGames.sequences[m.kind].cards.length;i++)a.click('mini-pick',`[data-index="${i}"]`);}
 else throw Error(m.kind);a.until(done);assert.equal(a.errors.length,0,a.errors.join('\n'));
}
function openDoor(a,id){const door=S.chapters[id].door;if(!door)return;for(const s of door.slots)a.click('door-card',`[data-id="${s.card}"]`);a.click('door-open');}
function stage(a,id,{random=()=>0,door=true}={}){a.until(()=>!a.doc.querySelector('.automatic-stage,.rpg-layer'));const selected=S.chooseIncidents([id],C,random);const p=S.plan(id,C,selected);p.missions.forEach((m,i)=>solve(a,id,m,i));if(!door)return;openDoor(a,id);assert.ok(a.doc.querySelector('.stage-unlocked'));const badges=JSON.parse(a.w.localStorage.getItem('safetyMasterBadges'));assert.ok(badges[id]);}
function interlude(a){if(a.doc.querySelector('[data-question-scene]')){findQuestion(a);feedback(a);return;}const quiz=a.doc.querySelector('[data-action="answer"][data-index="true"]');if(quiz){const q=C.places[a.currentModule].quizzes[0];a.click('answer',`[data-index="${q.answer}"]`);}else{a.click('answer','[data-index="1"]');}feedback(a);}
module.exports={findQuestion,feedback,missionNumber,solve,stage,openDoor,interlude};
