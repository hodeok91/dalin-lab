/* 장소마다 다른 점검·확인 활동. 그 장소에서 실제로 하는 안전 행동으로 끝냅니다.
   시간 제한이 없고, 틀리면 도움을 보여 준 뒤 다시 고릅니다. 화재·지진 대피에는 쓰지 않습니다. */
(function(root){
'use strict';
/* 버스 인원 확인: box는 그림 위의 위치(왼쪽, 위, 너비, 높이 %) */
const people=[
 {id:'teacher-w',label:'머리가 긴 선생님',box:[4,6,24,90]},
 {id:'friend',label:'초록 옷 친구',box:[29,20,20,70]},
 {id:'hero',label:'형아맨',box:[53,16,25,80]},
 {id:'teacher-m',label:'안경 쓴 선생님',box:[80,4,18,50]}
];
const checks=[
 {id:'belt',name:'안전벨트',question:'모두 자리에 앉아 안전벨트를 맸나요?',image:'media/game/bus-find.webp',alt:'버스 안. 형아맨은 벨트를 매고 앉아 있고 노란 옷 친구는 서 있어요.',answer:'no',hint:'왼쪽을 봐요. 노란 옷 친구가 서 있어요.',fixedText:'이제 모두 자리에 앉아 벨트를 맸어요.',fixedImage:'media/question-art/scene-bus-quiz-belt-review2.webp',fixedAlt:'모두 자리에 앉아 안전벨트를 맨 그림'},
 {id:'device',name:'안전장치',question:'소화기와 비상망치가 제자리에 있나요?',image:'media/question-art/clue-bus-device.webp',alt:'선생님이 버스의 비상망치와 소화기를 가리키는 그림',answer:'yes',hint:'선생님의 두 손이 가리키는 곳을 봐요. 비상망치와 소화기가 있어요.'},
 {id:'count',name:'인원',question:'우리 모둠은 4명이에요. 한 명씩 눌러서 세어요.',image:'media/question-art/scene-bus-quiz-belt-review2.webp',alt:'버스에 앉은 네 사람'}
];
/* 영화관 갈림길: 비상구의 자리는 갈림길마다 다릅니다. */
const signs={
 exit:{label:'비상구',hint:''},
 toilet:{label:'화장실',hint:'여기는 화장실이에요.'},
 screen:{label:'2관 상영관',hint:'여기는 다른 상영관이에요.'}
};
const junctions=[
 {place:'상영관 앞',ways:['toilet','exit']},
 {place:'긴 복도',ways:['exit','screen','toilet']},
 {place:'넓은 로비',ways:['screen','toilet','exit']}
];
/* 숙소 방문: safe는 선생님께 확인했을 때 열어도 되는 사람인지입니다. */
const visitors=[
 {says:'문 좀 열어 주세요.',reply:'무전으로 물어봤어요. 올 사람이 없대요. 문을 열지 마세요.',safe:false},
 {says:'선생님이 보냈어요. 간식을 줄게요.',reply:'무전으로 물어봤어요. 보낸 사람이 없대요. 문을 열지 마세요.',safe:false},
 {says:'담당 선생님이에요. 방을 확인하러 왔어요.',reply:'무전으로 물어봤어요. 담당 선생님이 문 앞에 있대요. 같이 문을 열어요.',safe:true}
];
const info={
 depart:{title:'출발 전 마지막 점검',finish:'기사님께 출발 신호 보내기',done:'점검이 모두 끝났어요. 이제 출발할 수 있어요!',names:checks.map(c=>c.name)},
 signs:{title:'비상구가 어디 있는지 알아 두기',finish:'선생님께 비상구 자리 말하기',done:'비상구 표지 세 개를 찾았어요!',names:junctions.map(j=>j.place)},
 knock:{title:'똑똑! 문을 열어도 될까요?',finish:'선생님과 하루 마무리하기',done:'확인한 뒤에 문을 열었어요. 담당 선생님을 만났어요!',names:visitors.map((_,i)=>`${i+1}번째 소리`)}
};
/** 새 마지막 활동을 만듭니다. 저장했다가 이어서 할 수 있는 값만 담습니다. */
function create(kind){if(!info[kind])throw Error('없는 마지막 활동: '+kind);return {kind,step:0,hint:false,assisted:false,complete:false,notice:'',fixed:false,counted:[],checked:false};}
function next(g,notice){g.step++;g.hint=false;g.checked=false;g.fixed=false;g.complete=g.step>=info[g.kind].names.length;g.notice=g.complete?'':notice;return true;}
function retry(g,notice){g.hint=true;g.assisted=true;g.notice=notice;return false;}
/** 학생의 행동을 처리합니다. 바르게 했으면 true, 다시 해야 하면 false, 해당 없는 행동이면 null입니다. */
function act(g,action,value){
 if(!g||g.complete)return null;
 if(g.kind==='depart'){
  const c=checks[g.step];
  if(action==='check'&&c.answer&&!g.fixed){if(value!==c.answer)return retry(g,'다시 봐요. '+c.hint);if(c.fixedText){g.fixed=true;g.hint=false;g.notice='잘 찾았어요! '+c.fixedText;return true;}return next(g,'확인했어요! 다음 점검을 해요.');}
  if(action==='next'&&g.fixed)return next(g,'확인했어요! 다음 점검을 해요.');
  if(action==='count'&&c.id==='count'&&people.some(p=>p.id===value)){if(g.counted.includes(value)){g.notice='이미 센 사람이에요. 숫자가 없는 사람을 눌러요.';return null;}g.counted.push(value);g.hint=false;g.notice=g.counted.length+'명!';if(g.counted.length===people.length)next(g);return true;}
 }
 if(g.kind==='signs'&&action==='way'&&junctions[g.step].ways.includes(value))return value==='exit'?next(g,'좋아요! 비상구를 찾았어요. 다음 곳도 살펴봐요.'):retry(g,'다시 봐요. '+signs[value].hint+' 달리는 사람이 그려진 초록색 표지를 찾아요.');
 if(g.kind==='knock'){
  const v=visitors[g.step];
  if(action==='ask'&&!g.checked){g.checked=true;g.hint=false;g.notice='';return true;}
  if((action==='open'||action==='keep')&&!g.checked)return retry(g,'잠깐! 누구인지 아직 몰라요. 먼저 함께 있는 선생님과 확인해요.');
  if(action==='open'||action==='keep')return (action==='open')===v.safe?next(g,'잘했어요! 문을 열지 않았어요. 또 소리가 나요.'):retry(g,'다시 봐요. 선생님의 대답을 한 번 더 들어요.');
 }
 return null;
}
/** 화면 맨 위에 보이고 소리로 읽어 줄 문장입니다. */
function question(g){if(g.complete)return info[g.kind].done;if(g.kind==='depart')return checks[g.step].question;if(g.kind==='signs')return junctions[g.step].place+'에 왔어요. 비상구 표지는 어디에 있나요?';const v=visitors[g.step];return g.checked?'선생님의 대답을 들었어요. 어떻게 할까요?':`똑똑! “${v.says}” 어떻게 할까요?`;}
/** 소리로 읽을 말: 안내, 질문, 선생님의 대답, 고를 수 있는 것. */
function speech(g){
 const text=[g.notice,question(g)];
 if(g.complete)text.push(info[g.kind].finish);
 else if(g.kind==='depart'&&checks[g.step].answer)text.push(g.fixed?'다음 점검하기':'네. 아니요');
 else if(g.kind==='signs')text.push(junctions[g.step].ways.map(w=>signs[w].label).join('. '));
 else if(g.kind==='knock')text.push(g.checked?'함께 있는 선생님의 대답. '+visitors[g.step].reply:'',g.checked?'문 열기. 열지 않고 기다리기':'함께 있는 선생님께 말하기. 문 열기');
 return text.filter(Boolean).join('. ');
}
/** '설명 보기'에서 도움말을 돌려주고 글로도 남기며, 맞는 선택을 표시합니다. 답을 대신 고르지는 않습니다. */
function help(g){return g.notice=helpText(g);}
function helpText(g){
 if(g.complete)return info[g.kind].done+' '+info[g.kind].finish+' 버튼을 눌러요.';
 if(g.fixed)return '다음 점검하기를 눌러요.';
 g.assisted=true;g.hint=true;
 if(g.kind==='depart')return checks[g.step].hint||'숫자가 없는 사람을 한 명씩 눌러요. 네 명을 모두 세면 끝나요.';
 if(g.kind==='signs')return '달리는 사람이 그려진 초록색 비상구 표지를 찾아서 눌러요.';
 return g.checked?'선생님의 대답을 다시 들어요. '+visitors[g.step].reply:'문을 열기 전에 먼저 함께 있는 선생님께 말해요.';
}
function lamps(g){return `<ol class="finale-steps">${info[g.kind].names.map((n,i)=>`<li class="${i<g.step?'done':i===g.step?'now':''}"><span aria-hidden="true">${i<g.step?'✓':i+1}</span>${n}<b class="sr-only">${i<g.step?' 끝남':i===g.step?' 하는 중':''}</b></li>`).join('')}</ol>`;}
/** 마지막 활동 화면을 만듭니다. ui: button, image, picture, esc는 app.js가 넘겨줍니다. */
function render(g,ui){
 const mark='<em class="hint-tag">도움</em>',nextPerson=g.hint&&people.find(p=>!g.counted.includes(p.id))?.id;
 const go=(act,value,label,cls='')=>ui.button('finale-act',label+(cls.includes('finale-hint')?mark:''),cls,`data-act="${act}"${value?` data-value="${value}"`:''}`);
 let body='';
 if(g.complete)body=ui.image({depart:'media/question-art/scene-bus-quiz-belt-review2.webp',signs:'media/illustrations/aac-together.webp',knock:'media/illustrations/aac-teacher.webp'}[g.kind],'','finale-scene')+ui.button('finale-finish',ui.esc(info[g.kind].finish),'primary wide');
 else if(g.kind==='depart'){const c=checks[g.step];
  if(c.id==='count')body=`<div class="finale-people">${ui.image(c.image,c.alt,'finale-photo')}${people.map(p=>{const n=g.counted.indexOf(p.id)+1;return `<button type="button" data-action="finale-act" data-act="count" data-value="${p.id}" class="${n?'counted':p.id===nextPerson?'finale-hint':''}" style="left:${p.box[0]}%;top:${p.box[1]}%;width:${p.box[2]}%;height:${p.box[3]}%" aria-label="${p.label}${n?', '+n+'번째로 셌어요':''}">${n?`<b>${n}</b>`:p.id===nextPerson?mark:''}</button>`;}).join('')}</div>`;
  else body=ui.image(g.fixed?c.fixedImage:c.image,g.fixed?c.fixedAlt:c.alt,'finale-scene')+`<div class="finale-choices">${g.fixed?go('next','','다음 점검하기','primary'):go('check','yes','네',g.hint&&c.answer==='yes'?'finale-hint':'')+go('check','no','아니요',g.hint&&c.answer==='no'?'finale-hint':'')}</div>`;
 }else if(g.kind==='signs')body=`<div class="finale-ways">${junctions[g.step].ways.map(w=>go('way',w,`<span class="finale-sign ${w}">${ui.picture(ui.signPictures[w],'')}<b>${signs[w].label}</b></span>`,'finale-way '+(g.hint&&w==='exit'?'finale-hint':''))).join('')}</div>`;
 else{const v=visitors[g.step];body=ui.picture(ui.doorScene,'문 두드리는 소리를 듣고 함께 있는 선생님이 무전기로 확인하는 그림')+(g.checked?`<p class="finale-reply"><b>함께 있는 선생님</b> “${v.reply}”</p>`:'')+`<div class="finale-choices">${g.checked?'':go('ask','','함께 있는 선생님께 말하기',g.hint?'finale-hint':'')}${go('open','','문 열기',g.checked&&g.hint&&v.safe?'finale-hint':'')}${g.checked?go('keep','','열지 않고 기다리기',g.hint&&!v.safe?'finale-hint':''):''}</div>`;}
 return `<section class="finale finale-${g.kind} panel"><p class="eyebrow">${info[g.kind].title}</p>${lamps(g)}<h2 class="q-text" tabindex="-1">${ui.esc(question(g))}</h2><p class="door-notice">${ui.esc(g.notice)}</p><div class="finale-body">${body}</div></section>`;
}
/** 미리 불러올 그림. 활동이 시작될 때 빈칸이 보이지 않게 합니다. */
function pictures(kind){return kind==='depart'?[...new Set(checks.flatMap(c=>[c.image,c.fixedImage]).filter(Boolean))]:[];}
const api={create,pictures,signs,act,question,speech,help,render,people,checks,junctions,visitors,info};root.SafetyFinale=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
