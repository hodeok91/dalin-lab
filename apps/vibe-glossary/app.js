/* 형아맨의 바이브코딩 교실 — 로그인·설치·확장 프로그램 없이 동작 */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const josa = window.josa || ((w) => w);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem('hgm:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('hgm:' + k, JSON.stringify(v)); } catch {} } };
const main = $('#main');
const announce = (m) => { const l = $('#live'); l.textContent = ''; setTimeout(() => l.textContent = m, 50); };
const ALL_TERMS = [...window.TERMS, ...window.TERMS_MORE];
const termId = (id) => (window.TERM_ALIAS || {})[id] || id;
const TERM = Object.fromEntries(ALL_TERMS.map(t => [t.id, t]));
const QUESTS = []; window.TRACKS.forEach(tr => tr.levels.forEach(L => L.quests.forEach(q => QUESTS.push(Object.assign(q, { track: tr, lv: L.lv, terms: [...new Set((q.terms || []).map(termId))] })))));
const QMAP = Object.fromEntries(QUESTS.map(q => [q.id, q]));
/* 퀘스트 ID 중복 검사 — 같은 ID가 두 트랙에 있으면 기록이 서로 덮어써져요 */
(() => { const seen = {}, dup = []; QUESTS.forEach(q => { if (seen[q.id]) dup.push(`${q.id} (${seen[q.id]} ↔ ${q.track.id})`); else seen[q.id] = q.track.id; }); if (dup.length) console.error('[vibe-glossary] 퀘스트 ID 중복:', dup.join(', ')); window.__QDUP = dup; })();
const LV = window.LEVELS;
/* 챕터 안의 단계는 PART 1·2·3 (용어의 초급·중급·고급과 헷갈리지 않게) */
const partBadge = (n) => `<span class="lv lv${n} part">PART ${n}</span>`;
const lvBadge = (n) => `<span class="lv lv${n}"><span aria-hidden="true">${LV[n][0]}</span>${LV[n][1]}</span>`;

/* ---------- 형아맨 코치 확장 연결 (설치돼 있으면 확장의 기록도 함께 보여요) ---------- */
const COACH = window.COACH_LINKS || {};
let ext = { on: false, version: '', done: {} };
/* 확장 프로그램은 AI 스튜디오(CH.4) 단계를 예전 ID s1~s9로 보내요 → as1~as9로 바꿔 읽어요.
   이 기기의 hgm:done 에 있는 s1~s9 는 CH.8(특수교육) 기록이라 그대로 둬요. */
const extDone = (d) => { const o = {}; Object.entries(d || {}).forEach(([k, v]) => { o[/^s[1-9]$/.test(k) ? 'a' + k : k] = v; }); return o; };
window.addEventListener('message', (e) => {
  if (e.source !== window || e.data?.source !== 'hgm-coach') return;
  const was = ext.on; ext = { on: true, version: e.data.version, done: extDone(e.data.done) };
  if (!was) { document.documentElement.classList.add('ext-on'); window.hgmPet?.say?.('🧩 코치 연결됨! 제미나이 화면에서도 만나요', 5000); }
  if (!was || /^#\/(quests|track\/[\w-]+|me)?(\?.*)?$/.test(location.hash || '#/')) route(true);
});
window.postMessage({ source: 'hgm-page', type: 'hello' }, location.origin);
const coachCard = (ctx) => {
  const D = window.HGM.device();
  if (ext.on) return ctx === 'quest' ? '' : `<div class="card coach on" role="status"><b>🧩 형아맨 코치 연결됨 (v${esc(ext.version)})</b><p class="small" style="margin:4px 0 0">제미나이·AI 스튜디오를 열면 <b>화면 위에 형아맨이 겹쳐 나타나</b> 버튼을 짚어 주고, 클릭·프롬프트를 자동으로 확인해요. 브라우저 오른쪽 위 형아맨 아이콘을 누르면 퀘스트 창도 열려요.</p></div>`;
  if (D.mobile) return ctx === 'quest' ? '' : `<div class="card coach mob"><b>📱 휴대폰 모드로 진행해요</b><p class="small" style="margin:4px 0 0">휴대폰 브라우저는 확장 프로그램을 쓸 수 없어요. 이 교실에서 형아맨의 설명을 보고 제미나이 앱에서 따라 한 뒤, 돌아와서 MISSION으로 확인하면 돼요. PC 크롬·엣지·웨일에서 열면 형아맨이 제미나이 화면 위에 직접 나타나요.</p></div>`;
  if (!D.canExt) return `<div class="card coach"><b>🧩 크롬·엣지·웨일에서 열면 형아맨 코치를 쓸 수 있어요</b><p class="small" style="margin:4px 0 0">지금 브라우저는 형아맨 코치(확장 프로그램)를 지원하지 않아요. 직접 확인 방식으로도 모든 퀘스트를 할 수 있어요.</p></div>`;
  const url = D.browser === 'edge' && COACH.edge ? COACH.edge : COACH.chrome;
  const name = { chrome: '크롬', edge: '엣지', whale: '웨일' }[D.browser];
  return `<div class="card coach need"><div class="coach-in"><img src="assets/npc/still.webp" alt="" width="84" height="84"><div>
    <b>🧩 아직 «형아맨 코치»가 설치되지 않았어요!</b>
    <p class="small" style="margin:4px 0 8px">설치하면 제미나이·AI 스튜디오 <b>실제 화면 위에 형아맨이 겹쳐 나타나서</b> 버튼을 짚어 주고, 클릭·프롬프트를 자동으로 확인해 줘요. 무료, 1분이면 끝나요.</p>
    <div class="row">${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${name}에 형아맨 코치 설치 ↗<span class="sr-only"> (새 창)</span></a>` : ''}${ctx === 'coach' ? '<button type="button" class="btn ghost" id="toSteps">설치 순서 보기 ↓</button>' : '<a class="btn ghost" href="#/coach">설치 방법 보기</a>'}</div>
    <p class="small muted" style="margin:6px 0 0">설치한 뒤 이 페이지를 새로고침하면 “연결됨”으로 바뀌어요.</p></div></div></div>`;
};

/* ---------- 진행 기록 (이 기기에만 저장) ---------- */
const done = () => Object.assign({}, store.get('done', {}), ext.done);
const isDone = (id) => !!done()[id];
const setDone = (id) => { const d = done(); d[id] = Date.now(); store.set('done', d); };
const levelDone = (tr, lv) => tr.levels.find(L => L.lv === lv).quests.every(q => isDone(q.id));
const questPct = (qs) => qs.length ? Math.round(qs.filter(q => isDone(q.id)).length / qs.length * 100) : 0;
const trackPct = (tr) => questPct(tr.levels.flatMap(L => L.quests));

/* ---------- 테마·글자·읽어 주기 ---------- */
function setTheme(t) { document.documentElement.dataset.theme = t; store.set('theme', t); $('#darkBtn').setAttribute('aria-pressed', String(t === 'dark')); }
setTheme(store.get('theme', 'light'));
$('#darkBtn').onclick = () => { const d = document.documentElement.dataset.theme !== 'dark'; setTheme(d ? 'dark' : 'light'); announce(d ? '다크 모드 켰어요' : '밝은 화면으로 바꿨어요'); };
$('#fontBtn').onclick = () => { const f = (store.get('font', 0) + 1) % 3; store.set('font', f); const c = document.documentElement.classList; c.remove('f1', 'f2'); if (f) c.add('f' + f); announce(['글자 보통', '글자 크게', '글자 아주 크게'][f]); };
let reading = false;
const stopSpeak = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); $$('.reading').forEach(x => x.classList.remove('reading')); };
function speak(text, el) {
  if (!('speechSynthesis' in window) || !text) return; stopSpeak();
  const v = speechSynthesis.getVoices().find(x => /ko/i.test(x.lang));
  const parts = text.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ' ').replace(/\s+/g, ' ').match(/[^.!?\n]{1,160}[.!?]?/g) || [];
  if (el) el.classList.add('reading');
  parts.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; if (v) u.voice = v; if (i === parts.length - 1) u.onend = () => el && el.classList.remove('reading'); speechSynthesis.speak(u); });
}
if (!('speechSynthesis' in window)) $('#readBtn').hidden = true;
$('#readBtn').onclick = () => { reading = !reading; $('#readBtn').setAttribute('aria-pressed', String(reading)); if (!reading) stopSpeak(); announce(reading ? '읽어 주기 켰어요. 글을 누르면 읽어 줘요' : '읽어 주기 껐어요'); };
document.addEventListener('click', (e) => { if (!reading || e.target.closest('.top, .bnav')) return; const el = e.target.closest('h1,h2,h3,p,li,.box,.copybox,.card,label'); if (el) speak(el.innerText, el); });

/* ---------- 복사 ---------- */
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  if (btn) { const o = btn.textContent; btn.textContent = '✅ 복사했어요'; setTimeout(() => btn.textContent = o, 1600); }
  announce('복사했어요');
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (!b) return; copy(b.dataset.copy, b); if (b.dataset.next) { b.textContent = '✅ 복사했어요! 오른쪽 AI에 붙여 넣어요'; const to = b.dataset.next; setTimeout(() => { location.hash = to; }, 1100); } });

/* =========================================================
   화면: 달인마을 지도(홈) — 게임처럼 월드를 골라요
   ========================================================= */
const G = window.HGM;
const DEV = G.device();
const allLevelClears = () => window.TRACKS.reduce((a, t) => a + t.levels.filter(L => levelDone(t, L.lv)).length, 0);
const xpNow = () => G.xpInfo(QUESTS.filter(q => isDone(q.id)).length, allLevelClears());
const nextQuest = (t) => (t ? t.levels.flatMap(L => L.quests) : QUESTS).find(q => !isDone(q.id));
const stageNo = (q) => { const L = q.track.levels.find(x => x.lv === q.lv); return `${q.lv}-${L.quests.indexOf(q) + 1}`; };
const worldNo = (t) => { const i = window.TRACKS.indexOf(t); return i < 2 ? i : i + 1; };
const CH_DIAG = 2;
/* 옆에 띄우기: 도구는 화면 오른쪽 반 창으로, 교실은 왼쪽 반으로 */
function sideOpen(url) {
  const W = screen.availWidth || 1280, H = screen.availHeight || 800, half = Math.round(W / 2);
  const w = window.open(url, 'hgmTool', `popup=yes,left=${(screen.availLeft || 0) + half},top=${screen.availTop || 0},width=${half},height=${H}`);
  try { if (window.opener == null) { window.moveTo(screen.availLeft || 0, screen.availTop || 0); window.resizeTo(half, H); } } catch {}
  store.set('side-on', 1); document.body.classList.add('side-on');
  return w;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-side]'); if (!a || DEV.mobile) return;
  e.preventDefault(); const w = sideOpen(a.dataset.side || a.href);
  if (!w) location.href = a.dataset.side || a.href;
  const tip = document.getElementById('sideTip'); if (tip) tip.hidden = false;
  a.dispatchEvent(new CustomEvent('side-opened', { bubbles: true }));
});
const SNAP = '교실 창은 <kbd>윈도우 키</kbd> + <kbd>←</kbd>로 왼쪽 반에 붙여요 (맥: 초록 버튼 → 화면 왼쪽 타일)';
function sideCard(t) {
  if (t.id === 'antigravity') return `<div class="card side-card"><b>🪟 옆에 띄워서 해요</b><p class="small" style="margin:4px 0 0">안티그래비티를 실행해 <kbd>윈도우 키</kbd> + <kbd>→</kbd>로 오른쪽 반에 두고, ${SNAP}. 영어 버튼은 <a href="#/anti">화면 번역표</a>를 보면 돼요.</p></div>`;
  if (DEV.mobile) return `<div class="card side-card"><b>📱 휴대폰은 앱을 오가며 해요</b><p class="small" style="margin:4px 0 0">여기서 할 일을 읽고 → ${esc(t.tool)} 앱에서 따라 한 뒤 → 돌아와 확인해요. 주문서는 [📋 복사하기]로 옮겨요.</p></div>`;
  return `<div class="card side-card"><b>🪟 옆에 띄워서 해요</b>
    <div class="row" style="margin-top:6px"><a class="btn" href="${esc(t.url)}" data-side="${esc(t.url)}" target="_blank" rel="noopener">오른쪽에 ${esc(t.openAs || t.tool)} 띄우기 ↗</a></div>
    <p class="small" style="margin:6px 0 0">${SNAP}. 왼쪽에서 읽고, 오른쪽에서 따라 해요.</p>
    ${t.kind ? '' : `<details class="small" style="margin-top:6px"><summary>더 편하게: 형아맨 코치 확장 (선택)</summary>${coachCard('track')}</details>`}</div>`;
}
const stars = (t) => t.levels.map(L => levelDone(t, L.lv) ? '★' : '☆').join('');
function drawHud() {
  const x = xpNow(); window.RPG?.hud(x);
  const h = $('#hud'); if (!h) return;
  h.innerHTML = `<img src="assets/rpg/face.png" alt=""><span class="hud-t"><b>Lv.${x.lv}</b> <span class="hud-n">${esc(x.title)}</span><span class="hud-bar" aria-hidden="true"><i style="width:${x.pct}%"></i></span></span><span class="sr-only">, 경험치 ${x.into} / ${x.need}. 성과 벽 보기</span>`;
}
const sfxBtn = $('#sfxBtn');
const drawSfx = () => { if (!sfxBtn) return; const on = G.sfxOn(); sfxBtn.setAttribute('aria-pressed', String(on)); sfxBtn.querySelector('[aria-hidden]').textContent = on ? '🔊' : '🔇'; };
if (sfxBtn) sfxBtn.onclick = () => { G.setSfx(!G.sfxOn()); drawSfx(); G.sfx('button'); announce(G.sfxOn() ? '효과음 켰어요' : '효과음 껐어요'); };
drawSfx();
// 연구소 안(앱 실행 화면)에서 열렸으면 위쪽 막대에 '돌아가기'가 있으니 중복 버튼을 숨겨요
try { if (window.top !== window) document.documentElement.classList.add('framed'); } catch { document.documentElement.classList.add('framed'); }

function devLabel(t) {
  const d = t.device || '';
  if (t.id === 'antigravity') return '💻 PC 전용 · 설치 2개';
  if (/설치|전용/.test(d)) return '💻 PC 전용';
  if (/휴대폰/.test(d)) return '📱 휴대폰 · 💻 PC';
  if (/태블릿/.test(d)) return '💻 PC · 📱 태블릿';
  return '💻 ' + d.split('·')[0].trim();
}
function worldCard(t) {
  const pct = trackPct(t), n = worldNo(t);
  return `<a class="world w-${t.id}" href="#/track/${t.id}">
    <span class="w-no">CH.${n}</span><span class="w-ic" aria-hidden="true">${t.icon}</span>
    <span class="w-name">${esc(t.tool)}</span>
    <span class="w-app">🏁 ${t.kind === 'intro' ? '이번 단계 목표' : t.kind === 'final' ? '이번 챕터 목표' : '완성할 앱'}: ${esc(t.app)}</span>
    <span class="w-dev">${devLabel(t)}</span>
    <span class="w-stars" aria-label="단계별 ${t.levels.filter(L => levelDone(t, L.lv)).length}개 / ${t.levels.length}개">${stars(t)}</span>
    <span class="w-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
    <span class="w-go">${pct === 100 ? '👑 정복 완료' : pct ? `이어서 하기 ▶ <small>${pct}%</small>` : '입장하기 ▶'}</span></a>`;
}
function pageHome() {
  const x = xpNow(), nq = nextQuest(), started = QUESTS.some(q => isDone(q.id));
  main.innerHTML = `
  <section class="wm-head">
    <div class="wm-title"><span class="kicker">VIBE CODING ADVENTURE</span><h1>형아맨의 바이브코딩 모험</h1>
      <p>코딩을 몰라도 <b>말</b>로 앱을 만들어요. 월드를 골라 스테이지를 하나씩 깨 보세요!</p></div>
    <div id="homeTalk"></div>
  </section>
  ${coachCard('home')}
  <h2 class="sec">🗺️ 월드를 골라요</h2>
  <div class="worlds">${window.TRACKS.map(worldCard).join('')}</div>
  <h2 class="sec">🎒 연구소 시설</h2>
  <ul class="bag">
    <li><a href="#/diag"><span aria-hidden="true">🧭</span><b>현재 수준 알아보기</b><small>1분 진단 · AI이솦 진단</small></a></li>
    <li><a href="#/dict"><span aria-hidden="true">📖</span><b>용어사전</b><small>모르는 말은 눌러서 체험</small></a></li>
    <li><a href="#/prompt"><span aria-hidden="true">🪄</span><b>프롬프트 공식</b><small>AI에게 거는 주문서</small></a></li>
    <li><a href="#/play?k=html"><span aria-hidden="true">🧪</span><b>코드 놀이터</b><small>진짜 코드를 고쳐 보기</small></a></li>
    <li><a href="#/me"><span aria-hidden="true">🏅</span><b>라운지 · 성과 벽</b><small>Lv.${x.lv} · 합격증</small></a></li>
    <li><a href="#/coach"><span aria-hidden="true">🧩</span><b>형아맨 코치</b><small>${ext.on ? '연결됨 ✔' : '실제 화면 도우미'}</small></a></li>
    <li><a href="tools.html"><span aria-hidden="true">🧰</span><b>장비실</b><small>캐릭터·영상·게임·앱 만들기</small></a></li>
    <li><a href="#/learn"><span aria-hidden="true">🌐</span><b>바깥 배움터</b><small>AI이솦 · 무료 강좌 · 가이드</small></a></li>
  </ul>
  <details class="card why"><summary><b>왜 제미나이로 시작해요?</b></summary>
    <ul><li><b>💸 무료예요</b> — 제미나이·AI 스튜디오·안티그래비티 모두 구글 계정으로 무료로 쓸 수 있어요. (사용량 한도는 있어요)</li>
    <li><b>📱 이미 계정이 있어요</b> — 안드로이드폰을 쓰면 구글 계정이 이미 있어요.</li>
    <li><b>🇰🇷 한국어로 말해요</b> — "우리 반 발표 순서 뽑기 앱 만들어줘"처럼 평소 말투로 부탁하면 돼요.</li></ul></details>`;
  const lines = started && nq
    ? [{ t: `연구소에 다시 왔군요! 지금은 Lv.${x.lv} ${x.title}예요.`, pose: 'clap' },
       { t: `다음 스테이지는 CH.${worldNo(nq.track)}의 ${stageNo(nq)} «${nq.title}»이에요. 바로 이어서 가 볼까요?`, pose: 'point_right' }]
    : !nq ? [{ t: '모든 챕터를 마쳤어요!', pose: 'clap' }, { t: '라운지 · 성과 벽에서 합격증을 인쇄해 보세요.', pose: 'talk_open' }]
    : [{ t: '달인연구소에 온 걸 환영해요! 저는 바이브코딩 코치 형아맨이에요 ⚡', pose: 'talk_open' },
       { t: '여기서는 코딩을 몰라도 "말"로 앱을 만들어요. 튜토리얼 → 준비사항 → 수준 체크 → 실습 → 보안 점검, 챕터 순서대로 차근차근 가요.', pose: 'point_right' },
       { t: '무엇부터 할지 모르겠다면 역량 진단실에서 현재 수준을 먼저 확인해 보세요. 처음이라면 과제 접수 데스크의 CH.0 튜토리얼부터 시작해요!', pose: 'encourage' }];
  if (started && nq) lines[1].t += ' 과제 접수 데스크에서 이어서 해도 되고, 달인마을 지도를 둘러봐도 돼요.';
  else if (nq) lines.push({ t: '달인마을에서 건물 간판을 누르면 시설로 들어가요. 연수 자료는 본관 실험동 1층 세미나실에서 볼 수 있어요.', pose: 'point_right' });
  const endLabel = '달인마을 지도 둘러보기 ✔';
  if (!window.RPG) return G.talk($('#homeTalk'), lines, { compact: true, endLabel });

  const { progress, recommended } = researchProgress(nq);
  return window.RPG.village(main, lines, endLabel, progress, recommended);
}

function researchProgress(nq = nextQuest()) {
  const byTrack = Object.fromEntries(window.TRACKS.map(t => [t.id, trackPct(t)]));
  const allPct = questPct(QUESTS);
  const cardIds = new Set(QUESTS.flatMap(q => q.terms));
  const earnedIds = new Set(QUESTS.filter(q => isDone(q.id)).flatMap(q => q.terms));
  const progress = {
    board: allPct, shop: byTrack.prep, tower: store.get('level-check', null) ? 100 : 0,
    library: cardIds.size ? Math.round(earnedIds.size / cardIds.size * 100) : 0,
    lab: questPct(QUESTS.filter(q => !q.track.kind || ['special', 'club'].includes(q.track.id))),
    inn: allPct, lobby: byTrack.tutorial, seminar: byTrack.course,
    canvas: byTrack.canvas, studio: byTrack.aistudio, agent: byTrack.antigravity,
    server: byTrack.security, gate: isDone('x12') ? 100 : 0,
  };
  const suggested = { tutorial: 'board', prep: 'shop', canvas: 'canvas', aistudio: 'studio',
    antigravity: 'agent', security: 'server', course: 'seminar', special: 'lab', club: 'lab' };
  const recommended = nq && {
    room: nq.id === 'x12' ? 'gate' : suggested[nq.track.id] || 'board',
    href: '#/q/' + nq.id,
    title: nq.title,
  };
  return { progress, recommended };
}

/* ---------- 현재 수준 알아보기 (1분 진단 · AI이솦 AI 역량 진단 · AI이솦 CT 테스트) ---------- */
const AISOF = {
  dgns: 'https://www.ebsai.co.kr/dgns/test/dgnsIntro.do',
  ct: 'https://www.ebsai.co.kr/coding/blkCodingCtView.do',
  my: 'https://www.ebsai.co.kr/mypage/lrn/dgns/myDgnsDetailView.do',
  ABCDE: [
    ['A', 'AI 개념 및 원리', '💬 AI와 말하기 · CH.3 대화 퀘스트', ['hallucination', 'context-window', 'token', 'model-compare']],
    ['B', '데이터·수리·알고리즘', '🧪 코드 놀이터 · 🧰 웹의 재료', ['json', 'sheet-db', 'ct', 'o-js-03']],
    ['C', 'AI 구현 및 설계', 'CH.4 업무 앱 · 계획 먼저 시키기', ['plan', 'prd', 'step', 'console']],
    ['D', '창의적 활용·문제해결', '🪄 프롬프트 공식 · 🧰 장비실', ['prompt', 'context', 'example', 'vfx']],
    ['E', 'AI 윤리·인간중심 사고', '🛡️ 안전·보안 · 각 월드의 3단계', ['privacy', 'injection', 'oss-license', 'free-skill-paid-gen']]],
  CT: [['자료처리', ['sheet-db', 'json']], ['추론', ['o-talk-12', 'o-devenv-09']], ['추상화', ['prd', 'plan']], ['일반화', ['skill', 'keep']], ['자동화', ['apps-script', 'agent']]],
  TYPES: ['든든한 리더형', '꾸준한 성장형', '새싹 출발형', '한 걸음 도약형', '실전 연습형', '자신감 앞섬형', '숨은 실력형', '자신감 키움형', '숨은 보석형'],
};
const termChips = (ids) => ids.filter(x => TERM[x]).map(x => `<a class="chip" href="#/t/${x}">${esc(TERM[x].ko)}</a>`).join(' ');
function diagResult(tid, lv, msg, extra = '') {
  const t = window.TRACKS.find(x => x.id === tid);
  store.set('level-check', { tid, lv, at: Date.now() });
  $('#diagOut').innerHTML = `<div class="card" style="margin-top:16px"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><img src="assets/rpg/face.png" alt="" style="width:90px"><div style="flex:1;min-width:220px"><h2>추천: CH.${worldNo(t)} ${t.icon} ${esc(t.tool)} ${partBadge(lv)}</h2><p>${esc(msg)}</p><a class="btn" href="#/track/${tid}?lv=${lv}">여기서 시작하기</a></div></div>${extra}${tid === 'antigravity' || (tid === 'aistudio' && lv >= 2) ? fastLane() : ''}</div>`;
  if (diagLive) { announce('답을 바꿔서 결과를 다시 계산했어요'); return; }
  $('#diagOut h2').tabIndex = -1; $('#diagOut h2').focus();
}
/* 1분 진단 등: 결과를 본 뒤 답을 바꾸면 결과를 바로 다시 계산해요 */
let diagLive = false;
document.addEventListener('change', (e) => {
  const f = e.target.closest && e.target.closest('form#diag, form#ax, form#ctf'); const out = document.getElementById('diagOut');
  if (!f || !out || !out.innerHTML.trim()) return;
  diagLive = true; try { f.requestSubmit(); } finally { diagLive = false; }
});
function pageDiag(params) {
  const m = params ? params.get('m') : '';
  const crumb = (t) => `<div class="crumb"><a href="#/">홈</a> › <a href="#/diag">현재 수준 알아보기</a>${t ? ' › ' + t : ''}</div>`;
  if (!m) {
    const last = store.get('level-check', null), lt = last && window.TRACKS.find(x => x.id === last.tid);
    const C = [
      ['quick', '⚡', '형아맨 1분 진단', '1분 · 5문항', '컴퓨터·AI 경험, 설치, 영어 화면에 대한 5가지 질문으로 바로 출발 월드를 추천해요.', '처음이라면 여기부터'],
      ['aisof', '📊', 'AI이솦 AI 역량 진단', '약 20분 · EBS 무료', 'AI 개념·데이터·구현·활용·윤리 5대 역량과 초·중·고급 수준을 진단받고, 결과를 옮겨 적으면 출발점과 보완할 용어를 알려 줘요.', '선생님 연수 기본'],
      ['ct', '🧩', 'AI이솦 컴퓨팅 사고력 테스트', '게임 5가지 · EBS 무료', '자료처리·추론·추상화·일반화·자동화 게임을 풀고, 낮게 나온 영역을 고르면 먼저 볼 용어와 연습을 알려 줘요.', '생각하는 힘 점검']];
    main.innerHTML = `${crumb('')}<h1>🧭 현재 수준 알아보기</h1><p class="muted">세 가지 중 하나를 골라요. 여러 개를 해 보면 더 정확해요. 결과는 이 기기에만 저장돼요.</p>
    ${lt ? `<p class="card" style="margin-top:12px">지난 추천: <b>${lt.icon} ${esc(lt.tool)}</b> ${partBadge(last.lv)} · <a href="#/track/${last.tid}?lv=${last.lv}">이어서 하기 ▶</a></p>` : ''}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px;margin-top:16px">${C.map(([id, ic, n, meta, d, tag]) => `
      <a class="card" href="#/diag?m=${id}" style="margin:0;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:6px">
        <span class="small muted">${esc(tag)}</span><span style="font-size:40px" aria-hidden="true">${ic}</span><b style="font-size:1.2em">${esc(n)}</b><span class="small muted">${esc(meta)}</span><span>${esc(d)}</span><span class="btn" style="margin-top:auto;align-self:flex-start">선택하기 ▶</span></a>`).join('')}</div>
    <p class="muted small" style="margin-top:14px">AI이솦(EBS 소프트웨어·인공지능 교육)은 로그인이 필요해요. 학생 실명·개인정보는 이 페이지 어디에도 적지 않아요.</p>`;
    return;
  }
  if (m === 'quick') {
    const D = window.DIAG;
    main.innerHTML = `${crumb('1분 진단')}<h1>⚡ 형아맨 1분 진단</h1><p class="muted">정답은 없어요. 편하게 골라 주세요. 어디서 시작하면 좋을지 형아맨이 추천해 드려요.</p>
    <form id="diag" class="grid" style="margin-top:16px">${D.map((d, i) => `
      <fieldset class="card" style="margin:0"><legend><b>${i + 1}. ${esc(d.q)}</b></legend>
      ${d.o.map(([t, v], j) => `<label class="ck"><input type="radio" name="d${i}" value="${v}" ${j === 0 ? 'required' : ''}> ${esc(t)}</label>`).join('')}</fieldset>`).join('')}
      <button class="btn big">결과 보기</button></form><div id="diagOut" aria-live="polite"></div>`;
    $('#diag').onsubmit = (e) => {
      e.preventDefault();
      const s = D.reduce((a, _, i) => a + +(new FormData(e.target).get('d' + i) || 0), 0);
      const r = s <= 3 ? ['canvas', 1, '휴대폰으로 바로 되는 제미나이 캔버스(CH.3) PART 1부터 시작해요. 10분이면 첫 페이지가 나와요!']
        : s <= 6 ? ['canvas', 2, '제미나이 캔버스(CH.3) PART 2가 딱 맞아요. PART 1은 훑어보고 넘어가도 좋아요.']
        : s <= 8 ? ['aistudio', 1, '저장되는 업무 앱에 도전할 때예요. 구글 AI 스튜디오(CH.4) PART 1부터 가 볼까요?']
        : ['antigravity', 1, 'AI 일꾼(에이전트)을 부릴 준비가 됐어요. 안티그래비티(CH.5) PART 1 + 화면 번역표와 함께!'];
      diagResult(...r, `<p class="small muted" style="margin-top:10px">더 정확히 알고 싶다면 <a href="#/diag?m=aisof">AI이솦 AI 역량 진단</a>도 해 보세요.</p>`);
    };
    return;
  }
  if (m === 'aisof') {
    const sel = (id, opts, def) => `<select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v === def ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    main.innerHTML = `${crumb('AI이솦 AI 역량 진단')}<h1>📊 AI이솦 AI 역량 진단</h1>
    <ol class="card" style="padding-left:2em"><li><a href="${AISOF.dgns}" target="_blank" rel="noopener">AI이솦 AI 역량 진단 ↗<span class="sr-only"> (새 창)</span></a>에서 로그인하고 진단을 받아요. 선생님은 <b>AI 에듀케이터</b>(자가+역량 진단), 학생은 AI 탐험가(13세 이하)·퓨처 메이커(19세 이하)를 골라요. 약 20분.</li>
    <li>결과 리포트(<a href="${AISOF.my}" target="_blank" rel="noopener">마이페이지 › 나의 역량 진단 ↗<span class="sr-only"> (새 창)</span></a>)의 수준·강점·보완 역량을 아래에 옮겨요.</li></ol>
    <form id="ax" class="grid" style="margin-top:16px">
      <fieldset class="card" style="margin:0"><legend><b>1. 진단 수준</b></legend>
        <label class="lb" for="axL">역량 진단 결과 수준</label>${sel('axL', [['0', '자가 진단만 (수준 없음)'], ['1', '초급 · 기억·이해'], ['2', '중급 · 적용·분석'], ['3', '고급 · 평가·창작']], '1')}
        <label class="lb" for="axT">AI 학습 유형 (선택)</label>${sel('axT', [['', '모름 · 건너뛰기'], ...AISOF.TYPES.map(t => [t, t])], '')}</fieldset>
      <fieldset class="card" style="margin:0"><legend><b>2. 5대 역량 — 강점·보완</b></legend>
        ${AISOF.ABCDE.map(([k, n]) => `<label class="lb" for="ax${k}">${k} ${esc(n)}</label>${sel('ax' + k, [['1', '강점'], ['0', '보통'], ['-1', '보완 필요']], '0')}`).join('')}</fieldset>
      <fieldset class="card" style="margin:0"><legend><b>3. 우리 교실 보충 질문</b></legend>
        <label class="lb" for="axI">프로그램 설치는?</label>${sel('axI', [['0', '설치는 무서워요'], ['1', '안내가 있으면 해요'], ['2', '자주 해요']], '1')}
        <label class="lb" for="axEng">영어 화면이 나오면?</label>${sel('axEng', [['0', '당황해요'], ['1', '번역하면서 해요'], ['2', '괜찮아요']], '1')}</fieldset>
      <button class="btn big">결과 보기</button></form><div id="diagOut" aria-live="polite"></div>`;
    $('#ax').onsubmit = (e) => {
      e.preventDefault();
      const v = (id) => $('#' + id).value, L = +v('axL'), T = v('axT'), I = +v('axI'), E = +v('axEng'), s = {};
      AISOF.ABCDE.forEach(([k]) => s[k] = +v('ax' + k));
      const notes = []; let w, l;
      if (L === 0) { w = 'canvas'; l = 1; notes.push('역량 진단 수준이 없어서 CH.3 PART 1부터 시작해요. 1분 진단도 함께 해 보세요.'); }
      else if (L === 1) { w = 'canvas'; l = (s.C > 0 || s.D > 0) ? 2 : 1; }
      else if (L === 2) { if (s.C > 0 || s.B > 0) { w = 'aistudio'; l = 1; } else { w = 'canvas'; l = 3; } }
      else { w = 'aistudio'; l = 2; if (I >= 1 && E >= 1 && s.C >= 0) { w = 'antigravity'; l = 1; } }
      if (['숨은 실력형', '숨은 보석형', '자신감 키움형'].includes(T) && L > 0) notes.push(`‘${T}’은 생각보다 실력이 높게 나온 유형이에요. 쉽게 느껴지면 한 단계 위로 넘어가도 좋아요.`);
      if (T === '자신감 앞섬형') notes.push('‘자신감 앞섬형’은 매 퀘스트 끝에 “점검시키기”로 AI 결과를 확인하는 습관부터 들여요.');
      if (T === '새싹 출발형' && w !== 'canvas') { w = 'canvas'; l = 1; notes.push('‘새싹 출발형’이라 CH.3 PART 1부터 차근차근 가요.'); }
      if (s.E < 0 && (w === 'antigravity' || (w === 'aistudio' && l >= 2))) { w = 'aistudio'; l = 1; notes.push('E 윤리 역량이 보완 필요로 나와, 학교 데이터를 저장하기 전에 🛡️ 안전 용어부터 봐요.'); }
      if (w === 'antigravity' && (I === 0 || E === 0)) { w = 'aistudio'; l = Math.max(l, 2); notes.push('설치나 영어 화면이 아직 부담돼서 CH.4에서 더 다져요.'); }
      const weak = AISOF.ABCDE.filter(([k]) => s[k] < 0);
      const tname = window.TRACKS.find(x => x.id === w).tool;
      diagResult(w, l, `AI이솦 ${['자가 진단', '초급', '중급', '고급'][L]} 결과를 반영한 출발점이에요.`,
        `${notes.map(n => `<p class="small">• ${esc(n)}</p>`).join('')}
        ${weak.length ? `<h3 style="margin-top:12px">보완 역량 처방</h3>${weak.map(([k, n, room, ids]) => `<p><b>${k} ${esc(n)}</b> → ${esc(room)}<br>${termChips(ids)}</p>`).join('')}` : '<p class="small">보완 역량이 없어요. 추천 월드의 퀘스트를 바로 시작해요.</p>'}
        <p class="small muted">월드 하나를 정복하면 AI이솦 레벨업·수료 진단으로 성장을 확인해요.</p>`);
    };
    return;
  }
  if (m === 'ct') {
    main.innerHTML = `${crumb('AI이솦 컴퓨팅 사고력 테스트')}<h1>🧩 AI이솦 컴퓨팅 사고력 테스트</h1>
    <ol class="card" style="padding-left:2em"><li><a href="${AISOF.ct}" target="_blank" rel="noopener">AI이솦 CT 테스트 ↗<span class="sr-only"> (새 창)</span></a>에서 로그인하고 5가지 게임형 테스트를 제한 시간 안에 풀어요.</li><li>영역마다 나온 결과를 아래에 골라요.</li></ol>
    <form id="ctf" class="grid" style="margin-top:16px">${AISOF.CT.map(([n], i) => `
      <fieldset class="card" style="margin:0"><legend><b>${i + 1}. ${esc(n)}</b></legend>
      ${[['2', '잘했어요'], ['1', '보통이에요'], ['0', '어려웠어요']].map(([v, t], j) => `<label class="ck"><input type="radio" name="c${i}" value="${v}" ${j === 0 ? 'required' : ''}${v === '1' ? ' checked' : ''}> ${t}</label>`).join('')}</fieldset>`).join('')}
      <button class="btn big">결과 보기</button></form><div id="diagOut" aria-live="polite"></div>`;
    $('#ctf').onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target), sc = AISOF.CT.map((_, i) => +f.get('c' + i)), sum = sc.reduce((a, b) => a + b, 0);
      const low = AISOF.CT.filter((_, i) => sc[i] === 0);
      const r = sum <= 3 ? ['canvas', 1, '생각을 나누는 연습부터! 제미나이 캔버스(CH.3) PART 1에서 “한 번에 하나씩” 말하는 법을 익혀요.']
        : sum <= 6 ? ['canvas', 2, '기본 사고력은 충분해요. 캔버스(CH.3) PART 2에서 고치고 다듬는 연습을 해요.']
        : sum <= 8 ? ['aistudio', 1, '규칙과 순서를 잘 잡아요. 데이터를 저장하는 AI 스튜디오 업무 앱에 도전해요.']
        : ['aistudio', 2, '사고력이 탄탄해요. AI 스튜디오(CH.4) PART 2에서 시트 연결까지 가 봐요. 설치가 괜찮다면 안티그래비티도 좋아요.'];
      diagResult(...r, low.length ? `<h3 style="margin-top:12px">어려웠던 영역 먼저 채우기</h3>${low.map(([n, ids]) => `<p><b>${esc(n)}</b> → ${termChips(ids)}</p>`).join('')}` : '<p class="small">어려웠던 영역이 없어요. 바로 퀘스트를 시작해요!</p>');
    };
    return;
  }
  notFound();
}

/* ---------- 퀘스트(월드 고르기) ---------- */
/* 유경험자 30분 핵심 코스: 에이전트 워크플로 → 보안 PART 3 → 배포 체크리스트 */
const fastLane = () => `<a class="fast-lane" href="#/track/antigravity?lv=2"><span aria-hidden="true">⚡</span><b>유경험자 30분 핵심 코스</b><span class="small">① 에이전트 워크플로(CH.5 PART 2) → ② 보안 점검 PART 3 → ③ 배포 체크리스트(STAGE 3-5)</span></a><p class="small muted" style="margin:-4px 0 10px">바로 가기: <a href="#/track/antigravity?lv=2">① CH.5 PART 2</a> · <a href="#/track/security?lv=3">② CH.6 PART 3</a> · <a href="#/q/x12">③ 출시 전 체크리스트</a></p>`;
function pageQuests() {
  const narrow = matchMedia('(max-width: 700px)').matches;
  const T = window.TRACKS, by = (k) => T.filter(t => (t.kind || 'world') === k);
  const diagLast = store.get('level-check', null);
  const diagCard = `<a class="world w-diag" href="#/diag"><span class="w-no">CH.${CH_DIAG}</span><span class="w-ic" aria-hidden="true">🗼</span>
    <span class="w-name">나의 수준 체크</span><span class="w-app">🏁 내게 맞는 실습 출발점 찾기</span><span class="w-dev">📱 휴대폰 · 💻 PC · 1분</span>
    <span class="w-stars">${diagLast ? '★' : '☆'}</span><span class="w-bar" aria-hidden="true"><i style="width:${diagLast ? 100 : 0}%"></i></span>
    <span class="w-go">${diagLast ? '✅ 진단 완료 · 다시 하기 ▶' : '진단하기 ▶'}</span></a>`;
  const part = (n, title, desc, cards) => `<section class="chap"><h2 class="sec"><span class="kicker">${['', '1부', '2부', '3부', '4부'][n]}</span> ${title}</h2><p class="small muted" style="margin:-4px 0 10px">${desc}</p><div class="worlds">${cards}</div></section>`;
  main.innerHTML = `<a class="class-banner" href="#/classes"><span aria-hidden="true">🗂️</span><b>연수 자료실 — 연수별 자료 모아 보기</b><small>오늘 연수: 내 앱, 설계부터 바이브코딩까지</small></a>
  <h1>📜 과제 접수 데스크 — 챕터 순서대로</h1><p class="muted">튜토리얼 → 준비사항 → 나의 수준 체크 → 실습(앱 만들기) → 보안 점검 순서로 차근차근 배워요. 실습은 <b>교실을 왼쪽, 도구를 오른쪽</b>에 띄워 놓고 해요. 기록은 이 기기에만 저장돼요 (로그인 없음).</p>
  <nav class="ch-jump" aria-label="챕터 바로 가기">${T.map(t => `<button type="button" class="chip" data-jump="ch-${t.id}" aria-label="CH.${worldNo(t)} ${esc(t.tool)} 스테이지로">CH.${worldNo(t)} ${t.icon}</button>`).join('')}</nav>
  ${fastLane()}
  ${part(1, '시작하기', '교실 사용법과 옆에 띄우기, 실습 전 준비물, 내 수준 확인', by('intro').map(worldCard).join('') + diagCard)}
  ${part(2, '실습 — 앱 만들기', '도구 하나가 챕터 하나예요. 처음이면 CH.3, 경험자는 진단 결과대로 시작해요.', by('world').map(worldCard).join(''))}
  ${part(3, '보안 점검과 출시', '만든 앱을 공개하기 전에 꼭 거치는 마지막 챕터예요.', by('final').map(worldCard).join(''))}
  ${by('extra').length ? part(4, '더 해 보기 — 활용 실습', '2시간 완성 코스, 특수교육 맞춤 화면, 정보 동아리 실습처럼 목적에 맞게 골라서 해요.', by('extra').map(worldCard).join('')) : ''}
  <h2 class="sec" id="chList">📋 챕터별 스테이지 <button type="button" class="chip" id="chAll">모두 펼치기</button></h2>
  ${T.map(t => { const open = !narrow || t === (nextQuest() || {}).track; return `<details class="ch-fold" id="ch-${t.id}"${open ? ' open' : ''}><summary><h3 class="sec">CH.${worldNo(t)} · ${t.icon} ${esc(t.tool)} <span class="small muted">${trackPct(t)}%</span></h3></summary>${zones(t, 'h4')}</details>`; }).join('')}`;
  $$('[data-jump]').forEach(b => b.onclick = () => { const d = document.getElementById(b.dataset.jump); d.open = true; d.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); d.querySelector('summary').focus({ preventScroll: true }); });
  $('#chAll').onclick = () => { const all = $$('.ch-fold'); const open = all.some(d => !d.open); all.forEach(d => d.open = open); $('#chAll').textContent = open ? '모두 접기' : '모두 펼치기'; };
}
function zones(t, hl = 'h3') {
  const nq = nextQuest(t);
  return t.levels.map(L => `
    <section class="zone lvz${L.lv}" aria-labelledby="lv-${t.id}-${L.lv}">
      <${hl} class="zone-h" id="lv-${t.id}-${L.lv}">${partBadge(L.lv)} ${esc(L.goal)} ${levelDone(t, L.lv) ? '<span class="zone-clear">CLEAR ★</span>' : ''}</${hl}>
      <ol class="stages">${L.quests.map((q, i) => { const d = isDone(q.id), nx = q === nq; return `<li><a class="stage ${d ? 's-done' : nx ? 's-next' : ''}" href="#/q/${q.id}"${nx ? ' aria-current="step"' : ''}>
        <span class="s-no">${L.lv}-${i + 1}</span><span class="s-ic" aria-hidden="true">${d ? '★' : nx ? '▶' : '⚔️'}</span><span class="s-t">${esc(q.title)}</span>${d ? '<span class="sr-only"> (완료)</span>' : nx ? '<span class="s-now">NOW</span><span class="sr-only"> (다음 차례)</span>' : ''}</a></li>`; }).join('')}</ol>
    </section>`).join('');
}
const levelList = zones;
/* 안티그래비티: 설치 2개 안내 */
function antiSetup() {
  const C = window.COACH_LINKS || {};
  return `<section class="card setup" aria-labelledby="setupH"><h2 id="setupH">🧰 준비물: 프로그램 2개를 설치해요</h2>
  <p>안티그래비티는 인터넷 창이 아니라 <b>윈도우 프로그램</b>이에요. 그래서 형아맨도 <b>바탕화면 위에 겹쳐서</b> 도와주는 데스크톱 도우미로 함께해요.</p>
  <ol class="setup-steps">
    <li><b>① 안티그래비티 설치</b><span>구글 공식 사이트에서 윈도우용을 받아 설치해요.</span><a class="btn ghost" href="https://antigravity.google/download" target="_blank" rel="noopener">안티그래비티 받기 ↗<span class="sr-only"> (새 창)</span></a></li>
    <li><b>② 형아맨 데스크톱 도우미 받기</b><span>설치 없이 바로 실행되는 프로그램(.exe)이에요. 파란 경고창이 뜨면 <b>[추가 정보] → [실행]</b>을 눌러요.</span>${C.desktop ? `<a class="btn ghost" href="${esc(C.desktop)}" target="_blank" rel="noopener">형아맨 도우미 받기 ↗<span class="sr-only"> (새 창)</span></a>` : ''}</li>
    <li><b>③ 형아맨을 먼저 켜요</b><span>형아맨이 바탕화면에 나타나면, 안티그래비티와 연결하는 도우미를 알아서 설치해요.</span></li>
    <li><b>④ 그다음 안티그래비티를 켜요</b><span>프로젝트에서 대화를 시작하면 형아맨이 화면 위에서 퀘스트를 안내하고, 파일 수정·실행·테스트를 알아서 확인해요.</span></li>
  </ol>
  <p class="small muted" style="margin:8px 0 0">학교 PC에서 설치가 막히면 정보 담당 선생님께 “안티그래비티와 형아맨 도우미 실행 허용”을 요청하세요. 설치가 어려우면 이 페이지의 퀴즈·체크로도 진행할 수 있어요.</p></section>`;
}
/* 챕터 핵심 용어 3~5개 (스테이지 보상 용어 중 많이 나오는 순) */
function coreTerms(t, n = 5) {
  const c = {}; t.levels.forEach(L => L.quests.forEach(q => (q.terms || []).forEach((x, i) => { if (TERM[x]) c[x] = (c[x] || 0) + 10 - Math.min(i, 5) + (L.lv === 1 ? 2 : 0); })));
  const ids = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, n);
  if (ids.length < 3) return '';
  return `<div class="core-terms"><b>🔑 이 챕터 핵심 용어</b>${ids.map(x => `<a class="chip" href="#/t/${x}">${esc(TERM[x].ko)}</a>`).join('')}<a class="small" href="#/dict?mk=1">📌 복습함</a></div>`;
}
/* 막혔을 때: 에러 메시지 복사해 고치기 · 되돌리기 (CH.3~CH.4) */
const FIX_PROMPT = '아래 에러 메시지가 났어. 원인을 쉬운 말로 먼저 설명하고, 고쳐야 할 부분만 바꿔 줘. 나머지 기능과 디자인은 그대로 둬.\n[에러 메시지 붙여 넣기]';
const UNDO_PROMPT = '방금 바꾼 것 때문에 안 되던 게 생겼어. 바로 전 버전으로 되돌려 줘. 그다음 무엇을 바꾸다 문제가 생겼는지 알려 줘.';
function debugGuide(t, open = false) {
  if (!/^(canvas|aistudio)$/.test(t.id)) return '';
  const cv = t.id === 'canvas';
  return `<details class="card debug-guide"${open ? ' open' : ''}><summary><b>🐞 막혔을 때 — 에러 고치기 · 되돌리기</b></summary>
    <ol class="steps">
      <li><b>빨간 글씨·에러 문구를 그대로 복사</b>해요. ${cv ? '캔버스 미리보기에 오류가 뜨면 [오류 수정] 버튼이 보일 때가 있어요. 없으면 문구를 복사해요.' : '미리보기가 하얗게 나오면 <kbd>F12</kbd> → Console(콘솔)의 빨간 줄을 복사해요.'}</li>
      <li>아래 문장 뒤에 붙여 넣어 보내요. <b>“고칠 부분만, 나머지는 그대로”</b>가 핵심이에요.<div class="copybox" style="margin-top:6px">${esc(FIX_PROMPT)}</div><button type="button" class="btn ghost sm" data-copy="${esc(FIX_PROMPT)}">📋 복사하기</button></li>
      <li>고칠수록 더 망가지면 <b>되돌려요.</b> ${cv ? '캔버스 위쪽의 버전 기록(이전 버전)에서 잘 되던 때로 돌아가거나,' : '대화 기록에서 잘 되던 때의 버전으로 복원하거나,'} 아래 문장을 보내요.<div class="copybox" style="margin-top:6px">${esc(UNDO_PROMPT)}</div><button type="button" class="btn ghost sm" data-copy="${esc(UNDO_PROMPT)}">📋 복사하기</button></li>
      <li>잘 될 때마다 <b>“지금 코드를 처음부터 끝까지 보여 줘”</b>로 받아 메모장에 저장(백업)해요. 같은 에러가 3번 반복되면 새 대화에서 설계서 + 백업 코드로 다시 시작해요.</li>
    </ol></details>`;
}
/* 학습 도구 역할 구분표 (CH.1 준비사항 · 바깥 배움터) */
const ROLE_TABLE = `<section class="card role-card" aria-labelledby="roleH"><h2 id="roleH" class="sec" style="margin-top:0">🧭 어떤 도구로 무엇을 배우나요?</h2>
  <p class="small muted" style="margin:0 0 6px">세 곳은 경쟁이 아니라 <b>순서</b>예요. 원리 → 무설치 실습 → 실전 확장으로 이어져요.</p>
  <table class="role-tbl"><thead><tr><th scope="col">단계</th><th scope="col">무엇을</th><th scope="col">어디서</th></tr></thead><tbody>
    <tr><th scope="row" data-l="단계">① 기초 원리</th><td data-l="무엇을">AI 기초 원리 · 컴퓨팅 사고력 · 5종 AI(ChatGPT · Gemini · Claude · EXAONE · Solar) 무료 비교 실습(하루 4만 토큰)</td><td data-l="어디서"><a href="https://www.ebsai.co.kr/" target="_blank" rel="noopener">EBS AI이솦<span class="sr-only"> (새 창)</span></a></td></tr>
    <tr><th scope="row" data-l="단계">② 무설치 입문</th><td data-l="무엇을">설치 없이 첫 앱 · 구글 시트 연동 · 연수 공통 실습</td><td data-l="어디서">구글 — <a href="#/track/canvas">제미나이 캔버스</a> · <a href="#/track/aistudio">AI 스튜디오</a> · <a href="#/track/antigravity">안티그래비티</a></td></tr>
    <tr><th scope="row" data-l="단계">③ 실전 확장</th><td data-l="무엇을">본격 실전 · 대규모 수정 · 자동화. 이 교실에서 배운 <b>용어 · 5칸 프롬프트 · 개발 사이클 · 보안 원칙</b>을 그대로 써요.</td><td data-l="어디서">Claude Code · Codex (<a href="tools.html#app">장비실 › 앱 만들기</a>)</td></tr>
  </tbody></table></section>`;
function pageTrack(id, params) {
  const t = window.TRACKS.find(x => x.id === id); if (!t) return notFound();
  const lv = +params.get('lv') || 0, nq = nextQuest(t), pct = trackPct(t);
  main.innerHTML = `<div class="crumb"><a href="#/">달인마을 지도</a> › CH.${worldNo(t)}</div>
  <section class="world-head w-${t.id}"><span class="w-no">CH.${worldNo(t)}</span>
    <h1><span aria-hidden="true">${t.icon}</span> ${esc(t.tool)}</h1>
    <p>🏁 ${t.kind === 'intro' ? '이번 단계 목표' : t.kind === 'final' ? '이번 챕터 목표' : '완성할 앱'}: <b>${esc(t.app)}</b> · <span class="nw">${devLabel(t)}</span></p>
    <div class="w-bar" role="img" aria-label="월드 진행 ${pct}%"><i style="width:${pct}%"></i></div>
    <div class="row" style="margin-top:10px"><a class="btn ghost" href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.openAs || t.tool)} 열기 ↗<span class="sr-only"> (새 창)</span></a>${id === 'antigravity' ? '<a class="btn ghost" href="#/anti">🔤 화면 번역표</a>' : ''}</div></section>
  <div id="wTalk"></div>
  ${coreTerms(t)}
  ${id === 'prep' ? ROLE_TABLE : ''}
  ${id === 'antigravity' ? antiSetup() + sideCard(t) : sideCard(t)}
  ${debugGuide(t)}
  ${zones(t, 'h2')}`;
  const lines = [{ t: t.why, pose: 'talk_open' },
    id === 'antigravity' ? { t: '이 월드는 PC에서만 할 수 있어요. 아래 준비물 2개를 먼저 설치해 주세요!', pose: 'point_right' }
      : DEV.mobile ? { t: '휴대폰이면 여기서 퀘스트를 읽고, 제미나이 앱에서 따라 한 다음 돌아와 확인하면 돼요.', pose: 'point_right' }
      : { t: `PC라면 [오른쪽에 ${t.tool} 띄우기]를 누르고, 이 교실은 윈도우 키 + ←로 왼쪽 반에 붙여요. 왼쪽에서 읽고 오른쪽에서 따라 해요!`, pose: 'point_right' },
    nq ? { t: `아래에서 하고 싶은 스테이지를 골라요. 순서대로라면 ${stageNo(nq)} «${nq.title}»부터예요.`, pose: 'encourage' } : { t: '이 챕터를 모두 끝냈어요! 다음 챕터로 가 볼까요?', pose: 'clap' }];
  G.talk($('#wTalk'), lines, { compact: true, endLabel: '알겠어요 ✔' });
  if (lv) { const el = $(`#lv-${id}-${lv}`); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 50); }
}

/* ---------- 연수실: 이 페이지 하나로 연수 진행 ---------- */
function pageClass(parts) {
  const C = window.CLASS, F = window.CLASS_FILES || [];
  if (!C) return notFound();
  parts = Array.isArray(parts) ? parts : [parts];
  const N = C.steps.length, n = Math.min(Math.max(parseInt(parts[0], 10) || 0, 0), N);
  const st = n ? C.steps[n - 1] : null;
  let tool = null;
  if (st && st.tracks) { tool = st.tracks[parts[2]] ? parts[2] : (st.tracks[store.get('class-tool', '')] ? store.get('class-tool', '') : null); if (st.tracks[parts[2]]) store.set('class-tool', parts[2]); }
  const subs = st ? (st.tracks ? (tool ? st.tracks[tool].subs : []) : (st.subs || [])) : [];
  const m = subs.length ? Math.min(Math.max(parseInt(parts[1], 10) || 0, 0), subs.length - 1) : 0;
  const href = (i, j, tl) => `#/class/${i}${j != null ? '/' + j : ''}${tl ? '/' + tl : ''}`;
  const nextHref = () => m < subs.length - 1 ? href(n, m + 1, tool) : (n < N ? href(n + 1) : href(0));
  const prevHref = () => m > 0 ? href(n, m - 1, tool) : (n > 1 && C.steps[n - 2] ? href(n - 1) : href(0));
  const tabs = [['📣', '오늘의 안내'], ...C.steps.map(x => [x.icon, x.title.split(' — ')[0]])];
  const nav = `<nav class="cl-toc" aria-label="연수 페이지"><a href="#/classes" class="cl-arch">🗂️ 연수 자료실</a>${tabs.map(([ic, t], i) => `<a href="${href(i)}"${i === n ? ' aria-current="page" class="on"' : ''}><small>${i ? i + '단계' : '안내'}</small>${ic} ${esc(t)}</a>`).join('')}</nav>`;
  const files = `<section class="card cl-dl" aria-labelledby="dlH"><h2 id="dlH" class="sec" style="margin-top:0">📥 자료 바로 받기</h2>
    <div class="cl-files">${F.map((f, i) => `<button type="button" class="cl-file" data-dl="${i}"><span aria-hidden="true">${f.icon}</span><b>${esc(f.title)}</b><small>${esc(f.small)} · .md</small></button>`).join('')}
    <button type="button" class="cl-file" id="dlAll"><span aria-hidden="true">📦</span><b>세 파일 한 번에</b><small>차례로 내려받아요</small></button></div>
    <p class="small muted" style="margin:8px 0 0">.md 파일은 메모장·한글·구글 문서에서 열려요. <button type="button" class="btn ghost sm" data-copy="https://dalinlab.kr/apps/vibe-glossary/#/class">🔗 이 페이지 주소 복사</button> <button type="button" class="btn ghost sm" onclick="print()">🖨️ 인쇄</button></p></section>`;
  const box = (label, text, primary) => `<div class="cl-pr"><div class="cl-pr-h"><b>${esc(label)}</b></div><pre class="copybox">${esc(text)}</pre>
    <div class="row" style="margin-top:8px">${primary ? `<button type="button" class="btn" data-copy="${esc(text)}" data-next="${esc(nextHref())}">📋 복사하고 ${m < subs.length - 1 ? '다음 단계로' : (n < N ? '다음 페이지로' : '처음으로')} ▶</button><button type="button" class="btn ghost sm" data-copy="${esc(text)}">복사만 하기</button>` : `<button type="button" class="btn ghost sm" data-copy="${esc(text)}">📋 복사하기</button>`}</div></div>`;
  const cards = (arr) => `<div class="cl-tips">${arr.map(([ic, t, d]) => `<div class="card"><b><span aria-hidden="true">${ic}</span> ${esc(t)}</b><p class="small" style="margin:4px 0 0">${esc(d)}</p></div>`).join('')}</div>`;
  let body;
  if (n === 0) {
    body = `<section class="card"><h2 class="sec" style="margin-top:0">🎯 오늘의 학습 목표</h2>${cards(C.goals.map(([ic, t, d], i) => [ic, `${i + 1}. ${t}`, d]))}</section>
    ${files}
    <section class="card"><h2 class="sec" style="margin-top:0">🧭 오늘 이렇게 진행해요</h2><ol class="cl-flow">${C.steps.map((x, i) => `<li><a href="${href(i + 1)}"><span aria-hidden="true">${x.icon}</span><b>${esc(x.title.split(' — ')[0])}</b><small>${esc(x.title.split(' — ')[1] || '')}</small></a></li>`).join('')}</ol>
    <p class="small" style="margin:10px 0 0">🪟 진행 내내 이 교실은 화면 왼쪽, AI 도구는 오른쪽에 띄워 두고 해요. 단계마다 프롬프트를 [📋 복사하고 다음 단계로]로 가져가면 화면도 다음 단계로 넘어가요.</p></section>`;
  } else {
    const head = `<h2 class="sec cl-h" id="clH" style="margin-top:0"><span><span class="kicker">${n}단계</span> ${st.icon} ${esc(st.title)}</span>${st.tracks ? '<button type="button" class="btn ghost sm" id="toolWhy">🧭 도구 고르기</button>' : ''}</h2>`;
    if (!st.subs && !st.tracks) {
      body = `<section class="card cl-step" aria-labelledby="clH">${head}<ol class="steps">${st.what.map(w => `<li>${esc(w)}</li>`).join('')}</ol>
      ${st.ideas ? `<h3 class="cl-sh">💡 아이디어가 없다면 — 이런 앱 어때요?</h3>${cards(st.ideas)}<p class="small muted" style="margin:6px 0 0">마음에 드는 걸 골라 “누가 · 언제 · 무엇을” 한 줄로 바꿔 소개해요.</p>` : ''}
      ${st.links ? `<div class="row" style="margin-top:10px">${st.links.map(([nm, h]) => `<a class="btn ghost sm" href="${esc(h)}">${esc(nm)} →</a>`).join('')}</div>` : ''}</section>${files}`;
    } else {
      const picker = st.tracks ? `<div class="cl-pick" role="group" aria-label="쓸 도구 고르기">${Object.entries(st.tracks).map(([k, tr]) => `<a class="cl-pickb${k === tool ? ' on' : ''}" href="${href(n, 0, k)}"${k === tool ? ' aria-current="true"' : ''}><span aria-hidden="true">${tr.icon}</span><b>${esc(tr.label)}</b><small>${esc(tr.small)}</small></a>`).join('')}</div>` : '';
      const stepper = subs.length ? `<ol class="cl-stepper" aria-label="세부 단계">${subs.map((x, j) => `<li><a href="${href(n, j, tool)}" class="${j === m ? 'on' : j < m ? 'done' : ''}"${j === m ? ' aria-current="step"' : ''}>${j < m ? '✔ ' : ''}${esc(x.n)}</a></li>`).join('')}</ol>` : '';
      const x = subs[m];
      let sub = '';
      if (!x) sub = '<p class="hint">👆 먼저 위에서 내가 쓸 도구를 골라요. 고르면 그 도구에 맞는 순서가 나와요.</p>';
      else {
        let inner = '';
        if (x.kind === 'tips') inner = cards(C.tips);
        else if (x.kind === 'faq') inner = C.faq.map(([q, a]) => `<details class="card cl-faq"><summary><b>Q. ${esc(q)}</b></summary><p style="margin:8px 0 0">${esc(a)}</p></details>`).join('');
        else inner = `${x.do ? `<h3 class="cl-sh">👉 이렇게 해요</h3><ol class="steps">${x.do.map(w => `<li>${esc(w)}</li>`).join('')}</ol>` : ''}
          ${x.expect ? `<div class="box easy"><b>🤖 AI는 이렇게 답해요</b>${x.expect.map(w => `<p style="margin:4px 0 0">${esc(w)}</p>`).join('')}</div>` : ''}
          ${x.check ? `<h3 class="cl-sh">✅ 확인해요</h3>${x.check.map(w => `<label class="ck"><input type="checkbox"> ${esc(w)}</label>`).join('')}` : ''}
          ${x.prompt ? box('🪄 ' + x.n + ' — 오른쪽 AI에 붙여 넣을 문장', x.prompt, true) : ''}
          ${x.alt ? box(x.alt[0], x.alt[1]) : ''}${x.more ? box(x.more[0], x.more[1]) : ''}`;
        sub = `<section class="card cl-sub" aria-labelledby="subH"><h3 id="subH" class="cl-subh">${esc(x.n)}</h3>${x.why ? `<p class="hint" style="margin:6px 0 10px">💡 ${esc(x.why)}</p>` : ''}${inner}
          <nav class="cl-subnav" aria-label="세부 단계 이동"><a class="btn ghost sm" href="${prevHref()}">◀ 이전</a><a class="btn sm" href="${nextHref()}">${m < subs.length - 1 ? '다음 단계 ▶' : (n < N ? `${esc(tabs[n + 1][1])}로 ▶` : '처음으로 ↺')}</a></nav></section>`;
      }
      body = `<section class="card cl-step" aria-labelledby="clH">${head}${st.intro ? `<p style="margin:4px 0 10px">${esc(st.intro)}</p>` : ''}${picker}${stepper}</section>${sub}
      ${st.links ? `<div class="row" style="margin-top:10px">${st.links.map(([nm, h]) => `<a class="btn ghost sm" href="${esc(h)}">${esc(nm)} →</a>`).join('')}</div>` : ''}`;
    }
  }
  const pager = `<nav class="cl-pager" aria-label="이전·다음 페이지">${n > 0 ? `<a class="btn ghost" href="${href(n - 1)}">◀ ${esc(tabs[n - 1][1])}</a>` : '<span></span>'}<span class="cl-pg">${n + 1} / ${N + 1}</span>${n < N ? `<a class="btn ghost" href="${href(n + 1)}">${esc(tabs[n + 1][1])} ▶</a>` : '<a class="btn ghost" href="#/class/0">처음으로 ↺</a>'}</nav>`;
  main.innerHTML = `<header class="cl-head"><span class="kicker">TEACHER WORKSHOP</span><h1>📣 연수실 — ${esc(C.title)}</h1><p>${esc(C.sub)}</p></header>
  ${nav}${body}${pager}`;
  const save = (f) => { const b = new Blob(['﻿' + f.body()], { type: 'text/markdown;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.file; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  $$('[data-dl]').forEach(b => b.onclick = () => { save(F[+b.dataset.dl]); announce(F[+b.dataset.dl].title + ' 내려받았어요'); });
  if ($('#dlAll')) $('#dlAll').onclick = () => F.forEach((f, i) => setTimeout(() => save(f), i * 600));
  if ($('#toolWhy')) $('#toolWhy').onclick = () => {
    const d = $('#dlg');
    $('#dlgBody').innerHTML = `<h2 id="dlgTitle" style="font-size:22px;margin:0 0 8px">🧭 도구 고르기 — 왜 제미나이로 시작하나요?</h2>${cards(C.tools.map(([ic, nm, w, dd]) => [ic, nm + ' · ' + w, dd]))}
      <p class="small muted" style="margin:10px 0 0">오늘 프롬프트는 어느 도구에서나 그대로 쓸 수 있어요. 이미 쓰는 도구가 있다면 그걸로 해도 돼요.</p><div class="row" style="margin-top:12px"><button type="button" class="btn" id="dlgClose">닫기</button></div>`;
    $('#dlgClose').onclick = () => d.close(); d.showModal();
  };
  window.scrollTo(0, 0); main.scrollTop = 0;
  if (window.RPG) {
    main.dataset.talked = '1';
    const x = subs[m];
    const first = !st || (m === 0 && !(st.tracks && tool && parts[2]));
    const lines = n === 0 ? C.guideTalk : first ? (st.talk || []) : x ? [{ t: `${x.n} 단계예요. ${x.why || ''}`, pose: 'explain' }] : [];
    if (lines.length) window.RPG.talk(null, lines.map(l => Object.assign({ who: 'director' }, l)), { who: 'director', endLabel: '알겠어요 ✔' });
  }
}

/* 연수 자료실 — 연수가 늘어나면 CLASSES에 카드를 추가해요 */
function pageClasses() {
  const L = window.CLASSES || [];
  main.innerHTML = `<header class="cl-head"><span class="kicker">TRAINING ARCHIVE</span><h1>🗂️ 연수 자료실</h1><p>지금까지 진행한 연수 자료를 모아 두었어요. 카드를 누르면 그 연수 페이지로 들어가요.</p></header>
  <div class="cl-arch-grid">${L.map(c => `<a class="card cl-arch-card" href="${esc(c.href)}"><span class="cl-arch-ic" aria-hidden="true">${c.icon}</span><span class="kicker">${esc(c.tag)}</span><b>${esc(c.title)}</b><p class="small" style="margin:4px 0 8px">${esc(c.sub)}</p><span class="row small">${c.chips.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</span><span class="btn sm" style="margin-top:10px">들어가기 ▶</span></a>`).join('')}</div>
  <p class="small muted" style="margin-top:14px">새 연수가 생기면 이곳에 카드가 하나씩 늘어나요.</p>`;
  if (window.RPG) { main.dataset.talked = '1'; window.RPG.talk(null, [{ who: 'director', t: '여기는 연수 자료실이에요. 듣고 싶은 연수 카드를 눌러 들어가요.', pose: 'talk' }], { who: 'director', endLabel: '알겠어요 ✔' }); }
}


/* 바깥 배움터 — 이럴 때 가 보세요 */
function pageLearn() {
  const L = window.LEARN || [];
  const pic = (x) => `<svg class="ln-pic" viewBox="0 0 320 150" role="img" aria-label="${esc(x.name)} 주요 기능: ${x.pic.map(p => p[1]).join(', ')}"><rect x="4" y="4" width="312" height="142" rx="14" fill="#101a52" stroke="${x.color}" stroke-width="3"/><rect x="4" y="4" width="312" height="26" rx="14" fill="${x.color}"/><circle cx="22" cy="17" r="5" fill="#fff8"/><circle cx="38" cy="17" r="5" fill="#fff8"/><circle cx="54" cy="17" r="5" fill="#fff8"/><text x="300" y="22" text-anchor="end" font-size="12" font-weight="700" fill="#16204a">${esc(x.icon)} ${esc(x.name.split(' (')[0].split(' — ')[0].slice(0, 18))}</text>${x.pic.map((p, i) => { const w = 296 / x.pic.length, cx = 12 + w * i; return `<g><rect x="${cx}" y="42" width="${w - 8}" height="94" rx="10" fill="#ffffff14" stroke="#ffffff40"/><text x="${cx + (w - 8) / 2}" y="86" text-anchor="middle" font-size="30">${p[0]}</text><text x="${cx + (w - 8) / 2}" y="118" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">${esc(p[1])}</text></g>`; }).join('')}</svg>`;
  main.innerHTML = `<header class="cl-head"><span class="kicker">LEARN MORE</span><h1>🌐 바깥 배움터</h1><p>우리 교실 밖에서 더 배울 수 있는 곳이에요. “이럴 때” 가 보세요.</p></header>
  ${ROLE_TABLE}
  <div class="ln-grid">${L.map(x => `<article class="card ln-card" id="ln-${x.id}" style="--ln:${x.color}">${pic(x)}<span class="kicker">${esc(x.tag)}</span><h2 class="ln-h">${x.icon} ${esc(x.name)}</h2>
    <h3 class="cl-sh">🙋 이럴 때 가요</h3><ul class="small">${x.when.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    <h3 class="cl-sh">👣 이렇게 시작해요</h3><ol class="small">${x.go.map(w => `<li>${esc(w)}</li>`).join('')}</ol>
    ${x.warn ? `<div class="warnbox small" style="margin:8px 0">⚠ ${esc(x.warn)}</div>` : ''}
    <div class="row">${x.links.map(([n, u], i) => `<a class="btn${i ? ' ghost' : ''} sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗<span class="sr-only"> (새 창)</span></a>`).join('')}${(x.inside || []).map(([n, u]) => `<a class="btn ghost sm" href="${esc(u)}">${esc(n)} →</a>`).join('')}</div></article>`).join('')}</div>`;
  if (window.RPG) { main.dataset.talked = '1'; window.RPG.talk(null, [{ who: 'director', t: '여기는 바깥 배움터예요. 카드마다 “이럴 때 가요”를 읽고, 지금 필요한 곳으로 가 보세요.', pose: 'explain' }], { who: 'director', endLabel: '알겠어요 ✔' }); }
}

/* ---------- 스테이지(퀘스트 한 개) ---------- */
const norm = (s) => String(s || '').toLowerCase();
function grade(text, groups) {
  const t = norm(text), t2 = t.replace(/\s+/g, '');
  return groups.map(g => ({ name: g.name, hit: g.any.some(w => t.includes(norm(w)) || t2.includes(norm(w).replace(/\s+/g, ''))) }));
}
const CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
function pageQuest(id) {
  const q = QMAP[id]; if (!q) return notFound();
  const t = q.track, idx = QUESTS.indexOf(q);
  const prev = QUESTS[idx - 1], next = QUESTS[idx + 1];
  const c = q.check, sno = stageNo(q), wasDone = isDone(q.id);
  let checkHtml = '';
  if (c.type === 'open') checkHtml = `<p>버튼을 눌러 새 창에서 열고, 열린 것을 확인한 뒤 돌아와 주세요.</p><div class="row"><a class="btn" id="openBtn" href="${esc(c.url)}"${c.side ? ` data-side="${esc(c.url)}"` : ''} target="_blank" rel="noopener">${esc(c.label)} ↗<span class="sr-only"> (새 창)</span></a></div>
      <label class="ck" id="openConfirm" hidden><input type="checkbox" id="openOk"> ${esc(c.after || '열었어요! 로그인된 화면이 보여요')}</label>`;
  if (c.type === 'see') checkHtml = `<label class="ck"><input type="checkbox" id="seeOk"> ${esc(c.q)}</label>`;
  if (c.type === 'check') checkHtml = c.items.map((x, i) => `<label class="ck"><input type="checkbox" class="ckItem" id="ck${i}"> ${esc(x)}</label>`).join('');
  if (c.type === 'prompt') checkHtml = `<label class="lb" for="pIn">내가 보낸 프롬프트를 붙여 넣어 주세요</label><textarea id="pIn" placeholder="제미나이에 보낸 문장을 그대로 붙여 넣어요"></textarea>
      <p class="small muted" style="margin-top:6px">형아맨이 살펴보는 핵심: ${c.groups.map(g => esc(g.name)).join(' · ')} (이 중 ${c.need}개 이상)</p><button class="btn" id="gradeBtn" type="button">형아맨에게 채점받기</button>`;
  if (c.type === 'link') checkHtml = `<label class="lb" for="lIn">복사한 공유 링크를 붙여 넣어 주세요</label><input type="text" id="lIn" inputmode="url" placeholder="${esc(c.example)}"><button class="btn" id="linkBtn" type="button" style="margin-top:8px">링크 확인</button>`;
  if (c.type === 'quiz') checkHtml = c.qs.map((x, i) => `<fieldset class="card" style="margin:0 0 8px"><legend><b>${i + 1}. ${esc(x.q)}</b></legend>${x.o.map((o, j) => `<label class="ck"><input type="radio" name="qz${i}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('') + '<button class="btn" id="quizBtn" type="button">정답 확인</button>';

  const sideOn = !DEV.mobile && store.get('side-on', 0);
  /* 완료 전 3항목 자가 점검 (주요 실습 스테이지) */
  const SELF = t.id === 'security'
    ? ['AI가 “문제 없음”이라고만 하면 믿지 않고, 근거(어디를 어떻게 봤는지)를 물었어요', '찾은 문제를 고친 뒤 같은 점검을 한 번 더 부탁했어요', '진짜 비밀 키·학생 개인정보는 대화에 붙이지 않았어요']
    : c.type === 'prompt'
      ? ['프롬프트에 스테이지에서 요구한 내용을 담았어요', 'AI에 보낸 뒤 응답이나 미리보기가 요청에 맞는지 살펴봤어요', '학생 실명·연락처 같은 개인정보를 넣지 않았어요']
      : ['미리보기에서 버튼·입력을 직접 눌러 봤어요', '부탁한 기능이 의도대로 동작해요', '학생 실명·연락처 같은 개인정보가 들어 있지 않아요'];
  const practiceCheck = ['check', 'link'].includes(c.type) && (!t.kind || t.kind === 'extra' || t.id === 'security');
  const needSelf = !wasDone && (c.type === 'prompt' || practiceCheck);
  const selfHtml = needSelf ? `<fieldset class="selfchk"><legend>✔ 완료 전 자가 점검 3가지</legend>${t.id === 'security' ? '<p class="small muted" style="margin:0 0 4px">이 교실은 코드를 자동으로 검사하는 스캐너가 아니에요. AI에게 점검을 맡기고 결과를 스스로 확인하는 <b>프롬프트 자가 점검 코칭</b>이에요.</p>' : ''}${SELF.map((x, i) => `<label class="ck"><input type="checkbox" class="selfItem" id="sf${i}"> ${esc(x)}</label>`).join('')}</fieldset>` : '';
  const autoNote = ext.on && q.auto && !t.kind ? `<p class="hint ok">🧩 형아맨 코치 확장도 연결돼 있어요 — ${esc(t.tool)} 화면에서 하면 자동으로 완료돼요. 아래는 직접 확인하는 방법이에요.</p>` : '';
  const sideBar = c.side ? '' : t.id === 'antigravity'
    ? `<div class="side-bar"><span>🪟 안티그래비티는 오른쪽 반(<kbd>윈도우 키</kbd>+<kbd>→</kbd>), 교실은 왼쪽 반</span><a class="btn ghost sm" href="#/anti">🔤 번역표</a></div>`
    : DEV.mobile ? '' : `<div class="side-bar"><span>🪟 ${sideOn ? '도구 창을 닫았다면 다시 띄워요' : '도구를 오른쪽에 띄우고, 교실은 <kbd>윈도우 키</kbd>+<kbd>←</kbd>'}</span><a class="btn sm" href="${esc(t.url)}" data-side="${esc(t.url)}" target="_blank" rel="noopener">오른쪽에 ${esc(t.openAs || t.tool)} 띄우기 ↗</a></div>`;

  main.innerHTML = `<div class="crumb"><a href="#/">달인마을 지도</a> › <a href="#/track/${t.id}">CH.${worldNo(t)} ${t.icon} ${esc(t.tool)}</a> › STAGE ${sno}</div>
  <header class="stage-head"><span class="kicker">STAGE ${sno} · ${partBadge(q.lv)} ${wasDone ? '<span class="zone-clear">CLEAR ★</span>' : ''}</span><h1>${esc(q.title)}</h1><p class="muted small" style="margin:0">🏁 ${esc(t.app)} 만들기</p></header>
  ${sideBar}
  <div id="qTalk"></div>
  <details class="card notebook" open><summary><b>📜 퀘스트 수첩</b> <span class="muted small">— 할 일 한눈에 보기</span></summary>
    <ol class="steps steps-pick">${q.do.map((s, i) => `<li class="step-i${i ? '' : ' now'}"><button type="button" class="step-b" aria-pressed="${i ? 'false' : 'true'}" aria-label="${i + 1}번 줄을 지금 하는 중으로 표시">${i ? '○' : '▶'}</button><span>${esc(s)}</span></li>`).join('')}</ol><p class="small muted" style="margin:6px 0 0">하고 있는 줄을 누르면 표시돼요. 끝난 줄을 누르면 다음 줄로 넘어가요.</p>
    ${q.hint ? `<p class="hint" style="margin-top:12px">💡 ${esc(q.hint)}</p>` : ''}</details>
  ${q.pdf ? '<p style="margin-top:12px"><a class="btn ghost" href="assets/practice-fieldtrip.pdf" download>📄 연습용 계획서 PDF 내려받기</a> <span class="small muted">가상의 학생·연락처만 들어 있어요</span></p>' : ''}
  ${q.copy ? `<section class="card scroll-item"><h2 class="sec" style="margin-top:0">🪄 막히면 이 주문을 복사해요</h2><div class="copybox">${esc(q.copy)}</div><div class="row" style="margin-top:8px"><button class="btn ghost" type="button" data-copy="${esc(q.copy)}">📋 복사하기</button><a class="btn ghost" href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.openAs || t.tool)} 열기 ↗<span class="sr-only"> (새 창)</span></a></div></section>` : ''}
  <section class="mission" aria-labelledby="mH"><h2 id="mH"><span class="kicker">MISSION</span> 확인하기</h2>
  ${autoNote}
  <div class="check-area">${wasDone ? '<p class="result ok">✅ 이미 깬 스테이지예요. 다시 연습해도 좋아요!</p>' : ''}${selfHtml}${checkHtml}<div id="res" aria-live="polite"></div></div></section>
  ${debugGuide(t)}
  ${(q.terms || []).length ? `<h2 class="sec">🎁 이 스테이지의 보상: 용어 카드</h2><div class="row">${q.terms.filter(x => TERM[x]).map(x => `<a class="chip loot${wasDone ? ' got' : ''}" href="#/t/${x}">${wasDone ? '🃏' : '🔒'} ${esc(TERM[x].ko)}</a>`).join('')}</div>` : ''}
  <nav class="qnav" aria-label="스테이지 이동">${prev ? `<a class="btn ghost" href="#/q/${prev.id}">← 이전 스테이지</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#/q/${next.id}">다음 스테이지 →</a>` : '<a class="btn ghost" href="#/me">성과 벽 보기 →</a>'}</nav>`;

  const lines = [{ t: `STAGE ${sno} «${q.title}» 스테이지예요! 목표는 «${t.app}» 완성이에요.`, pose: 'talk_open' },
    ...q.do.map((s, i) => ({ t: `${q.do.length > 1 ? CIRC[i] + ' ' : ''}${s}`, pose: i % 2 ? 'talk_open' : 'point_right' })),
    ...(q.hint ? [{ t: `💡 비밀 힌트: ${q.hint}`, pose: 'thinking' }] : []),
    { t: wasDone ? '이미 깬 스테이지지만 다시 연습해도 좋아요. 다 했으면 아래 MISSION에서 확인해요!' : '다 했으면 아래 MISSION에서 확인해요. 할 수 있어요!', pose: 'encourage' }];
  const npc = G.talk($('#qTalk'), lines, { endLabel: 'MISSION으로 ▼', onEnd: () => { const m = $('.mission'); m.classList.add('glow'); m.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); const f = m.querySelector('a.btn, input, textarea, button'); if (f) f.focus({ preventScroll: true }); } });
  if (!wasDone) G.banner('QUEST START', `STAGE ${sno} · ${q.title}`, `CH.${worldNo(t)} ${t.tool}`, 'start', 2000);

  const items = $$('.step-i');
  const mark = (li, st) => { li.classList.toggle('now', st === 'now'); li.classList.toggle('done', st === 'done'); const b = li.querySelector('.step-b'); b.setAttribute('aria-pressed', String(st === 'now')); b.textContent = st === 'now' ? '▶' : st === 'done' ? '✔' : '○'; };
  items.forEach((li, i) => li.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const was = li.classList.contains('now');
    items.forEach(x => x.classList.contains('now') && mark(x, x.classList.contains('done') ? 'done' : ''));
    if (was) { mark(li, 'done'); if (items[i + 1]) mark(items[i + 1], 'now'); } else mark(li, 'now');
  }));
  if ($('#goLive')) $('#goLive').addEventListener('click', () => window.postMessage({ source: 'hgm-page', type: 'setCur', id: /^as[1-9]$/.test(q.id) ? q.id.slice(1) : q.id }, location.origin));
  const res = $('#res');
  let pending = false;
  const selfOk = () => $$('.selfItem').every(x => x.checked);
  $$('.selfItem').forEach(x => x.onchange = () => { if (pending && selfOk()) { pending = false; success(); } });
  const success = () => {
    if (!selfOk()) { pending = true; res.innerHTML = '<p class="result no" role="alert">거의 다 됐어요! 위의 <b>✔ 완료 전 자가 점검 3가지</b>를 체크하면 클리어돼요.</p>'; $('.selfchk').scrollIntoView({ block: 'center' }); $('.selfItem:not(:checked)')?.focus({ preventScroll: true }); return; }
    const before = xpNow(), first = !isDone(q.id); setDone(q.id);
    const after = xpNow(), lvClear = levelDone(t, q.lv);
    const loot = (q.terms || []).filter(x => TERM[x]);
    res.innerHTML = `<div class="clear show" role="status"><img src="${G.poseSrc('clap')}" alt=""><span class="kicker">QUEST COMPLETE</span><h2>🎉 스테이지 ${sno} 클리어!</h2>
      <p class="xp-gain">${first ? `⭐ EXP +${after.xp - before.xp}` : '복습 완료!'} ${after.lv > before.lv ? ` · <b>LEVEL UP! Lv.${after.lv} ${esc(after.title)}</b>` : ''}</p>
      ${loot.length ? `<p>🎁 획득한 용어 카드: ${loot.map(x => `<a class="chip loot got" href="#/t/${x}">🃏 ${esc(TERM[x].ko)}</a>`).join(' ')}</p>` : ''}
      <p>${lvClear ? `<b>${esc(t.tool)} PART ${q.lv}</b>를 모두 깼어요! 배지를 받았어요 🏅` : '좋아요! 다음 스테이지로 가 볼까요?'}</p>
      <div class="row" style="justify-content:center">${next ? `<a class="btn big" href="#/q/${next.id}">다음 스테이지 ${stageNo(next)} →</a>` : '<a class="btn big" href="#/me">성과 벽 보기</a>'}<a class="btn ghost" href="#/track/${t.id}">챕터로 돌아가기</a></div></div>`;
    $$('.loot:not(.got)').forEach(a => {
      a.classList.add('got');
      const badge = $('svg', a);
      if (badge) badge.outerHTML = window.RPG.icon('archive');
      else a.textContent = a.textContent.replace('🔒', '🃏');
    });
    npc && npc.say(after.lv > before.lv ? `레벨 업! 이제 Lv.${after.lv} ${after.title}예요! 정말 대단해요!` : '참 잘했어요! 이 기세로 다음 스테이지도 가 봐요!', 'clap');
    G.sfx('complete'); drawHud();
    G.banner(after.lv > before.lv ? 'LEVEL UP!' : 'QUEST COMPLETE', after.lv > before.lv ? `Lv.${after.lv} ${after.title}` : '참 잘했어요!', loot.length ? '🎁 ' + loot.map(x => TERM[x].ko).join(' · ') : '', 'complete', 3200);
    if (first) announce(`스테이지 ${sno} 클리어!${after.lv > before.lv ? ' 레벨 업!' : ''}`); window.hgmPet?.cheer(); $('.clear h2', res).tabIndex = -1; $('.clear h2', res).focus();
  };
  const fail = (m) => { pending = false; res.innerHTML = `<p class="result no" role="alert">${m}</p>`; npc && npc.say('괜찮아요, 거의 다 왔어요! 빨간 글을 보고 한 번만 더 해 봐요.', 'encourage'); G.sfx('pause'); };
  if (c.type === 'open') { $('#openBtn').addEventListener('click', () => { $('#openConfirm').hidden = false; }); $('#openOk').onchange = (e) => e.target.checked && success(); }
  if (c.type === 'see') $('#seeOk').onchange = (e) => e.target.checked ? success() : 0;
  if (c.type === 'check') $$('.ckItem').forEach(x => x.onchange = () => { if ($$('.ckItem').every(y => y.checked)) success(); });
  if (c.type === 'prompt') {
    $('#pIn').addEventListener('input', () => { if (pending) { pending = false; res.replaceChildren(); } });
    $('#gradeBtn').onclick = () => {
      const v = $('#pIn').value.trim(); if (v.length < 8) { $('#pIn').setAttribute('aria-invalid', 'true'); $('#pIn').focus(); return fail('프롬프트를 붙여 넣어 주세요. (8글자 이상)'); }
      $('#pIn').removeAttribute('aria-invalid');
      const g = grade(v, c.groups), n = g.filter(x => x.hit).length;
      const list = `<ul class="groups">${g.map(x => `<li class="${x.hit ? 'hit' : ''}">${x.hit ? '✅' : '⬜'} ${esc(x.name)}</li>`).join('')}</ul>`;
      if (n >= c.need) { success(); res.insertAdjacentHTML('afterbegin', list); }
      else {
        fail(`조금만 더! 핵심 말 ${c.need}개 중 ${n}개가 들어 있어요. ⬜ 표시된 말을 넣어서 다시 보내 보세요.`);
        res.insertAdjacentHTML('beforeend', list);
      }
    };
  }
  if (c.type === 'link') $('#linkBtn').onclick = () => { const v = $('#lIn').value.trim(); new RegExp(c.re, 'i').test(v) ? success() : fail('공유 링크 모양이 아니에요. 캔버스의 [공유] → [링크 복사]로 받은 주소(g.co/gemini/share/…)를 붙여 넣어 주세요.'); };
  if (c.type === 'quiz') $('#quizBtn').onclick = () => {
    const wrong = c.qs.map((x, i) => +(($(`input[name=qz${i}]:checked`) || {}).value ?? -1) === x.a ? 0 : i + 1).filter(Boolean);
    wrong.length ? fail(`${wrong.join(', ')}번을 다시 골라 보세요. <a href="#/anti">화면 번역표</a>를 보면 쉬워요.`) : success();
  };
}

/* =========================================================
   용어사전
   ========================================================= */
function pageDict(params) {
  let lv = params.has('lv') ? +params.get('lv') || 0 : store.get('dict-lv', 1), cat = params.get('c') || '', q = params.get('q') || '', more = store.get('more', false), mk = params.get('mk') === '1';
  if (q || cat) lv = params.has('lv') ? lv : 0;
  main.innerHTML = `<h1>📖 바이브코딩 용어사전</h1>
  <p class="muted">용어를 누르면 쉬운 뜻과 비유, <b>버튼으로 체험</b>, <b>진짜 코드를 고쳐 보는 코드 놀이터</b>, AI에게 이렇게 말하면 되는 예시가 나와요. <a href="#/play">🧪 코드 놀이터 바로 가기</a></p>
  <div class="card" style="margin:12px 0" role="search">
    <label class="lb" for="dq" style="margin-top:0">용어 찾기</label><input type="search" id="dq" value="${esc(q)}" placeholder="예: 사이드바, div, 모달, API">
    <div class="row" style="margin-top:10px" role="group" aria-label="단계">${[1, 2, 3, 0].map(n => `<button type="button" class="chip" data-lv="${n}" aria-pressed="${lv === n}">${n ? LV[n][0] + ' ' + LV[n][1] : '전체 단계'}</button>`).join('')}<button type="button" class="chip" id="mkF" aria-pressed="${mk}">📌 복습함 <span id="mkN">${marks().length}</span></button></div>
    <p class="small muted" style="margin:6px 0 0">처음에는 <b>🟢 초급</b>만 보여요. 익숙해지면 중급·고급이나 전체 단계를 눌러요.</p>
    <div class="row" style="margin-top:8px" role="group" aria-label="분류"><button type="button" class="chip" data-cat="" aria-pressed="${!cat}">전체 분류</button>${Object.entries(window.CATS).map(([k, [e, n]]) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="${cat === k}"><span aria-hidden="true">${e}</span> ${n}</button>`).join('')}</div>
    <label class="ck" style="font-size:15px"><input type="checkbox" id="more" ${more ? 'checked' : ''}> 심화·보충 용어 ${window.TERMS_MORE.length}개 함께 보기</label>
  </div>
  <p id="dcount" class="muted small" aria-live="polite"></p><div class="grid g3" id="dlist"></div>`;
  const draw = () => {
    const k = norm(q).trim();
    const M = new Set(marks());
    const l = (mk ? ALL_TERMS.filter(t => M.has(t.id)) : (more ? ALL_TERMS : window.TERMS)).filter(t => (mk || !lv || t.level === lv) && (!cat || t.cat === cat) && (!k || norm([t.ko, t.en, t.easy, t.like, ...(t.also || [])].join(' ')).includes(k)));
    $('#dcount').textContent = mk ? `📌 복습함 용어 ${l.length}개` : `용어 ${l.length}개`;
    $('#dlist').innerHTML = l.map(t => `<a class="card term-card" href="#/t/${t.id}"><div class="term-top">${lvBadge(t.level)}<span class="small muted">${window.CATS[t.cat][0]} ${window.CATS[t.cat][1]}${t.demo ? ' · 🧪체험' : ''}${window.PLAY[t.demo || t.id] ? ' · 💻코드' : ''}</span></div><h2 class="tk">${M.has(t.id) ? '<span aria-label="복습함">📌</span> ' : ''}${esc(t.ko)}</h2>${t.en ? `<span class="en">${esc(t.en)}</span>` : ''}<p>${esc(t.easy.length > 80 ? t.easy.slice(0, 78) + '…' : t.easy)}</p></a>`).join('') || (mk ? '<p class="card">아직 복습함이 비어 있어요. 용어를 열고 <b>📌 복습함에 담기</b>를 눌러요.</p>' : '<p class="card">찾는 용어가 없어요. 다른 말로 찾아보거나 분류를 "전체"로 바꿔 보세요.</p>');
  };
  $('#dq').oninput = (e) => { q = e.target.value; draw(); };
  $$('[data-lv]').forEach(b => b.onclick = () => { lv = +b.dataset.lv; mk = false; $('#mkF').setAttribute('aria-pressed', 'false'); store.set('dict-lv', lv); $$('[data-lv]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  $('#mkF').onclick = () => { mk = !mk; $('#mkF').setAttribute('aria-pressed', String(mk)); draw(); };
  $$('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  $('#more').onchange = (e) => { more = e.target.checked; store.set('more', more); draw(); };
  draw();
}
/* 복습함(북마크) — 이 기기에만 저장 */
const marks = () => [...new Set(store.get('marks', []).map(termId))];
const isMarked = (id) => marks().includes(id);
const toggleMark = (id) => { const m = marks(); const i = m.indexOf(id); if (i < 0) m.push(id); else m.splice(i, 1); store.set('marks', m); return i < 0; };
const markBtn = (id) => `<button type="button" class="btn ghost sm mark-b" data-mark="${id}" aria-pressed="${isMarked(id)}">${isMarked(id) ? '📌 복습함에 담김' : '📌 복습함에 담기'}</button>`;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-mark]'); if (!b) return; e.preventDefault(); const on = toggleMark(b.dataset.mark); $$(`[data-mark="${b.dataset.mark}"]`).forEach(x => { x.setAttribute('aria-pressed', String(on)); x.textContent = on ? '📌 복습함에 담김' : '📌 복습함에 담기'; }); announce(on ? '복습함에 담았어요' : '복습함에서 뺐어요'); });
function pageTerm(id) {
  if (!TERM[id] && (window.TERM_ALIAS || {})[id]) { location.replace('#/t/' + window.TERM_ALIAS[id]); return; }
  const t = TERM[id]; if (!t) return notFound();
  const demo = t.demo && DEMOS[t.demo];
  const usedIn = QUESTS.filter(q => (q.terms || []).includes(id));
  main.innerHTML = `<div class="crumb"><a href="#/dict">용어사전</a> › ${esc(t.ko)}</div>
  <article class="term-detail">
    <div class="row">${lvBadge(t.level)}<span class="muted small">${window.CATS[t.cat][0]} ${window.CATS[t.cat][1]}${t.old ? ' · 기존 달인 사전' : ''}</span></div>
    <h1>${esc(t.ko)}</h1>${t.en ? `<p class="muted">${esc(t.en)}</p>` : ''}
    <div class="row">${markBtn(t.id)}<a class="small" href="#/dict?mk=1">📌 복습함 보기</a></div>
    <div class="box easy"><h2>쉽게 말하면</h2><p style="margin:0">${esc(t.easy)}</p></div>
    ${t.like ? `<div class="box"><h2>🧸 비유하면</h2><p style="margin:0">${esc(t.like)}</p></div>` : ''}
    ${demo ? `<section class="demo" aria-labelledby="demoT"><h2 id="demoT">🧪 버튼으로 체험하기</h2><div id="demoBox"></div></section>` : ''}
    ${window.PLAY[t.demo || t.id] ? `<section class="demo play-wrap" aria-labelledby="playT"><h2 id="playT">💻 진짜 코드로 바꿔 보기</h2><div id="playBox"></div></section>` : ''}
    ${t.say ? `<div class="box good"><h2>✅ AI에게 이렇게 말해요</h2><p>${esc(t.say)}</p><button type="button" class="btn ghost" data-copy="${esc(t.say)}">📋 복사하기</button></div>` : ''}
    ${t.bad ? `<div class="box bad"><h2>❌ 이렇게만 말하면 아쉬워요</h2><p style="margin:0">${esc(t.bad)}</p></div>` : ''}
    ${(t.rel || []).length ? `<h2 class="sec">함께 보면 좋은 말</h2><div class="row">${[...new Set(t.rel.map(termId))].filter(r => TERM[r]).map(r => `<a class="chip" href="#/t/${r}">${esc(TERM[r].ko)}</a>`).join('')}</div>` : ''}
    ${usedIn.length ? `<h2 class="sec">이 말이 나오는 퀘스트</h2><div class="row">${usedIn.map(q => `<a class="chip" href="#/q/${q.id}">${q.track.icon} ${esc(q.title)}</a>`).join('')}</div>` : ''}
  </article>`;
  if (demo) demo($('#demoBox'));
  if (window.PLAY[t.demo || t.id]) playground($('#playBox'), t.demo || t.id);
}

/* ---------- 코드 놀이터: 코드를 고치면 오른쪽 화면이 바로 바뀌어요 ---------- */
function playground(el, key, opts = {}) {
  const P = window.PLAY[key] || { h: '', c: '', j: '', tip: '' };
  const cur = { h: P.h, c: P.c, j: P.j };
  const id = 'pg' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = `${P.tip ? `<p class="hint">✏️ 이렇게 바꿔 보세요: ${esc(P.tip)}</p>` : ''}
  <div class="pg">
    <div class="pg-code">
      <div role="tablist" aria-label="코드 종류" class="pg-tabs">${[['h', 'HTML 뼈대'], ['c', 'CSS 꾸미기'], ['j', 'JS 움직임']].map(([k, n], i) => `<button type="button" role="tab" id="${id}-t${k}" aria-selected="${!i}" aria-controls="${id}-p${k}" tabindex="${i ? -1 : 0}" data-k="${k}"><span class="pg-tn">${n}</span>${cur[k] ? '' : '<small class="pg-empty">비어 있음</small>'}</button>`).join('')}</div>
      ${['h', 'c', 'j'].map((k, i) => `<div role="tabpanel" id="${id}-p${k}" aria-labelledby="${id}-t${k}" ${i ? 'hidden' : ''}><label class="sr-only" for="${id}-e${k}">${{ h: 'HTML', c: 'CSS', j: '자바스크립트' }[k]} 코드</label><textarea id="${id}-e${k}" data-k="${k}" spellcheck="false" autocapitalize="off" class="code-ed">${esc(cur[k])}</textarea></div>`).join('')}
      <div class="row" style="margin-top:6px"><button type="button" class="btn ghost" data-act="reset">↺ 처음 코드로</button><button type="button" class="btn ghost" data-act="copy">📋 코드 복사</button></div>
    </div>
    <div class="pg-view">
      <div class="row" role="group" aria-label="미리보기 화면 너비" style="margin:0 0 6px">${[['100%', '꽉 차게'], ['375px', '📱 휴대폰'], ['768px', '📟 태블릿']].map(([w, n], i) => `<button type="button" class="chip" data-w="${w}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
      <iframe title="코드 결과 미리보기" sandbox="allow-scripts" class="pg-frame"></iframe>
      <p class="small muted" style="margin:4px 0 0">코드를 고치면 0.5초 뒤 화면이 바뀌어요. 실수해도 [처음 코드로]를 누르면 돼요.</p>
    </div>
  </div>`;
  const fr = $('.pg-frame', el);
  const doc = () => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:"Malgun Gothic",sans-serif;margin:12px;color:#1c2433;background:#fff}${cur.c}</style></head><body>${cur.h}<script>window.onerror=function(m){var p=document.createElement('p');p.setAttribute('role','alert');p.style.cssText='color:#b3261e;background:#fde7e5;padding:6px;border-radius:6px';p.textContent='⚠️ 자바스크립트 오류: '+String(m).replace(/^Uncaught /,'');(document.body||document.documentElement).appendChild(p);return true};<\/script><script>${cur.j.replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`;
  const update = () => { fr.srcdoc = doc(); };
  let tm; $$('.code-ed', el).forEach(t => t.addEventListener('input', () => { cur[t.dataset.k] = t.value; clearTimeout(tm); tm = setTimeout(update, 500); }));
  $$('.code-ed', el).forEach(t => t.addEventListener('keydown', (e) => { if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && t.dataset.tabmode === '1') { e.preventDefault(); t.setRangeText('  ', t.selectionStart, t.selectionEnd, 'end'); } if (e.key === 'Escape') t.dataset.tabmode = '0'; }));
  const tabs = $$('[role=tab]', el);
  tabs.forEach((b, i) => { b.onclick = () => { tabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); };
    b.onkeydown = (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + 3) % 3]; n.focus(); n.click(); }; });
  $$('[data-w]', el).forEach(b => b.onclick = () => { $$('[data-w]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); fr.style.width = b.dataset.w; });
  $('[data-act=reset]', el).onclick = () => { Object.assign(cur, { h: P.h, c: P.c, j: P.j }); $$('.code-ed', el).forEach(t => t.value = cur[t.dataset.k]); update(); announce('처음 코드로 돌렸어요'); };
  $('[data-act=copy]', el).onclick = (e) => copy(`<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<style>\n${cur.c}\n</style>\n</head>\n<body>\n${cur.h}\n<script>\n${cur.j}\n<\/script>\n</body>\n</html>`, e.currentTarget);
  update();
}
function pagePlay(params) {
  const keys = Object.keys(window.PLAY);
  const name = (k) => (window.TERMS.find(t => t.demo === k || t.id === k) || {}).ko || k;
  let k = params.get('k') || 'div';
  main.innerHTML = `<div class="crumb"><a href="#/dict">용어사전</a> › 코드 놀이터</div>
  <h1>🧪 코드 놀이터</h1><p class="muted">AI가 만들어 주는 코드가 실제로 어떤 화면이 되는지, 직접 고쳐 보며 눈으로 확인해요. 망가져도 괜찮아요!</p>
  <label class="lb" for="pk">무엇을 만들어 볼까요?</label><select id="pk">${keys.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${esc(name(x))}</option>`).join('')}</select>
  <p style="margin-top:6px"><a id="pkTerm" href="#/t/${esc((window.TERMS.find(t => t.demo === k || t.id === k) || {}).id || '')}">이 용어 뜻 보기 →</a></p>
  <div id="pgBox" class="demo"></div>`;
  playground($('#pgBox'), k);
  $('#pk').onchange = (e) => { k = e.target.value; history.replaceState(null, '', '#/play?k=' + k); $('#pkTerm').href = '#/t/' + ((window.TERMS.find(t => t.demo === k || t.id === k) || {}).id || ''); playground($('#pgBox'), k); };
}

/* ---------- 용어 빠른 보기 (프롬프트 공식의 ? 버튼) ---------- */
function termDialog(id) {
  const t = TERM[termId(id)]; if (!t) return;
  const d = $('#dlg'); const demo = t.demo && DEMOS[t.demo];
  $('#dlgBody').innerHTML = `<button type="button" class="dlg-x" id="dlgX" aria-label="닫기"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m5 5 14 14m0-14L5 19" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button><div class="row">${lvBadge(t.level)}<span class="muted small">${window.CATS[t.cat][1]}</span></div><h2 id="dlgTitle" style="font-size:24px;margin:6px 0">${esc(t.ko)} <span class="muted small">${esc(t.en || '')}</span></h2>
    <div class="box easy" style="margin-top:6px"><p style="margin:0">${esc(t.easy)}</p></div>${t.like ? `<p style="margin-top:10px">🧸 ${esc(t.like)}</p>` : ''}
    ${demo ? '<div class="demo"><h3 style="font-size:16px">🧪 눌러 보세요</h3><div id="dlgDemo"></div></div>' : ''}
    ${t.say ? `<div class="box good"><b>✅ 이렇게 말해요</b><p style="margin:4px 0 8px">${esc(t.say)}</p><button type="button" class="btn ghost sm" data-copy="${esc(t.say)}">📋 복사하기</button></div>` : ''}
    <div class="row" style="margin-top:12px">${markBtn(t.id)}<a class="btn" href="#/t/${t.id}" id="dlgMore">${t.demo ? '💻 코드로 더 해 보기' : '자세히 보기 →'}</a><button type="button" class="btn ghost" id="dlgClose">닫기</button></div>`;
  if (demo) demo($('#dlgDemo'));
  window.RPG?.iconize($('#dlgBody'));
  $('#dlgClose').onclick = () => d.close(); $('#dlgX').onclick = () => d.close();
  $('#dlgMore').onclick = (e) => { e.preventDefault(); e.stopPropagation(); d.close(); const h = '#/t/' + t.id; if (location.hash === h) route(); else location.hash = h; };
  d.showModal();
}

window.termDialog = (id) => { if (!TERM[termId(id)]) return false; termDialog(id); return true; };
/* ---------- 체험(데모) — 실제로 눌러 보며 바뀌는 모습 확인 ---------- */
const stage = (html, ctrl = '', code = '') => `<div class="demo-stage">${html}</div>${ctrl ? `<div class="demo-ctrl">${ctrl}</div>` : ''}${code ? `<div class="demo-code" aria-live="polite">${code}</div>` : ''}`;
const range = (id, label, min, max, val, unit = 'px') => `<label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"><output for="${id}" id="${id}o">${val}${unit}</output>`;
const cards = (n, cls = 'd-card') => Array.from({ length: n }, (_, i) => `<div class="${cls}"><b aria-hidden="true">${['🐶', '🐱', '🐰', '🐻', '🦁', '🐼'][i % 6]}</b>${['강아지', '고양이', '토끼', '곰', '사자', '판다'][i % 6]}</div>`).join('');
const DEMOS = {
  hero: (el) => { el.innerHTML = stage(`<div class="d-hero" id="dh"><b>우리 반 동물원</b>귀여운 동물 친구를 만나요<br><button class="d-btn" style="background:#fff;color:#1d4fbf;margin-top:8px">시작하기</button></div><div class="d-mini" style="margin-top:8px">↓ 그 아래 다른 내용…</div>`, '<button class="btn ghost" id="t">히어로 섹션 켜기/끄기</button>'); $('#t', el).onclick = () => $('#dh', el).hidden = !$('#dh', el).hidden; },
  responsive: (el) => { el.innerHTML = stage(`<div id="rw" style="margin:auto;border:3px solid #1c2433;border-radius:14px;padding:8px;background:#fff;transition:width .3s"><div id="rg" style="display:grid;gap:6px">${cards(6)}</div></div>`, range('rr', '화면 너비', 200, 700, 360), ''); const f = () => { const w = +$('#rr', el).value; $('#rw', el).style.width = w + 'px'; const c = w < 360 ? 1 : w < 520 ? 2 : 3; $('#rg', el).style.gridTemplateColumns = `repeat(${c},1fr)`; $('#rro', el).textContent = `${w}px → 한 줄에 ${c}개 (${w < 360 ? '휴대폰' : w < 520 ? '태블릿' : '컴퓨터'})`; }; $('#rr', el).oninput = f; f(); },
  card: (el) => { el.innerHTML = stage(`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${cards(6)}</div>`, '', '카드 = 그림 + 이름이 담긴 네모 한 장'); },
  sidebar: (el) => { el.innerHTML = stage(`<div style="display:flex;gap:8px;background:#fff;border-radius:8px;min-height:140px;color:#1c2433"><nav id="sb" style="width:130px;background:#eef2f8;border-radius:8px;padding:8px;transition:width .25s"><div style="font-weight:800">☰ 메뉴</div><div>🏠 <span class="lb2">홈</span></div><div>🧩 <span class="lb2">퀴즈</span></div><div>⭐ <span class="lb2">점수</span></div></nav><div style="flex:1;padding:8px">본문 내용</div></div>`, '<button class="btn ghost" id="t" aria-pressed="false">사이드바 접기</button>'); $('#t', el).onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? '사이드바 펴기' : '사이드바 접기'; $('#sb', el).style.width = on ? '44px' : '130px'; $$('.lb2', el).forEach(x => x.hidden = on); }; },
  sticky: (el) => { el.innerHTML = stage(`<div tabindex="0" aria-label="스크롤 상자" style="height:160px;overflow:auto;background:#fff;border-radius:8px;color:#1c2433"><div style="position:sticky;top:0;background:#1d4fbf;color:#fff;padding:8px;font-weight:700">📌 고정 머리글 (따라와요)</div>${Array.from({ length: 12 }, (_, i) => `<p style="padding:4px 10px;margin:0">${i + 1}번째 줄 내용</p>`).join('')}</div>`, '', '상자 안을 아래로 내려 보세요'); },
  button: (el) => { el.innerHTML = stage(`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="d-btn" id="b">눌러 보세요</button><span id="o" class="d-mini" aria-live="polite">0번 눌렀어요</span></div>`, range('bs', '버튼 크기', 30, 90, 44)); let n = 0; $('#b', el).onclick = () => $('#o', el).textContent = `${++n}번 눌렀어요`; $('#bs', el).oninput = (e) => { $('#b', el).style.minHeight = e.target.value + 'px'; $('#b', el).style.fontSize = e.target.value / 3 + 'px'; $('#bso', el).textContent = e.target.value + 'px'; }; },
  tabs: (el) => { const T = ['오늘', '이번 주', '이번 달'], C = ['🎨 미술 활동', '🚌 현장체험학습', '🎂 생일 파티']; el.innerHTML = stage(`<div class="d-tabs" role="tablist" aria-label="일정">${T.map((t, i) => `<button role="tab" id="tb${i}" aria-selected="${!i}" aria-controls="tp" tabindex="${i ? -1 : 0}">${t}</button>`).join('')}</div><div class="d-panel" role="tabpanel" id="tp" aria-labelledby="tb0">${C[0]}</div>`); $$('[role=tab]', el).forEach((b, i) => b.onclick = () => { $$('[role=tab]', el).forEach((x, j) => { x.setAttribute('aria-selected', i === j); x.tabIndex = i === j ? 0 : -1; }); $('#tp', el).textContent = C[i]; $('#tp', el).setAttribute('aria-labelledby', 'tb' + i); }); },
  accordion: (el) => { const Q = [['준비물은요?', '도시락, 물, 모자'], ['몇 시에 모여요?', '오전 9시 학교 정문']]; el.innerHTML = stage(Q.map(([q, a], i) => `<div class="d-panel" style="margin-bottom:6px"><button class="d-btn" style="width:100%;text-align:left;background:#eef2f8;color:#1c2433" aria-expanded="false" aria-controls="ac${i}">▸ ${q}</button><div id="ac${i}" hidden style="padding:8px">${a}</div></div>`).join('')); $$('[aria-expanded]', el).forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.textContent = (o ? '▾ ' : '▸ ') + b.textContent.slice(2); $('#' + b.getAttribute('aria-controls'), el).hidden = !o; }); },
  modal: (el) => { const Q = [['🍎', '사과', '바나나'], ['🍌', '바나나', '포도'], ['🍇', '포도', '사과']]; let n = 0;
    el.innerHTML = stage(`<p style="margin:0 0 8px" id="mq"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="d-btn" id="b"></button><button class="d-btn" id="w" style="background:#8a94a8"></button></div><p class="d-mini" id="mw" aria-live="polite" style="margin:8px 0 0"></p>
      <div class="d-modal-back" id="m" hidden><div class="d-modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div style="font-size:40px" aria-hidden="true">⭐</div><b id="mt">참 잘했어요!</b><div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button class="d-btn" id="nx">다음 문제 ▶</button><button class="d-btn" id="c" style="background:#5b6478">닫기</button></div></div></div>`, '', '정답을 누르면 모달 창이 떠요 → [다음 문제]로 넘어가요');
    const draw = () => { const [e, a, x] = Q[n % Q.length]; $('#mq', el).textContent = `문제 ${n % Q.length + 1}: ${e}는 무슨 과일?`; $('#b', el).textContent = a; $('#w', el).textContent = x; $('#mw', el).textContent = ''; };
    const close = (f) => { $('#m', el).hidden = true; (f || $('#b', el)).focus(); };
    $('#b', el).onclick = () => { $('#m', el).hidden = false; $('#nx', el).focus(); };
    $('#w', el).onclick = () => { $('#mw', el).textContent = '앗, 다시 골라 봐요!'; };
    $('#nx', el).onclick = () => { n++; draw(); close(); };
    $('#c', el).onclick = () => close();
    $('#m', el).addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    draw(); },
  dropdown: (el) => { el.innerHTML = stage(`<label for="dd" style="color:inherit">반 고르기</label> <select id="dd" style="width:auto"><option>해님반</option><option>달님반</option><option>별님반</option></select><p id="o" class="d-mini" aria-live="polite" style="margin-top:8px">해님반을 골랐어요</p>`); $('#dd', el).onchange = (e) => $('#o', el).textContent = e.target.value + '을 골랐어요'; },
  tooltip: (el) => { el.innerHTML = stage(`<div style="padding-top:36px;display:flex;gap:18px">${[['🖨️', '인쇄하기'], ['💾', '저장하기'], ['🗑️', '지우기']].map(([i, t]) => `<span class="d-has-tip"><button class="d-btn" aria-label="${t}">${i}</button><span class="d-tip" aria-hidden="true">${t}</span></span>`).join('')}</div>`, '', '버튼에 마우스를 올리거나 Tab 키로 가 보세요'); },
  toast: (el) => { el.innerHTML = stage(`<button class="d-btn" id="b">저장하기</button><div class="d-toast" id="t" role="status" hidden>✅ 저장했어요</div>`); let tm; $('#b', el).onclick = () => { $('#t', el).hidden = false; clearTimeout(tm); tm = setTimeout(() => $('#t', el).hidden = true, 2500); }; },
  carousel: (el) => { const P = ['🌸 봄 소풍', '🏖️ 여름 물놀이', '🍂 가을 운동회', '⛄ 겨울 눈썰매']; let i = 0; el.innerHTML = stage(`<div class="d-panel" style="text-align:center;font-size:28px;padding:24px" id="c" aria-live="polite">${P[0]}</div><div style="display:flex;justify-content:space-between;margin-top:8px"><button class="d-btn" id="p" aria-label="이전 사진">◀</button><span id="n" class="d-mini">1 / 4</span><button class="d-btn" id="x" aria-label="다음 사진">▶</button></div>`); const go = (d) => { i = (i + d + P.length) % P.length; $('#c', el).textContent = P[i]; $('#n', el).textContent = `${i + 1} / ${P.length}`; }; $('#p', el).onclick = () => go(-1); $('#x', el).onclick = () => go(1); },
  hover: (el) => { el.innerHTML = stage(`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${cards(3, 'd-card d-hov" tabindex="0')}</div>`, '', '카드에 마우스를 올려 보세요 (또는 Tab)'); },
  micro: (el) => { el.innerHTML = stage(`<button class="d-heart" id="h" aria-pressed="false" aria-label="좋아요">🤍</button> <span class="d-mini" id="n">0</span>`); let n = 0; $('#h', el).onclick = (e) => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? '❤️' : '🤍'; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); $('#n', el).textContent = on ? ++n : --n; }; },
  html: (el) => { el.innerHTML = stage(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><pre style="margin:0;background:#1c2433;color:#e6ebf3;padding:10px;border-radius:8px;font-size:13px;white-space:pre-wrap">&lt;h1&gt;우리 반&lt;/h1&gt;\n&lt;p&gt;반가워요&lt;/p&gt;\n&lt;button&gt;시작&lt;/button&gt;</pre><div class="d-panel"><h3 style="color:#1c2433;margin:0">우리 반</h3><p style="margin:4px 0">반가워요</p><button>시작</button></div></div>`, '', '왼쪽 HTML(뼈대) → 오른쪽 화면'); },
  css: (el) => { el.innerHTML = stage(`<div id="cb" class="d-panel" style="text-align:center;transition:all .3s"><b>우리 반 알림장</b><p style="margin:4px 0">내일은 체육복을 입어요</p></div>`, '<button class="btn ghost" id="t" aria-pressed="false">CSS 옷 입히기</button>', '같은 HTML, 옷(CSS)만 바꿔요'); $('#t', el).onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); Object.assign($('#cb', el).style, on ? { background: '#fff3d6', borderRadius: '24px', fontSize: '20px', border: '4px dashed #f5b400', color: '#5a3d00' } : { background: '', borderRadius: '', fontSize: '', border: '', color: '' }); }; },
  js: (el) => { el.innerHTML = stage(`<p style="margin:0 0 8px">⭐ 점수: <b id="s">0</b></p><button class="d-btn" id="b">정답!</button>`, '', '버튼을 누르면 → 점수 +1 (이 "움직임"이 자바스크립트)'); let s = 0; $('#b', el).onclick = () => $('#s', el).textContent = ++s; },
  tag: (el) => { el.innerHTML = stage(`<div class="d-panel" id="tg"><span data-t="h1" style="font-size:24px;font-weight:800;display:block">큰 제목</span><span data-t="p" style="display:block">보통 문단 글</span></div>`, '<button class="btn ghost" id="t" aria-pressed="false">이름표(태그) 보기</button>'); $('#t', el).onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); $$('[data-t]', el).forEach(x => x.style.outline = on ? '2px dashed #c62828' : ''); $$('.tgl', el).forEach(x => x.remove()); if (on) $$('[data-t]', el).forEach(x => x.insertAdjacentHTML('afterbegin', `<small class="tgl" style="color:#c62828;font-size:12px">&lt;${x.dataset.t}&gt; </small>`)); }; },
  div: (el) => { el.innerHTML = stage(`<div id="dv" style="transition:all .3s"><div style="font-size:30px" aria-hidden="true">🍎</div><b>사과</b><p style="margin:0">빨갛고 달콤해요</p></div>`, '<button class="btn ghost" id="a">① div 상자 보이기</button><button class="btn ghost" id="b">② 상자에 색칠</button><button class="btn ghost" id="c">③ 상자 가운데로</button><button class="btn ghost" id="r">처음으로</button>', '그림·이름·설명을 div 상자 하나로 묶었어요'); const d = $('#dv', el); $('#a', el).onclick = () => { d.style.outline = '3px dashed #c62828'; $('.demo-code', el).textContent = '<div> … </div> ← 빨간 점선이 상자예요'; }; $('#b', el).onclick = () => { d.style.background = '#fde7e5'; d.style.padding = '12px'; d.style.borderRadius = '12px'; d.style.color = '#1c2433'; $('.demo-code', el).textContent = '상자를 만들었으니 한 번에 색칠할 수 있어요'; }; $('#c', el).onclick = () => { d.style.width = '160px'; d.style.margin = '0 auto'; d.style.textAlign = 'center'; $('.demo-code', el).textContent = '상자째로 가운데로 옮겼어요'; }; $('#r', el).onclick = () => { d.removeAttribute('style'); $('.demo-code', el).textContent = '그림·이름·설명을 div 상자 하나로 묶었어요'; }; },
  padding: (el) => { el.innerHTML = stage(`<div style="display:inline-block;border:3px solid #1d4fbf;border-radius:8px;background:#e5edff"><div id="pd" style="padding:8px"><div class="d-card">글자</div></div></div>`, range('pr', '안쪽 여백(패딩)', 0, 50, 8), 'padding: 8px'); $('#pr', el).oninput = (e) => { $('#pd', el).style.padding = e.target.value + 'px'; $('#pro', el).textContent = e.target.value + 'px'; $('.demo-code', el).textContent = `padding: ${e.target.value}px`; }; },
  margin: (el) => { el.innerHTML = stage(`<div style="display:flex;flex-wrap:wrap" id="mg">${cards(3)}</div>`, range('mr', '바깥 여백(마진)', 0, 40, 2), 'margin: 2px'); const f = (v) => $$('#mg .d-card', el).forEach(c => c.style.margin = v + 'px'); f(2); $('#mr', el).oninput = (e) => { f(e.target.value); $('#mro', el).textContent = e.target.value + 'px'; $('.demo-code', el).textContent = `margin: ${e.target.value}px`; }; },
  color: (el) => { el.innerHTML = stage(`<div id="cl" class="d-panel" style="font-size:22px;font-weight:800;text-align:center">우리 반 색</div>`, '<label for="cp">색 고르기</label> <input type="color" id="cp" value="#1d4fbf">', 'color: #1D4FBF'); $('#cp', el).oninput = (e) => { $('#cl', el).style.color = e.target.value; $('.demo-code', el).textContent = 'color: ' + e.target.value.toUpperCase(); }; },
  flex: (el) => { el.innerHTML = stage(`<div id="fx" style="display:flex;gap:8px">${cards(3)}</div>`, '<button class="btn ghost" id="t">가로 ↔ 세로 바꾸기</button>', 'flex-direction: row (가로 기차)'); $('#t', el).onclick = () => { const f = $('#fx', el), col = f.style.flexDirection !== 'column'; f.style.flexDirection = col ? 'column' : 'row'; $('.demo-code', el).textContent = col ? 'flex-direction: column (세로 기차)' : 'flex-direction: row (가로 기차)'; }; },
  grid: (el) => { el.innerHTML = stage(`<div id="gd" style="display:grid;gap:8px;grid-template-columns:repeat(3,1fr)">${cards(6)}</div>`, range('gr', '한 줄 칸 수', 1, 6, 3, '칸'), 'grid-template-columns: repeat(3, 1fr)'); $('#gr', el).oninput = (e) => { $('#gd', el).style.gridTemplateColumns = `repeat(${e.target.value},1fr)`; $('#gro', el).textContent = e.target.value + '칸'; $('.demo-code', el).textContent = `grid-template-columns: repeat(${e.target.value}, 1fr)`; }; },
  bento: (el) => { el.innerHTML = stage(`<div style="display:grid;gap:8px;grid-template-columns:2fr 1fr 1fr;grid-template-rows:80px 80px"><div class="d-card" style="grid-row:span 2;display:grid;place-items:center">☀️ 오늘 날씨<br><b>맑음 18°</b></div><div class="d-card">🍱 급식</div><div class="d-card">📅 시간표</div><div class="d-card" style="grid-column:span 2">📢 공지: 내일 현장체험학습</div></div>`, '', '중요한 것은 큰 칸, 나머지는 작은 칸'); },
  split: (el) => { el.innerHTML = stage(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="d-card" style="font-size:48px">🐘</div><div style="display:grid;gap:6px"><button class="d-btn">코끼리</button><button class="d-btn" style="background:#566074">기린</button></div></div>`, '', '왼쪽: 문제 그림 · 오른쪽: 답 버튼'); },
  drawer: (el) => { el.innerHTML = stage(`<button class="d-btn" id="o" aria-expanded="false" aria-controls="dw">☰ 메뉴</button><div id="dw" hidden style="position:absolute;top:0;left:0;bottom:0;width:60%;background:#fff;color:#1c2433;box-shadow:4px 0 16px #0004;padding:12px;border-radius:0 12px 12px 0"><b>서랍 메뉴</b><p>🏠 홈</p><p>🧩 퀴즈</p><button class="d-btn" id="c">닫기</button></div>`); $('#o', el).onclick = () => { $('#dw', el).hidden = false; $('#o', el).setAttribute('aria-expanded', 'true'); $('#c', el).focus(); }; $('#c', el).onclick = () => { $('#dw', el).hidden = true; $('#o', el).setAttribute('aria-expanded', 'false'); $('#o', el).focus(); }; },
  skeleton: (el) => { el.innerHTML = stage(`<div id="sk" class="d-panel"><div class="d-skel" style="width:60%"></div><div class="d-skel"></div><div class="d-skel" style="width:80%"></div></div>`, '<button class="btn ghost" id="t">불러오기 다시 해 보기</button>'); const run = () => { $('#sk', el).innerHTML = '<div class="d-skel" style="width:60%"></div><div class="d-skel"></div><div class="d-skel" style="width:80%"></div>'; setTimeout(() => $('#sk', el).innerHTML = '<b>🍱 오늘 급식</b><br>카레라이스 · 계란국 · 깍두기', 1600); }; $('#t', el).onclick = run; run(); },
  transition: (el) => { el.innerHTML = stage(`<div style="display:flex;gap:20px"><div><div class="d-mini">툭 바뀜</div><div id="a" style="width:60px;height:60px;background:#1d4fbf;border-radius:8px"></div></div><div><div class="d-mini">스르륵 바뀜</div><div id="b" style="width:60px;height:60px;background:#1d4fbf;border-radius:8px;transition:all .8s"></div></div></div>`, '<button class="btn ghost" id="t">바꿔 보기</button>'); let on = false; $('#t', el).onclick = () => { on = !on; ['#a', '#b'].forEach(s => Object.assign($(s, el).style, on ? { background: '#f5b400', width: '120px', borderRadius: '50%' } : { background: '#1d4fbf', width: '60px', borderRadius: '8px' })); }; },
  reveal: (el) => { el.innerHTML = stage(`<div style="display:grid;gap:8px">${cards(3, 'd-card d-reveal')}</div>`, '<button class="btn ghost" id="t">다시 나타나게</button>'); const run = () => { $$('.d-reveal', el).forEach(x => x.classList.remove('on')); setTimeout(() => $$('.d-reveal', el).forEach(x => x.classList.add('on')), 100); }; $('#t', el).onclick = run; run(); },
  stagger: (el) => { el.innerHTML = stage(`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${cards(6, 'd-card d-reveal')}</div>`, '<button class="btn ghost" id="t">차례로 나타나게</button>'); const run = () => { const c = $$('.d-reveal', el); c.forEach(x => x.classList.remove('on')); c.forEach((x, i) => setTimeout(() => x.classList.add('on'), 150 + i * 150)); }; $('#t', el).onclick = run; run(); },
  glass: (el) => { el.innerHTML = stage(`<div style="background:linear-gradient(135deg,#ff9a9e,#fad0c4,#a1c4fd);border-radius:10px;padding:24px;position:relative"><div style="font-size:60px;position:absolute;right:20px;top:4px" aria-hidden="true">🌈</div><div class="d-glass" id="g">반투명 유리 메뉴</div></div>`, '<button class="btn ghost" id="t">유리 효과 켜기/끄기</button>'); $('#t', el).onclick = () => $('#g', el).classList.toggle('d-glass'); },
  parallax: (el) => { el.innerHTML = stage(`<div tabindex="0" aria-label="스크롤 상자" id="px" style="height:170px;overflow:auto;border-radius:8px;position:relative;background:#cfe3ff"><div id="bg" style="position:absolute;inset:0;font-size:60px;opacity:.6" aria-hidden="true">⛰️⛰️⛰️</div><div style="position:relative;height:500px;padding:60px 14px;font-weight:700;color:#0b1220">🚗 앞 내용은 빨리 움직이고<br><br><br>⛰️ 뒤 산은 천천히 움직여요<br><br><br>계속 내려 보세요</div></div>`, '', '상자 안을 스크롤해 보세요'); $('#px', el).onscroll = (e) => $('#bg', el).style.transform = `translateY(${e.target.scrollTop * 0.7}px)`; },
  snap: (el) => { el.innerHTML = stage(`<div class="d-snap" tabindex="0" aria-label="옆으로 넘기는 카드">${cards(5)}</div>`, '', '옆으로 밀어 보세요. 한 장씩 딱 멈춰요'); },
};

/* =========================================================
   프롬프트 공식
   ========================================================= */
function pagePrompt() {
  const uiTerms = window.TERMS.filter(t => ['layout', 'ui', 'fx'].includes(t.cat));
  main.innerHTML = `<h1>🪄 프롬프트 공식</h1>
  <p class="muted">빈칸만 채우면 AI에게 보낼 문장이 완성돼요.</p>
  <div class="card" style="margin:14px 0"><h2 style="font-size:18px">형아맨의 5칸 공식</h2>
    <div class="formula"><span>누가 쓰나</span>+<span>무엇을</span>+<span>꼭 필요한 기능</span>+<span>화면 모양 (용어)</span>+<span>지킬 것</span></div>
    <p class="small muted" style="margin-top:8px">고칠 때는 <b>"화면 용어 + 원하는 동작 + 조건"</b>으로 말해요. 예: "카드에 마우스를 올리면 살짝 떠오르게, 휴대폰에서는 효과 없이"</p></div>
  <form id="pf" class="card">
    <label class="lb" for="f1">1. 누가 쓰나요?</label><input type="text" id="f1" placeholder="예: 유치원 7세 반 아이들 / 특수학교 중학생 / 우리 학교 선생님">
    <label class="lb" for="f2">2. 무엇을 만들까요?</label><input type="text" id="f2" placeholder="예: 동물 이름 맞히기 퀴즈 앱">
    <label class="lb" for="f3">3. 꼭 필요한 기능은?</label><input type="text" id="f3" placeholder="예: 그림 보고 정답 고르기, 맞으면 박수 소리, 점수 보이기">
    <fieldset style="border:0;padding:0;margin:12px 0 0"><legend class="lb" style="margin:0 0 6px">4. 화면 모양 (용어사전 용어, 여러 개 골라요)</legend>
      <p class="small muted" style="margin:0 0 6px">모르는 말은 옆의 <b>?</b> 를 누르면 어떻게 생기고 움직이는지 바로 보여 줘요.</p>
      ${(() => { const chip = (t) => `<span class="chip q-chip"><label><input type="checkbox" class="uiT" value="${esc(t.ko.replace(/\(.*\)/, ''))}"> ${esc(t.ko)}</label><button type="button" class="qbtn" data-term="${t.id}" aria-label="${esc(t.ko)} 뜻과 체험 보기">?</button></span>`;
        const b = uiTerms.filter(t => t.level === 1), m = uiTerms.filter(t => t.level !== 1);
        return `<p class="small" style="margin:0 0 6px"><b>🌱 초급 ${b.length}개</b>부터 골라 보세요. 더 필요하면 아래 '중급 더 보기'를 펼쳐요.</p><div class="row">${b.map(chip).join('')}</div>
        <details class="pf-more" style="margin-top:10px"><summary class="btn ghost small">🌿 중급 ${m.length}개 더 보기</summary><div class="row" style="margin-top:8px">${m.map(chip).join('')}</div></details>`; })()}</fieldset>
    <fieldset style="border:0;padding:0;margin:12px 0 0"><legend class="lb" style="margin:0 0 6px">5. 지킬 것</legend>
      <div class="row">${['버튼은 크게', '글자는 적게, 그림은 크게', '휴대폰에서 잘 보이게', '한국어로', '학생 실명·연락처 넣지 않기', '움직임은 약하게', '나머지 기능은 그대로'].map(x => `<label class="chip"><input type="checkbox" class="rule" value="${x}"> ${x}</label>`).join('')}</div></fieldset>
  </form>
  <h2 class="sec">완성된 프롬프트</h2><div class="out" id="po" aria-live="polite"></div>
  <div class="row" style="margin-top:10px"><button class="btn" type="button" id="pc">📋 복사하기</button><a class="btn ghost" href="https://gemini.google.com/app" target="_blank" rel="noopener">제미나이 열기 ↗<span class="sr-only"> (새 창)</span></a></div>
  <h2 class="sec">❌ 아쉬운 말 vs ✅ 좋은 말</h2>
  <div class="grid g2">
    <div class="box bad"><b>❌ 게임 만들어줘</b><p class="small muted" style="margin:4px 0 0">누가, 무슨 게임인지 몰라서 AI가 마음대로 만들어요.</p></div>
    <div class="box good"><b>✅ 7세 반이 쓸 색깔 맞히기 게임을 만들어줘. 버튼은 크게, 맞으면 별이 나오게.</b></div>
    <div class="box bad"><b>❌ 이상해, 다시 해줘</b><p class="small muted" style="margin:4px 0 0">무엇이 이상한지 몰라 전부 바뀌어 버려요.</p></div>
    <div class="box good"><b>✅ 제목 글씨만 2배로 키워줘. 다른 부분은 그대로 둬.</b></div>
  </div>`;
  const f = () => {
    const v = (id) => $('#' + id).value.trim();
    const ui = [...new Set($$('.uiT:checked').map(x => x.value.trim()))], rules = $$('.rule:checked').map(x => x.value);
    const s = [v('f1') && `${josa(v('f1'), '이가')} 쓸`, v('f2') ? `${josa(v('f2'), '을를')} 만들어줘.` : '앱을 만들어줘.', v('f3') && `꼭 필요한 기능: ${v('f3')}.`, ui.length && `화면은 ${josa(ui.join(', '), '을를')} 써서 구성해줘.`, rules.length && `지킬 것: ${rules.join(', ')}.`].filter(Boolean).join(' ');
    $('#po').textContent = s;
  };
  $$('.qbtn').forEach(b => b.onclick = () => termDialog(b.dataset.term));
  $('#pf').addEventListener('input', f); $('#pf').addEventListener('change', f); f();
  $('#pc').onclick = (e) => copy($('#po').textContent, e.currentTarget);
}

/* ---------- 안티그래비티 번역표 ---------- */
function pageAnti() {
  main.innerHTML = `<div class="crumb"><a href="#/track/antigravity">🤖 안티그래비티</a> › 화면 번역표</div>
  <h1>🔤 안티그래비티 화면 번역표</h1>
  <p class="muted">안티그래비티는 화면이 영어예요. 이 표를 옆에 띄워 두고 따라 하세요. 메뉴 이름은 업데이트로 바뀔 수 있어요.</p>
  <label class="lb" for="aq">찾기</label><input type="search" id="aq" placeholder="예: Proceed, 계획">
  <table class="tr" style="margin-top:12px"><caption class="sr-only">영어 화면 이름과 뜻</caption><thead><tr><th scope="col">화면에 보이는 말</th><th scope="col">우리말 뜻</th><th scope="col">어디서·언제</th></tr></thead><tbody id="ab"></tbody></table>
  <p class="hint" style="margin-top:14px">💡 모르는 영어가 나오면 그 부분을 캡처해서 제미나이에게 "이 화면 버튼들을 우리말로 설명해줘"라고 물어보세요.</p>`;
  const draw = (k = '') => { k = norm(k); $('#ab').innerHTML = window.ANTI_UI.filter(r => !k || norm(r.join(' ')).includes(k)).map(([a, b, c]) => `<tr><td lang="en">${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join(''); };
  $('#aq').oninput = (e) => draw(e.target.value); draw();
}

/* ---------- 라운지 · 성과 벽·합격증 ---------- */
function pageMe() {
  const d = done(), total = QUESTS.length, n = QUESTS.filter(q => d[q.id]).length;
  main.innerHTML = `<h1>🏅 라운지 · 성과 벽</h1><p class="muted">기록은 이 기기의 브라우저에만 저장돼요. 로그인이 필요 없어요. (다른 기기에서는 처음부터 보여요)</p>
  <div class="card" style="margin:12px 0"><b>전체 진행: ${n} / ${total} 퀘스트</b><div class="bar" style="margin-top:8px" role="img" aria-label="전체 진행 ${Math.round(n / total * 100)}%"><i style="width:${n / total * 100}%"></i></div></div>
  <div class="grid g3">${window.TRACKS.flatMap(t => t.levels.map(L => { const ok = levelDone(t, L.lv); return `<div class="card" style="text-align:center;${ok ? '' : 'border-style:dashed'}"><div style="font-size:42px" aria-hidden="true">${ok ? t.icon : '🔒'}</div><b>${esc(t.tool)}</b><br>${partBadge(L.lv)}<p class="small muted" style="margin:6px 0 0">${ok ? '획득!' : `${L.quests.filter(q => d[q.id]).length} / ${L.quests.length}`}</p></div>`; })).join('')}</div>
  <h2 class="sec">📜 합격증</h2>
  <div class="card noprint"><label class="lb" for="nm" style="margin-top:0">합격증에 들어갈 이름</label><input type="text" id="nm" autocomplete="name" value="${esc(store.get('name', ''))}" placeholder="예: 홍길동 선생님"><p class="small muted" style="margin-top:6px">챕터 하나의 PART 1·2·3을 모두 깨면 그 도구의 합격증을 인쇄할 수 있어요.</p>
  <div class="row">${window.TRACKS.map(t => { const ok = t.levels.every(L => levelDone(t, L.lv)); return `<button type="button" class="btn${ok ? '' : ' ghost'}" data-cert="${t.id}" ${ok ? '' : 'disabled'}>${t.icon} ${esc(t.tool)} 합격증${ok ? '' : ' (잠김)'}</button>`; }).join('')}</div></div>
  <div id="cert"></div>
  <h2 class="sec">💾 진행 기록 백업 · 복원</h2>
  <div class="card noprint"><p class="small" style="margin-top:0">기록은 이 브라우저에만 있어요. 다른 기기로 옮기거나 브라우저를 정리하기 전에 <b>백업 글자</b>를 복사해 메모장·메일에 보관해요. 복원할 때는 그 글자를 붙여 넣어요.</p>
    <div class="row"><button type="button" class="btn" id="bkCopy">📋 백업 글자 복사하기</button><button type="button" class="btn ghost" id="bkShow" aria-expanded="false">붙여 넣어 복원하기</button></div>
    <div id="bkBox" hidden><label class="lb" for="bkIn">백업 글자 붙여 넣기</label><textarea id="bkIn" rows="4" placeholder='{"app":"vibe-glossary", …}'></textarea><div class="row" style="margin-top:8px"><button type="button" class="btn" id="bkGo">복원하기</button></div></div>
    <p id="bkMsg" class="small" role="status" aria-live="polite"></p></div>
  <p class="small muted noprint" style="margin-top:20px"><button type="button" class="btn ghost" id="reset">기록 처음부터 다시 하기</button></p>`;
  const BK_KEYS = ['done', 'marks', 'level-check', 'name', 'more', 'dict-lv', 'theme', 'font', 'class-tool', 'hud'];
  $('#bkCopy').onclick = (e) => { const data = {}; BK_KEYS.forEach(k => { const v = store.get(k, undefined); if (v !== undefined) data[k] = v; }); copy(JSON.stringify({ app: 'vibe-glossary', v: 1, at: new Date().toISOString().slice(0, 10), data }), e.currentTarget); $('#bkMsg').textContent = `✅ 백업 글자를 복사했어요 (퀘스트 ${Object.keys(data.done || {}).length}개 · 복습함 ${(data.marks || []).length}개).`; };
  $('#bkShow').onclick = (e) => { const b = $('#bkBox'); b.hidden = !b.hidden; e.currentTarget.setAttribute('aria-expanded', String(!b.hidden)); if (!b.hidden) $('#bkIn').focus(); };
  $('#bkGo').onclick = () => {
    let o; try { o = JSON.parse($('#bkIn').value.trim()); } catch { o = null; }
    if (!o || o.app !== 'vibe-glossary' || typeof o.data !== 'object') { $('#bkMsg').textContent = '❌ 백업 글자가 아니에요. 복사한 글자 전체를 그대로 붙여 넣어 주세요.'; $('#bkIn').setAttribute('aria-invalid', 'true'); return; }
    const d = o.data, n = Object.keys(d.done || {}).length;
    if (!confirm(`백업(${o.at || '날짜 모름'}, 퀘스트 ${n}개)으로 합칠까요? 지금 기록은 지워지지 않고 합쳐져요.`)) return;
    if (d.done && typeof d.done === 'object') store.set('done', Object.assign({}, store.get('done', {}), d.done));
    if (Array.isArray(d.marks)) store.set('marks', [...new Set([...marks(), ...d.marks.filter(x => typeof x === 'string')])]);
    BK_KEYS.filter(k => !['done', 'marks'].includes(k) && k in d).forEach(k => store.set(k, d[k]));
    pageMe(); drawHud(); $('#bkMsg').textContent = `✅ 복원했어요 (퀘스트 ${n}개).`; announce('기록을 복원했어요');
  };
  $('#nm').oninput = (e) => store.set('name', e.target.value);
  $$('[data-cert]').forEach(b => b.onclick = () => {
    const t = window.TRACKS.find(x => x.id === b.dataset.cert);
    $('#cert').innerHTML = `<div class="cert" style="margin-top:16px"><img src="assets/hyungaman.png" alt=""><h2>합 격 증</h2><p style="font-size:22px"><b>${esc($('#nm').value || '바이브코더')}</b></p><p>위 사람은 형아맨의 바이브코딩 교실에서<br><b>${t.icon} ${esc(t.tool)}</b> 초급·중급·고급 퀘스트를 모두 완료하고<br>${esc(josa('「' + t.app + '」', '을를'))} 직접 만들었기에 이 증서를 드립니다.</p><p>${new Date().toLocaleDateString('ko-KR')}</p><p><b>형아맨 ⚡ · 달인 연구소</b></p></div><div class="row noprint" style="margin-top:10px"><button class="btn" type="button" onclick="print()">🖨️ 인쇄·PDF 저장</button></div>`;
  });
  $('#reset').onclick = () => { if (confirm('모든 퀘스트 기록을 지울까요?')) { store.set('done', {}); pageMe(); announce('기록을 지웠어요'); } };
}
function pageCoach() {
  main.innerHTML = `<div class="crumb"><a href="#/">홈</a> › 형아맨 코치</div><h1>🧩 형아맨 코치 설치하기</h1>
  <p>«형아맨 코치»는 크롬·엣지에 붙이는 작은 도우미(확장 프로그램)예요. 제미나이·구글 AI 스튜디오 <b>실제 화면 위에서</b> 형아맨이 버튼을 짚어 주고, 퀘스트를 했는지 알아서 확인해 줘요.</p>
  ${coachCard('coach')}
  <h2 class="sec" id="coachSteps" tabindex="-1">설치 순서</h2>
  <ol class="steps"><li>위의 [크롬에 설치] 또는 [엣지에 설치]를 눌러요.</li><li>스토어 화면에서 [Chrome에 추가] / [받기]를 눌러요.</li><li>브라우저 오른쪽 위 퍼즐 조각(🧩)을 눌러 <b>형아맨</b>을 고정(📌)해요.</li><li>제미나이(gemini.google.com)를 열고 형아맨 아이콘을 누르면 오른쪽에 코치 창이 열려요.</li></ol>
  <h2 class="sec">무엇을 확인하나요?</h2>
  <ul class="steps"><li>제미나이·AI 스튜디오 화면을 열었는지</li><li>Canvas를 켰는지, 캔버스 결과 화면이 열렸는지</li><li>보낸 프롬프트에 핵심 말이 들어 있는지</li><li>[Preview]·[링크 복사]를 눌렀는지</li></ul>
  <h2 class="sec">개인정보</h2>
  <p>형아맨 코치는 제미나이·AI 스튜디오 두 사이트에서만 동작해요. 보낸 프롬프트 글은 채점을 위해 <b>내 브라우저 안에서만</b> 잠깐 쓰고, 어디로도 보내지 않아요. 로그인 정보, 대화 내용, 파일은 읽지 않아요. <a href="privacy-coach.html">개인정보처리방침 자세히</a></p>`;
  const ts = $('#toSteps'); if (ts) ts.onclick = () => { const h = $('#coachSteps'); h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); };
}
function notFound() { main.innerHTML = '<h1>페이지를 찾지 못했어요</h1><p><a href="#/">홈으로</a></p>'; }

/* ---------- 라우터 ---------- */
let first = true;
function route(keep) {
  stopSpeak();
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?'); const params = new URLSearchParams(qs || '');
  const [seg, arg] = path.split('/');
  const R = { play: () => pagePlay(params), coach: pageCoach, '': pageHome, diag: () => pageDiag(params), quests: pageQuests, track: () => pageTrack(arg, params), q: () => pageQuest(arg), dict: () => pageDict(params), t: () => pageTerm(arg), prompt: pagePrompt, anti: pageAnti, me: pageMe, lab: () => {
    if (!window.RPG) return pagePrompt();
    const { progress, recommended } = researchProgress();
    window.RPG.pageLab(main, progress, recommended);
  }, class: () => pageClass(path.split('/').slice(1)), classes: pageClasses, learn: pageLearn };
  (R[seg || ''] || notFound)();
  window.RPG?.scene(seg || '', main);
  drawHud();
  const navKey = { track: 'quests', q: 'quests', diag: 'home', t: 'dict', play: 'dict', anti: 'quests', coach: 'home' }[seg] || seg || 'home';
  $$('[data-nav]').forEach(a => a.dataset.nav === navKey ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const h = $('h1', main); document.title = (h && seg ? h.textContent.trim() + ' · ' : '') + '형아맨의 바이브코딩 교실';
  if (keep === true) return;
  window.scrollTo(0, 0);
  if (!first && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); announce(h.textContent.trim() + ' 화면'); }
  first = false;
}
window.addEventListener('hashchange', route);
route();
})();
