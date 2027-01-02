/* 놀이 배경과 소품이 도형·기호가 아니라 형아맨 화풍 그림인지 확인합니다. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require(process.env.SAFETY_TEST_MODULES||'E:/안전교육/개발도구/node_modules/jsdom');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=['app.css','arcade.css','game-feel.css','place-games.css','brand.css'].map(read).join('\n');
function screen(kind,place,change=()=>{}){const dom=new JSDOM('<main></main>',{runScripts:'outside-only'}),w=dom.window;for(const f of ['place-games.js','arcade.js','arcade-view.js','scene-prep.js','place-gameplay.js'])w.eval(read(f));const g=w.SafetyPlaceGames.create(place,kind);change(g,w);w.document.querySelector('main').innerHTML=w.SafetyPlaceGameplay.view(g);return w.document;}
const has=(doc,file)=>assert.ok(doc.querySelector(`img[src="media/game/${file}"]`),file);
const none=(doc,...list)=>list.forEach(s=>assert.equal(doc.querySelector(s),null,s));
test('새 배경과 소품 그림 파일이 모두 있고 화면에서 쓴다',()=>{const code=css+['arcade-view.js','place-gameplay.js','app.js'].map(read).join('\n');for(const f of ['bg-meadow','bg-craft','bg-sink','bg-locker','bg-boardwalk','pop-crate','wash-soap','wash-towel','cinema-doors','game-items']){const file='media/game/'+f+'-v30.webp';assert.ok(fs.existsSync(path.join(root,file)),file);assert.ok(code.includes(f+'-v30')||code.includes(f.replace(/^wash-(soap|towel)$/,'wash-')),'쓰지 않는 그림 '+f);}});
test('위험 알리기의 상자는 그림이고 도형 풀숲이 없다',()=>{const d=screen('whack','playground');none(d,'.ar-park-tree','.ar-grass-rim','.ar-hole-shadow');assert.equal(d.querySelectorAll('img[src="media/game/pop-crate-v30.webp"]').length,9);});
test('도구 나누기에는 도형 선반과 벨트가 없다',()=>{none(screen('sort','experience'),'.ar-tool-shelf','.ar-belt');});
test('손 씻기의 수도·비누·수건은 그림이다',()=>{const d=screen('wash','farm');none(d,'.ar-wash-stage svg','.ar-wash-window','.ar-drain');has(d,'wash-soap-v30.webp');has(d,'wash-towel-v30.webp');});
test('미로의 별은 글자 기호가 아니라 그림이다',()=>{const d=screen('maze','cinema');assert.ok(d.querySelector('.maze-star .game-item.star'));assert.doesNotMatch(d.querySelector('.cinema-maze-theatre').textContent,/★/);});
test('궁궐 계단과 함께 오르는 사람은 그림이고 체력·동전·층수 표시가 없다',()=>{const d=screen('path','heritage');has(d,'palace-stairs-v31.webp');none(d,'.ar-stair-field svg','.ar-energy','.ar-coins','.ar-floor-medal','.ar-hud');for(const f of ['palace-stairs-v31','climb-together-v31'])assert.ok(fs.existsSync(path.join(root,'media/game/'+f+'.webp')),f);assert.match(css,/climb-together-v31/);});
test('영화관 문은 표지까지 온전한 그림 한 장에서 보여 준다',()=>{const line=read('app.js').match(/const signPictures=.*/)[0];for(const k of ['toilet','exit','screen'])assert.match(line,new RegExp(k+':\\{file:doors'));assert.doesNotMatch(read('finale.js')+css,/finale-door\b/);});
