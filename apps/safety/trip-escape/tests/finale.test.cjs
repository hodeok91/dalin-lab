/* 장소마다 다른 마지막 활동 검사 */
const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../finale'),S=require('../story');
const {app}=require('./app-helper.cjs'),{stage,finishFinale}=require('./story-player.cjs');
const places={bus:'depart',cinema:'signs',lodging:'knock'};
const at=id=>{const a=app('https://school.test/trip-escape/'+id+'/');stage(a,id,{door:false});return a;};

test('버스·영화관·숙소는 서로 다른 방식으로 끝나고 대피 단계에는 붙이지 않는다',()=>{
 for(const [id,kind] of Object.entries(places)){assert.equal(S.chapters[id].missions.find(m=>m.kind==='finale').item,kind);assert.equal(S.chapters[id].door,undefined);}
 for(const id of ['escape','night','museum'])assert.ok(!S.chapters[id].missions.some(m=>m.kind==='finale'));
});
test('버스는 벨트를 고치고 인원을 모두 세어야 출발할 수 있다',()=>{
 const g=F.create('depart');F.act(g,'check','yes');assert.equal(g.step,0,'벨트를 안 맨 친구가 있으면 준비되지 않음');assert.ok(g.assisted&&g.hint);
 F.act(g,'check','no');assert.equal(g.fixed,true);assert.equal(g.step,0,'고친 모습을 본 뒤 다음으로 감');F.act(g,'next');assert.equal(g.step,1);
 F.act(g,'check','yes');assert.equal(g.step,2);
 const ids=F.people.map(p=>p.id);F.act(g,'count',ids[0]);F.act(g,'count',ids[0]);assert.equal(g.counted.length,1,'같은 사람을 두 번 세지 않음');
 assert.equal(g.complete,false);for(const id of ids)F.act(g,'count',id);assert.equal(g.complete,true);
});
test('영화관은 갈림길마다 초록색 비상구 표지를 따라야 앞으로 간다',()=>{
 const g=F.create('signs');assert.ok(F.junctions.length>=3);const spots=new Set();
 for(const j of F.junctions){assert.equal(j.ways.filter(w=>w==='exit').length,1);spots.add(j.ways.indexOf('exit'));}
 assert.ok(spots.size>1,'비상구 자리가 늘 같지 않음');
 F.act(g,'way',F.junctions[0].ways.find(w=>w!=='exit'));assert.equal(g.step,0);assert.ok(g.hint&&g.assisted);
 for(const _ of F.junctions)F.act(g,'way','exit');assert.equal(g.complete,true);
});
test('숙소는 확인하기 전에는 누구에게도 문을 열지 않는다',()=>{
 for(const v of F.visitors){const g=F.create('knock');g.step=F.visitors.indexOf(v);F.act(g,'open');assert.equal(g.checked,false);assert.equal(g.step,F.visitors.indexOf(v));assert.equal(g.complete,false);assert.match(g.notice,/확인/);}
 const g=F.create('knock');for(const v of F.visitors){F.act(g,'ask');assert.equal(g.checked,true);F.act(g,v.safe?'keep':'open');assert.equal(g.checked,true,'틀리면 다시 고름');F.act(g,v.safe?'open':'keep');}
 assert.equal(g.complete,true);assert.ok(F.visitors.some(v=>v.safe)&&F.visitors.some(v=>!v.safe));assert.equal(F.visitors.at(-1).safe,true);
});
for(const id of Object.keys(places))test(id+' 마지막 활동은 저절로 넘어가지 않고 학생이 직접 끝낸다',()=>{
 const a=at(id);try{const box=()=>a.doc.querySelector('.finale');assert.ok(box());a.tick(60000);assert.ok(box());assert.equal(a.doc.querySelector('[data-action="finale-finish"]'),null);assert.equal(a.doc.querySelector('.stage-unlocked'),null);
  for(const b of box().querySelectorAll('button'))assert.ok(b.textContent.trim()||b.getAttribute('aria-label'),'이름 없는 버튼');
  finishFinale(a,id);a.until(()=>!a.doc.querySelector('.finale'));if(id==='lodging')assert.ok(a.doc.querySelector('.stage-unlocked'));assert.equal(a.errors.length,0,a.errors.join('\n'));}finally{a.close();}
});
test('마지막 활동에서 나갔다 와도 하던 곳부터 이어서 한다',()=>{
 const a=app();a.click('type','[data-id="overnight"]');stage(a,'bus',{door:false});a.click('finale-act','[data-act="check"][data-value="no"]');a.click('finale-act','[data-act="next"]');a.click('teacher');a.click('journey-later');const kept=a.w.localStorage.getItem('safetyMasterJourneyLater');a.close();
 const b=app();try{b.w.localStorage.setItem('safetyMasterJourneyLater',kept);b.click('free');b.click('home');b.click('journey-resume');assert.match(b.doc.querySelector('.finale').textContent,/소화기/);assert.equal(b.errors.length,0);}finally{b.close();}
});
test('설명과 읽기는 지금 할 일을 알려 주고 도움을 받은 것으로 남긴다',()=>{
 for(const kind of Object.values(places)){const g=F.create(kind);assert.match(F.speech(g),/[가-힣]/);const text=F.help(g);assert.ok(text.length>5&&!g.complete&&g.step===0);assert.ok(g.hint&&g.assisted);}
 const g=F.create('knock');F.act(g,'ask');assert.ok(F.speech(g).includes(F.visitors[0].reply),'선생님의 대답도 읽음');assert.match(F.speech(g),/문 열기.*열지 않고 기다리기/);
 const a=at('lodging');try{a.click('hint');assert.ok(a.doc.querySelector('.finale [data-act="ask"].finale-hint'));assert.equal(a.errors.length,0);}finally{a.close();}
});

const C=require('../content'),order=id=>S.plan(id,C,S.chooseIncidents([id],C,()=>0)).missions;
test('마지막 점검과 문은 이야기 순서에 맞고 대피 상황 뒤에 나오지 않는다',()=>{
 assert.deepEqual(order('bus').map(m=>m.item||m.kind),['find','quiz','depart','stand','cross']);
 for(const id of Object.keys(S.chapters)){const m=order(id),last=m.findLastIndex(x=>['finale','door'].includes(x.kind)),first=m.findIndex(x=>['fire','quake'].includes(x.incident));if(last>=0&&first>=0)assert.ok(last<first,id);}
 assert.ok(!order('museum').some(m=>m.kind==='compare'));assert.ok(order('museum').some(m=>m.kind==='door'));
});
for(const id of ['bus','cinema','lodging','museum'])test(id+' 한 장소만 해도 마지막 활동 중 새로고침하면 이어진다',()=>{
 const a=at(id);const kept=a.w.sessionStorage.getItem('safetyMasterJourney');assert.ok(kept,'저장본이 있어야 함');const m=a.doc.querySelector('.story-meter');assert.ok(+m.getAttribute('aria-valuenow')<+m.getAttribute('aria-valuemax'),'할 일이 남으면 막대가 가득 차지 않음');a.close();
 const b=app(undefined,undefined,{safetyMasterJourney:kept});try{b.click('journey-resume');assert.ok(b.doc.querySelector('.finale,.card-door'));assert.equal(b.errors.length,0);}finally{b.close();}
});
test('자유 모드 이야기는 하던 여행의 저장을 덮지 않는다',()=>{
 const a=app();try{a.click('type','[data-id="overnight"]');a.until(()=>!a.doc.querySelector('.automatic-stage,.rpg-layer'));const route=()=>JSON.parse(a.w.sessionStorage.getItem('safetyMasterJourney')).session.route.join();const before=route();a.click('home');a.click('free');a.click('free-mode','[data-id="stages"]');a.click('free-stage','[data-id="bus"]');a.until(()=>!a.doc.querySelector('.automatic-stage,.rpg-layer'));assert.equal(route(),before);}finally{a.close();}
});
const press=(a,sel)=>{const el=a.doc.querySelector(sel);assert.ok(el,sel);el.dispatchEvent(new a.w.MouseEvent('pointerdown',{bubbles:true,cancelable:true,detail:1}));el.dispatchEvent(new a.w.MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));};
test('맞힌 뒤 바로 두 번 눌려도 다음 문제가 오답이 되지 않는다',()=>{
 const a=at('cinema');try{a.tick(1000);press(a,'.finale [data-value="exit"]');press(a,'.finale .finale-way:not([data-value="exit"])');assert.doesNotMatch(a.doc.querySelector('.finale').textContent,/다시 봐요/);a.tick(900);press(a,'.finale .finale-way:not([data-value="exit"])');assert.match(a.doc.querySelector('.finale').textContent,/다시 봐요/);}finally{a.close();}
 const b=at('lodging');try{b.tick(1000);press(b,'.finale [data-act="ask"]');press(b,'.finale [data-act="open"]');assert.doesNotMatch(b.doc.querySelector('.finale').textContent,/다시 봐요/);}finally{b.close();}
});
test('설명 보기는 소리가 꺼져 있어도 글과 도움 표시로 보인다',()=>{
 for(const id of ['bus','cinema','lodging','museum']){const a=at(id);try{a.click('hint');assert.equal(a.doc.querySelectorAll('.finale-hint,.door-hint').length,1,id);assert.ok(a.doc.querySelector('.door-notice').textContent.length>5,id);assert.match(a.doc.querySelector('.finale-hint,.door-hint').textContent,/도움/);}finally{a.close();}}
 const g=F.create('depart');g.step=2;F.act(g,'count','hero');F.help(g);assert.equal((F.render(g,{button:()=>'',image:()=>'',picture:()=>'',esc:x=>x}).match(/finale-hint/g)||[]).length,1);
});
test('비상구 표지에는 화살표가 없고 다른 문에도 그림이 있다',()=>{const a=at('cinema');try{for(const w of a.doc.querySelectorAll('.finale-way'))assert.ok(w.querySelector('svg,.finale-pictogram'),w.textContent);const svg=a.doc.querySelector('.finale-sign.exit svg'),[x,,w]=svg.getAttribute('viewBox').split(' ').map(Number);assert.match(svg.querySelector('image').getAttribute('href'),/cinema-doors-v30\.webp$/,'화살표가 없는 표지 그림');assert.ok(x>=512&&x+w<=1026,'가운데 비상구 문만 보임');}finally{a.close();}});
/* 여행이 사라지거나 막히지 않는지: 재시험에서 나온 경우 */
const key='safetyMasterJourney',calm=a=>a.until(()=>!a.doc.querySelector('.automatic-stage,.rpg-layer')),trip=()=>{const a=app();a.click('type','[data-id="overnight"]');calm(a);return a;};
const freeStage=(a,id)=>{a.click('home');a.click('free');a.click('free-mode','[data-id="stages"]');a.click('free-stage',`[data-id="${id}"]`);calm(a);};
const finishFree=(a,id)=>{stage(a,id);a.until(()=>!!a.doc.querySelector('.metric-grid'));};
const route=a=>JSON.parse(a.w.sessionStorage.getItem(key)).session.route.join();
const homeStage=a=>{a.click('home');a.doc.querySelector('.resume-card button').click();return route(a);};
test('순서가 바뀌기 전의 저장도 이어서 끝까지 할 수 있다',()=>{
 const a=at('museum'),saved=JSON.parse(a.w.sessionStorage.getItem(key));a.close();const s=saved.session,ids=['find','compare','choice-touch','matching','choice-lost','choice-voice','quiz','choice-museum-smoke'];
 const now=S.plan('museum',C,s.incidentChoices).missions;ids[7]=now.at(-1).id;s.missionIndex=7;s.phase='card-door';s.missionRecords=ids.map((id,i)=>({key:s.index+':'+i,module:'museum',mission:id,title:id,clue:id,assisted:false}));
 const b=app(undefined,undefined,{[key]:JSON.stringify(saved)});try{b.click('journey-resume');b.until(()=>!!b.doc.querySelector('.card-door'));const {openDoor}=require('./story-player.cjs');openDoor(b,'museum');b.until(()=>!!b.doc.querySelector('.stage-unlocked'));assert.equal(b.errors.length,0);}finally{b.close();}
});
test('자유 모드에서 다시 하기를 눌러도 하던 여행이 남는다',()=>{const a=trip();try{const before=route(a);freeStage(a,'bus');finishFree(a,'bus');a.click('restart');calm(a);assert.equal(route(a),before);assert.equal(homeStage(a),before);}finally{a.close();}});
test('자유 이야기나 배지 복습 뒤에도 첫 화면은 하던 여행을 연다',()=>{const a=trip();try{const before=a.doc.querySelector('h1').textContent;freeStage(a,'bus');finishFree(a,'bus');freeStage(a,'cinema');a.click('badges');a.click('review-badge','[data-id="bus"]');calm(a);a.click('home');a.doc.querySelector('.resume-card button').click();assert.equal(a.doc.querySelector('h1').textContent,before);assert.equal(a.doc.querySelector('[data-action="review-return"]'),null);}finally{a.close();}});
test('새로고침 뒤 자유 모드를 먼저 해도 하던 여행 단추가 남는다',()=>{const a=trip(),saved=a.w.sessionStorage.getItem(key);a.close();const b=app(undefined,undefined,{[key]:saved});try{freeStage(b,'bus');finishFree(b,'bus');b.click('home');assert.ok(b.doc.querySelector('[data-action="journey-resume"]'));}finally{b.close();}});
test('마지막 활동에서 도움을 받았으면 선생님 결과에 보인다',()=>{const a=at('bus');try{a.click('finale-act','[data-act="check"][data-value="yes"]');finishFinale(a,'bus');const m=order('bus');const {solve}=require('./story-player.cjs');for(const i of [3,4])solve(a,'bus',m[i],i);a.until(()=>!!a.doc.querySelector('.metric-grid'));assert.match(a.doc.querySelector('.reteach').textContent,/출발 전 마지막 점검/);}finally{a.close();}});
