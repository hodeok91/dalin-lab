/* 누를 그림과 글이 작은 화면에서도 보이고 눌리는지 확인합니다. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {app,root}=require('./app-helper.cjs'),{solve}=require('./story-player.cjs');
const C=require('../content'),S=require('../story');
const css=f=>fs.readFileSync(path.join(root,f),'utf8'),brand=css('brand.css');
const at=id=>app('https://school.test/trip-escape/'+id+'/');
const ready=a=>a.until(()=>!a.doc.querySelector('.automatic-stage,.freeze-screen,.rpg-layer'));
/* 원하는 미션 앞까지만 진행합니다. */
function upTo(a,id,kind){ready(a);for(const[i,m]of S.plan(id,C,S.chooseIncidents([id],C,()=>0)).missions.entries()){if(m.kind===kind){ready(a);return;}solve(a,id,m,i);}throw Error('미션 없음 '+kind);}
const missAt=(a,field)=>{field.getBoundingClientRect=()=>({left:0,top:0,width:1200,height:800});field.querySelector('img').dispatchEvent(new a.w.MouseEvent('click',{bubbles:true,clientX:600,clientY:30}));};

test('떠 있는 배지 단추는 어디서도 화면을 가리지 않고 첫 화면의 보통 단추로 배지를 본다',()=>{
 const a=app();try{const float=a.doc.querySelector('.badge-companion');assert.equal(a.w.getComputedStyle(float).display,'none');
  const entry=a.doc.querySelector('.free-mode-entry [data-action="badges"]');assert.ok(entry,'첫 화면 배지 단추');assert.notEqual(a.w.getComputedStyle(entry).position,'fixed');assert.match(entry.textContent,/모은 배지 0개/);
  entry.click();assert.match(a.doc.querySelector('dialog[open]').textContent,/모은 배지 0개/);}finally{a.close();}
 const b=at('bus');try{ready(b);assert.ok(b.doc.body.classList.contains('story-playing'));assert.equal(b.w.getComputedStyle(b.doc.querySelector('.badge-companion')).display,'none');}finally{b.close();}
});
test('찾기에서 빈 곳을 눌러도 점수를 빼는 표시나 말이 나오지 않는다',()=>{
 const a=at('museum');try{upTo(a,'museum','find');assert.doesNotMatch(a.doc.querySelector('.finding-score').textContent,/[−-]\s*10/);missAt(a,a.doc.querySelector('#find-scene'));
  assert.equal(a.doc.querySelector('.score-pop'),null);for(const s of ['#main','#status'])assert.doesNotMatch(a.doc.querySelector(s).textContent,/[−-]\s*10|아니에요/);
  assert.match(a.doc.querySelector('.find-status').textContent,/다른 곳도 살펴봐요/);assert.match(a.doc.querySelector('#status').textContent,/다른 곳도 살펴봐요/);}finally{a.close();}
});
test('선택 문제와 확인 퀴즈에는 연속 정답 표시가 없다',()=>{
 for(const kind of ['choice','quiz']){const a=at('bus');try{upTo(a,'bus',kind);assert.ok(a.doc.querySelector('.q-text'));assert.equal(a.doc.querySelector('.quiz-combo-strip'),null);assert.doesNotMatch(a.doc.querySelector('#main').textContent,/연속 정답|3연속/);}finally{a.close();}}
});
test('선택 문제 그림은 그림 비율대로 높이가 정해진다',()=>{
 /* image()가 넣는 height 속성을 이기는 규칙이 있어야 빈 띠가 생기지 않습니다. */
 const rule=brand.match(/\.question-layout \.question-visual \.question-image\{[^}]*\}/)?.[0]||'';assert.match(rule,/[;{]height:auto/);assert.match(rule,/aspect-ratio:auto/);
 const a=at('bus');try{upTo(a,'bus','choice');assert.ok(a.doc.querySelector('.question-layout .question-visual .question-image'));}finally{a.close();}
});
test('확인 퀴즈는 같은 설명을 두 번 쓰지 않는다',()=>{
 const a=at('bus');try{upTo(a,'bus','quiz');const top=a.doc.querySelector('.question-find .find-game-top').textContent;for(const b of a.doc.querySelectorAll('.question-find .find-hot .sr-only'))assert.equal(top.split(b.textContent).length-1,1,b.textContent);}finally{a.close();}
});
test('찾는 그림의 너비는 화면 높이에 맞춰 줄어든다',()=>{
 const rule=brand.match(/#find-scene,\.question-find-scene,\.torch-field\{[^}]*\}/)?.[0]||'';assert.match(rule,/max-width:min\(100%,max\(\d+px,calc\(\(100svh - /);
 const a=at('escape');try{upTo(a,'escape','torch');assert.ok(a.doc.querySelector('.torch-game #torch-field'));}finally{a.close();}
});
test('꼭 읽는 글은 휴대전화에서도 작지 않다',()=>{
 const size=(sel)=>[...brand.matchAll(new RegExp('(?:^|[{}])'+sel.replace(/[.>]/g,'\\$&')+'\\{[^}]*?font-size:(\\d+)px','gm'))].map(m=>+m[1]);
 for(const[sel,min]of [['.topbar nav button',12],['.helpbar button',14],['.finding-score>small',14],['.story-stage-head .eyebrow',14]]){const all=size(sel);assert.ok(all.length,sel);assert.ok(Math.min(...all)>=min,sel+' '+all);}
});
test('작은 정답 칸은 누르는 범위만 48px로 넓고 다른 칸의 보이는 자리를 빼앗지 않는다',()=>{
 const rule=brand.match(/\.find-hot::before,\.prep-hot::before\{[^}]*\}/)?.[0]||'';assert.match(rule,/width:max\(100%,48px\)/);assert.match(rule,/height:max\(100%,48px\)/);
 assert.match(rule,/z-index:-1/,'넓힌 범위는 모든 정답 칸보다 아래');assert.match(brand,/\.find-scene \.find-hot,\.prep-scene \.prep-hot\{z-index:auto/);
});
