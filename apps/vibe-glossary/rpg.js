/* 형아맨 RPG 껍데기 — 마을 지도 · 상태창 · 메뉴 · 하단 전체 폭 대화창
   기존 화면(퀘스트·사전·연습장·진단·배지·도구 상점)과 주소(#/...)·기록은 그대로 두고 겉모습만 RPG로 바꿔요.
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
const LOC = {
  village: { bg: 'village', title: '달인 마을', who: 'hyungaman' },
  board: { bg: 'village', title: '📜 모험 게시판', who: 'hyungaman' },
  library: { bg: 'library', title: '📖 용어 도감', who: 'hyungaman' },
  tower: { bg: 'tower', title: '🗼 직업의 탑', who: 'director' },
  lab: { bg: 'lab', title: '🧪 달인 연구소', who: 'director' },
  inn: { bg: 'village', title: '🎒 모험가 여관', who: 'hyungaman' },
  shop: { bg: 'shop', title: '🧰 도구 상점', who: 'hyungaman' },
};
const ROUTE_LOC = { '': 'village', classes: 'lab', learn: 'lab', quests: 'board', track: 'board', q: 'board', anti: 'board', dict: 'library', t: 'library', diag: 'tower', play: 'lab', prompt: 'lab', coach: 'lab', lab: 'lab', class: 'lab', me: 'inn' };
const BLD = [
  { id: 'board', name: '모험 게시판', sub: '퀘스트 고르기', href: '#/quests' },
  { id: 'shop', name: '도구 상점', sub: '자료 받기 · 프롬프트', href: 'tools.html' },
  { id: 'tower', name: '직업의 탑', sub: '현재 수준 알아보기', href: '#/diag' },
  { id: 'library', name: '용어 도감', sub: '모르는 말 찾기', href: '#/dict' },
  { id: 'lab', name: '달인 연구소', sub: '연수 자료실 · 연습장', href: '#/lab' },
  { id: 'inn', name: '모험가 여관', sub: '내 배지 · 기록', href: '#/me' },
];

let curLoc = 'village', curWho = 'hyungaman';

/* ---------- 뼈대: 배경 · 상태창 · 메뉴 · 대화창 ---------- */
function mount() {
  if ($('#rpgDlg')) return;
  document.documentElement.classList.add('rpg');
  document.body.insertAdjacentHTML('afterbegin', `<div class="rpg-bg" id="rpgBg" aria-hidden="true"></div>`);
  const framed = document.documentElement.classList.contains('framed');
  document.body.insertAdjacentHTML('beforeend', `
  <a class="rpg-hud" id="rpgHud" href="${HOME()}#/me"></a>
  <nav class="rpg-menu" aria-label="게임 메뉴">
    <a href="${HOME()}#/" data-m="village"><span class="ic" style="--ix:0;--iy:0" aria-hidden="true"></span>지도</a>
    <a href="tools.html" data-m="shop"><span class="ic" style="--ix:1;--iy:0" aria-hidden="true"></span>상점</a>
    <a href="${HOME()}#/dict" data-m="library"><span class="ic" style="--ix:2;--iy:0" aria-hidden="true"></span>도감</a>
    <a href="${HOME()}#/me" data-m="inn"><span class="ic" style="--ix:3;--iy:0" aria-hidden="true"></span>가방</a>
    <button type="button" id="rpgSet" aria-expanded="false" aria-controls="rpgSetBox"><span class="ic" style="--ix:4;--iy:0" aria-hidden="true"></span>설정</button>
  </nav>
  <div class="rpg-set" id="rpgSetBox" hidden>
    <p class="rpg-set-t">설정</p>
    <div id="rpgSetTools"></div>
    ${framed ? '' : '<a class="rpg-set-lab" href="../../" target="_top">🏠 달인 연구소로 돌아가기</a>'}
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
  h.innerHTML = `<span class="rpg-face" aria-hidden="true"></span><span class="rpg-hud-t"><b>Lv.${v.lv}</b> ${esc(v.title)}<span class="rpg-xp" aria-hidden="true"><i style="width:${v.pct}%"></i></span><small>EXP ${v.into} / ${v.need}</small></span><span class="sr-only">. 내 배지 보기</span>`;
}

function place(loc) {
  curLoc = LOC[loc] ? loc : 'village';
  const L = LOC[curLoc];
  document.documentElement.dataset.loc = curLoc;
  $('#rpgBg').style.setProperty('--bg-m', `url(${A}bg-${L.bg}-m.webp)`);
  $('#rpgBg').style.setProperty('--bg-d', `url(${A}bg-${L.bg}-d.webp)`);
  $$('.rpg-menu [data-m]').forEach(a => a.dataset.m === curLoc || (curLoc === 'board' && a.dataset.m === 'village') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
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
const NO_LINK = 'a, button, h1, h2, h3, pre, code, kbd, textarea, input, select, option, label, summary, .copybox, .prompt, .chip, .tag, .ic, .mini-por, .rpg-box, .rpg-hud, .rpg-menu, .win-bar, .stage, .bld-n, .w-name, .w-no, .cl-toc, .sh-list, .sh-tabs, nav, [contenteditable], dialog';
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
  termIndex(); const t = TMAP[id]; if (!t) return false;
  let d = document.getElementById('tpop');
  if (!d) { d = document.createElement('dialog'); d.id = 'tpop'; d.className = 'tpop'; d.setAttribute('aria-labelledby', 'tpopH'); document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  const lv = (window.LEVELS || {})[t.level];
  d.innerHTML = `<div class="tpop-in"><p class="tpop-k">📖 쉬운 말 풀이${lv ? ` · ${lv[1]}` : ''}</p><h2 id="tpopH">${esc(t.ko)}</h2>${t.en ? `<p class="tpop-en">${esc(t.en)}</p>` : ''}
    <p class="tpop-easy">${esc(t.easy || '')}</p>${t.like ? `<p class="tpop-like">💡 ${esc(t.like)}</p>` : ''}
    ${t.say ? `<div class="tpop-say"><b>AI에게 이렇게 말해요</b><p>${esc(t.say)}</p><button type="button" class="btn ghost sm" id="tpopCopy">📋 복사하기</button></div>` : ''}
    <div class="tpop-row"><a class="btn sm" href="${TLINK(id)}" id="tpopMore">자세히 보기 →</a><button type="button" class="btn ghost sm" id="tpopX">닫기</button></div></div>`;
  d.querySelector('#tpopX').onclick = () => d.close();
  d.querySelector('#tpopMore').onclick = (e) => { d.close(); if (document.getElementById('main')) { e.preventDefault(); location.hash = '#/t/' + id; } };
  const c = d.querySelector('#tpopCopy'); if (c) c.onclick = () => { navigator.clipboard?.writeText(t.say).then(() => { c.textContent = '✅ 복사했어요'; }, () => {}); };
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
/* 같은 화면의 안내 대화는 처음 한 번만 펼쳐 보여 주고, 다음부터는 접힌 배지로 둬요 */
const TKEY = 'hgm:talked';
const talkKey = () => (/tools\.html$/.test(location.pathname) ? 'tools' : '') + (location.hash || '#/').split('?')[0];
function firstTalk(key = talkKey()) {
  let m = []; try { m = JSON.parse(localStorage.getItem(TKEY) || '[]'); } catch {}
  if (m.includes(key)) return false;
  m.push(key); try { localStorage.setItem(TKEY, JSON.stringify(m.slice(-200))); } catch {}
  return true;
}
/* 바깥에서 부르는 대화는 모두 이걸 거쳐요: 처음 온 화면이면 펼치고, 다시 온 화면이면 접힌 배지로 */
function talkOnce(root, lines, opt = {}) {
  const first = opt.force || firstTalk();
  const h = talk(root, lines, opt);
  if (!first) fold(true);
  return h;
}
function talk(root, lines, opt = {}) {
  mount();
  if (root) root.innerHTML = '';
  const d = $('#rpgDlg'), txt = $('#rpgText'), next = $('#rpgNext'), cnt = $('#rpgCnt'), live = $('#rpgLive'), all = $('#rpgAll');
  d.hidden = false; fold(false);
  let i = 0, typing = false, ended = false;
  const whoOf = (L) => L.who || opt.who || curWho;
  const done = () => { clearInterval(timer); typing = false; txt.textContent = lines[i].t; draw(whoOf(lines[i]), lines[i].pose, false); };
  const show = () => {
    const L = lines[i], w = whoOf(L), W = WHO[w];
    $('#rpgName').textContent = W.name; $('#rpgSub').textContent = W.sub;
    d.dataset.who = w;
    cnt.textContent = lines.length > 1 ? `${i + 1} / ${lines.length}` : '';
    next.textContent = i === lines.length - 1 ? (opt.endLabel || '알겠어요 ✔') : '다음 ▶';
    live.textContent = ''; setTimeout(() => { live.textContent = `${W.name}: ${L.t}`; }, 30);
    if (still() || opt.instant) { txt.textContent = L.t; draw(w, L.pose, false); return; }
    let n = 0; typing = true; txt.textContent = ''; draw(w, L.pose, true);
    clearInterval(timer);
    timer = setInterval(() => { n += 2; txt.textContent = L.t.slice(0, n); if (n >= L.t.length) done(); }, 28);
  };
  // 마지막 줄: 다음 할 일이 있으면 하고, 없으면 대화창을 접어요 (버튼이 반응 없는 일 없게)
  const end = () => { ended = true; if (opt.onEnd) opt.onEnd(); else fold(true); };
  next.onclick = () => {
    if (typing) return done();
    window.HGM?.sfx?.('button');
    if (i < lines.length - 1) { i++; show(); return; }
    end();
  };
  $('.rpg-box').onclick = (e) => { if (!e.target.closest('button, a')) next.click(); };
  all.hidden = lines.length < 2;
  const skip = $('#rpgSkip');
  if (skip) { skip.hidden = lines.length < 2; skip.onclick = () => { clearInterval(timer); typing = false; ended = true; skip.hidden = true; fold(true); if (opt.onSkip) opt.onSkip(); }; }
  all.onclick = () => {
    clearInterval(timer); typing = false; i = lines.length - 1;
    txt.innerHTML = `<span class="rpg-list">${lines.map(l => esc(l.t)).join('<br>')}</span>`;
    draw(whoOf(lines[i]), lines[i].pose, false); cnt.textContent = ''; all.hidden = true;
    next.textContent = opt.endLabel || '알겠어요 ✔';
  };
  show();
  return {
    pose: (p) => draw(whoOf(lines[i]), p, false),
    say: (t, p) => { lines = [{ t, pose: p, who: whoOf(lines[i]) }]; i = 0; ended = true; all.hidden = true; fold(false); show(); },
  };
}

/* ---------- 형아맨 화풍 아이콘 (icons.webp, 8칸 × 6줄) ---------- */
const ICON = {
  '🗺️': [0, 0, '지도'], '🗺': [0, 0, '지도'], '📖': [2, 0, '책'], '🎒': [3, 0, '가방'], '⚙️': [4, 0, '설정'], '🔒': [6, 0, '잠김'], '⭐': [7, 0, '별'],
  '🎨': [0, 1, '팔레트'], '🛠️': [1, 1, '도구'], '🛠': [1, 1, '도구'], '🤖': [2, 1, '로봇'], '⚡': [3, 1, '번개'], '📊': [4, 1, '차트'], '🧠': [5, 1, '두뇌'], '🟢': [6, 1, '초급'], '🟡': [7, 1, '중급'],
  '🔴': [0, 2, '고급'], '🪄': [1, 2, '마법봉'], '🧪': [2, 2, '실험'], '📜': [3, 2, '두루마리'], '🧩': [4, 2, '퍼즐'], '🎓': [5, 2, '합격증'], '🏅': [6, 2, '메달'], '🏆': [7, 2, '트로피'],
  '💬': [0, 3, '말풍선'], '🧱': [1, 3, '벽돌'], '🎛️': [2, 3, '부품'], '✨': [3, 3, '반짝'], '🧰': [4, 3, '도구상자'], '🚀': [5, 3, '로켓'], '🛡️': [6, 3, '방패'], '🛸': [7, 3, '드론'],
  '🧸': [0, 4, '곰인형'], '🎬': [1, 4, '영상'], '🎮': [2, 4, '게임기'], '📱': [3, 4, '스마트폰'], '📄': [4, 4, '문서'], '📚': [5, 4, '책 더미'], '🆕': [6, 4, '새 카드'], '✅': [7, 4, '확인'],
  '📥': [0, 5, '받기'], '📋': [1, 5, '복사'], '👣': [2, 5, '따라 하기'], '▶️': [3, 5, '재생'], '⚠️': [4, 5, '주의'], '🔗': [5, 5, '링크'], '🔍': [6, 5, '찾기'], '🔎': [6, 5, '찾기'], '💡': [7, 5, '팁'],
};
const ICON_RE = new RegExp(Object.keys(ICON).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu');
const icoHTML = (k, label) => { const [c, r, n] = ICON[k]; return `<span class="ic" style="--ix:${c};--iy:${r}" role="img" aria-label="${label ?? n}"></span>`; };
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
    span.innerHTML = n.nodeValue.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(ICON_RE, (m) => icoHTML(m, n.parentElement.closest('[aria-hidden=true]') ? '' : undefined));
    n.replaceWith(...span.childNodes);
  });
}

/* ---------- 마을 지도 (홈) ---------- */
function village(main, lines, endLabel, onEnd) {
  main.innerHTML = `<h1 class="sr-only">형아맨의 바이브코딩 교실 — 달인 마을</h1>
  <div class="rpg-map" id="rpgMap">
    <ul class="rpg-blds">${BLD.map(b => `<li class="bld b-${b.id}"><a href="${b.href}"><img src="${A}bld-${b.id}.webp" alt="" width="320" height="320" loading="eager"><span class="bld-n">${esc(b.name)}<small>${esc(b.sub)}</small></span></a></li>`).join('')}</ul>
    <a class="map-sign" href="#/classes"><b>📣 연수 자료실</b><small>오늘 연수는 여기로</small></a>
    <span class="walker w-hyungaman" aria-hidden="true"></span>
    <span class="walker w-director" aria-hidden="true"></span>
  </div>`;
  fit();
  const first = firstTalk('#/');
  const h = talk(null, lines, { endLabel, onEnd, who: 'hyungaman' });
  if (!first) fold(true);
  return h;
}
function fit() {
  const m = $('#rpgMap'); if (!m) return;
  m.classList.toggle('desk', matchMedia('(min-aspect-ratio: 1/1)').matches);
}
addEventListener('resize', fit);

/* ---------- 연구소 (연습장 모음) ---------- */
function pageLab(main) {
  main.innerHTML = `<h1>🧪 달인 연구소</h1><p class="muted">연구소장이 내주는 연습 과제예요. 고른 곳으로 바로 들어가요.</p>
  <a class="class-banner" href="#/classes"><span aria-hidden="true">🗂️</span><b>연수 자료실 — 연수별 자료 모아 보기</b><small>오늘 연수: 내 앱, 설계부터 바이브코딩까지</small></a>
  <ul class="bag">
    <li><a href="#/prompt"><span aria-hidden="true">🪄</span><b>프롬프트 공식</b><small>빈칸 채우기 → 완성 주문서 복사</small></a></li>
    <li><a href="#/play?k=html"><span aria-hidden="true">🧪</span><b>코드 놀이터</b><small>진짜 코드를 고쳐 보기</small></a></li>
    <li><a href="#/quests"><span aria-hidden="true">📜</span><b>퀘스트 연습</b><small>예제 파일 받기 · 프롬프트 복사</small></a></li>
    <li><a href="#/learn"><span aria-hidden="true">🌐</span><b>바깥 배움터</b><small>AI이솦 · 무료 강좌 · 교사용 가이드</small></a></li>
  </ul>`;
  main.dataset.talked = '1';
  talkOnce(null, [{ t: '어서 와요! 여기는 마음껏 연습하는 곳이에요. 프롬프트 공식으로 주문서를 만들어 보거나, 코드 놀이터에서 직접 고쳐 봐요.', pose: 'explain', who: 'director' },
    { t: '퀘스트에 쓰는 예제 파일과 복사용 프롬프트는 모험 게시판의 각 스테이지 안에 다 들어 있어요.', pose: 'scroll', who: 'director' }], { who: 'director' });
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
  if (/#\/$/.test(h) && !/tools/.test(h)) t = [{ h, t: '마을 지도' }];          // 마을로 나오면 길을 새로 시작
  else if (t.length >= 2 && t[t.length - 2].h === h) t.pop();                     // 돌아가기(뒤로) 한 경우
  else if (t.length && t[t.length - 1].h === h) t[t.length - 1].t = clean;      // 같은 화면 다시 그림
  else t.push({ h, t: clean });
  t = t.slice(-30); try { sessionStorage.setItem(HKEY, JSON.stringify(t)); } catch {}
  const prev = t.length >= 2 ? t[t.length - 2] : null;
  if (!prev || /#\/$/.test(prev.h) && !/tools/.test(prev.h)) return '';
  const href = /^index\.html/.test(prev.h) && !/tools\.html$/.test(location.pathname) ? prev.h.replace(/^index\.html/, '') : prev.h;
  return `<a class="win-back" href="${esc(href)}" aria-label="${esc(josa(prev.t, '으로'))} 돌아가기">◀ ${esc(prev.t)}</a>`;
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
    if (!$('.win-bar', main)) main.insertAdjacentHTML('afterbegin', `<div class="win-bar"><span class="win-l">${back}<span>${esc(LOC[curLoc].title)}</span></span><a class="win-x" href="#/" aria-label="마을 지도로 나가기">✕</a></div>`);
    if (!main.dataset.talked) { dlg.hidden = true; document.documentElement.classList.add('dlg-off'); }
  } else { main.classList.remove('rpg-win'); trail('마을 지도'); }
  if (!dlg.hidden) document.documentElement.classList.remove('dlg-off');
  delete main.dataset.talked;
  iconize(main);
  if (!/^(t|dict)$/.test(seg)) linkTerms(main);
  fit();
}

/* ---------- 도구 상점: 시안처럼 탭 · 목록(▶) · 상세 창 ---------- */
function shopUI() {
  if (!window.SHOP) return false;
  const { SECS, card, SUB } = window.SHOP;
  const secs = SECS.filter(x => x.items && x.items.length);
  const stars = (t) => { const m = (t.meta || []).join(' '); if ((t.k || []).includes('hold')) return '보류'; return /WORLD 3|CH\.5|CH\.6|CH\.7|고급/.test(m) ? '고급' : /WORLD 2|CH\.4|중급/.test(m) ? '중급' : '입문'; };
  const subOf = (t) => (SUB && SUB[t.id]) || '';
  const total = secs.reduce((a, x) => a + x.items.length, 0);
  const ui = document.createElement('section'); ui.className = 'rpg-shop'; ui.setAttribute('aria-label', '도구 상점');
  ui.innerHTML = `<div class="sh-head">${window.__hgmBack || ''}<h1>🧰 도구 상점</h1><span class="sh-n">아이템 ${total}</span><a class="sh-x" href="index.html#/" aria-label="상점 닫고 마을로">✕</a></div>
    <div class="sh-tabs" role="tablist">${secs.map(x => `<button type="button" role="tab" data-s="${x.id}">${esc(x.name.replace(/ 만들기$/, ''))}<small class="sh-cnt">${x.items.length}<span class="sr-only">개</span></small></button>`).join('')}</div>
    <div class="sh-body"><ul class="sh-list" role="listbox" aria-label="아이템 목록"></ul><div class="sh-detail" tabindex="-1" aria-live="polite"></div></div>`;
  document.body.appendChild(ui);
  document.documentElement.classList.add('rpg-shop-on');
  const TABI = { char: [0, 4], movie: [1, 4], game: [2, 4], app: [3, 4], work: [4, 4], ref: [5, 4] };
  $$('.sh-tabs button', ui).forEach(b => { const v = TABI[b.dataset.s]; if (v) b.insertAdjacentHTML('afterbegin', `<span class="ic" style="--ix:${v[0]};--iy:${v[1]}" aria-hidden="true"></span>`); });
  $('.sh-head h1', ui).innerHTML = '<span class="ic" style="--ix:1;--iy:0" aria-hidden="true"></span> 도구 상점';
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
  win.innerHTML = `<div class="win-bar"><span class="win-l">${back}<span>${esc(LOC[loc].title)}</span></span><a class="win-x" href="index.html#/" aria-label="마을 지도로 나가기">✕</a></div>`;
  document.body.prepend(win); kids.forEach(k => win.appendChild(k));
  mount(); place(loc); curWho = LOC[curLoc].who;
  document.documentElement.classList.add('rpg-page');
  if (loc === 'shop' && shopUI()) win.hidden = true;
  const seen = !firstTalk('page:' + loc);
  if (lines && lines.length) { talk(null, lines, { who: curWho, endLabel: '둘러볼게요 ✔', onEnd: () => fold(true) }); if (seen) fold(true); }
  else { $('#rpgDlg').hidden = true; document.documentElement.classList.add('dlg-off'); }
}

// 기존 화면이 부르는 HGM.talk를 하단 대화창으로 보내요
if (window.HGM) {
  window.HGM.talk = (root, lines, opt = {}) => {
    const m = $('#main'); if (m) m.dataset.talked = '1';
    const seg = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
    curWho = (LOC[ROUTE_LOC[seg] ?? 'board'] || LOC.board).who;
    document.documentElement.classList.remove('dlg-off');
    const user = opt.onEnd, first = opt.force || firstTalk();
    const h = talk(root, lines, Object.assign({}, opt, { onEnd: () => { if (location.hash && location.hash !== '#/') fold(true); user && user(); } }));
    if (!first) fold(true);
    return h;
  };
}

const _main = document.getElementById('main');
if (_main) new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { repaint(n.matches?.('img') ? n.parentElement : n); } }).observe(_main, { childList: true, subtree: true });
window.RPG = { linkTerms, termPop, mount, hud, scene, village, talk: talkOnce, page, pageLab, fold, fit, shopUI, iconize };
})();
