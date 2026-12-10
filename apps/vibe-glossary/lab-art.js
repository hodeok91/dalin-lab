/* 달인연구소 아이콘과 층별 단면도에 쓰는 공통 팔레트 */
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

const icon = (id) => `<svg class="ic" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false"><g stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</g></svg>`;

/* 연구 공간은 한 층 전체를 그려 타일, 설비, 좌우 벽이 같은 원근을 갖게 해요. */
const wall = '#ffeac3', wallShade = '#d2a970', plum = '#ad7081', tile = '#b9b2d8';
const steel = '#68938e', steelDark = '#3e6568', glass = '#9cddd0', lit = '#d9fff2';
const yellow = '#ffc868';
const group = (x, y, body, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;

const table = (top = '#e2bc82') => `
  <path fill="${steelDark}" d="M9 17h8v38H9zm78 0h8v38h-8z"/>
  <path fill="${steel}" d="M13 22h79v24H13z"/>
  <path fill="${top}" d="M1 12 19 3h87l-9 9v8H1Z"/>
  <path fill="${wallShade}" d="M1 12h96v8H1z"/><path d="M97 12l9-9v8l-9 9"/>`;

const monitor = (screen = '#a5e8e1') => `
  <path fill="${steelDark}" d="M24 40h9v17H24z"/>
  <path fill="${steel}" d="M13 55h31v6H13z"/>
  <rect x="1" y="2" width="56" height="44" rx="5" fill="#f6e6c4"/>
  <path fill="${wallShade}" d="M1 36h56v5q0 5-5 5H6q-5 0-5-5z"/>
  <rect x="7" y="8" width="44" height="25" rx="4" fill="${screen}"/>
  <path d="m14 22 5 3 9-10 6 5 9-5" fill="none" stroke="${steelDark}" stroke-width="2"/>
  <circle cx="48" cy="40" r="2" fill="${red}" stroke="none"/>`;

const equipment = (screen, top) => `${group(0, 49, table(top))}
  ${group(18, 0, monitor(screen))}
  <path fill="#dedde1" d="m51 57 31-2 9 7-32 2z"/>
  <path stroke-width="1.5" d="m59 59 22-1"/><circle cx="92" cy="51" r="3" fill="${yellow}"/>`;

const rack = (fill = steelDark, display = glass) => `
  <path fill="${ink}" d="m68 8 14-7v105l-14 8z"/>
  <path fill="${steel}" d="M4 8 17 1h65L68 8Z"/>
  <rect x="4" y="8" width="64" height="105" rx="4" fill="${fill}"/>
  ${[17, 41, 65, 89].map((y, i) => `<rect x="10" y="${y}" width="52" height="19" rx="3" fill="#233653"/>
    <path d="M18 ${y+6}h23m-23 6h27" stroke="${display}" stroke-width="2"/>
    <circle cx="53" cy="${y+9}" r="2" fill="${i === 2 ? red : yellow}" stroke="none"/>`).join('')}`;

const tube = (fluid = '#96d8b6') => `
  <path fill="${steelDark}" d="M26 1h19v18H26z"/><path fill="${steel}" d="M19 9h34v17H19z"/>
  <rect x="9" y="24" width="55" height="72" rx="19" fill="${lit}"/>
  <path fill="${fluid}" stroke="none" d="M11 58q12-11 26-4t25-4v26q0 18-18 18H27q-16 0-16-18z"/>
  <path stroke="${white}" d="M20 44v31m9-41v6" opacity=".75"/>
  <g fill="${lit}" stroke="none"><circle cx="46" cy="74" r="4"/><circle cx="36" cy="65" r="3"/><circle cx="48" cy="56" r="2"/></g>
  <path fill="${steel}" d="M4 23q0-9 9-9h47q9 0 9 9v13H4zM4 86h65v13q0 9-9 9H13q-9 0-9-9z"/>
  <path d="M18 24h35m-35 73h35" stroke="${lit}"/><path fill="${red}" d="M29 108h14v8H29z"/>`;

const shelf = `<path fill="${wallShade}" d="m85 9 13-7v100l-13 8z"/>
  <rect x="3" y="7" width="83" height="100" rx="3" fill="${wall}"/>
  <path fill="#986d56" d="M10 15h68v77H10z"/>
  ${[19, 46, 73].map((y,i)=>`<path fill="${i===1?'#6ba1c7':'#e0a350'}" d="M14 ${y}h10v18H14z"/><path fill="${plum}" d="M27 ${y-2}h9v20h-9z"/><path fill="${steel}" d="M39 ${y}h11v18H39z"/><path fill="#eee1be" d="M54 ${y+4}h16v14H54z"/><path fill="${wallShade}" d="M9 ${y+17}h70v6H9z"/>`).join('')}`;

const plant = `<path fill="#53866e" d="M20 36Q-5 22 2 7q15 1 19 22 2-20 18-24 7 16-14 31 15-11 21 2-8 13-24 4Q7 49 0 40q5-11 20-4z"/>
  <path fill="#c88468" d="M10 42h25l-5 19H15z"/><path fill="#f0ae85" d="M8 39h29v6H8z"/>`;

const lamp = `<path d="M29-32V3" fill="none"/><path fill="${steelDark}" d="M24 1h10l4 9H20z"/><path fill="${steel}" d="M12 10h34l10 13H2z"/><path fill="${yellow}" d="M6 23h46l-5 5H11z"/>`;
const pipe = (d, color = steel) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="12"/><path d="${d}" fill="none" stroke="${color}" stroke-width="7"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2" opacity=".30"/>`;
const railing = (width) => `<path d="M0 0h${width}M0 23h${width}" fill="none"/>
  ${Array.from({length:Math.floor(width/18)+1},(_,i)=>`<path d="M${i*18} 0v26" stroke-width="2"/>`).join('')}`;

const stair = `<path fill="${steelDark}" d="M1 111 91 12h37L36 111z"/><path fill="${steel}" d="M9 111 101 12h26l-92 99z"/>
  ${Array.from({length:9},(_,i)=>`<path d="M${6+i*10} ${107-i*11}h30" stroke="#c6d8c8"/>`).join('')}
  <path d="m2 85 92-99m33 25v-25L35 85v26M2 85v26m65-71v28m28-59v27" fill="none" stroke="${ink}"/>`;

const tiledFloor = (shade) => `<path fill="${shade}" d="M106 155h908l81 94H5z"/>
  <g fill="none" stroke="#5b5877" stroke-width="1.35" opacity=".53">
    <path d="M82 177h953M59 201h999M32 226h1041"/>
    ${Array.from({length:11},(_,i)=>`<path d="M${130 + i*85} 156 ${28+i*104} 248"/>`).join('')}
  </g>
  <path fill="#3c4962" d="M5 249h1090v16H5z"/><path fill="#8694a9" d="M7 249h1086v5H7z"/>`;

function interior(back, shade) {
  return `<path fill="#282e47" d="M5 7h1090v244H5z"/><path fill="${back}" d="M105 22h909v139H105z"/>
    <path fill="${wallShade}" d="M105 136h909v27H105z"/><path fill="#efd6a3" d="M105 132h909v8H105z"/>
    <path fill="#c7ac92" d="M5 6 105 22v136L5 249z"/>
    <path fill="#e5cba1" d="m1095 6-81 16v136l81 91Z"/>
    <path d="M24 48 103 59m-77 68 78-33m987-45-77 10m61 62-61-27" fill="none" stroke="#a78670" stroke-width="2"/>
    ${tiledFloor(shade)}`;
}

const labWindow = `<path fill="${steelDark}" d="M3 101V48a36 36 0 0 1 70-11 40 40 0 0 1 76 0 35 35 0 0 1 69 11v53z"/>
  <path fill="${glass}" stroke="none" d="M9 94V49a29 29 0 0 1 58-10v55zm64 0V39a34 34 0 0 1 70 0v55zm76 0V39a30 30 0 0 1 63 10v45z"/>
  <path d="m21 55 29-19m27 19 48-28m33 29 35-22" stroke="${lit}" stroke-width="5" opacity=".9"/>
  <path d="M5 72h211M36 34v65m74-81v81m73-65v65" fill="none" stroke="${steelDark}" stroke-width="2"/>
  <path fill="${steel}" d="M0 98h221v8H0z"/>`;

const couch = `<path fill="#dc9854" d="M7 44v-25q0-13 14-13h93q15 0 15 13v25z"/><path d="M48 8v29m41-29v32" stroke="#9b613b"/>
  <path fill="#be7846" d="M7 47V33q0-9 10-9h7v15h87V24h10q9 0 9 9v32H7Z"/>
  <path fill="#f5bc72" d="M22 40h91v13H22z"/><path d="M15 65v8m106-8v8"/>
  <path fill="${plum}" d="m86 20 19 5-5 15-19-4z"/>`;

const floorScenes = {
  floor2: () => `${interior('#f6e3b6',tile)}
    <path fill="${plum}" d="M5 8h1090v33l-117-7q-70-4-118 7l-80 13q-230-74-478 0l-77-13q-45-13-113-7L5 49z"/>
    <path d="M85 13 166 37m42-25 75 36m617-36-75 34m176-34-59 28" stroke="#6b485e" stroke-width="5"/>
    ${group(408, 27, labWindow, 1.24)}
    ${pipe('M29 42h249q18 0 18 20v31M804 84V69q0-26 28-26h232v111')}
    ${pipe('M52 67v105q0 10 14 10h48M1041 57v144h-46','#ab7686')}
    ${group(478, 51, railing(208))}
    <path fill="${steelDark}" d="M445 77h280l-13 12H445z"/><path fill="${steel}" d="M445 75h280v7H445z"/>
    ${group(357, 95, stair, .95)}
    ${group(177, 100, lamp, .85)}${group(524, 96, lamp, 1.05)}${group(814, 101, lamp, .87)}
    ${group(131, 137, equipment(), .88)}${group(250, 134, equipment('#b9cfeb'), .88)}
    ${group(441, 173, table('#ecc38a'), 1.62)}
    <path fill="${lit}" d="M480 181l15-8h49l-11 8z"/><path stroke="${blue}" stroke-width="1.5" d="m502 177 20-1"/>
    ${group(588, 139, shapes.flask, 1.07)}
    ${group(682, 132, tube('#b8dba0'), .76)}
    ${group(755, 119, tube('#94c4e5'), .97)}
    <path fill="${steelDark}" d="M841 200h104v16H841z"/><path fill="${steel}" d="M854 194h77v10h-77z"/>
    <path fill="#f6e4b5" d="m875 194 16-29-18-19 13-13 32 29-23 32z"/>
    <circle cx="895" cy="164" r="9" fill="${red}"/><path fill="${steel}" d="m877 136-14-10 4-12-13-5-13 19 27 18z"/>
    ${group(963, 144, rack('#658b92'), .70)}
    ${group(100, 176, plant, .74)}`,
  floor1: () => `${interior('#ffe8bf','#c8b7d0')}
    ${group(132, 44, labWindow, .95)}
    <path fill="#a77d58" d="M364 58h339v76H364z"/><path fill="${wall}" d="M373 65h321v62H373z"/>
    <path fill="${steelDark}" d="M390 79h90v5h-90zm0 14h70v4h-70zm184-16h98v5h-98zm0 14h83v4h-83z" stroke="none"/>
    <path d="M534 73v48m-37-32h72" stroke="#b68a73" stroke-width="2"/>
    ${pipe('M29 34h104m834 0h114v83','#92718f')}
    ${group(389, 74, lamp, .75)}${group(654, 73, lamp, .8)}
    ${group(153, 165, couch, .81)}${group(89, 170, plant, .9)}
    <path fill="#496a86" d="M350 174h196v45H350z"/><path fill="${steel}" d="M345 168h200v15H345z"/><path fill="#f4d39b" d="m345 168 40-19h186l-26 19z"/>
    ${group(435, 110, monitor('#c9efe8'), .77)}
    ${group(604, 111, shelf, .88)}${group(701, 115, shelf, .82)}
    <path fill="#375361" d="M820 65h174v71H820z"/><path fill="#fbf7dc" d="M825 71h164v58H825z"/>
    <path d="M840 90h57m-57 13h81m15 7 14-21 20 17" fill="none" stroke="${steel}"/>
    ${group(818, 165, table(), 1.04)}${group(940, 179, plant, .77)}`,
  basement: () => `${interior('#849393','#8794aa')}
    <path fill="#49646c" d="M107 24h905v30H107z"/>
    ${pipe('M27 48h321q20 0 20 19v53m37-72h625q34 0 34 16v89','#b8906e')}
    ${pipe('M76 75v67h86m805-69v75h-51','#739f99')}
    <path fill="#233a4f" d="M113 77h243v76H113zm658 0h229v76H771z"/>
    ${group(116, 102, rack('#6b8c99'), .87)}${group(202, 101, rack('#5d8194'), .94)}${group(303, 113, rack('#688288'), .82)}
    ${group(414, 91, shelf, 1)}${group(518, 91, shelf, 1)}${group(618, 109, shelf, .88)}
    ${group(762, 131, equipment('#a1dfc6','#a7c3ba'), .89)}
    ${group(887, 137, equipment('#a9bce2','#a7c3ba'), .90)}
    <path fill="${yellow}" d="M20 234h67l-15 15H5zm1018 0h45l12 15h-43z"/><path d="m28 237-8 9m23-9-8 9m23-9-8 9m997-9 8 9m6-9 8 9m6-9 8 9" stroke="#302f3f" stroke-width="5"/>`,
  roof: () => `<path fill="#b4d9e9" d="M0 0h1100v265H0z"/>
    <path fill="#d0eaf1" stroke="none" d="M0 67q141 34 230-1t203 2q102-19 204 3t237-5 226 5V0H0z"/>
    <path fill="#93b6cc" stroke="none" d="M0 116h34V92h31v24h26V77h52v39h52V87h35v29h555V84h42v32h25V77h48v39h47V88h36v28h117v53H0Z"/>
    ${tiledFloor('#bdc7cf')}
    <path fill="#d6dedd" d="M106 136h908v27H106z"/>
    ${group(117, 114, railing(860))}
    <path fill="${steelDark}" d="M263 207h208v12H263z"/><path fill="${steel}" d="M278 203v-73q0-41 47-41h97q40 0 40 41v73h-18v-73q0-21-25-21h-92q-30 0-30 21v73z"/>
    <path fill="${glass}" d="M298 201v-64q0-28 35-28h80q30 0 30 28v64z"/>
    <path fill="${lit}" d="m356 181 26-30 23 30h-14v13h-22v-13z"/>
    <path fill="${red}" d="M357 87V71h27v16Z"/><path fill="#f5c878" d="M362 75h17v8h-17z"/>
    ${group(570, 150, couch, .94)}${group(712, 148, plant, .88)}
    <path fill="#f1ddbc" d="M812 173h110v48H812z"/><path fill="${wallShade}" d="m805 173 17-9h105l-5 9z"/>
    ${group(827, 132, shapes.trophy, 1.05)}
    ${group(873, 136, shapes.star, .91)}
    ${group(203, 161, plant, .83)}`,
};

const floorArt = (id) => `<svg class="floor-art" viewBox="0 0 1100 265" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <g stroke="${ink}" stroke-width="3.25" stroke-linecap="round" stroke-linejoin="round">${floorScenes[id]()}</g>
</svg>`;

/* 달인마을의 건물은 지붕, 정면, 옆면이 함께 보이는 시점으로 그려요. */
const townColours = { grass:'#b4d7a5', grassLight:'#d3e6b9', leaf:'#5b9d75', leafDark:'#397b63', road:'#d0c7ad', roadLight:'#efdfbe' };
const trees = (points) => points.map(([x, y, s]) => group(x, y, `
  <ellipse cx="15" cy="38" rx="25" ry="8" fill="#719f7b" opacity=".55" stroke="none"/>
  <path fill="#9e7256" d="M7 18h9v21l-9 2z"/>
  <path fill="${townColours.leafDark}" d="M2 30Q-12 27-10 15q-7-8 1-16 0-8 11-11 8-6 17 0 12 0 15 10 8 7 3 18 1 11-13 14z"/>
  <path fill="${townColours.leaf}" stroke="none" d="M-6 2Q-3-7 5-7q7-6 13 0 10 0 13 9 1 10-10 14-13 6-24 0-7-3-3-14z"/>
  <path fill="#98c28a" stroke="none" d="M-5 5q0-9 13-10 5-4 9 1-10 4-12 10-6 4-10-1z"/>`, s)).join('');

function villageArt(compact) {
  const bounds = compact ? '0 0 520 800' : '0 0 1080 540';
  const road = compact ? 'M260-12V812M-12 249h544M-12 510h544' : 'M-20 284h1120M353-20v580M726-20v580';
  const woods = compact
    ? [[14,15,.82],[476,40,.83],[22,300,.76],[484,293,.82],[11,553,.68],[489,573,.83],[14,744,.9],[475,748,.95]]
    : [[28,34,.95],[112,37,.82],[390,18,.92],[656,18,.88],[970,22,.93],[1020,48,1.05],[37,333,.92],[410,474,1],[652,489,.88],[1005,390,.97],[1018,493,1.1],[24,486,.87]];
  const park = compact
    ? `<ellipse cx="260" cy="250" rx="35" ry="30" fill="${townColours.roadLight}"/><ellipse cx="260" cy="249" rx="27" ry="17" fill="#94cdc8"/><path d="M248 249q12-26 24 0" fill="none" stroke="#e4fff1" stroke-width="4"/>`
    : `<ellipse cx="540" cy="284" rx="66" ry="42" fill="${townColours.roadLight}"/><ellipse cx="540" cy="286" rx="49" ry="26" fill="#78b8ba"/><ellipse cx="540" cy="280" rx="43" ry="20" fill="#a5d9cd"/><path d="M512 278q24-31 34 3m-6 0q16-27 30-5" fill="none" stroke="#ebfff2" stroke-width="4"/>`;
  return `<svg class="village-art village-${compact ? 'small' : 'wide'}" viewBox="${bounds}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><pattern id="pavers-${compact}" width="23" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M0 0H23M0 8h23M8 0v8m8 0v8" fill="none" stroke="#8e806c" stroke-width="1.1" opacity=".42"/></pattern></defs>
    <rect width="100%" height="100%" fill="${townColours.grass}"/>
    <g fill="${townColours.grassLight}" stroke="#8cb385" stroke-width="3">
      ${compact
        ? '<path d="M30 16H490v163H30zm0 286h460v160H30zm0 254h460v160H30z"/>'
        : '<rect x="36" y="28" width="1008" height="197" rx="49"/><rect x="36" y="345" width="1008" height="155" rx="48"/>'}
    </g>
    <g fill="none" stroke-linejoin="round">
      <path d="${road}" stroke="#998971" stroke-width="${compact ? 66 : 76}"/>
      <path d="${road}" stroke="${townColours.road}" stroke-width="${compact ? 61 : 71}"/>
      <path d="${road}" stroke="${townColours.roadLight}" stroke-width="${compact ? 49 : 57}"/>
      <path d="${road}" stroke="url(#pavers-${compact})" stroke-width="${compact ? 48 : 56}"/>
    </g>
    <g stroke="#304e50" stroke-width="2.8" stroke-linejoin="round">${park}${trees(woods)}</g>
    <g fill="#e49d78"><circle cx="43" cy="${compact ? 206 : 241}" r="5"/><circle cx="56" cy="${compact ? 213 : 248}" r="4"/><circle cx="70" cy="${compact ? 208 : 244}" r="5"/></g>
  </svg>`;
}

const awning = (color) => `<path fill="${color}" d="M72 125h78l17 16H55z"/><path fill="#fff6df" d="M80 125h12l-7 16H70zm25 0h13l4 16h-16zm24 0h13l11 16h-15z"/><path fill="${color}" d="M55 141h112v7q-6 6-14 0-6 6-14 0-6 6-14 0-6 6-14 0-6 6-14 0-6 6-14 0-6 6-14 0-7 6-14 0z"/>`;

const house = (front, side, roof) => `
  <path fill="${side}" d="M180 89l49-27v99l-49 30Z"/>
  <path fill="${front}" d="M46 90h134v101H46z"/>
  <path fill="#d8d2b9" stroke="none" d="M49 175h129v14H49z"/>
  <path fill="${roof}" d="m35 86 60-41h143l-47 41v14H35z"/>
  <path fill="#f4ede1" fill-opacity=".55" d="M46 82l52-33h122l-40 33z"/>
  <path d="M36 87h155l46-42m-46 42v12" fill="none"/>`;

const win = (x, y, w = 37) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="3" fill="#91c6db"/>
  <path stroke="#d9fff5" d="m${x+7} ${y+17} 12-11m${x+6} ${y+9} 5-4"/><path d="M${x+w/2} ${y}v24" stroke="#467786" stroke-width="2"/>`;

const door = (color = blue) => `<path fill="${color}" d="M98 145h32v46H98z"/><path fill="#b4dfeb" d="M105 152h18v20h-18z"/><circle cx="122" cy="181" r="1.6" fill="#ffe1a4" stroke="none"/>`;

const site = {
  board: () => `${house('#fff1d3','#d6ae8c','#cf6c64')}${win(55,107)}${win(135,107)}
    ${door('#2e6887')}${awning('#dc7770')}${group(114,76, shapes.desk, .72)}
    <path fill="#c4b398" d="M81 192h66v7H81z"/>`,
  shop: () => `${house('#e7edf0','#a9b3c2','#668c9c')}
    <path fill="#3e677c" d="M152 66V43l23-14h27v23l-25 15z"/><path fill="#9fbfc7" d="M153 43h24l25-14h-27z"/>
    <path d="m183 51 11-6m-11 12 11-6" stroke="#abcbd4" stroke-width="2"/>
    <path fill="#597584" d="M60 132h71v60H60z"/><path fill="#c4d6d6" d="M66 139h59v51H66z"/><path d="M67 149h57m-57 10h57m-57 10h57m-57 10h57" stroke="#678998" stroke-width="2"/>
    ${win(136,112,34)}${group(132,149, shapes.kit, .84)}
    <path fill="#9eb0b8" d="m177 110 42-23v20l-42 23z"/><path d="m184 119 27-15" stroke="#d3e3dc"/>`,
  tower: () => `${house('#f4f1db','#bac7b4','#749b9b')}
    <path fill="#476a89" d="M151 72 205 38l27 9-10 106-41 25V132Z" />
    <path fill="#dbe9e8" d="M143 64q0-21 17-27h52q15 0 15 12v8l-46 32v78l-33-4Z"/>
    <path fill="#8cc3c7" d="M154 62q1-13 12-15h40q9 0 12 5l-36 24h-28z"/>
    <path d="m164 58 18-7m-4 19 20-14" stroke="#dcfff9" stroke-width="2.5"/>
    <path fill="#375b86" d="M52 109h115v34H52z"/><path fill="#a8d9d6" d="M62 115h94v20H62z"/>
    <path d="m74 128 14-1 8-8 13 10 9-6 8 1" stroke="#1d4fbf" fill="none"/>
    ${door()}${group(147,151, shapes.chart, .74)}
    <path fill="#8daeae" d="m180 107 40-23v35l-40 24z"/>`,
  library: () => `${house('#ffecca','#bba888','#b58773')}
    <path fill="#cca98e" d="m174 112 36-19h36v77l-37 26h-35z"/>
    <path fill="#f6dfbd" d="M175 113h36v83h-36z"/>
    <path fill="#af7e70" d="m173 110 35-25h41l-37 25v8h-39z"/>
    <path fill="#85b9c5" d="m218 122 20-12v35l-20 13z"/><path d="m221 139 13-17" stroke="#e2fff6"/>
    ${win(54,108)}${win(95,108)}${win(136,108,34)}${door('#5e897d')}
    <path fill="#ceb48e" d="M55 145h30v37H55zm87 0h30v37h-30z"/>
    <path d="M59 157h22m-22 11h22m65-11h22m-22 11h22" stroke="#8b6856" stroke-width="2"/>
    ${group(106,73, shapes.archive, .72)}`,
  lab: () => `<path fill="#879aa6" d="m185 93 45-27v96l-45 29z"/>
    <path fill="#f6ece0" d="M35 93h150v98H35z"/><path fill="#b8ced5" stroke="none" d="M38 165h145v24H38z"/>
    <path fill="#748aab" d="M29 86 94 42h140l-41 44v12H29z"/>
    <path fill="#9cb8cc" d="M36 83 96 47h125l-36 36z"/>
    <path fill="#2f5881" d="M59 74 77 30h102l21 25-19 20z"/>
    <path fill="#a4d3d5" d="M61 72 80 35h94l19 21-16 16z"/>
    <path d="m96 35-14 36m36-36-10 36m32-36-5 36m27-36v36" stroke="#527b89" stroke-width="2.5"/>
    <path fill="#ecf1e8" d="M48 104h123v33H48z"/>
    ${win(52,110,29)}${win(139,110,29)}${group(97,101, shapes.flask, 1)}
    <path fill="#2f5881" d="M84 142h56v49H84z"/><path fill="#a8dbe1" d="M91 153h43v36H91z"/>
    <path d="M113 154v36" stroke="#456984" stroke-width="3"/>
    <path fill="#df7770" d="M80 142h64v8H80z"/><path fill="#c2c7c8" d="M77 192h68v8H77z"/>
    <path fill="#6191ac" d="m191 110 28-17v25l-28 17z"/>`,
  inn: () => `${house('#fff0db','#cdaf99','#6f88a5')}
    <path fill="#e4a774" d="M45 117h130v36H45z"/>
    ${win(52,123,37)}${win(136,123,33)}${door('#a05754')}
    <path fill="#bd8d65" d="M63 174h22v13H63zm80 0h22v13h-22z"/>
    ${group(142,44,couch,.47)}${group(97,89,shapes.trophy,.8)}`,
};

const buildingArt = (id) => `<svg class="village-building" viewBox="0 0 260 210" aria-hidden="true" focusable="false">
  <ellipse cx="135" cy="193" rx="108" ry="13" fill="#47766b" opacity=".35"/>
  <g stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${site[id]()}</g>
</svg>`;

window.LabArt = { icon, floorArt, villageArt, buildingArt };
})();
