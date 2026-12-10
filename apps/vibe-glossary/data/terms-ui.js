/* 화면 부품 이름 — 이름을 알면 말로 만들 수 있어요 (입력 · 선택 · 버튼 · 화면 구조 · 띄우는 창 · 안내·상태 · 정보 보여 주기 · 움직임 · 숫자·그래프) */
(function () {
  window.CATS = window.CATS || {};
  if (!window.CATS.data) window.CATS.data = ['📊', '숫자·그래프'];
  const ADD = [
 {
  "id": "u-input",
  "level": 1,
  "cat": "ui",
  "ko": "입력창",
  "en": "Input",
  "easy": "한 줄짜리 글자를 넣는 칸.",
  "say": "이름과 번호를 넣는 입력창을 만들어줘"
 },
 {
  "id": "u-search-bar",
  "level": 1,
  "cat": "ui",
  "ko": "검색창",
  "en": "Search Bar",
  "easy": "검색어를 넣는 둥근 칸.",
  "say": "목록 위에 검색창을 넣어서 이름으로 바로 찾게 해줘"
 },
 {
  "id": "u-autocomplete",
  "level": 1,
  "cat": "ui",
  "ko": "자동완성",
  "en": "Autocomplete",
  "easy": "치는 동안 아래에 후보가 뜨는 것.",
  "say": "검색창에 글자를 치면 아래에 자동완성 후보가 뜨게 해줘"
 },
 {
  "id": "u-password",
  "level": 1,
  "cat": "ui",
  "ko": "비밀번호 칸",
  "en": "Password",
  "easy": "눈 모양 단추로 보기·숨기기.",
  "say": "비밀번호 칸 오른쪽에 눈 모양 단추를 달아 보기·숨기기 되게 해줘"
 },
 {
  "id": "u-textarea",
  "level": 1,
  "cat": "ui",
  "ko": "텍스트영역",
  "en": "Textarea",
  "easy": "여러 줄 긴 글을 쓰는 칸.",
  "say": "소감을 길게 쓰는 텍스트영역을 넣고 글자 수도 보여줘"
 },
 {
  "id": "u-checkbox",
  "level": 1,
  "cat": "ui",
  "ko": "체크박스",
  "en": "Checkbox",
  "easy": "여러 개를 동시에 고르기.",
  "say": "참가할 행사를 체크박스로 여러 개 고르게 해줘"
 },
 {
  "id": "u-radio",
  "level": 1,
  "cat": "ui",
  "ko": "라디오 버튼",
  "en": "Radio",
  "easy": "여럿 중 딱 하나만 고르기.",
  "say": "찬성·반대를 라디오 버튼으로 하나만 고르게 해줘"
 },
 {
  "id": "u-file-upload",
  "level": 1,
  "cat": "ui",
  "ko": "파일 올리기",
  "en": "File Upload",
  "easy": "파일을 끌어다 놓거나 골라 첨부.",
  "say": "과제 파일을 끌어다 놓으면 올라가는 파일 올리기 칸을 만들어줘"
 },
 {
  "id": "u-floating-label",
  "level": 1,
  "cat": "ui",
  "ko": "플로팅 라벨",
  "en": "Floating Label",
  "easy": "칸 안의 이름이 눌러 쓰면 위로 올라가는 것.",
  "say": "입력칸 이름표를 칸 안에 두고, 글을 쓰면 위로 올라가는 플로팅 라벨로 해줘"
 },
 {
  "id": "u-validation",
  "level": 1,
  "cat": "ui",
  "ko": "입력 오류",
  "en": "Validation",
  "easy": "잘못 넣으면 빨간 테두리와 이유가 뜨는 것.",
  "say": "형식이 틀리면 칸을 빨갛게 하고 아래에 이유를 한 줄로 알려줘"
 },
 {
  "id": "u-otp-input",
  "level": 1,
  "cat": "ui",
  "ko": "인증번호 칸",
  "en": "OTP Input",
  "easy": "숫자를 한 칸에 하나씩 넣는 칸.",
  "say": "인증번호 다섯 자리를 한 칸에 하나씩 넣는 칸으로 만들어줘"
 },
 {
  "id": "u-tag-input",
  "level": 1,
  "cat": "ui",
  "ko": "태그 입력",
  "en": "Tag Input",
  "easy": "치고 엔터를 누르면 알약으로 쌓이는 칸.",
  "say": "관심 과목을 치고 엔터를 누르면 태그로 쌓이는 태그 입력칸을 만들어줘"
 },
 {
  "id": "u-color-picker",
  "level": 1,
  "cat": "ui",
  "ko": "색 선택",
  "en": "Color Picker",
  "easy": "동그란 색 견본 중 하나 고르기.",
  "say": "모둠 색을 동그란 색 견본 다섯 개 중에서 고르게 해줘"
 },
 {
  "id": "u-time-picker",
  "level": 1,
  "cat": "ui",
  "ko": "시간 선택",
  "en": "Time Picker",
  "easy": "돌려서 시·분을 고르는 바퀴.",
  "say": "시간은 시·분을 돌려 고르는 시간 선택 바퀴로 해줘"
 },
 {
  "id": "u-range-slider",
  "level": 1,
  "cat": "ui",
  "ko": "범위 슬라이더",
  "en": "Range Slider",
  "easy": "손잡이 두 개로 최소·최대 정하기.",
  "say": "점수 범위를 손잡이 두 개짜리 범위 슬라이더로 고르게 해줘"
 },
 {
  "id": "u-signature-pad",
  "level": 1,
  "cat": "ui",
  "ko": "서명 칸",
  "en": "Signature Pad",
  "easy": "손가락으로 이름을 써 넣는 칸.",
  "say": "동의서 아래에 손가락으로 쓰는 서명 칸을 넣어줘"
 },
 {
  "id": "u-rich-text-editor",
  "level": 1,
  "cat": "ui",
  "ko": "글 편집기",
  "en": "Rich Text Editor",
  "easy": "굵게·기울임 단추가 달린 글쓰기 칸.",
  "say": "공지 쓰는 칸에 굵게·기울임·밑줄 단추가 있는 글 편집기를 달아줘"
 },
 {
  "id": "u-file-list",
  "level": 1,
  "cat": "ui",
  "ko": "파일 목록",
  "en": "File List",
  "easy": "올린 파일이 줄마다 쌓이는 목록.",
  "say": "올린 파일을 줄마다 이름·종류·올라가는 막대로 보여 주는 파일 목록을 만들어줘"
 },
 {
  "id": "u-checklist",
  "level": 1,
  "cat": "ui",
  "ko": "체크리스트",
  "en": "Checklist",
  "easy": "하나씩 체크하면 줄이 그어지는 목록.",
  "say": "준비물을 체크리스트로, 체크하면 줄이 그어지게 해줘"
 },
 {
  "id": "u-sortable-list",
  "level": 1,
  "cat": "ui",
  "ko": "순서 바꾸기",
  "en": "Sortable List",
  "easy": "줄을 잡아 끌어 순서 바꾸기.",
  "say": "발표 순서를 줄 왼쪽 손잡이를 잡고 끌어서 바꾸게 해줘"
 },
 {
  "id": "u-address-search",
  "level": 1,
  "cat": "ui",
  "ko": "주소 찾기",
  "en": "Address Search",
  "easy": "도로명을 치면 주소 후보가 뜨는 칸.",
  "say": "주소칸에 도로명을 치면 아래에 주소 후보가 뜨는 주소 찾기를 붙여줘"
 },
 {
  "id": "u-toggle",
  "level": 1,
  "cat": "ui",
  "ko": "토글",
  "en": "Toggle",
  "easy": "켜기·끄기 스위치.",
  "say": "알림 켜기·끄기를 토글 스위치로 만들어줘"
 },
 {
  "id": "u-slider",
  "level": 1,
  "cat": "ui",
  "ko": "슬라이더",
  "en": "Slider",
  "easy": "밀어서 값을 조절.",
  "say": "글자 크기를 슬라이더로 조절하게 해줘"
 },
 {
  "id": "u-segmented",
  "level": 1,
  "cat": "ui",
  "ko": "세그먼트 버튼",
  "en": "Segmented",
  "easy": "붙어 있는 선택 단추.",
  "say": "일간·주간·월간을 세그먼트 버튼으로 바꿔 보게 해줘"
 },
 {
  "id": "u-chip",
  "level": 1,
  "cat": "ui",
  "ko": "칩 필터",
  "en": "Chip",
  "easy": "눌러서 켜는 작은 알약 단추.",
  "say": "과목을 칩으로 늘어놓고 누르면 그 과목만 걸러 보이게 해줘"
 },
 {
  "id": "u-date-picker",
  "level": 1,
  "cat": "ui",
  "ko": "날짜 선택",
  "en": "Date Picker",
  "easy": "달력에서 날짜 고르기.",
  "say": "날짜는 달력 모양 날짜 선택으로 고르게 해줘"
 },
 {
  "id": "u-stepper",
  "level": 1,
  "cat": "ui",
  "ko": "수량 조절",
  "en": "Stepper",
  "easy": "−, + 로 숫자 올리고 내리기.",
  "say": "인원수를 −, + 단추로 올리고 내리게 해줘"
 },
 {
  "id": "u-rating",
  "level": 1,
  "cat": "ui",
  "ko": "별점",
  "en": "Rating",
  "easy": "별을 눌러 점수 매기기.",
  "say": "수업 만족도를 별점 다섯 개로 매기게 해줘"
 },
 {
  "id": "u-selectable-card",
  "level": 1,
  "cat": "ui",
  "ko": "선택 카드",
  "en": "Selectable Card",
  "easy": "카드 자체를 눌러 고르기.",
  "say": "선택지를 큰 선택 카드로 늘어놓고 누르면 테두리와 체크가 생기게 해줘"
 },
 {
  "id": "u-select-all",
  "level": 1,
  "cat": "ui",
  "ko": "전체 선택",
  "en": "Select All",
  "easy": "맨 위 체크 하나로 모두 고르기.",
  "say": "명단 맨 위에 전체 선택 체크박스를 두고 누르면 모두 체크되게 해줘"
 },
 {
  "id": "u-primary-button",
  "level": 1,
  "cat": "ui",
  "ko": "주 버튼",
  "en": "Primary Button",
  "easy": "가장 중요한 행동, 색을 채움.",
  "say": "‘제출하기’만 색을 채운 주 버튼으로, 크게 만들어줘"
 },
 {
  "id": "u-secondary",
  "level": 1,
  "cat": "ui",
  "ko": "보조 버튼",
  "en": "Secondary",
  "easy": "덜 중요한 행동, 테두리만.",
  "say": "‘취소’는 테두리만 있는 보조 버튼으로 해줘"
 },
 {
  "id": "u-text-button",
  "level": 1,
  "cat": "ui",
  "ko": "글자 버튼",
  "en": "Text Button",
  "easy": "배경 없이 글자만.",
  "say": "‘더보기’는 글자 버튼으로 작게 넣어줘"
 },
 {
  "id": "u-icon-button",
  "level": 1,
  "cat": "ui",
  "ko": "아이콘 버튼",
  "en": "Icon Button",
  "easy": "아이콘만 있는 둥근 단추.",
  "say": "좋아요는 하트 아이콘 버튼으로 해줘"
 },
 {
  "id": "u-fab",
  "level": 1,
  "cat": "ui",
  "ko": "플로팅 버튼",
  "en": "FAB",
  "easy": "오른쪽 아래 떠 있는 단추.",
  "say": "오른쪽 아래에 + 플로팅 버튼을 띄워서 새 기록을 추가하게 해줘"
 },
 {
  "id": "u-link",
  "level": 1,
  "cat": "ui",
  "ko": "링크",
  "en": "Link",
  "easy": "다른 화면으로 이동.",
  "say": "카드 아래에 ‘자세히 보기 →’ 링크를 달아줘"
 },
 {
  "id": "u-hamburger",
  "level": 1,
  "cat": "ui",
  "ko": "햄버거 메뉴",
  "en": "Hamburger",
  "easy": "줄 세 개 → 누르면 메뉴.",
  "say": "휴대폰에서는 메뉴를 햄버거 메뉴로 접어줘"
 },
 {
  "id": "u-button-group",
  "level": 1,
  "cat": "ui",
  "ko": "버튼 그룹",
  "en": "Button Group",
  "easy": "붙어 있는 단추 묶음.",
  "say": "정렬 단추 세 개를 붙어 있는 버튼 그룹으로 만들어줘"
 },
 {
  "id": "u-split-button",
  "level": 1,
  "cat": "ui",
  "ko": "분할 버튼",
  "en": "Split Button",
  "easy": "주 행동 + 옆 화살표로 다른 행동.",
  "say": "저장 단추 옆에 화살표를 붙여서 다른 저장 방법을 고르는 분할 버튼으로 해줘"
 },
 {
  "id": "u-loading-button",
  "level": 1,
  "cat": "ui",
  "ko": "로딩 버튼",
  "en": "Loading Button",
  "easy": "누르면 단추 안에서 돌다가 완료로.",
  "say": "보내기를 누르면 단추 안에서 스피너가 돌다가 ‘보냈어요’로 바뀌게 해줘"
 },
 {
  "id": "u-copy-button",
  "level": 1,
  "cat": "ui",
  "ko": "복사 버튼",
  "en": "Copy Button",
  "easy": "누르면 바로 복사되고 ‘복사됨’.",
  "say": "참여 코드 옆에 복사 버튼을 달고 누르면 ‘복사됨’으로 바뀌게 해줘"
 },
 {
  "id": "u-back-to-top",
  "level": 1,
  "cat": "ui",
  "ko": "맨 위로",
  "en": "Back to Top",
  "easy": "내려가면 나타나는 위로 가기 단추.",
  "say": "많이 내리면 오른쪽 아래에 맨 위로 가기 단추가 나타나게 해줘"
 },
 {
  "id": "u-like-button",
  "level": 1,
  "cat": "ui",
  "ko": "좋아요",
  "en": "Like Button",
  "easy": "누르면 하트가 톡 터지며 채워짐.",
  "say": "하트를 누르면 톡 터지며 빨갛게 채워지는 좋아요 단추로 해줘"
 },
 {
  "id": "u-sticky-cta",
  "level": 1,
  "cat": "ui",
  "ko": "하단 고정 단추",
  "en": "Sticky CTA",
  "easy": "스크롤해도 아래에 붙어 있는 큰 단추.",
  "say": "폰에서는 ‘신청하기’ 단추를 화면 아래에 고정해서 언제든 누르게 해줘"
 },
 {
  "id": "u-header",
  "level": 1,
  "cat": "layout",
  "ko": "헤더",
  "en": "Header",
  "easy": "화면 맨 위 영역.",
  "say": "맨 위 헤더에 앱 이름과 오늘 날짜를 넣어줘"
 },
 {
  "id": "u-footer",
  "level": 1,
  "cat": "layout",
  "ko": "푸터",
  "en": "Footer",
  "easy": "화면 맨 아래 영역.",
  "say": "맨 아래 푸터에 만든 사람과 문의처를 넣어줘"
 },
 {
  "id": "u-tab-bar",
  "level": 1,
  "cat": "layout",
  "ko": "하단 탭 바",
  "en": "Tab Bar",
  "easy": "폰 화면 아래 메뉴 줄.",
  "say": "휴대폰에서는 화면 아래에 하단 탭 바로 메뉴 4개를 넣어줘"
 },
 {
  "id": "u-divider",
  "level": 1,
  "cat": "layout",
  "ko": "구분선",
  "en": "Divider",
  "easy": "구역 사이를 나누는 가는 선.",
  "say": "로그인 방법 사이에 ‘또는’이 들어간 구분선을 넣어줘"
 },
 {
  "id": "u-masonry",
  "level": 1,
  "cat": "layout",
  "ko": "마스너리",
  "en": "Masonry",
  "easy": "높이가 다른 칸을 벽돌처럼 쌓기.",
  "say": "사진 게시판을 높이가 제각각인 마스너리 배치로 쌓아줘"
 },
 {
  "id": "u-toolbar",
  "level": 1,
  "cat": "layout",
  "ko": "툴바",
  "en": "Toolbar",
  "easy": "자주 쓰는 도구 단추를 한 줄로.",
  "say": "편집 화면 위에 쓰기·사진·공유·지우기 툴바를 한 줄로 놓아줘"
 },
 {
  "id": "u-fullscreen",
  "level": 1,
  "cat": "layout",
  "ko": "전체 화면",
  "en": "Fullscreen",
  "easy": "한 부분을 화면 가득 키우기.",
  "say": "발표 화면은 단추 하나로 전체 화면이 되게 해줘"
 },
 {
  "id": "u-resizable-panel",
  "level": 1,
  "cat": "layout",
  "ko": "크기 조절 창",
  "en": "Resizable Panel",
  "easy": "경계를 끌어 창 크기 바꾸기.",
  "say": "위 미리보기와 아래 편집 칸 사이 경계를 끌어 크기를 바꾸게 해줘"
 },
 {
  "id": "u-collapsible-sidebar",
  "level": 1,
  "cat": "layout",
  "ko": "접는 사이드바",
  "en": "Collapsible Sidebar",
  "easy": "옆 메뉴를 아이콘만 남기고 접기.",
  "say": "왼쪽 사이드바를 접으면 아이콘만 남는 접는 사이드바로 만들어줘"
 },
 {
  "id": "u-navigation-bar",
  "level": 2,
  "cat": "ui",
  "ko": "내비게이션 바",
  "en": "Navigation Bar",
  "easy": "맨 위 가로 메뉴 줄.",
  "say": "맨 위에 로고와 소개·공지·문의가 있는 내비게이션 바를 넣고, 지금 메뉴에 밑줄을 그어줘"
 },
 {
  "id": "u-dropdown-menu",
  "level": 2,
  "cat": "ui",
  "ko": "드롭다운 메뉴",
  "en": "Dropdown Menu",
  "easy": "누르면 아래로 펼쳐지는 메뉴.",
  "say": "이름을 누르면 내 정보·설정·로그아웃이 펼쳐지는 드롭다운 메뉴로 해줘"
 },
 {
  "id": "u-context-menu",
  "level": 2,
  "cat": "ui",
  "ko": "컨텍스트 메뉴",
  "en": "Context Menu",
  "easy": "오른쪽 클릭하면 뜨는 메뉴.",
  "say": "파일을 오른쪽 클릭하면 복사·이름 바꾸기·지우기 컨텍스트 메뉴가 뜨게 해줘"
 },
 {
  "id": "u-command-palette",
  "level": 2,
  "cat": "ui",
  "ko": "명령 팔레트",
  "en": "Command Palette",
  "easy": "Ctrl+K 로 여는 검색형 명령창.",
  "say": "Ctrl+K를 누르면 기능을 검색해 바로 실행하는 명령 팔레트를 열어줘"
 },
 {
  "id": "u-scrollspy",
  "level": 2,
  "cat": "ui",
  "ko": "스크롤스파이",
  "en": "Scrollspy",
  "easy": "읽는 위치를 목차에 표시.",
  "say": "왼쪽 목차가 지금 읽는 부분을 따라 표시되는 스크롤스파이로 해줘"
 },
 {
  "id": "u-back-button",
  "level": 2,
  "cat": "ui",
  "ko": "뒤로 가기",
  "en": "Back Button",
  "easy": "이전 화면으로 돌아가기.",
  "say": "상세 화면 왼쪽 위에 ‘‹ 목록으로’ 뒤로 가기 단추를 달아줘"
 },
 {
  "id": "u-confirm-dialog",
  "level": 1,
  "cat": "ui",
  "ko": "확인 대화상자",
  "en": "Confirm Dialog",
  "easy": "되돌릴 수 없을 때 한 번 더 묻기.",
  "say": "지우기 전에 확인 대화상자로 한 번 더 물어봐줘"
 },
 {
  "id": "u-bottom-sheet",
  "level": 1,
  "cat": "ui",
  "ko": "하단 시트",
  "en": "Bottom Sheet",
  "easy": "아래에서 올라오는 창.",
  "say": "휴대폰에서는 모달 대신 하단 시트로 올라오게 해줘"
 },
 {
  "id": "u-popover",
  "level": 1,
  "cat": "ui",
  "ko": "팝오버",
  "en": "Popover",
  "easy": "누른 곳 옆에 뜨는 작은 창.",
  "say": "카드의 ··· 를 누르면 고치기·지우기 팝오버가 뜨게 해줘"
 },
 {
  "id": "u-coachmark",
  "level": 2,
  "cat": "ui",
  "ko": "코치마크",
  "en": "Coachmark",
  "easy": "처음 쓰는 사람에게 짚어 주는 안내.",
  "say": "처음 들어오면 코치마크로 주요 단추를 하나씩 짚어 안내해줘"
 },
 {
  "id": "u-alert",
  "level": 2,
  "cat": "ui",
  "ko": "알림 상자",
  "en": "Alert",
  "easy": "본문 안에 박혀 있는 안내 상자.",
  "say": "목록 위에 노란 알림 상자로 마감 안내를 넣어줘"
 },
 {
  "id": "u-banner",
  "level": 2,
  "cat": "ui",
  "ko": "배너",
  "en": "Banner",
  "easy": "화면 맨 위 가로 띠 공지.",
  "say": "화면 맨 위에 오늘의 공지를 배너로 띄우고 닫기 단추를 달아줘"
 },
 {
  "id": "u-lightbox",
  "level": 2,
  "cat": "ui",
  "ko": "라이트박스",
  "en": "Lightbox",
  "easy": "작은 사진을 누르면 크게 펼쳐 보기.",
  "say": "사진을 누르면 화면 가득 크게 보는 라이트박스로 열어줘"
 },
 {
  "id": "u-spinner",
  "level": 2,
  "cat": "ui",
  "ko": "로딩 스피너",
  "en": "Spinner",
  "easy": "처리 중 빙글빙글.",
  "say": "불러오는 동안 가운데에 로딩 스피너를 보여줘"
 },
 {
  "id": "u-progress-bar",
  "level": 2,
  "cat": "ui",
  "ko": "진행 바",
  "en": "Progress Bar",
  "easy": "얼마나 했는지 막대로.",
  "say": "설문 위에 진행 바로 몇 번째 문항인지 보여줘"
 },
 {
  "id": "u-stepper-2",
  "level": 2,
  "cat": "ui",
  "ko": "단계 표시",
  "en": "Stepper",
  "easy": "1 → 2 → 3 지금 몇 단계.",
  "say": "신청 과정을 1·2·3 단계 표시로 보여줘"
 },
 {
  "id": "u-badge",
  "level": 2,
  "cat": "ui",
  "ko": "배지",
  "en": "Badge",
  "easy": "작은 숫자·상태 표시.",
  "say": "새 알림 개수를 종 아이콘 위에 배지로 보여줘"
 },
 {
  "id": "u-dot",
  "level": 2,
  "cat": "ui",
  "ko": "알림 점",
  "en": "Dot",
  "easy": "새 소식이 있다는 작은 점.",
  "say": "새 글이 있는 학생 이름 옆에 알림 점을 찍어줘"
 },
 {
  "id": "u-skeleton",
  "level": 2,
  "cat": "ui",
  "ko": "스켈레톤",
  "en": "Skeleton",
  "easy": "불러오는 동안의 회색 빈 상자.",
  "say": "데이터를 불러오는 동안 스켈레톤으로 자리를 보여줘"
 },
 {
  "id": "u-empty-state",
  "level": 2,
  "cat": "ui",
  "ko": "빈 상태",
  "en": "Empty State",
  "easy": "데이터가 없을 때 화면.",
  "say": "명단이 비어 있으면 빈 상태 화면에 안내 한 줄과 추가 단추를 보여줘"
 },
 {
  "id": "u-success-check",
  "level": 2,
  "cat": "ui",
  "ko": "성공 표시",
  "en": "Success Check",
  "easy": "다 됐을 때 그려지는 체크.",
  "say": "제출이 끝나면 동그라미와 체크가 그려지는 성공 표시를 보여줘"
 },
 {
  "id": "u-typing-indicator",
  "level": 2,
  "cat": "ui",
  "ko": "입력 중 표시",
  "en": "Typing Indicator",
  "easy": "상대가 쓰는 중임을 알리는 점 셋.",
  "say": "답을 만드는 동안 점 세 개가 통통 튀는 입력 중 표시를 보여줘"
 },
 {
  "id": "u-countdown",
  "level": 2,
  "cat": "ui",
  "ko": "카운트다운",
  "en": "Countdown",
  "easy": "숫자가 줄어들며 남은 시간.",
  "say": "시작 전에 5부터 숫자가 줄어드는 카운트다운을 크게 보여줘"
 },
 {
  "id": "u-status-pill",
  "level": 2,
  "cat": "ui",
  "ko": "상태 알약",
  "en": "Status Pill",
  "easy": "검토 중·승인됨 같은 상태 이름표.",
  "say": "신청마다 ‘검토 중·승인됨’을 색 다른 상태 알약으로 보여줘"
 },
 {
  "id": "u-upload-progress",
  "level": 2,
  "cat": "ui",
  "ko": "업로드 진행",
  "en": "Upload Progress",
  "easy": "올리는 중 → 다 올렸어요.",
  "say": "사진을 올리는 동안 진행 막대와 ‘올리는 중’을, 끝나면 ‘다 올렸어요’를 보여줘"
 },
 {
  "id": "u-offline-banner",
  "level": 2,
  "cat": "ui",
  "ko": "오프라인 표시",
  "en": "Offline Banner",
  "easy": "인터넷이 끊기면 아래에 띠.",
  "say": "인터넷이 끊기면 아래에 회색 띠로 알리고, 다시 붙으면 초록으로 바꿔줘"
 },
 {
  "id": "u-autosave",
  "level": 2,
  "cat": "ui",
  "ko": "자동 저장 표시",
  "en": "Autosave",
  "easy": "쓰는 대로 저장 중 → 저장됨.",
  "say": "글을 쓰면 자동 저장하고 칸 아래에 ‘저장 중 → 모두 저장됨’을 보여줘"
 },
 {
  "id": "u-cookie-banner",
  "level": 2,
  "cat": "ui",
  "ko": "쿠키 안내",
  "en": "Cookie Banner",
  "easy": "처음 들어오면 아래에 뜨는 동의 상자.",
  "say": "처음 들어오면 아래에 허용·거절 단추가 있는 쿠키 안내를 띄워줘"
 },
 {
  "id": "u-list",
  "level": 2,
  "cat": "layout",
  "ko": "리스트",
  "en": "List",
  "easy": "세로로 늘어놓기.",
  "say": "학생 명단을 리스트로, 줄마다 이름과 번호를 보여줘"
 },
 {
  "id": "u-table",
  "level": 2,
  "cat": "layout",
  "ko": "테이블",
  "en": "Table",
  "easy": "행과 열의 표.",
  "say": "점수를 테이블로, 머리글을 누르면 정렬되게 해줘"
 },
 {
  "id": "u-pagination",
  "level": 2,
  "cat": "layout",
  "ko": "페이지네이션",
  "en": "Pagination",
  "easy": "1 2 3 쪽 번호로 넘기기.",
  "say": "게시글이 많으면 10개씩 페이지네이션으로 나눠줘"
 },
 {
  "id": "u-breadcrumb",
  "level": 2,
  "cat": "layout",
  "ko": "브레드크럼",
  "en": "Breadcrumb",
  "easy": "지금 위치 경로.",
  "say": "화면 위에 ‘홈 › 성적 › 1학기’ 브레드크럼을 넣어줘"
 },
 {
  "id": "u-timeline",
  "level": 2,
  "cat": "layout",
  "ko": "타임라인",
  "en": "Timeline",
  "easy": "시간 순서대로 점을 이어 보여 주기.",
  "say": "학사 일정을 세로 타임라인으로 보여줘"
 },
 {
  "id": "u-avatar",
  "level": 2,
  "cat": "layout",
  "ko": "아바타",
  "en": "Avatar",
  "easy": "동그란 프로필 그림.",
  "say": "사진 대신 이름 첫 글자 아바타를 동그랗게 보여줘"
 },
 {
  "id": "u-stat-card",
  "level": 2,
  "cat": "layout",
  "ko": "통계 카드",
  "en": "Stat Card",
  "easy": "큰 숫자 하나 + 늘고 준 정도.",
  "say": "맨 위에 출석률·제출률을 큰 숫자 통계 카드로 보여줘"
 },
 {
  "id": "u-tag",
  "level": 2,
  "cat": "layout",
  "ko": "태그",
  "en": "Tag",
  "easy": "분류를 붙이는 색 이름표.",
  "say": "글마다 공지·행사·숙제 태그를 색깔별로 붙여줘"
 },
 {
  "id": "u-description-list",
  "level": 2,
  "cat": "layout",
  "ko": "정보 목록",
  "en": "Description List",
  "easy": "이름표 : 값을 줄줄이.",
  "say": "학생 정보를 ‘이름표 : 값’ 정보 목록으로 정리해줘"
 },
 {
  "id": "u-chat-bubble",
  "level": 2,
  "cat": "layout",
  "ko": "채팅 말풍선",
  "en": "Chat Bubble",
  "easy": "주고받는 대화를 말풍선으로.",
  "say": "질문과 답을 왼쪽·오른쪽 채팅 말풍선으로 보여줘"
 },
 {
  "id": "u-kanban-board",
  "level": 2,
  "cat": "layout",
  "ko": "칸반 보드",
  "en": "Kanban Board",
  "easy": "할 일·하는 중·끝 칸으로 옮기기.",
  "say": "모둠 과제를 할 일·하는 중·끝 세 칸 칸반 보드로 관리하게 해줘"
 },
 {
  "id": "u-calendar-view",
  "level": 2,
  "cat": "layout",
  "ko": "달력 보기",
  "en": "Calendar View",
  "easy": "한 달을 칸으로, 일정은 색 칸.",
  "say": "학사 일정을 한 달 달력 보기로, 행사 날은 색칠해줘"
 },
 {
  "id": "u-tree-view",
  "level": 2,
  "cat": "layout",
  "ko": "트리 뷰",
  "en": "Tree View",
  "easy": "접었다 펴는 가지 목록.",
  "say": "학년 › 반 › 학생을 접었다 펴는 트리 뷰로 보여줘"
 },
 {
  "id": "u-code-block",
  "level": 2,
  "cat": "layout",
  "ko": "코드 블록",
  "en": "Code Block",
  "easy": "코드를 어두운 상자에 색 입혀.",
  "say": "코드는 어두운 코드 블록에 색을 입히고 복사 단추를 달아줘"
 },
 {
  "id": "u-blockquote",
  "level": 2,
  "cat": "layout",
  "ko": "인용",
  "en": "Blockquote",
  "easy": "따온 말을 큰 따옴표로 강조.",
  "say": "학생 소감 한 줄을 큰 따옴표가 달린 인용으로 강조해줘"
 },
 {
  "id": "u-profile-card",
  "level": 2,
  "cat": "layout",
  "ko": "프로필 카드",
  "en": "Profile Card",
  "easy": "사진·이름·역할을 한 장에.",
  "say": "학생마다 아바타·이름·역할이 있는 프로필 카드로 보여줘"
 },
 {
  "id": "u-gallery",
  "level": 2,
  "cat": "layout",
  "ko": "이미지 갤러리",
  "en": "Gallery",
  "easy": "사진을 바둑판으로 모아 보기.",
  "say": "행사 사진을 3열 이미지 갤러리로 모으고 누르면 크게 보이게 해줘"
 },
 {
  "id": "u-map-pin",
  "level": 2,
  "cat": "layout",
  "ko": "지도 핀",
  "en": "Map Pin",
  "easy": "지도 위에 꽂히는 위치 표시.",
  "say": "집결 장소를 지도 위에 핀으로 꽂아 보여줘"
 },
 {
  "id": "u-comparison-table",
  "level": 2,
  "cat": "layout",
  "ko": "비교표",
  "en": "Comparison Table",
  "easy": "여러 선택지를 칸별로 나란히.",
  "say": "요금제를 비교표로 나란히 놓고 추천하는 칸만 색으로 강조해줘"
 },
 {
  "id": "u-pricing-card",
  "level": 2,
  "cat": "layout",
  "ko": "가격표",
  "en": "Pricing Card",
  "easy": "가격·혜택·단추를 한 장에.",
  "say": "요금제를 가격표 카드로, 추천 카드에는 ‘추천’ 배지를 달아줘"
 },
 {
  "id": "u-faq",
  "level": 2,
  "cat": "layout",
  "ko": "자주 묻는 질문",
  "en": "FAQ",
  "easy": "질문을 누르면 답이 펼쳐짐.",
  "say": "맨 아래에 자주 묻는 질문을 두고 질문을 누르면 답이 펼쳐지게 해줘"
 },
 {
  "id": "u-changelog",
  "level": 2,
  "cat": "layout",
  "ko": "변경 내역",
  "en": "Changelog",
  "easy": "판마다 무엇이 바뀌었는지.",
  "say": "설정 화면에 판 번호별로 바뀐 점을 보여 주는 변경 내역을 넣어줘"
 },
 {
  "id": "u-how-it-works",
  "level": 2,
  "cat": "layout",
  "ko": "단계별 안내",
  "en": "How It Works",
  "easy": "1·2·3 순서로 쓰는 법 설명.",
  "say": "첫 화면에 쓰는 법을 1·2·3 단계별 안내로 짧게 보여줘"
 },
 {
  "id": "u-pull-to-refresh",
  "level": 2,
  "cat": "fx",
  "ko": "당겨서 새로고침",
  "en": "Pull to Refresh",
  "easy": "화면을 끌어내리면 새로 불러오기.",
  "say": "휴대폰에서 화면을 아래로 당기면 새로고침되게 해줘"
 },
 {
  "id": "u-swipe-action",
  "level": 2,
  "cat": "fx",
  "ko": "스와이프",
  "en": "Swipe Action",
  "easy": "옆으로 밀어서 지우기.",
  "say": "목록을 왼쪽으로 밀면 삭제 단추가 나오게 해줘"
 },
 {
  "id": "u-drag-drop",
  "level": 2,
  "cat": "fx",
  "ko": "드래그 앤 드롭",
  "en": "Drag & Drop",
  "easy": "잡아서 끌어다 놓기.",
  "say": "이름표를 끌어다 다른 모둠에 놓으면 옮겨지게 해줘"
 },
 {
  "id": "u-infinite-scroll",
  "level": 2,
  "cat": "fx",
  "ko": "무한 스크롤",
  "en": "Infinite Scroll",
  "easy": "내리면 계속 더 불러오기.",
  "say": "게시물을 무한 스크롤로 내리면 계속 불러와줘"
 },
 {
  "id": "u-scroll-reveal",
  "level": 2,
  "cat": "fx",
  "ko": "스크롤 등장",
  "en": "Scroll Reveal",
  "easy": "내리면 하나씩 나타나기.",
  "say": "스크롤하면 카드가 아래에서 하나씩 올라오며 나타나게 해줘"
 },
 {
  "id": "u-keyboard-shortcut",
  "level": 2,
  "cat": "fx",
  "ko": "단축키",
  "en": "Keyboard Shortcut",
  "easy": "키 두 개로 바로 실행.",
  "say": "Ctrl+S 단축키로 바로 저장되게 해줘"
 },
 {
  "id": "u-hover-effect",
  "level": 2,
  "cat": "fx",
  "ko": "호버 효과",
  "en": "Hover Effect",
  "easy": "마우스를 올리면 떠오르기.",
  "say": "카드에 마우스를 올리면 살짝 떠오르며 테두리 색이 바뀌게 해줘"
 },
 {
  "id": "u-ripple",
  "level": 2,
  "cat": "fx",
  "ko": "리플 효과",
  "en": "Ripple",
  "easy": "누른 자리에서 물결이 퍼짐.",
  "say": "단추를 누르면 누른 자리에서 물결이 퍼지는 리플 효과를 넣어줘"
 },
 {
  "id": "u-flip-card",
  "level": 2,
  "cat": "fx",
  "ko": "플립 카드",
  "en": "Flip Card",
  "easy": "뒤집으면 뒷면이 보이는 카드.",
  "say": "낱말 카드를 누르면 뒤집혀서 뜻이 나오는 플립 카드로 만들어줘"
 },
 {
  "id": "u-parallax",
  "level": 2,
  "cat": "fx",
  "ko": "패럴랙스",
  "en": "Parallax",
  "easy": "가까운 것은 빨리, 먼 것은 느리게.",
  "say": "첫 화면 배경을 패럴랙스로, 스크롤하면 앞뒤가 다른 빠르기로 움직이게 해줘"
 },
 {
  "id": "u-typewriter",
  "level": 2,
  "cat": "fx",
  "ko": "타자 효과",
  "en": "Typewriter",
  "easy": "글자가 한 자씩 쳐지며 나타남.",
  "say": "첫 화면 제목이 한 글자씩 쳐지는 타자 효과로 나오게 해줘"
 },
 {
  "id": "u-confetti",
  "level": 2,
  "cat": "fx",
  "ko": "축하 효과",
  "en": "Confetti",
  "easy": "종이 가루가 팡 터지는 축하.",
  "say": "모든 과제를 내면 종이 가루가 팡 터지는 축하 효과를 보여줘"
 },
 {
  "id": "u-long-press",
  "level": 2,
  "cat": "fx",
  "ko": "길게 누르기",
  "en": "Long Press",
  "easy": "꾹 누르고 있으면 실행.",
  "say": "지우기는 실수하지 않게 길게 누르면 둘레가 차오르며 실행되게 해줘"
 },
 {
  "id": "u-pinch-zoom",
  "level": 2,
  "cat": "fx",
  "ko": "핀치 줌",
  "en": "Pinch Zoom",
  "easy": "두 손가락으로 벌려 크게 보기.",
  "say": "사진을 두 손가락으로 벌리면 커지는 핀치 줌이 되게 해줘"
 },
 {
  "id": "u-marquee",
  "level": 2,
  "cat": "fx",
  "ko": "흐르는 글",
  "en": "Marquee",
  "easy": "옆으로 계속 흘러가는 글줄.",
  "say": "맨 위에 공지가 옆으로 흘러가는 흐르는 글 띠를 넣어줘"
 },
 {
  "id": "u-scroll-progress",
  "level": 2,
  "cat": "fx",
  "ko": "스크롤 진행 표시",
  "en": "Scroll Progress",
  "easy": "얼마나 읽었는지 위쪽 막대로.",
  "say": "긴 글은 화면 맨 위에 얼마나 읽었는지 스크롤 진행 표시를 달아줘"
 },
 {
  "id": "u-scroll-snap",
  "level": 2,
  "cat": "fx",
  "ko": "스크롤 스냅",
  "en": "Scroll Snap",
  "easy": "내리면 한 화면씩 착 붙어 멈춤.",
  "say": "카드를 넘길 때 한 장씩 착 붙어 멈추는 스크롤 스냅으로 해줘"
 },
 {
  "id": "u-page-transition",
  "level": 2,
  "cat": "fx",
  "ko": "화면 전환",
  "en": "Page Transition",
  "easy": "다음 화면이 옆에서 밀고 들어옴.",
  "say": "목록에서 상세로 갈 때 다음 화면이 오른쪽에서 밀고 들어오게 해줘"
 },
 {
  "id": "u-count-up",
  "level": 2,
  "cat": "data",
  "ko": "숫자 카운터",
  "en": "Count Up",
  "easy": "0부터 숫자가 올라가는 효과.",
  "say": "참여 인원 숫자가 0부터 올라가며 나타나게 해줘"
 },
 {
  "id": "u-progress-ring",
  "level": 2,
  "cat": "data",
  "ko": "원형 진행",
  "en": "Progress Ring",
  "easy": "동그라미로 얼마나 했는지.",
  "say": "과제 제출률을 원형 진행으로 크게 보여줘"
 },
 {
  "id": "u-bar-chart",
  "level": 2,
  "cat": "data",
  "ko": "막대 차트",
  "en": "Bar Chart",
  "easy": "막대로 크기 비교.",
  "say": "반별 점수를 막대 차트로, 막대가 아래에서 자라며 나타나게 해줘"
 },
 {
  "id": "u-line-chart",
  "level": 2,
  "cat": "data",
  "ko": "꺾은선 그래프",
  "en": "Line Chart",
  "easy": "점을 이어 흐름 보기.",
  "say": "월별 독서량을 꺾은선 그래프로, 선이 그려지며 나타나게 해줘"
 },
 {
  "id": "u-donut-chart",
  "level": 2,
  "cat": "data",
  "ko": "도넛 차트",
  "en": "Donut Chart",
  "easy": "가운데가 빈 원으로 비율 보기.",
  "say": "설문 결과를 도넛 차트로, 가운데에 가장 큰 비율을 써줘"
 },
 {
  "id": "u-sparkline",
  "level": 2,
  "cat": "data",
  "ko": "스파크라인",
  "en": "Sparkline",
  "easy": "숫자 옆 작은 흐름 선.",
  "say": "통계 숫자 옆에 최근 흐름을 작은 스파크라인으로 그려줘"
 },
 {
  "id": "u-gauge",
  "level": 2,
  "cat": "data",
  "ko": "게이지",
  "en": "Gauge",
  "easy": "바늘이 도는 반원 계기판.",
  "say": "목표 달성률을 바늘이 도는 반원 게이지로 보여줘"
 },
 {
  "id": "u-heatmap",
  "level": 2,
  "cat": "data",
  "ko": "잔디 그래프",
  "en": "Heatmap",
  "easy": "날마다 한 칸, 많을수록 진하게.",
  "say": "날마다 한 칸씩, 많이 한 날일수록 진한 잔디 그래프로 보여줘"
 },
 {
  "id": "u-delta",
  "level": 2,
  "cat": "data",
  "ko": "증감 표시",
  "en": "Delta",
  "easy": "▲ ▼ 로 늘고 준 것.",
  "say": "지난주보다 늘면 초록 ▲, 줄면 빨강 ▼ 증감 표시를 붙여줘"
 },
 {
  "id": "u-leaderboard",
  "level": 2,
  "cat": "data",
  "ko": "순위표",
  "en": "Leaderboard",
  "easy": "점수 순으로 줄 세우기.",
  "say": "모둠 점수를 순위표로, 순위가 바뀌면 줄이 자리를 바꾸며 움직이게 해줘"
 },
 {
  "id": "u-stacked-bar",
  "level": 2,
  "cat": "data",
  "ko": "누적 막대",
  "en": "Stacked Bar",
  "easy": "한 막대 안에 여러 몫을 쌓기.",
  "say": "반별 출석·지각·결석을 누적 막대로 한 막대에 쌓아 보여줘"
 },
 {
  "id": "u-scatter-plot",
  "level": 2,
  "cat": "data",
  "ko": "산점도",
  "en": "Scatter Plot",
  "easy": "점을 흩뿌려 두 값의 관계 보기.",
  "say": "공부 시간과 점수를 산점도로 그리고 흐름선을 점선으로 넣어줘"
 },
 {
  "id": "u-radar-chart",
  "level": 2,
  "cat": "data",
  "ko": "레이더 차트",
  "en": "Radar Chart",
  "easy": "여러 능력을 거미줄 모양으로.",
  "say": "체력 다섯 가지를 레이더 차트로 한눈에 보여줘"
 },
 {
  "id": "u-funnel",
  "level": 2,
  "cat": "data",
  "ko": "퍼널",
  "en": "Funnel",
  "easy": "단계마다 얼마나 남는지.",
  "say": "신청 과정을 방문→가입→참여→완료 퍼널로, 단계마다 남은 수를 보여줘"
 }
];
  const base = (window.TERMS || []).concat(window.TERMS_MORE || []);
  const have = new Set(base.map(t => t.id));
  /* 같은 이름(공백 무시)의 용어가 이미 있으면 새로 넣지 않고, 옛 ID는 기존 용어로 이어 줘요 (호버 효과·태그·패럴랙스·스크롤 스냅 등) */
  const norm = (s) => String(s || '').replace(/\s+/g, '');
  const byName = Object.fromEntries(base.map(t => [norm(t.ko), t]));
  window.TERM_ALIAS = { ...window.TERM_ALIAS, 'u-scroll-reveal': 'reveal', 'o-talk-08': 'plan' };
  window.TERMS_MORE = (window.TERMS_MORE || []).filter(t => !window.TERM_ALIAS[t.id]);
  const keep = ADD.filter(t => {
    if (have.has(t.id) || window.TERM_ALIAS[t.id]) return false;
    const twin = byName[norm(t.ko)];
    if (twin) { window.TERM_ALIAS[t.id] = twin.id; if (!twin.say && t.say) twin.say = t.say; return false; }
    return true;
  });
  window.TERMS = (window.TERMS || []).concat(keep);
})();
