/* 달인연구소 안내 및 시설 아이콘 */
(() => {
'use strict';
const ink = '#19223b', blue = '#1d4fbf', white = '#fff', red = '#f34c50', ice = '#a9caff';

const shapes = {
  map: `<path fill="${white}" d="m3 7 8-4 10 4 8-4v22l-8 4-10-4-8 4z"/><path fill="${ice}" d="M11 3v22l10 4V7z"/><path stroke="${red}" d="m7 19 7-6 5 4 6-6"/>`,
  desk: `<rect x="6" y="9" width="20" height="20" rx="2" fill="${blue}"/><path fill="${white}" d="M9 9h14v16H9z"/><rect x="11" y="4" width="10" height="7" rx="2" fill="${red}"/><path d="m12 17 2 2 5-5m-7 8h7"/>`,
  kit: `<path fill="${ice}" d="M11 7V4h10v3"/><rect x="3" y="8" width="26" height="20" rx="3" fill="${blue}"/><path fill="${white}" d="M3 11h26v7H3z"/><rect x="13" y="15" width="6" height="7" rx="1" fill="${red}"/>`,
  chart: `<rect x="3" y="5" width="26" height="21" rx="3" fill="${white}"/><path fill="${ice}" d="M3 21h26v4H3z"/><path d="M8 17h5l3-7 4 8 4-5" stroke="${blue}"/><circle cx="24" cy="13" r="2" fill="${red}"/>`,
  archive: `<path fill="${blue}" d="M4 7h24v21H4z"/><path fill="${ice}" d="M3 4h26v7H3z"/><path fill="${white}" d="M8 14h16v5H8zm0 7h16v4H8z"/><path stroke="${red}" d="M14 16.5h4m-4 6.5h4"/>`,
  flask: `<path fill="${white}" d="M12 4h8v8l7 11a4 4 0 0 1-3 6H8a4 4 0 0 1-3-6l7-11Z"/><path fill="${blue}" d="M9 19h14l4 6a3 3 0 0 1-3 4H8a3 3 0 0 1-3-4z"/><path d="M10 4h12"/><circle cx="13" cy="23" r="2" fill="${red}" stroke="none"/><circle cx="19" cy="25" r="1.5" fill="${white}" stroke="none"/>`,
  trophy: `<path fill="${white}" d="M10 7H4v4a6 6 0 0 0 7 6m11-10h6v4a6 6 0 0 1-7 6"/><path fill="${ice}" d="M14 19h4v6h6v4H8v-4h6z"/><path fill="${blue}" d="M9 4h14v9a7 7 0 1 1-14 0z"/><path fill="${red}" stroke="none" d="m16 7 1.4 3 3.5.4-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.5-.4z"/>`,
  gear: `<path fill="${ice}" d="m13 3-1 4-3 2-4-1-3 5 3 3v2l-2 3 3 5 4-1 3 1 1 4h5l1-4 3-2 4 1 3-5-3-3v-2l2-3-3-5-4 1-3-1-1-4z"/><circle cx="16" cy="16" r="5" fill="${white}"/><circle cx="16" cy="16" r="2" fill="${red}" stroke="none"/>`,
  building: `<path fill="${ice}" d="M4 10h8v18H4z"/><path fill="${white}" d="M10 4h17v24H10z"/><path fill="${blue}" d="M14 8h3v3h-3zm7 0h3v3h-3zm-7 7h3v3h-3zm7 0h3v3h-3z"/><path fill="${red}" d="M16 22h5v6h-5z"/><path d="M2 28h28"/>`,
  chip: `<path d="M11 2v6m5-6v6m5-6v6M11 24v6m5-6v6m5-6v6M2 11h6m-6 5h6m-6 5h6m16-10h6m-6 5h6m-6 5h6"/><rect x="7" y="7" width="18" height="18" rx="3" fill="${blue}"/><rect x="11" y="11" width="10" height="10" rx="1" fill="${white}"/><circle cx="16" cy="16" r="2.5" fill="${red}" stroke="none"/>`,
  shield: `<path fill="${blue}" d="M16 3c4 3 9 4 12 4v10c0 6-7 10-12 13C11 27 4 23 4 17V7c3 0 8-1 12-4Z"/><path fill="${white}" d="M16 8c2 2 5 3 7 3v6c0 4-4 6-7 8-3-2-7-4-7-8v-6c2 0 5-1 7-3Z"/><path d="m12 16 3 3 5-6" stroke="${red}"/>`,
  launch: `<path fill="${blue}" d="m12 15-7 2-2 7 8-3m6-2-2 7 2 3 6-7v-5"/><path fill="${white}" d="M10 20C9 12 17 3 28 3c0 11-8 19-16 18z"/><circle cx="21" cy="10" r="3" fill="${ice}"/><path fill="${red}" d="M8 23c-3 0-4 6-4 6s6-1 6-4z"/>`,
  code: `<rect x="3" y="5" width="26" height="23" rx="3" fill="${white}"/><path fill="${blue}" d="M3 10h26v-2a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3z"/><path d="m11 15-4 4 4 4m10-8 4 4-4 4m-3-10-4 12" stroke="${red}"/>`,
  prompt: `<path fill="${white}" d="M29 6H3v17h6v6l7-6h13Z"/><path fill="${ice}" d="M4 7h24v5H4z"/><path d="m8 15 3 2-3 2m7 0h9"/><circle cx="24" cy="9.5" r="1.4" fill="${red}" stroke="none"/>`,
  key: `<rect x="7" y="13" width="18" height="15" rx="3" fill="${blue}"/><path fill="none" d="M11 13V9a5 5 0 0 1 10 0v4"/><circle cx="16" cy="20" r="2" fill="${white}"/>`,
  bolt: `<path fill="${red}" d="M17 2 6 19h8l-1 11 13-17h-9Z"/>`,
  star: `<path fill="${white}" d="m16 3 4 8 9 1-6 7 1 9-8-4-8 4 1-9-6-7 9-1z"/><path fill="${red}" stroke="none" d="m16 9 2 5 5 1-4 3 1 5-4-2z"/>`,
  spark: `<path fill="${white}" d="M16 3c0 8 5 13 13 13-8 0-13 5-13 13 0-8-5-13-13-13 8 0 13-5 13-13Z"/><path stroke="${red}" d="M16 11v10m-5-5h10"/>`,
  person: `<path fill="${blue}" d="M6 28v-3a10 8 0 0 1 20 0v3Z"/><circle cx="16" cy="11" r="6" fill="${white}"/><path stroke="${red}" d="M10 26h12"/>`,
  film: `<rect x="4" y="7" width="24" height="20" rx="2" fill="${blue}"/><path fill="${white}" d="M4 7 27 3l1 6-24 4z"/><path d="m10 6 4 5m6-7 4 5"/><path fill="${red}" d="m14 15 6 4-6 4z"/>`,
  game: `<path fill="${blue}" d="M9 8h14c3 0 5 2 6 5l2 9c1 5-3 6-5 4l-5-5H11l-5 5c-2 2-6 1-5-4l2-9c1-3 3-5 6-5Z"/><path stroke="${white}" d="M9 12v6m-3-3h6"/><circle cx="23" cy="15" r="2" fill="${red}" stroke="none"/>`,
  phone: `<rect x="8" y="3" width="16" height="26" rx="3" fill="${blue}"/><path fill="${white}" d="M10 8h12v15H10z"/><path stroke="${red}" d="M15 26h2"/>`,
  globe: `<circle cx="16" cy="16" r="13" fill="${ice}"/><ellipse cx="16" cy="16" rx="6" ry="13" fill="none"/><path d="M3 16h26M6 9h20M6 23h20"/><circle cx="22" cy="9" r="2.5" fill="${red}" stroke="none"/>`,
  check: `<rect x="4" y="4" width="24" height="24" rx="6" fill="${white}"/><path d="m9 16 5 5 9-10" stroke="${blue}" stroke-width="3"/>`,
  down: `<path fill="${ice}" d="M4 19h24v9H4z"/><path fill="${blue}" d="M12 4h8v9h5l-9 9-9-9h5z"/>`,
  play: `<circle cx="16" cy="16" r="13" fill="${blue}"/><path fill="${white}" d="m13 9 10 7-10 7Z"/>`,
  warning: `<path fill="${red}" d="M16 4 2 28h28Z"/><path stroke="${white}" d="M16 12v6m0 5v1"/>`,
  chain: `<path fill="${white}" d="m12 12 6-6a6 6 0 0 1 8 8l-6 6-4-4 6-6m-2 10-6 6a6 6 0 0 1-8-8l6-6 4 4-6 6"/><path stroke="${blue}" d="m12 20 8-8"/>`,
  search: `<path fill="${blue}" d="m19 22 4-4 7 7-4 4z"/><circle cx="13" cy="13" r="9" fill="${white}"/><path stroke="${red}" d="M8 13a5 5 0 0 1 5-5"/>`,
  bulb: `<path fill="${white}" d="M11 22c0-3-4-5-4-10a9 9 0 0 1 18 0c0 5-4 7-4 10l-2 6h-6z"/><path fill="${blue}" d="M11 22h10l-2 6h-6z"/><path stroke="${red}" d="M16 8v7"/>`,
  flag: `<path d="M7 29V4"/><path fill="${red}" d="M7 5c6-5 12 5 20 0v13c-8 5-14-5-20 0z"/>`,
  pin: `<path fill="${red}" d="M10 4h12l-2 6 5 7H7l5-7z"/><path d="M16 17v12"/>`,
  clock: `<circle cx="16" cy="16" r="12" fill="${white}"/><path d="M16 8v8l6 3" stroke="${blue}"/><path d="M6 4h6m8 0h6" stroke="${red}"/>`,
};

// 생성한 아이콘의 스프라이트 시트는 왼쪽 위에서 오른쪽 아래 순이에요.
const illustrated = Object.fromEntries([
  'map', 'kit', 'archive', 'trophy',
  'gear', 'desk', 'chart', 'building',
  'scope', 'flask', 'robot', 'code',
  'prompt', 'shield', 'launch', 'bolt',
].map((id, index) => [id, index]));
const icon = (id) => {
  if (Object.hasOwn(illustrated, id)) {
    const index = illustrated[id];
    return `<span class="ic ic-painted" style="--art-x:${index % 4};--art-y:${Math.floor(index / 4)}" aria-hidden="true"></span>`;
  }
  return `<svg class="ic" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false"><g stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</g></svg>`;
};

window.LabArt = { icon };
})();
