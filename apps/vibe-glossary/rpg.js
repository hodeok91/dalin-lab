/* 형아맨 RPG — 달인마을 지도 · 상태창 · 메뉴 · 대화창
   game.js 다음, app.js 앞에 불러와요. tools.html처럼 game.js가 없는 페이지에서도 혼자 동작해요. */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem('hgm:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('hgm:' + k, JSON.stringify(v)); } catch {} } };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const A = 'assets/rpg/';
const HOME = () => (document.getElementById('main') ? '' : 'index.html');
const { icon } = window.LabArt;
const ILLUSTRATIONS = A + 'illustrations/';

/* ---------- 등장인물 (대화 초상화 시트: 4칸 × 2줄) ---------- */
const WHO = {
  hyungaman: { name: '형아맨', sub: '바이브 코치', sheet: A + 'portrait-hyungaman.webp',
    pose: { idle: [0, 0], talk: [1, 0], cheer: [2, 0], point: [3, 0], think: [0, 1], surprised: [1, 1], clap: [2, 1], thumbs: [3, 1] } },
  director: { name: '달인 연구소장', sub: '퀘스트 의뢰인', sheet: A + 'portrait-director.webp',
    pose: { idle: [0, 0], talk: [1, 0], explain: [2, 0], glasses: [3, 0], clipboard: [0, 1], nod: [1, 1], surprised: [2, 1], scroll: [3, 1] } },
};
// 예전 표정 이름 → 새 표정
const ALIAS = {
  hyungaman: { talk_open: 'idle', point_right: 'point', thinking: 'think', clap: 'clap', encourage: 'thumbs' },
  director: { talk_open: 'idle', point_right: 'explain', thinking: 'clipboard', clap: 'nod', encourage: 'glasses', point: 'explain', think: 'clipboard', clap2: 'nod', cheer: 'nod', thumbs: 'glasses' },
};
const poseOf = (who, p) => { const W = WHO[who]; const k = W.pose[p] ? p : (ALIAS[who][p] || 'idle'); return W.pose[k] || W.pose.idle; };

/* ---------- 장소 ---------- */
const BLD = [
  { id: 'board', icon: 'desk', name: '과제 접수 데스크', sub: '챕터별 퀘스트 고르기', href: '#/quests' },
  { id: 'shop', icon: 'kit', name: '장비실', sub: '도구·프롬프트 찾기', href: 'tools.html' },
  { id: 'tower', icon: 'chart', name: '역량 진단실', sub: '내 출발점 확인하기', href: '#/diag', who: 'director' },
  { id: 'library', icon: 'archive', name: '데이터 아카이브', sub: '용어 풀이와 코드 체험', href: '#/dict' },
  { id: 'lab', icon: 'flask', name: '본관 실험동', sub: '연습장과 활용 실습', href: '#/lab', who: 'director' },
  { id: 'inn', icon: 'trophy', name: '라운지 · 성과 벽', sub: '진행 기록·합격증', href: '#/me' },
];
const LOC = {
  village: { title: '달인마을 지도', who: 'hyungaman' },
  ...Object.fromEntries(BLD.map(b => [b.id, { title: b.name, who: b.who || 'hyungaman' }])),
};
const ROUTE_LOC = { '': 'village', classes: 'lab', learn: 'lab', quests: 'board', track: 'board', q: 'board', anti: 'board', dict: 'library', t: 'library', diag: 'tower', play: 'lab', prompt: 'lab', coach: 'lab', lab: 'lab', class: 'lab', me: 'inn' };

const ROOMS = Object.fromEntries([
  ...BLD,
  { id: 'lobby', icon: 'building', name: '로비', sub: 'CH.0 교실 튜토리얼', href: '#/track/tutorial' },
  { id: 'seminar', icon: 'person', name: '세미나실', sub: '연수별 자료 모아 보기', href: '#/classes' },
  { id: 'canvas', icon: 'flask', name: '실험실 A', sub: 'CH.3 제미나이 캔버스', href: '#/track/canvas' },
  { id: 'studio', icon: 'chip', name: '실험실 B', sub: 'CH.4 구글 AI 스튜디오', href: '#/track/aistudio' },
  { id: 'agent', icon: 'code', name: '에이전트 랩', sub: 'CH.5 안티그래비티', href: '#/track/antigravity' },
  { id: 'server', icon: 'shield', name: '보안 서버실', sub: 'CH.6 보안 점검', href: '#/track/security' },
  { id: 'gate', icon: 'launch', name: '배포 관문', sub: '출시 전 체크리스트', href: '#/q/x12' },
].map(b => [b.id, b]));

const FLOORS = [
  { id: 'floor1', level: '1F', name: '안내와 준비', rooms: ['lobby', 'board', 'shop', 'seminar'] },
  { id: 'floor2', level: '2F', name: '앱 제작', rooms: ['canvas', 'studio', 'agent', 'lab'] },
  { id: 'basement', level: 'B1', name: '보안과 진단', rooms: ['server', 'library', 'tower'] },
  { id: 'roof', level: '옥상', name: '배포와 성과', rooms: ['gate', 'inn'] },
];

let curLoc = 'village', curWho = 'hyungaman';

/* ---------- 뼈대: 배경 · 상태창 · 메뉴 · 대화창 ---------- */
function mount() {
  if ($('#rpgDlg')) return;
  document.documentElement.classList.add('rpg');
  const framed = document.documentElement.classList.contains('framed');
  document.body.insertAdjacentHTML('beforeend', `
  <a class="rpg-hud" id="rpgHud" href="${HOME()}#/me"></a>
  <nav class="rpg-menu" aria-label="게임 메뉴">
    <a href="${HOME()}#/" data-m="village" aria-label="달인마을 지도">${icon('map')}지도</a>
    <a href="tools.html" data-m="shop">${icon('kit')}장비실</a>
    <a href="${HOME()}#/dict" data-m="library" aria-label="데이터 아카이브">${icon('archive')}아카이브</a>
    <a href="${HOME()}#/me" data-m="inn" aria-label="라운지 · 성과 벽">${icon('trophy')}성과 벽</a>
    <button type="button" id="rpgSet" aria-expanded="false" aria-controls="rpgSetBox">${icon('gear')}설정</button>
  </nav>
  <div class="rpg-set" id="rpgSetBox" hidden>
    <p class="rpg-set-t">설정</p>
    <div id="rpgSetTools"></div>
    ${framed ? '' : `<a class="rpg-set-lab" href="../../" target="_top">${icon('building')} 달인 연구소로 돌아가기</a>`}
  </div>
  <section class="rpg-dlg" id="rpgDlg" aria-label="대화창" hidden>
    <div class="rpg-por" id="rpgPor" aria-hidden="true"></div>
    <div class="rpg-box">
      <p class="rpg-name"><b id="rpgName"></b> <small id="rpgSub"></small></p>
      <p class="rpg-text" id="rpgText" aria-hidden="true"></p>
      <p class="sr-only" id="rpgLive" aria-live="polite"></p>
      <div class="rpg-ctrl">
        <span class="rpg-cnt" id="rpgCnt" aria-hidden="true"></span>
        <button type="button" class="rpg-all" id="rpgAll"><span class="nw-h">대화 </span>모두 보기</button>
        <button type="button" class="rpg-all rpg-skip" id="rpgSkip">건너뛰기<span class="nw-h"> ⏭</span></button>
        <button type="button" class="rpg-fold" id="rpgFold" aria-expanded="true">접기 ▼</button>
        <button type="button" class="rpg-next" id="rpgNext">다음 ▶</button>
      </div>
    </div>
  </section>`);
  // 기존 글자 크기·다크 모드·효과음·읽어 주기 버튼을 설정 창으로 옮겨요 (눌렀을 때 동작은 그대로)
  const tools = $('.top .tools'); if (tools) $('#rpgSetTools').appendChild(tools);
  iconize($('#rpgSetBox'));
  const set = $('#rpgSet'), box = $('#rpgSetBox');
  set.onclick = () => { const o = box.hidden; box.hidden = !o; set.setAttribute('aria-expanded', String(o)); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; set.setAttribute('aria-expanded', 'false'); set.focus(); } });
  document.addEventListener('click', (e) => { if (!box.hidden && !e.target.closest('#rpgSetBox, #rpgSet')) { box.hidden = true; set.setAttribute('aria-expanded', 'false'); } });
  $('#rpgFold').onclick = () => fold(!$('#rpgDlg').classList.contains('folded'));
  hud(store.get('hud', null));
}

function hud(x) {
  const h = $('#rpgHud'); if (!h) return;
  if (x) store.set('hud', { lv: x.lv, title: x.title, pct: x.pct, into: x.into, need: x.need });
  const v = x || { lv: 1, title: '견습 모험가', pct: 0, into: 0, need: 400 };
  h.innerHTML = `<span class="rpg-face" aria-hidden="true"></span><span class="rpg-hud-t"><b>Lv.${v.lv}</b> ${esc(v.title)}<span class="rpg-xp" aria-hidden="true"><i style="width:${v.pct}%"></i></span><small>EXP ${v.into} / ${v.need}</small></span><span class="sr-only">. 라운지 · 성과 벽 열기</span>`;
}

function place(loc) {
  curLoc = LOC[loc] ? loc : 'village';
  document.documentElement.dataset.loc = curLoc;
  $$('.rpg-menu [data-m]').forEach(a => a.dataset.m === curLoc ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}

/* ---------- 하단 대화창 ---------- */
let timer = 0, flap = 0;
function draw(who, p, talking) {
  const W = WHO[who], [c, r] = poseOf(who, p), por = $('#rpgPor');
  por.style.backgroundImage = `url(${W.sheet})`;
  por.style.backgroundPosition = `${c * 100 / 3}% ${r * 100}%`;
  clearInterval(flap);
  if (talking && !still()) {
    let on = false; const [tc, tr] = W.pose.talk;
    flap = setInterval(() => { on = !on; por.style.backgroundPosition = on ? `${tc * 100 / 3}% ${tr * 100}%` : `${c * 100 / 3}% ${r * 100}%`; }, 170);
  }
}
function fold(f) {
  const d = $('#rpgDlg'); d.classList.toggle('folded', f);
  $('#rpgFold').innerHTML = f ? '<span class="nw-h">대화 </span>펼치기 ▲' : '접기 ▼';
  $('#rpgFold').setAttribute('aria-expanded', String(!f));
  document.documentElement.classList.toggle('dlg-folded', f);
}
/* lines: [{ t, pose, who }] — HGM.talk와 같은 모양으로 돌려줘요 */

/* ---------- 어려운 말 → 쉬운 말 팝업 ---------- */
const TALIAS = {
  '바이브코딩': 'vibe', '프롬프트 인젝션': 'injection', '프롬프트': 'prompt', '할루시네이션': 'hallucination', '컨텍스트 윈도우': 'context-window',
  'API 키': 'api-key', '비밀 키': 'api-key', 'API': 'api', '환경변수': 'secret', '시크릿': 'secret', 'service_role': 'secret', '.env': 'secret',
  'JSON': 'json', '앱스 스크립트': 'apps-script', 'Apps Script': 'apps-script', '콘솔': 'console', '배포': 'deploy', '브라우저 저장': 'localstorage',
  'localStorage': 'localstorage', '접근성': 'a11y', '코딩 에이전트': 'agent', '에이전트': 'agent', '터미널': 'terminal', '깃허브': 'github',
  '커밋': 'git', 'git': 'git', '회귀 오류': 'regression', 'MCP': 'mcp', '서브에이전트': 'subagent', '스킬': 'skill', '플러그인': 'plugin', 'CLI': 'cli',
  '커넥터': 'connector', '접근 제어': 'auth', '인증': 'auth', '권한': 'auth', '보안 규칙': 'security-rules', '기획서': 'prd', 'PRD': 'prd',
  '레드팀': 'red-team', '출시 전 체크리스트': 'release-check', 'OWASP': 'owasp', 'RLS': 'rls', '해시': 'hash', 'bcrypt': 'hash', '평문': 'hash',
  '초상권': 'portrait', 'EXIF': 'exif', '위치정보': 'exif', '가명': 'pseudonym', '개인정보': 'privacy', '수파베이스': 'db-rules', '파이어베이스': 'db-rules',
  'Supabase': 'db-rules', 'Firebase': 'db-rules', '반응형': 'responsive', '미리보기': 'preview', 'HTML': 'html', 'CSS': 'css', '자바스크립트': 'js',
  'DOM': 'o-js-09', '하드코딩': 'o-js-14', '서버리스': 'o-backend-09', '백엔드': 'o-backend-02', '프론트엔드': 'o-backend-02', '서버': 'o-backend-03',
  '데이터베이스': 'o-db-02', '입력값': 'o-secset-09', 'XSS': 'o-secset-10', '.gitignore': 'o-git-14', '샌드박스': 'o-sec-02', 'npm': 'o-devenv-07',
  'Node.js': 'o-devenv-06', '디버깅': 'o-devenv-09', '브랜치': 'o-git-03', 'RAG': 'o-aiorig-07', '멀티모달': 'o-aiorig-06', '로컬호스트': 'o-backend-06',
  '/plan': 'plan', 'AI 스튜디오': 'aistudio', '구글 시트': 'sheet-db', '공유 링크': 'share-link', '명도 대비': 'contrast', '스프라이트 시트': 'sprite-sheet',
  '스프라이트': 'sprite', '픽셀아트': 'pixel-art', '게임 엔진': 'game-engine', '오픈소스': 'oss-license', '라이선스': 'oss-license', '음성 합성': 'tts', 'TTS': 'tts',
};
const allTerms = () => (window.TERMS || []).concat(window.TERMS_MORE || []);
let TMAP = null, TRE = null;
function termIndex() {
  if (TMAP) return !!TRE;
  const T = allTerms(); TMAP = Object.fromEntries(T.map(t => [t.id, t]));
  const keys = Object.keys(TALIAS).filter(k => TMAP[TALIAS[k]]).sort((a, b) => b.length - a.length);
  if (keys.length) TRE = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|'), 'g');
  return !!TRE;
}
const NO_LINK = 'a, button, h1, h2, h3, pre, code, kbd, textarea, input, select, option, label, summary, .copybox, .prompt, .chip, .tag, .ic, .mini-por, .rpg-box, .rpg-hud, .rpg-menu, .win-bar, .stage, .bld-n, .w-name, .w-no, .cl-toc, .sh-list, .sh-tabs, nav, .lab-map, [contenteditable], dialog';
function linkTerms(root) {
  if (!root || !termIndex()) return;
  const seen = new Set([...root.querySelectorAll('a.tlink')].map(a => a.dataset.term));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const p = n.parentElement; if (!p || p.closest(NO_LINK)) return NodeFilter.FILTER_REJECT;
    TRE.lastIndex = 0; return TRE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const v = n.nodeValue; let out = '', last = 0, hit = false; TRE.lastIndex = 0; let m;
    while ((m = TRE.exec(v))) {
      const id = TALIAS[m[0]], pre = v[m.index - 1] || '', post = v[m.index + m[0].length] || '';
      if (seen.has(id) || /[A-Za-z0-9_]/.test(m[0][0]) && /[A-Za-z0-9_]/.test(pre) || /[A-Za-z0-9_]$/.test(m[0]) && /[A-Za-z0-9_]/.test(post)) continue;
      seen.add(id); hit = true;
      out += esc(v.slice(last, m.index)) + `<a class="tlink" href="${TLINK(id)}" data-term="${id}">${esc(m[0])}</a>`; last = m.index + m[0].length;
    }
    if (!hit) continue;
    const span = document.createElement('span'); span.innerHTML = out + esc(v.slice(last)); n.replaceWith(...span.childNodes);
  }
}
const TLINK = (id) => (document.getElementById('main') ? '#/t/' : 'index.html#/t/') + id;
function termPop(id) {
  termIndex(); const t = TMAP[(window.TERM_ALIAS || {})[id] || id]; if (!t) return false;
  let d = document.getElementById('tpop');
  if (!d) { d = document.createElement('dialog'); d.id = 'tpop'; d.className = 'tpop'; d.setAttribute('aria-labelledby', 'tpopH'); document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  id = t.id;
  const lv = (window.LEVELS || {})[t.level];
  d.innerHTML = `<div class="tpop-in"><p class="tpop-k">📖 쉬운 말 풀이${lv ? ` · ${lv[1]}` : ''}</p><h2 id="tpopH">${esc(t.ko)}</h2>${t.en ? `<p class="tpop-en">${esc(t.en)}</p>` : ''}
    <p class="tpop-easy">${esc(t.easy || '')}</p>${t.like ? `<p class="tpop-like">💡 ${esc(t.like)}</p>` : ''}
    ${t.say ? `<div class="tpop-say"><b>AI에게 이렇게 말해요</b><p>${esc(t.say)}</p><button type="button" class="btn ghost sm" id="tpopCopy">📋 복사하기</button></div>` : ''}
    <div class="tpop-row"><a class="btn sm" href="${TLINK(id)}" id="tpopMore">자세히 보기 →</a><button type="button" class="btn ghost sm" id="tpopX">닫기</button></div></div>`;
  d.querySelector('#tpopX').onclick = () => d.close();
  d.querySelector('#tpopMore').onclick = (e) => { d.close(); if (document.getElementById('main')) { e.preventDefault(); location.hash = '#/t/' + id; } };
  const c = d.querySelector('#tpopCopy'); if (c) c.onclick = () => { navigator.clipboard?.writeText(t.say).then(() => { c.textContent = '✅ 복사했어요'; }, () => {}); };
  iconize(d);
  d.showModal(); d.querySelector('#tpopX').focus();
  return true;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#/t/"]'); if (!a || a.id === 'tpopMore' || a.id === 'dlgMore' || a.closest('dialog') || a.classList.contains('term-card') || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = decodeURIComponent((a.getAttribute('href').split('#/t/')[1] || '').split(/[?#]/)[0]);
  if (id && (window.termDialog ? window.termDialog(id) : termPop(id))) e.preventDefault();
});
/* Enter로도 대화를 넘겨요 (입력칸·다른 버튼에 있을 때는 그대로) */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const d = document.getElementById('rpgDlg'), next = document.getElementById('rpgNext');
  if (!d || d.hidden || !next || document.documentElement.classList.contains('dlg-folded') || document.documentElement.classList.contains('dlg-off')) return;
  if (document.querySelector('dialog[open]')) return;
  const t = e.target instanceof Element ? e.target : document.body;
  if (t !== document.body && t !== next && (t.closest('input, textarea, select, [contenteditable], summary') || (t.closest('a, button') && !t.closest('.rpg-box')))) return;
  if (t === next) return;
  e.preventDefault(); next.click();
});
/* 한 번 펼쳐 본 경로는 새로고침하거나 다시 들어와도 접힌 상태로 시작해요. */
const talkKey = () => (/tools\.html$/i.test(location.pathname) ? 'page:shop' : (location.hash || '#/').split('?')[0]);
const savedTalks = store.get('talked', []);
const talked = new Set(Array.isArray(savedTalks) ? savedTalks : []);
function talkOnce(root, lines, opt = {}) {
  const key = talkKey(), folded = talked.has(key);
  talked.add(key);
  store.set('talked', [...talked]);
  return talk(root, lines, { ...opt, folded });
}
function talk(root, lines, opt = {}) {
  mount();
  if (root) root.innerHTML = '';
  const d = $('#rpgDlg'), txt = $('#rpgText'), next = $('#rpgNext'), cnt = $('#rpgCnt'), live = $('#rpgLive'), all = $('#rpgAll');
  clearInterval(timer);
  d.hidden = false; fold(!!opt.folded);
  let i = 0, typing = false;
  const whoOf = (L) => L.who || opt.who || curWho;
  const done = () => { clearInterval(timer); typing = false; txt.textContent = lines[i].t; draw(whoOf(lines[i]), lines[i].pose, false); };
  const show = () => {
    const L = lines[i], w = whoOf(L), W = WHO[w];
    $('#rpgName').textContent = W.name; $('#rpgSub').textContent = W.sub;
    d.dataset.who = w;
    cnt.textContent = lines.length > 1 ? `${i + 1} / ${lines.length}` : '';
    next.textContent = i === lines.length - 1 ? (opt.endLabel || '알겠어요 ✔') : '다음 ▶';
    live.textContent = d.classList.contains('folded') ? '' : `${W.name}: ${L.t}`;
    if (still() || opt.instant || d.classList.contains('folded')) { txt.textContent = L.t; draw(w, L.pose, false); return; }
    let n = 0; typing = true; txt.textContent = ''; draw(w, L.pose, true);
    clearInterval(timer);
    timer = setInterval(() => { n += 2; txt.textContent = L.t.slice(0, n); if (n >= L.t.length) done(); }, 28);
  };
  // 마지막 줄: 다음 할 일이 있으면 하고, 없으면 대화창을 접어요 (버튼이 반응 없는 일 없게)
  const end = () => { if (opt.onEnd) opt.onEnd(); else fold(true); };
  next.onclick = () => {
    if (typing) return done();
    window.HGM?.sfx?.('button');
    if (i < lines.length - 1) { i++; show(); return; }
    end();
  };
  $('.rpg-box').onclick = (e) => { if (!e.target.closest('button, a')) next.click(); };
  all.hidden = lines.length < 2;
  const skip = $('#rpgSkip');
  if (skip) { skip.hidden = lines.length < 2; skip.onclick = () => { clearInterval(timer); typing = false; skip.hidden = true; fold(true); if (opt.onSkip) opt.onSkip(); }; }
  all.onclick = () => {
    clearInterval(timer); typing = false; i = lines.length - 1;
    txt.innerHTML = `<span class="rpg-list">${lines.map(l => esc(l.t)).join('<br>')}</span>`;
    draw(whoOf(lines[i]), lines[i].pose, false); cnt.textContent = ''; all.hidden = true;
    next.textContent = opt.endLabel || '알겠어요 ✔';
  };
  show();
  return {
    pose: (p) => draw(whoOf(lines[i]), p, false),
    say: (t, p) => { lines = [{ t, pose: p, who: whoOf(lines[i]) }]; i = 0; all.hidden = true; show(); },
  };
}

/* 화면 데이터에 있는 그림문자를 공통 SVG로 바꿔요. */
const ICON = {
  '🗺️': 'map', '🗺': 'map', '📖': 'archive', '🎒': 'kit', '⚙️': 'gear', '🔒': 'key', '⭐': 'star',
  '🎨': 'flask', '🛠️': 'kit', '🛠': 'kit', '🤖': 'chip', '⚡': 'bolt', '📊': 'chart', '🧠': 'chip',
  '🟢': 'check', '🟡': 'chart', '🔴': 'bolt', '🪄': 'prompt', '🧪': 'flask', '📜': 'desk', '🧩': 'chip',
  '🎓': 'trophy', '🏅': 'trophy', '🏆': 'trophy', '👑': 'trophy', '💬': 'prompt', '🧱': 'building', '🎛️': 'gear',
  '✨': 'spark', '🧰': 'kit', '🚀': 'launch', '🛡️': 'shield', '🛸': 'launch', '🧸': 'person',
  '🎬': 'film', '🎮': 'game', '📱': 'phone', '📄': 'desk', '📚': 'archive', '🆕': 'spark', '✅': 'check',
  '📥': 'down', '📋': 'desk', '👣': 'map', '▶️': 'play', '⚠️': 'warning', '⚠': 'warning', '🔗': 'chain',
  '🔍': 'search', '🔎': 'search', '💡': 'bulb', '💻': 'code', '🌐': 'globe', '🏠': 'building',
  '🗼': 'building', '🏪': 'kit', '🏫': 'building', '🧭': 'chart', '🏁': 'flag', '📣': 'prompt', '🎁': 'kit',
  '🎉': 'spark', '🃏': 'archive', '📌': 'pin', '🗂️': 'archive', '⏱️': 'clock', '🌈': 'spark', '🔬': 'flask',
  '🔑': 'key', '🐞': 'search', '🪟': 'code', '📝': 'desk', '🙋': 'person', '🔤': 'archive', '✏️': 'prompt',
  '💾': 'archive', '🖨️': 'desk', '⬜': 'desk', '🎯': 'flag', '🌙': 'spark', '🔇': 'prompt', '🔊': 'prompt', '🗣️': 'prompt',
};
const ICON_RE = new RegExp(Object.keys(ICON).sort((a, b) => b.length - a.length).join('|'), 'gu');
// 예전 형아맨 그림(npc/still, hyungaman*.png)을 새 대화 시트의 칸으로 바꿔요
function repaint(root) {
  if (!root) return;
  root.querySelectorAll('img[src*="npc/"], img[src*="hyungaman"]').forEach(img => {
    const face = /face/.test(img.src), r = img.getBoundingClientRect();
    const w = img.getAttribute('width') || Math.round(r.width) || 84, h = img.getAttribute('height') || Math.round(r.height) || w;
    const sp = document.createElement('span'); sp.className = 'mini-por' + (face ? ' face' : '');
    if (!face) { const nm = (img.src.match(/npc\/([\w-]+)\./) || [])[1] || (/hyungaman\.png/.test(img.src) ? 'cheer' : 'idle'); const [c, r] = poseOf('hyungaman', nm === 'still' ? 'idle' : nm); sp.style.backgroundPosition = `${c * 100 / 3}% ${r * 100}%`; }
    sp.style.width = w + 'px'; sp.style.height = (face ? w : h) + 'px';
    sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', img.alt || '형아맨');
    if (!img.alt) sp.setAttribute('aria-hidden', 'true');
    img.replaceWith(sp);
  });
}
function iconize(root) {
  if (!root) return;
  repaint(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const p = n.parentElement; if (!p || p.closest('pre, code, textarea, script, style, svg, .ic, [contenteditable], .rpg-text, option')) return NodeFilter.FILTER_REJECT;
    ICON_RE.lastIndex = 0; return ICON_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(n => {
    const span = document.createElement('span');
    span.innerHTML = n.nodeValue.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(ICON_RE, (m) => icon(ICON[m]));
    n.replaceWith(...span.childNodes);
  });
}

const quickLinks = () => `<nav class="lab-quick" aria-label="실습 바로가기">
  <a href="#/prompt">${icon('prompt')} 프롬프트 공식</a>
  <a href="#/play?k=html">${icon('code')} 코드 놀이터</a>
</nav>`;

const doorSign = (b, pct) => `<span class="lab-door">${icon(b.icon)}
  <span class="lab-door-text"><b>${b.name}</b><small>${b.sub}</small></span>
  <span class="lab-progress" role="img" aria-label="진행률 ${pct}%"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="lab-meter" cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="${pct} 100"/></svg><span aria-hidden="true">${pct}%</span></span>
</span>`;

const questMarker = (next) => next ? `<a class="lab-next" href="${next.href}" aria-label="다음 추천 퀘스트 · ${esc(next.title)}"><b aria-hidden="true">!</b> 다음 추천</a>` : '';

/* 달인마을 지도. 좁은 화면에서는 같은 시설들을 두 열로 배치해요. */
function village(main, lines, endLabel, progress, recommended) {
  const next = recommended && (BLD.some(b => b.id === recommended.room) ? recommended.room : 'lab');
  main.innerHTML = `<div class="lab-map" id="rpgMap">
    <header class="lab-header">
      <div class="lab-title">${icon('map')}<div><h1>달인마을</h1><p>형아맨의 바이브코딩 교실</p></div></div>
      ${quickLinks()}
    </header>
    <div class="village-scene">
      <picture class="village-art">
        <source media="(max-width: 700px)" srcset="${ILLUSTRATIONS}village-mobile.webp">
        <img src="${ILLUSTRATIONS}village-desktop.webp" alt="" fetchpriority="high">
      </picture>
      <ul class="village-lots">
        ${['board', 'lab', 'shop', 'tower', 'library', 'inn'].map(id => {
          const b = ROOMS[id];
          return `<li class="village-lot lot-${id}">
            <a class="village-link" href="${b.href}" data-room="${id}">${doorSign(b, progress[id])}</a>
            ${next === id ? questMarker(recommended) : ''}
          </li>`;
        }).join('')}
      </ul>
      <span class="town-walker" aria-hidden="true"></span>
    </div>
  </div>`;
  return talkOnce(null, lines, { endLabel, who: 'hyungaman' });
}

function researchMap(progress, recommended) {
  return `<section class="lab-interior" aria-label="본관 층별 안내">
    <nav class="lab-elevator" aria-label="연구소 층 이동">
      ${FLOORS.map(f => `<button type="button" data-floor="${f.id}"><b>${f.level}</b> ${f.name}</button>`).join('')}
    </nav>
    <div class="lab-building">
      ${FLOORS.map(f => `<section class="lab-floor lab-${f.id}" aria-labelledby="${f.id}">
        <h2 id="${f.id}" tabindex="-1"><b>${f.level}</b><span>${f.name}</span></h2>
        <div class="lab-floor-body">
          <img class="floor-art" src="${ILLUSTRATIONS}${f.id}.webp" alt="" loading="lazy">
          <ul class="lab-rooms">${f.rooms.map(id => {
            const b = id === 'lab'
              ? { ...ROOMS[id], name: '공용 실험대', sub: '코드 놀이터 열기', href: '#/play?k=html' }
              : ROOMS[id];
            return `<li class="lab-cell"><a class="lab-room" href="${b.href}" data-room="${id}">${doorSign(b, progress[id])}</a>
              ${id === recommended?.room ? questMarker(recommended) : ''}</li>`;
          }).join('')}</ul>
        </div>
      </section>`).join('')}
    </div>
  </section>`;
}

/* ---------- 연구소 (연습장 모음) ---------- */
function pageLab(main, progress, recommended) {
  main.innerHTML = `<header class="research-header"><div><h1>🧪 본관 실험동</h1><p class="muted">층별로 실험 과제와 연수 자료를 찾아보세요.</p></div>${quickLinks()}</header>
  ${researchMap(progress, recommended)}
  <a class="class-banner" href="#/classes"><span aria-hidden="true">🗂️</span><b>연수 자료실 — 연수별 자료 모아 보기</b><small>오늘 연수: 내 앱, 설계부터 바이브코딩까지</small></a>
  <ul class="bag">
    <li><a href="#/prompt"><span aria-hidden="true">🪄</span><b>프롬프트 공식</b><small>빈칸 채우기 → 완성 주문서 복사</small></a></li>
    <li><a href="#/play?k=html"><span aria-hidden="true">🧪</span><b>코드 놀이터</b><small>진짜 코드를 고쳐 보기</small></a></li>
    <li><a href="#/quests"><span aria-hidden="true">📜</span><b>퀘스트 연습</b><small>예제 파일 받기 · 프롬프트 복사</small></a></li>
    <li><a href="#/learn"><span aria-hidden="true">🌐</span><b>바깥 배움터</b><small>AI이솦 · 무료 강좌 · 교사용 가이드</small></a></li>
    <li><a href="#/track/special"><span aria-hidden="true">🎛️</span><b>특수교육 맞춤 화면</b><small>접근성 · 맞춤 화면 실습</small></a></li>
    <li><a href="#/track/club"><span aria-hidden="true">🔬</span><b>정보 동아리 실습</b><small>프로그램 구조 살펴보기</small></a></li>
  </ul>`;
  $$('.lab-elevator button', main).forEach(button => {
    button.onclick = () => {
      const heading = document.getElementById(button.dataset.floor);
      heading.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
      heading.focus({ preventScroll: true });
    };
  });
  main.dataset.talked = '1';
  talkOnce(null, [{ t: '어서 와요! 여기는 마음껏 연습하는 곳이에요. 프롬프트 공식으로 주문서를 만들어 보거나, 코드 놀이터에서 직접 고쳐 봐요.', pose: 'explain', who: 'director' },
    { t: '퀘스트에 쓰는 예제 파일과 복사용 프롬프트는 과제 접수 데스크의 각 스테이지 안에 다 들어 있어요.', pose: 'scroll', who: 'director' }], { who: 'director' });
}

/* ---------- 화면이 바뀔 때마다: 장소·창 제목 ---------- */

/* ---------- 지나온 길 기억하기: 어디서 왔든 '◀ 돌아가기'로 바로 전 화면으로 ---------- */
/* 한국어 조사: 받침 판정 — josa('앱','을를') → '앱을', josa('퀴즈','으로') → '퀴즈로' */
function josa(w, pair) {
  w = String(w ?? '').trim(); const m = w.match(/[가-힣0-9A-Za-z](?=[^가-힣0-9A-Za-z]*$)/); const ch = m ? m[0] : '';
  let jong = 0, rieul = false;
  if (/[가-힣]/.test(ch)) { const j = (ch.charCodeAt(0) - 0xAC00) % 28; jong = j ? 1 : 0; rieul = j === 8; }
  else if (/[0-9]/.test(ch)) { jong = '013678'.includes(ch) ? 1 : 0; rieul = '178'.includes(ch); }
  else if (/[A-Za-z]/.test(ch)) { jong = /[lmnr]$/i.test(ch) ? 1 : 0; rieul = /[lr]$/i.test(ch); }
  const P = { '이가': ['이', '가'], '을를': ['을', '를'], '은는': ['은', '는'], '과와': ['과', '와'], '으로': ['으로', '로'], '아야': ['아', '야'] }[pair] || ['', ''];
  return w + (pair === '으로' ? (jong && !rieul ? P[0] : P[1]) : (jong ? P[0] : P[1]));
}
window.josa = josa;
const HKEY = 'hgm:trail';
const here = () => (/tools\.html$/.test(location.pathname) ? 'tools.html' : 'index.html') + (location.hash || '#/');
function trail(title) {
  let t = []; try { t = JSON.parse(sessionStorage.getItem(HKEY) || '[]'); } catch {}
  if (/찾지 못했어요/.test(title || '')) { const p = t.length ? t[t.length - 1] : null; return p && !/#\/$/.test(p.h) ? `<a class="win-back" href="${esc(/^index\.html/.test(p.h) ? p.h.replace(/^index\.html/, '') : p.h)}">◀ ${esc(p.t)}</a>` : ''; }
  const h = here(), clean = (title || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim().slice(0, 24) || '이전 화면';
  if (/#\/$/.test(h) && !/tools/.test(h)) t = [{ h, t: '달인마을 지도' }];          // 지도로 나오면 길을 새로 시작
  else if (t.length >= 2 && t[t.length - 2].h === h) t.pop();                     // 돌아가기(뒤로) 한 경우
  else if (t.length && t[t.length - 1].h === h) t[t.length - 1].t = clean;      // 같은 화면 다시 그림
  else t.push({ h, t: clean });
  t = t.slice(-30); try { sessionStorage.setItem(HKEY, JSON.stringify(t)); } catch {}
  const prev = t.length >= 2 ? t[t.length - 2] : null;
  if (!prev || /#\/$/.test(prev.h) && !/tools/.test(prev.h)) return '';
  const href = /^index\.html/.test(prev.h) && !/tools\.html$/.test(location.pathname) ? prev.h.replace(/^index\.html/, '') : prev.h;
  return `<a class="win-back" href="${esc(href)}" aria-label="이전 화면으로 돌아가기 · ${esc(prev.t)}">◀ ${esc(prev.t)}</a>`;
}
function scene(seg, main) {
  mount(); place(ROUTE_LOC[seg] ?? 'board');
  curWho = LOC[curLoc].who;
  const dlg = $('#rpgDlg');
  if (seg) {
    // 내용 화면은 '메뉴 창' 안에 넣어요
    main.classList.add('rpg-win');
    const tab = $('.cl-toc a.on', main);
    const back = trail(tab ? '연수실 · ' + tab.textContent.replace(/^(\d+단계|안내)/, '').replace(/^[^\p{L}\p{N}]+/u, '').trim() : (($('h1', main) || {}).textContent || LOC[curLoc].title));
    if (!$('.win-bar', main)) main.insertAdjacentHTML('afterbegin', `<div class="win-bar"><span class="win-l">${back}<span>${esc(LOC[curLoc].title)}</span></span><a class="win-x" href="#/" aria-label="달인마을 지도로 나가기">✕</a></div>`);
    if (!main.dataset.talked) { dlg.hidden = true; document.documentElement.classList.add('dlg-off'); }
  } else { main.classList.remove('rpg-win'); trail('달인마을 지도'); }
  if (!dlg.hidden) document.documentElement.classList.remove('dlg-off');
  delete main.dataset.talked;
  iconize(main);
  if (!/^(t|dict)$/.test(seg)) linkTerms(main);
}

/* ---------- 장비실: 시안처럼 탭 · 목록(▶) · 상세 창 ---------- */
function shopUI() {
  if (!window.SHOP) return false;
  const { SECS, card, SUB } = window.SHOP;
  const secs = SECS.filter(x => x.items && x.items.length);
  const stars = (t) => { const m = (t.meta || []).join(' '); if ((t.k || []).includes('hold')) return '보류'; return /WORLD 3|CH\.5|CH\.6|CH\.7|고급/.test(m) ? '고급' : /WORLD 2|CH\.4|중급/.test(m) ? '중급' : '입문'; };
  const subOf = (t) => (SUB && SUB[t.id]) || '';
  const total = secs.reduce((a, x) => a + x.items.length, 0);
  const ui = document.createElement('section'); ui.className = 'rpg-shop'; ui.setAttribute('aria-label', '장비실');
  ui.innerHTML = `<div class="sh-head">${window.__hgmBack || ''}<h1>🧰 장비실</h1><span class="sh-n">아이템 ${total}</span><a class="sh-x" href="index.html#/" aria-label="장비실 닫고 달인마을 지도로">✕</a></div>
    <div class="sh-tabs" role="tablist">${secs.map(x => `<button type="button" role="tab" data-s="${x.id}">${esc(x.name.replace(/ 만들기$/, ''))}<small class="sh-cnt">${x.items.length}<span class="sr-only">개</span></small></button>`).join('')}</div>
    <div class="sh-body"><ul class="sh-list" role="listbox" aria-label="아이템 목록"></ul><div class="sh-detail" tabindex="-1" aria-live="polite"></div></div>`;
  document.body.appendChild(ui);
  document.documentElement.classList.add('rpg-shop-on');
  const tabIcons = { char: 'person', movie: 'film', game: 'game', app: 'code', work: 'desk', ref: 'archive' };
  $$('.sh-tabs button', ui).forEach(b => b.insertAdjacentHTML('afterbegin', icon(tabIcons[b.dataset.s] || 'kit')));
  $('.sh-head h1', ui).innerHTML = icon('kit') + ' 장비실';
  const list = $('.sh-list', ui), det = $('.sh-detail', ui);
  let cur = null;
  const pick = (t, focus) => {
    $$('.sh-list li[data-id]', ui).forEach(li => { const on = li.dataset.id === t.id; li.classList.toggle('on', on); li.firstElementChild.setAttribute('aria-selected', String(on)); });
    det.innerHTML = card(t); iconize(det); linkTerms(det); det.scrollTop = 0;
    if (focus) det.focus({ preventScroll: true });
    history.replaceState(null, '', '#r-' + t.id);
  };
  const tab = (sid, itemId) => {
    const x = secs.find(y => y.id === sid) || secs[0]; cur = x;
    $$('.sh-tabs button', ui).forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === x.id)));
    let last = null;
    list.innerHTML = x.items.map(t => { const g = subOf(t); const h = g && g !== last ? `<li class="sh-g" role="presentation">${esc(g)}</li>` : ''; last = g || last; return h + `<li data-id="${t.id}"><button type="button" role="option"><span class="cur" aria-hidden="true">▶</span><span class="nm">${esc(t.name)}</span><span class="st lv-${stars(t)}">${stars(t)}</span></button></li>`; }).join('');
    pick(x.items.find(t => t.id === itemId) || x.items[0]);
  };
  ui.addEventListener('click', (e) => {
    const tb = e.target.closest('.sh-tabs button'); if (tb) { window.HGM?.sfx?.('button'); return tab(tb.dataset.s); }
    const it = e.target.closest('.sh-list li[data-id] button'); if (it) { const t = cur.items.find(y => y.id === it.parentElement.dataset.id); pick(t, innerWidth < 900); if (innerWidth < 900) det.scrollIntoView({ block: 'nearest' }); }
  });
  list.addEventListener('keydown', (e) => {
    if (!/Arrow(Up|Down)/.test(e.key)) return; e.preventDefault();
    const bs = $$('.sh-list li[data-id] button', ui); const i = bs.indexOf(document.activeElement); const n = bs[Math.max(0, Math.min(bs.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; n.focus(); n.click();
  });
  // 주소로 바로 열기: #app 또는 #r-<아이템>
  const h = location.hash.slice(1);
  if (h.startsWith('r-')) { const id = h.slice(2); const x = secs.find(y => y.items.some(t => t.id === id)); tab(x ? x.id : secs[0].id, id); }
  else tab(secs.some(y => y.id === h) ? h : secs[0].id);
  return true;
}

/* tools.html 처럼 따로 된 페이지 */
function page(loc, lines) {
  const kids = [...document.body.children].filter(e => !/^(SCRIPT|STYLE|DIALOG)$/.test(e.tagName));
  const win = document.createElement('div'); win.className = 'shop-win';
  const back = trail(LOC[loc].title); window.__hgmBack = back;
  win.innerHTML = `<div class="win-bar"><span class="win-l">${back}<span>${esc(LOC[loc].title)}</span></span><a class="win-x" href="index.html#/" aria-label="달인마을 지도로 나가기">✕</a></div>`;
  document.body.prepend(win); kids.forEach(k => win.appendChild(k));
  mount(); place(loc); curWho = LOC[curLoc].who;
  document.documentElement.classList.add('rpg-page');
  if (loc === 'shop' && shopUI()) win.hidden = true;
  if (lines && lines.length) talkOnce(null, lines, { who: curWho, endLabel: '둘러볼게요 ✔' });
  else { $('#rpgDlg').hidden = true; document.documentElement.classList.add('dlg-off'); }
}

// 기존 화면이 부르는 HGM.talk를 하단 대화창으로 보내요
if (window.HGM) {
  window.HGM.talk = (root, lines, opt = {}) => {
    const m = $('#main'); if (m) m.dataset.talked = '1';
    const seg = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
    curWho = (LOC[ROUTE_LOC[seg] ?? 'board'] || LOC.board).who;
    document.documentElement.classList.remove('dlg-off');
    return talkOnce(root, lines, { ...opt, onEnd: () => { fold(true); opt.onEnd?.(); } });
  };
}

const _main = document.getElementById('main');
if (_main) new MutationObserver((changes) => {
  for (const change of changes) for (const node of change.addedNodes) {
    if (!node.isConnected || node.nodeType !== Node.ELEMENT_NODE || node.closest('svg')) continue;
    iconize(node.matches('img') ? node.parentElement : node);
  }
}).observe(_main, { childList: true, subtree: true });
window.RPG = { linkTerms, termPop, mount, hud, scene, village, talk: talkOnce, page, pageLab, fold, shopUI, iconize, icon };
})();
