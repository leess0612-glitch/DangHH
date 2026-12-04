/* ══════════════════════════════════════════════════════════════════════
   정수기 화면에서 「현금」 계열 낱말을 없앱니다 · dh-nocash.js  (2026-09-10)

   ⛔⛔ 왜 필요한가 — 코웨이 정책 (2026-09 수수료 정책 엑셀 맨 윗줄)
       「온라인 상, 현금 키워드 관련 노출된 내용 적발시 수수료는 지급되지 않습니다.
         (상시 모니터링)」
     정수기 목록에는 코웨이 42종이 이름·모델·사진까지 눈에 보이게 나옵니다.
     같은 화면에 현금 낱말이 있으면 그대로 걸립니다.

   ★ 그래서 정수기 화면(/water/)만 **현금 낱말 0** 으로 갑니다.
     인터넷 쪽(메인·요금표)은 지금처럼 현금을 그대로 씁니다.
     코웨이 전용 페이지(rental-c.html)가 이미 이 방식입니다 — 현금 계열 낱말 0번.

   ★ 공용 부품(js/dh-apply.js · js/dh-terms.js)은 **한 줄도 손대지 않습니다.**
     여기서는 창이 만들어진 뒤 **글자만 바꿔 끼웁니다.**
     이 파일을 부르지 않는 화면은 지금까지와 똑같이 움직입니다.
     (2026-09-21 부터 정수기 밖 중립 화면 15장도 부릅니다 — 아래 「어디서 켜지나」)

   ⚠ 막아야 할 낱말 15개 (렌탈대본 감시와 같은 목록)
     현금 지원금 지원비 상품권 페이백 캐시백 캐시 환급 사은금
     축하금 보상금 장려금 리베이트 입금 계좌이체
     「설치 당일」은 코웨이 페이지도 쓰는 말이라 그대로 둡니다.
   ★ 2026-09-11 — 「사은품」도 **「혜택」으로 통일**하라는 지시가 있었습니다.
     금지어라서가 아니라 정수기 화면의 말투를 하나로 맞추기 위해서입니다.
   ══════════════════════════════════════════════════════════════════════ */
/* ⛔ 2026-11-13 사장님 — 렌탈 화면(rental.html)으로 들어와 「정수기렌탈」로 넘어온 손님에게는 코웨이를 숨깁니다.
     까닭 : 코웨이 브랜드지킴이가 rental.html(현금 안내가 있는 화면)을 지목 → 그 화면에서 코웨이를 뺐고(같은 날),
            거기서 이어지는 정수기 화면에서도 코웨이가 안 보이게 합니다. 검색·광고로 /water/ 에 바로 온 손님은 그대로입니다.
     문 기억 = js/dh-inflow.js 의 sessionStorage 'dh_door' === 'rental' (창을 닫으면 잊음).
     · 정수기 목록 — data2-coway.js 가 브랜드 모음에 코웨이를 넣지 않습니다(목록·알약·인기 모두 빠짐)
     · 다른 브랜드 상세의 「비슷한 제품」 — dh-like.js 가 코웨이를 거릅니다
     · 코웨이 상세·코웨이 목록 주소로 오면 정수기 목록으로 돌려보냅니다
     · 목록 아래 「코웨이는 사은품 등…」 줄과 탭 제목의 「코웨이·」를 뺍니다 */
(function () {
  var 문 = null;
  try { 문 = sessionStorage.getItem('dh_door'); } catch (e) {}
  var 길 = location.pathname || '';
  if (문 !== 'rental' || !/\/water\//.test(길)) return;
  /* 코웨이 화면은 그리던 대로 두고(부품 오류 방지) 가린 채 목록으로 넘깁니다 */
  if (/\/water\/coway(-[^/]*)?(\/|$)/.test(길)) {
    document.documentElement.style.visibility = 'hidden';
    window.dh코웨이넘김 = true;   /* 아래 본래 부품은 이 화면에서 쉽니다(넘어가는 중이라 본문이 없을 수 있음) */
    location.replace(길.replace(/\/water\/.*$/, '/water/'));
    return;
  }
  window.dh코웨이숨김 = true;
  function 지우기() {
    document.title = document.title.replace(/코웨이·/g, '');
    var 줄들 = document.querySelectorAll('.fee-note');
    for (var i = 0; i < 줄들.length; i++) if (/코웨이/.test(줄들[i].textContent)) 줄들[i].remove();
    /* 상세 화면 아래 설치 후기 — 코웨이가 적힌 후기는 뺍니다 */
    var 후기 = document.querySelectorAll('.it-rv-body');
    for (var j = 0; j < 후기.length; j++) if (/코웨이/.test(후기[j].textContent)) { var 칸 = 후기[j].closest('li') || 후기[j].parentNode; 칸.remove(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 지우기); else 지우기();
})();

(function () {
  'use strict';
  if (window.dh코웨이넘김) return;

  /* ★ 2026-09-21 — 어디서 켜지나 (사장님 지시)
     ① 정수기 화면(/water/ · /water-c/) — 늘 켭니다 (전과 같음)
     ② 그 밖에 이 파일을 부르는 화면(요금표 6 · 셋톱 5 · 사은품명단 · 개인정보 · 약관 · 가전)
        — **코웨이 문으로 들어온 손님일 때만** 켭니다. 일반 손님에게는 아무 일도 하지 않습니다.
        문 기억은 js/dh-inflow.js 가 적는 sessionStorage 'dh_door' (옛 판은 'dh_coway_door' = '1').
        까닭: 코웨이 광고로 들어와 메뉴를 따라 요금표 등에 간 손님에게 띠 단추·신청창·탭 제목의
        「지원금·현금·입금」이 그대로 보였습니다. 문 기억은 링크만 바꾸고 글자는 안 바꿨기 때문입니다.
     ② 에서는 글자가 잠깐 비치지 않도록, 바꾸기를 마칠 때까지 본문을 감춰 둡니다.
        무슨 일이 있어도 2.5초 뒤에는 다시 보이게 합니다(화면이 영영 안 보이는 사고 방지). */
  var 길 = '';
  try { 길 = decodeURIComponent(location.pathname); } catch (e) { 길 = location.pathname || ''; }

  /* ★ 2026-09-28 사장님 지시 — 「제품이 코웨이인 화면」만 전부 바꿉니다.
     그 밖의 브랜드 상세 화면(쿠쿠·SK매직·LG·청호·웰스·큐밍·루헨스)은
     **지원금·사은품을 그대로 쓰고, 현금·입금 계열만 막습니다.**
     까닭 : 「현금·입금」이 코웨이가 실제로 문제 삼는 낱말이고, 「지원금」은 우리 화면의
            원래 말투이기 때문입니다. 코웨이전용 사이트(/water-c/)도 같은 규칙입니다.
     세기 2 = 전부 바꿈(지원금·사은품까지) · 세기 1 = 현금 계열만 · 0 = 아무것도 안 함 */
  /* 2026-11-07 — 「/water」 뒤를 막아 /guide/water-… 같은 가이드 글 주소에 걸리지 않게 함 */
  var 물칸 = 길.match(/\/water(?:-c)?(?=\/|$)(?:\/([^/]*))?/);
  var 코웨이문 = false;
  try {
    코웨이문 = sessionStorage.getItem('dh_door') === 'coway' ||
              sessionStorage.getItem('dh_coway_door') === '1';
  } catch (e) {}

  var 세기 = 0;
  if (물칸) {
    var 폴더 = 물칸[1] || '';
    /* 폴더가 없거나 파일 이름이면 목록 화면입니다 — 코웨이 42종이 함께 나오므로 전부 바꿉니다 */
    if (!폴더 || /\.html?$/i.test(폴더)) 세기 = 2;
    else if (/^coway(-|$)/i.test(폴더)) 세기 = 2;            /* 코웨이 제품 · 코웨이 목록(/water/coway/) */
    /* ★ 2026-11-03 사장님 — 「코웨이에서만 현금성 금지. 다른 브랜드는 지원금이든 현금이든 입금이든 아무 제한 없어」
       → 일반 정수기(/water/)의 다른 브랜드 제품·브랜드 목록은 아무것도 바꾸지 않습니다(세기 0).
       코웨이 전용판(/water-c/) 안과 코웨이 문 손님은 전과 같이 막습니다
       (브랜드 목록은 알약으로 코웨이를 고를 수 있어 세기 2, 제품은 세기 1). */
    else if (/\/water-c\//.test(길) || 코웨이문) 세기 = /^(sk|cuckoo|lg|chungho|wells|ruhens|qming|samsung)$/i.test(폴더) ? 2 : 1;
    else 세기 = 0;
  } else if (/\/reviews(?:\/|\.html|$)/.test(길)) {
    /* ★ 2026-11-03 — 설치 후기 게시판(/reviews/)은 코웨이 후기가 함께 실리므로 늘 전부 바꿉니다.
       화면 글은 처음부터 현금 낱말 0 이고, 여기서는 신청창(dh-apply.js)이 만드는 글자를 바꿉니다. */
    세기 = 2;
  } else if (window.DH_NOCASH === 2) {
    /* ★ 2026-11-07 — 코웨이가 나오는 가이드 글(/guide/…)은 늘 전부 바꿉니다. 화면 글은 처음부터 현금 낱말 0 이고,
       여기서는 신청창 글자를 바꿉니다. 표시는 당현함가이드\build.py 가 이 파일 앞에 넣습니다. */
    세기 = 2;
  } else if (코웨이문) {
    세기 = 2;
  }
  if (!세기) return;

  var 풀기 = function () {};
  if (!물칸) {
    var 감춤 = document.createElement('style');
    감춤.id = 'dh-nocash-wait';
    감춤.textContent = 'body{visibility:hidden!important}';
    (document.head || document.documentElement).appendChild(감춤);
    풀기 = function () {
      var s = document.getElementById('dh-nocash-wait');
      if (s && s.parentNode) s.parentNode.removeChild(s);
    };
    setTimeout(풀기, 2500);
  }

  /* 긴 말부터 바꿉니다 — 짧은 낱말을 먼저 바꾸면 문장이 어색해집니다 */
  var 센표 = [
    ['놓친 지원금 무료 확인', '놓친 내 혜택 무료 확인'],   /* rental-c.html 이 쓰는 문구와 같게 */
    ['내 지원금', '내 혜택'],
    ['제시된 지원금', '제시된 혜택'],
    ['당일 현금 입금', '당일 혜택 지급'],
    ['추가 현금 받기', '추가 혜택 받기'],
    ['현금 사은품', '사은품'],
    ['지원금', '혜택'],
    ['지원비', '혜택'],
    ['현금', '혜택'],
    ['캐시백', '적립 혜택'],
    ['페이백', '적립 혜택'],
    ['캐시', '적립 혜택'],
    ['환급', '돌려드림'],
    ['상품권', '사은품'],
    ['사은금', '혜택'],
    ['축하금', '혜택'],
    ['보상금', '혜택'],
    ['장려금', '혜택'],
    ['리베이트', '혜택'],
    ['계좌이체', '지급'],
    ['입금', '지급'],
    /* ⛔ 2026-09-28 사장님 정정 — 「사은품」은 코웨이에서도 쓸 수 있는 말입니다.
       (코웨이에서 쓸 수 있는 말 : 혜택 · 사은품 / 못 쓰는 말 : 현금 · 지원금 · 입금 등)
       2026-09-11 에 「사은품→혜택」으로 통일했던 줄을 여기서 뺍니다. */
  ];

  /* ★ 약한 표 (세기 1) — 코웨이가 아닌 제품 상세 화면에서 씁니다. 2026-09-28 사장님 지시
     「지원금·지원비·사은품」은 우리 화면의 원래 말투라 그대로 두고,
     코웨이가 실제로 문제 삼는 **현금·입금 계열만** 막습니다. */
  var 약한표 = [
    ['당일 현금 입금', '당일 지원금 지급'],
    ['추가 현금 받기', '추가 지원금 받기'],
    ['현금 사은품', '사은품'],
    ['현금', '지원금'],
    ['캐시백', '적립 혜택'],
    ['페이백', '적립 혜택'],
    ['캐시', '적립 혜택'],
    ['환급', '돌려드림'],
    ['상품권', '사은품'],
    ['사은금', '지원금'],
    ['축하금', '지원금'],
    ['보상금', '지원금'],
    ['장려금', '지원금'],
    ['리베이트', '지원금'],
    ['계좌이체', '지급'],
    ['입금', '지급'],
  ];

  var 바꿈표 = (세기 === 2) ? 센표 : 약한표;

  /* 남아 있는지 검사할 때 쓰는 목록 */
  var 금지 = (세기 === 2)
    ? ['현금', '지원금', '지원비', '상품권', '페이백', '캐시백', '캐시', '환급',
       '사은금', '축하금', '보상금', '장려금', '리베이트', '입금', '계좌이체']
    : ['현금', '상품권', '페이백', '캐시백', '캐시', '환급',
       '사은금', '축하금', '보상금', '장려금', '리베이트', '입금', '계좌이체'];

  /* ★ 그대로 두어야 하는 말 — 바꾸기 전에 잠가 두었다가 끝나면 되돌립니다.
     ① 「사은품 혜택」을 그냥 두면 「사은품」→「혜택」 규칙에 걸려 **「혜택 혜택」**이 됩니다.
        사장님이 목록 화면에 그대로 쓰라고 하신 글이라 지켜야 합니다.
     ② ⛔⛔ 「코웨이는 현금지급을 하지 않습니다.」 — 목록 맨 아래 한 줄입니다.
        **현금이라는 낱말을 일부러 살려 둡니다.** 2026-09-11 사장님 지시이고,
        예전에 이 문장으로 해결해 보신 방법입니다.
        여기서 빼면 「코웨이는 사은품지급을 하지 않습니다」가 되어 **뜻이 뒤집힙니다**
        (코웨이도 사은품은 줍니다). 지우지 마십시오.
     ③ 2026-09-18 사장님 지시 — 메뉴 이름과 발바닥 한 줄은 **첫 화면에 보이는 그대로** 둡니다.
        「사은품지급명단」·「코웨이는 사은품 등 별도 혜택으로 제공됩니다.」 */
  var 그대로 = ['사은품 혜택',
                '사은품지급명단', '사은품 지급명단',
                '코웨이는 사은품 등 별도 혜택으로 제공됩니다'];
  var 자물쇠앞 = '\uE000', 자물쇠뒤 = '\uE001';

  function 고친글(s) {
    var t = s, i;
    for (i = 0; i < 그대로.length; i++) {
      if (t.indexOf(그대로[i]) >= 0) t = t.split(그대로[i]).join(자물쇠앞 + i + 자물쇠뒤);
    }
    for (i = 0; i < 바꿈표.length; i++) {
      if (t.indexOf(바꿈표[i][0]) >= 0) t = t.split(바꿈표[i][0]).join(바꿈표[i][1]);
    }
    for (i = 0; i < 그대로.length; i++) {
      t = t.split(자물쇠앞 + i + 자물쇠뒤).join(그대로[i]);
    }
    return t;
  }

  var 볼속성 = ['aria-label', 'placeholder', 'title', 'alt', 'value', 'content'];

  function 고치기(뿌리) {
    if (!뿌리 || !뿌리.nodeType) return;

    /* ① 글자 마디 */
    var 훑 = document.createTreeWalker(뿌리, NodeFilter.SHOW_TEXT, null);
    var 마디, 바꿀 = [];
    while ((마디 = 훑.nextNode())) {
      var 새 = 고친글(마디.nodeValue);
      if (새 !== 마디.nodeValue) 바꿀.push([마디, 새]);
    }
    바꿀.forEach(function (x) { x[0].nodeValue = x[1]; });

    /* ② 속성 (단추 이름표·안내 글 등) */
    var 것들 = 뿌리.querySelectorAll ? 뿌리.querySelectorAll('*') : [];
    [].forEach.call(것들, function (e) {
      볼속성.forEach(function (a) {
        var v = e.getAttribute && e.getAttribute(a);
        if (!v) return;
        var 새2 = 고친글(v);
        if (새2 !== v) e.setAttribute(a, 새2);
      });
    });
  }

  /* 창은 눌러야 만들어지고, 보내는 도중에 단추 글자가 바뀝니다.
     그래서 한 번 고치고 끝내지 않고 **바뀔 때마다** 다시 고칩니다. */
  var 예약 = null;
  function 곧고치기() {
    if (예약) return;
    예약 = setTimeout(function () { 예약 = null; 고치기(document.body); }, 0);
  }

  function 켜기() {
    고치기(document.body);
    /* 탭 제목도 — 요금표 KT·LG 제목에 「현금 사은품」이 있습니다 (2026-09-21) */
    var 새제목 = 고친글(document.title);
    if (새제목 !== document.title) document.title = 새제목;
    풀기();
    if (!window.MutationObserver) return;
    new MutationObserver(function (기록) {
      for (var i = 0; i < 기록.length; i++) {
        var r = 기록[i];
        if (r.type === 'characterData' || r.addedNodes.length) { 곧고치기(); return; }
      }
    }).observe(document.body, {
      childList: true, subtree: true, characterData: true,
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', 켜기);
  } else { 켜기(); }

  /* 점검용 — 화면 어딘가에 금지 낱말이 남았는지 세어 봅니다.
     검사 프로그램이 부릅니다. 손님 화면에서는 아무 일도 하지 않습니다. */
  window.현금낱말검사 = function () {
    var 글 = document.body ? document.body.innerText : '';
    그대로.forEach(function (w) { 글 = 글.split(w).join(''); });   /* 지킨 말은 세지 않습니다 */
    var 남 = [];
    금지.forEach(function (w) {
      var n = 글.split(w).length - 1;
      if (n) 남.push(w + '×' + n);
    });
    return 남;
  };
})();
