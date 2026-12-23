/* ══════════════════════════════════════════════════════════════════════
   정수기 목록 한 장 (세 번째 판) · dh-list3.js

   두 번째 판과 다른 점
     1. 브랜드 여덟 곳을 한 목록에 모읍니다 (브랜드는 거르개로 고릅니다)
     2. 목록에는 계산기가 없습니다 — 카드를 누르면 상세 화면으로 갑니다
     3. 거르개를 눌러 펼치는 알약으로 바꿨습니다 (조건이 많아도 한 줄)
     4. 정렬 — 인기순 · 낮은 요금순 · 높은 요금순
   ⛔ 「○종」 같은 개수는 어디에도 넣지 않습니다 (사장님 지시)
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* 제품이 201종이라 12개씩 끊으면 「더 보기」를 열여섯 번 눌러야 했습니다.
     24개씩으로 늘리고, 더 보기는 남은 개수를 함께 적어 줍니다. */
  var 처음보임 = 24, 더보기묶음 = 24;
  var 보임 = 처음보임;
  var 고른갈래 = '전체';
  /* 코웨이 전용 화면(/water-c/)은 **브랜드가 코웨이로 골라진 채** 열립니다 (2026-09-18 사장님 지시).
     코웨이 광고로 오신 손님이 코웨이부터 보시게 하려는 것입니다.
     다른 브랜드를 감추지는 않습니다 — 알약에서 바꾸면 그대로 다 보입니다. */
  var 코웨이칸 = /\/water-c(\/|$)/.test(location.pathname);
  /* 2026-11-03 — 브랜드별 목록(/water/coway/ 등 8장, 당현함브랜드목록/만들기.py)은 **그 브랜드가 골라진 채** 열립니다.
     화면 머리에 window.브랜드목록 = 'coway' 처럼 적혀 있습니다. 목록이 한 칸 더 깊어서 그림·제품 주소도 한 칸 올라갑니다. */
  var 브랜드칸 = window.브랜드목록 || '';
  var 브랜드칸이름 = '';
  (window.브랜드모음 || []).forEach(function (자료) { if (자료.코드 === 브랜드칸) 브랜드칸이름 = 자료.이름; });
  var 고른거름 = { 브랜드: 코웨이칸 ? '코웨이' : (브랜드칸이름 || '전체'), 형태: '전체', 정수: '전체', 관리: '전체', 약정: '전체' };
  var 고른정렬 = '인기순';
  var 모두 = [];
  /* ★ 2026-12-01 사장님 「뒤로가기 눌렀더니 필터가 다 빠졌어. 필터 유지해」
     고른 필터·정렬·더보기 수를 이 탭(sessionStorage)에 적어 두고, **뒤로가기로 돌아왔을 때만** 되살립니다.
     (메뉴로 새로 들어오면 처음 상태 — 예전과 같음) */
  var 상태열쇠 = 'dh_목록상태:' + location.pathname;
  function 상태적기() {
    try { sessionStorage.setItem(상태열쇠, JSON.stringify({ 거름: 고른거름, 갈래: 고른갈래, 정렬: 고른정렬, 보임: 보임 })); } catch (e) {}
  }
  try {
    var 들어옴 = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
    var 저장 = 들어옴 === 'back_forward' ? JSON.parse(sessionStorage.getItem(상태열쇠) || 'null') : null;
    if (저장) {
      Object.keys(저장.거름 || {}).forEach(function (k) { if (k in 고른거름) 고른거름[k] = 저장.거름[k]; });
      if (저장.갈래) 고른갈래 = 저장.갈래;
      if (저장.정렬) 고른정렬 = 저장.정렬;
      if (저장.보임 > 보임) 보임 = 저장.보임;
    }
  } catch (e) {}

  function 막(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function 돈(n) { return Number(n).toLocaleString('ko-KR'); }
  function 넣기(id, 글) { var e = document.getElementById(id); if (e) e.textContent = 글; }

  var 기능색 = { '냉수': 'fn-cold', '온수': 'fn-hot', '정수': 'fn-pure',
                '얼음': 'fn-ice', '직수형': 'fn-direct', '나노필터': 'fn-pure' };

  /* 브랜드를 늘어놓는 차례 — 두 번째 판 위쪽 단추와 같은 순서입니다 */
  var 브랜드차례목록 = ['coway', 'sk', 'cuckoo', 'lg', 'chungho', 'wells', 'ruhens', 'qming', 'samsung'];   /* 삼성 12/4 */
  /* 2026-09-22 사장님 지시 — 주요 브랜드는 코웨이·SK매직·쿠쿠·LG 넷입니다.
     청호나이스·교원웰스·루헨스·현대큐밍은 인기순에서 이 넷보다 뒤에 섭니다. */
  var 주요브랜드 = ['coway', 'sk', 'cuckoo', 'lg'];
  function 브랜드차례(코드) {
    var i = 브랜드차례목록.indexOf(코드);
    return i < 0 ? 99 : i;
  }

  /* ── 자료 모으기 ────────────────────────────────────── */
  function 모으기() {
    var 목 = [];
    /* 2026-09-11 — 「전체 · 인기순」 맨 앞줄은 js/dh-popular.js 의 인기앞줄이 정합니다.
       거기 없는 제품은 아래 인기(브랜드별 차례)로 갈립니다. */
    var 앞줄 = window.인기앞줄 || [];
    (window.브랜드모음 || []).forEach(function (자료) {
      var 순 = (window.인기순서 || {})[자료.코드] || [];
      (자료.제품 || []).forEach(function (p, i) {
        p.코드 = 자료.코드;
        p.브랜드 = 자료.이름;
        var 자리 = 순.indexOf(p.모델);
        /* 인기 목록에 적힌 것은 앞에, 나머지는 자료에 적힌 차례대로 그 뒤에 */
        p.인기 = (자리 >= 0) ? 자리 : (순.length + i);
        p.명단 = 자리 >= 0;                                        /* 인기 명단에 적힌 제품인가 */
        p.브랜드급 = 주요브랜드.indexOf(자료.코드) >= 0 ? 0 : 1;   /* 0 = 주요 브랜드 */
        p.앞자리 = 9999;
        for (var k = 0; k < 앞줄.length; k++) {
          if (앞줄[k][0] === 자료.코드 && 앞줄[k][1] === p.모델) { p.앞자리 = k; break; }
        }
        목.push(p);
      });
    });
    return 목;
  }

  /* ── 제품 하나의 「가장 싼 값」 ───────────────────────
     목록에는 계산기가 없으므로 대표 값 하나를 골라 보여 줍니다.
     ★ 셈하는 규칙은 공용 부품(js/dh-calc3.js) 한 곳에만 둡니다.
       목록과 상세가 다른 값을 내놓는 일을 막으려는 것입니다. */
  function 대표값(p) {
    if (고른거름.약정 === '전체' && 고른거름.관리 === '전체') return window.요금셈.가장싼값(p);
    return 조건안싼값(p);
  }

  /* 관리 이름이 고른 「관리 유형」에 드는가.
     2026-10-26 — 맨 앞 낱말로 가른다. 셀프 이름에도 「·12개월방문」이 들어가고, 코웨이 방문은 「2M(…)」로 적혀 있어서 */
  function 관리맞나(관리) {
    /* 2026-12-04 삼성 — 「삼성구독 · 셀프관리 1년 주기」「삼성구독 · 6개월마다 방문」처럼 렌탈사 이름이 앞에 옵니다.
       렌탈사 줄(「이니렌탈 · 무상AS 1년」)은 관리 방식이 정해져 있지 않아 둘 다 아닙니다(「전체」에서만 보임). */
    if (고른거름.관리 === '셀프·자가관리') return /^(셀프|자가)|· 셀프관리/.test(관리);
    if (고른거름.관리 === '방문관리') return /^(방문|\d+M)|마다 방문/.test(관리);
    return true;
  }

  /* 2026-11-03 사장님 지시 — 「약정」 거르개.
     약정·관리 유형을 고르면 카드 요금도 **그 조건 안에서** 가장 싼 조합으로 보여 줍니다
     (안 그러면 6년을 골랐는데 카드에 5년 값이, 방문관리를 골랐는데 자가관리 값이 뜹니다).
     셈은 공용 부품의 셈() 을 그대로 쓰고, 값이 같으면 정상가가 싼 칸 — 가장싼값() 과 같은 규칙입니다. */
  function 조건안싼값(p) {
    var 고른 = null;
    Object.keys(p.요금 || {}).forEach(function (k) {
      var 약정 = k.split('|')[0], 관리 = k.split('|')[1];
      if (고른거름.약정 !== '전체' && 약정 !== 고른거름.약정) return;
      if (!관리맞나(관리)) return;
      var 결 = window.요금셈.셈(p, 약정, 관리, false);
      if (!결) return;
      if (고른 === null || 결.값 < 고른.값 || (결.값 === 고른.값 && 결.기본 < 고른.기본)) {
        고른 = 결; 고른.약정 = 약정; 고른.관리 = 관리;
      }
    });
    if (!고른) return null;
    return { 기본: 고른.기본, 프모: 고른.값, 카드: 고른.카드, 딱글: 고른.딱글, 약정: 고른.약정, 관리: 고른.관리 };
  }

  /* ── 거르기 ────────────────────────────────────────── */
  function 거른목록() {
    return 모두.filter(function (p) {
      if (고른갈래 !== '전체' && p.갈래 !== 고른갈래) return false;
      if (고른거름.브랜드 !== '전체' && p.브랜드 !== 고른거름.브랜드) return false;
      if (고른거름.형태 !== '전체' && (p.곁 || []).indexOf(고른거름.형태) < 0) return false;
      if (고른거름.정수 !== '전체') {
        var 직수 = (p.기능 || []).indexOf('직수형') >= 0;
        if (고른거름.정수 === '직수형' && !직수) return false;
        if (고른거름.정수 === '저수조형' && 직수) return false;
      }
      /* 관리 유형·약정은 따로 보지 않고 「그 약정에 그 관리로 고를 수 있는 조합이 있나」로 함께 봅니다.
         (따로 보면 6년엔 셀프만 있는 제품이 「방문관리 + 6년」에 남았습니다 — 2026-11-03 검사) */
      if ((고른거름.관리 !== '전체' || 고른거름.약정 !== '전체') && !조건안싼값(p)) return false;
      return true;
    });
  }

  function 줄세우기(목) {
    var ㄱ = 목.slice();
    if (고른정렬 === '낮은 요금순') {
      ㄱ.sort(function (a, b) { return (대표값(a) || {}).프모 - (대표값(b) || {}).프모; });
    } else if (고른정렬 === '높은 요금순') {
      ㄱ.sort(function (a, b) { return (대표값(b) || {}).프모 - (대표값(a) || {}).프모; });
    } else {
      /* 인기순 — ①사장님이 정한 앞줄이 맨 먼저
                  ②그 뒤는 인기 명단에 적힌 제품 → 그중 주요 브랜드(코웨이·SK매직·쿠쿠·LG) 먼저
                    (2026-09-22 사장님 지시 — 전에는 브랜드를 번갈아 섞어 청호·루헨스·큐밍·웰스가 13번째부터 몰려 나왔습니다)
                  ③같은 무리 안에서는 브랜드마다 정한 자리를 번갈아 섞어 한 브랜드가 몰리지 않게
                  ④자리가 같으면 브랜드 차례(코웨이 → SK매직 → …)로 가릅니다
         브랜드 하나만 골랐을 때는 ②의 브랜드 구분이 없으므로 차례가 전과 똑같습니다. */
      ㄱ.sort(function (a, b) {
        if (a.앞자리 !== b.앞자리) return a.앞자리 - b.앞자리;
        if (a.명단 !== b.명단) return a.명단 ? -1 : 1;
        if (a.브랜드급 !== b.브랜드급) return a.브랜드급 - b.브랜드급;
        if (a.인기 !== b.인기) return a.인기 - b.인기;
        return 브랜드차례(a.코드) - 브랜드차례(b.코드);
      });
    }
    return ㄱ;
  }

  /* ── 카드 한 장 ────────────────────────────────────── */
  /* ★ 2026-12-01 상세 화면으로 넘길 짧은 표시 #p=약정년.관리번호 (dh-item3.js 와 같은 규칙, 못 만들면 옛 #pick=) */
  function 짧은표시(p, 약, 관) {
    var 목 = (p.관리 && p.관리.length) ? p.관리 : [];
    if (!목.length) Object.keys(p.요금 || {}).forEach(function (k) { var 관2 = k.split('|')[1]; if (목.indexOf(관2) < 0) 목.push(관2); });
    var 년 = /^(\d+)년/.exec(약 || ''), 번 = 목.indexOf(관);
    return 년 && 번 >= 0 ? '#p=' + 년[1] + '.' + 번 : '#pick=' + encodeURIComponent(약 + '|' + 관);
  }

  function 카드만들기(p, 숨김) {
    var 값 = 대표값(p);
    if (!값) return '';
    var 기능 = (p.기능 || []).filter(function (k) { return k !== '탱크형'; })
      .map(function (k) {
        return '<span class="' + (기능색[k] || 'fn-etc') + '">' + 막(k) + '</span>';
      }).join('');
    /* 딱지는 「신규로 가입할 때 실제로 붙는 프로모션」 하나만 적습니다.
       ⛔ 타사보상은 상세 화면 계산기에서 손님이 고르는 것이라 목록에 적지 않습니다
         (사장님 지시 2026-09-09). */
    var 딱지 = 값.딱글
      ? '<span class="li-tag ' + window.요금셈.딱지갈래(값.딱글) + '">' + 막(값.딱글) + '</span>'
      : '';

    /* 담기 단추는 링크(<a>) 안에 넣을 수 없어 카드를 한 겹 감쌉니다 */
    return '<div class="li-item"' + (숨김 ? ' hidden' : '') + '>' +
      /* 약정·관리 유형을 골랐으면 카드에 보인 조합(약정·관리)으로 상세 계산기가 열리게 주소 끝에 적어 넘깁니다 */
      '<a class="li-card" href="' + 막(상세주소(p) +
        ((고른거름.약정 !== '전체' || 고른거름.관리 !== '전체') ? 짧은표시(p, 값.약정, 값.관리) : '')) + '">' +   /* 12/1 짧은 주소 #p=5.1 */
      '<div class="li-photo"><img src="' + 밑동() + 'img/' + 막(p.사진) + '.jpg" alt="' + 막(p.이름) +
        '" loading="lazy" width="112" height="112"></div>' +
      '<div class="li-info">' +
        (딱지 ? '<div class="li-tags">' + 딱지 + '</div>' : '') +
        '<p class="li-brand">' + 막(p.브랜드) + ' <span>│ ' + 막(p.모델) + '</span></p>' +
        '<h3 class="li-name">' + 막(p.이름) + '</h3>' +
        (기능 ? '<div class="li-fn">' + 기능 + '</div>' : '') +
        /* 정상가는 한 줄 위, 그 아래에 실제로 낼 값을 크게 둡니다 */
        (값.기본 !== 값.프모
          ? '<p class="li-was">월 ' + 돈(값.기본) + '원</p>' : '') +
        '<div class="li-price">' +
          '<b class="li-now">월 ' + 돈(값.프모) + '원~</b>' +
        '</div>' +
        /* 2026-09-11 제휴카드 가림 — 스위치는 js/dh-card-benefit.js 맨 위에 있습니다.
           ⚠ 브랜드를 가리지 않고 모든 제품에 같은 한 줄을 답니다.
             여덟 곳 모두 제휴카드가 있습니다(사장님 확인). 자료만 두 곳이 비어 있습니다. */
        (window.카드가림
          ? '<p class="li-card-line">제휴카드 사용시 할인</p>'
          : (값.카드 != null
              ? '<p class="li-card-line">제휴카드 쓰면 <b>월 ' + 돈(값.카드) + '원~</b></p>' : '')) +
      '</div></a>' +
      (window.비교함 ? window.비교함.단추(p) : '') +
      '</div>';
  }

  /* 상세 화면 주소 — 규칙은 공용 부품(js/dh-calc3.js)에 있습니다 */
  /* 목록은 /water/ 안에 있습니다 — 그림·자료는 한 칸 위에 있습니다 (2026-09-11) */
  /* 브랜드 목록 화면 주소 — 지금 화면 자리에 맞춘 상대 주소(정수기 목록 /water/, 브랜드 목록 /water/coway/, 코웨이 전용 /water-c/) */
  function 브랜드주소(이름) {
    var 뿌리 = 브랜드칸 ? '../' : (코웨이칸 ? '../water/' : '');
    if (이름 === '전체') return 뿌리 || './';
    var 코드 = '';
    (window.브랜드모음 || []).forEach(function (자료) { if (자료.이름 === 이름) 코드 = 자료.코드; });
    return 뿌리 + 코드 + '/';
  }
  function 밑동() { return 브랜드칸 ? '../../' : '../'; }

  function 상세주소(p) {
    /* 목록이 /water/ 안에 있으므로 제품은 바로 아래 칸입니다 (2026-09-10) */
    return (브랜드칸 ? '../' : '') + window.요금셈.제품주소(p) + '/';
  }

  /* ── 고르개 그리기 ──────────────────────────────────── */
  /* ── 기능 그림 (2026-09-17 사장님 결정: 대안 다섯 중 ②「색 그림 나열」) ──────────────
     화면에서는 「갈래」가 아니라 **「기능」** 이라 부릅니다(사장님 지시). 코드 속 이름(갈래)은 자료와 맞물려 그대로 둡니다.
     기능은 얼음·냉수·온수·정수 네 가지의 조합이라, 든 것만 색 그림으로 늘어놓습니다.
       얼음 = 하늘색 얼음 조각 · 냉수 = 파란 물방울 · 온수 = 빨간 물방울 · 정수 = 초록 물방울(흰 반짝임)
     「전체」는 얼음냉온정과 같은 그림이 되면 구분이 안 되므로 네 칸 격자(모두 보기)로 둡니다.
     ⚠ 색은 디자인보드 「기능 딱지 색」과 같은 뜻입니다. 얼음만 보드 값(#0E45A0)이 냉수와 거의 같아
       하늘색 #5AB4E5 로 따로 잡았습니다 — 보드에도 적어 두었습니다. */
  /* 냉온 = 정수 없이 냉·온수만(웰스 미네랄 중형 스탠드 PLUS, 11/9) */
  var 갈래기능 = {
    '얼음냉온정': ['얼음', '냉', '온', '정'], '얼음냉정': ['얼음', '냉', '정'],
    '냉온정': ['냉', '온', '정'], '냉온': ['냉', '온'], '냉정': ['냉', '정'], '온정': ['온', '정'], '정수': ['정']
  };
  var 기능색 = { '얼음': '#5AB4E5', '냉': '#1257C9', '온': '#D2463A', '정': '#13A172' };
  var 조각 = {
    얼음: function (c) { return '<rect x="5" y="5" width="14" height="14" rx="3.5" fill="' + c + '"/>' +
      '<path d="M8.5 9.5l2.5-2" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'; },
    냉: function (c) { return '<path d="M12 3c-3.5 4-6 7-6 10a6 6 0 0012 0c0-3-2.5-6-6-10z" fill="' + c + '"/>'; },
    /* 온수도 물방울입니다 (2026-09-18 사장님 지시 — 불꽃이 혼자 딴 모양이었습니다).
       모양은 냉수와 같고 색만 다릅니다. */
    온: function (c) { return '<path d="M12 3c-3.5 4-6 7-6 10a6 6 0 0012 0c0-3-2.5-6-6-10z" fill="' + c + '"/>'; },
    정: function (c) { return '<path d="M12 3c-3.5 4-6 7-6 10a6 6 0 0012 0c0-3-2.5-6-6-10z" fill="' + c + '"/>' +
      '<path d="M9.2 13.5a3 3 0 002.3 2.8" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>'; }
  };
  function 갈래그림(g) {
    if (!갈래기능[g]) {
      return '<svg class="g-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">' +
        '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/>' +
        '<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/></svg>';
    }
    var 든 = 갈래기능[g];
    return '<svg class="g-ico wide" viewBox="0 0 ' + (든.length * 24) + ' 24" style="width:' + (든.length * 17) + 'px" aria-hidden="true">' +
      든.map(function (k, i) { return '<g transform="translate(' + (i * 24) + ' 0)">' + 조각[k](기능색[k]) + '</g>'; }).join('') + '</svg>';
  }

  function 고르개그리기() {
    var 칸 = document.getElementById('갈래고르개');
    if (칸) {
      var 갈래들 = ['얼음냉온정', '얼음냉정', '냉온정', '냉온', '냉정', '온정', '정수'].filter(function (g) {
        return 모두.some(function (p) { return p.갈래 === g; });
      });
      칸.innerHTML = ['전체'].concat(갈래들).map(function (g) {
        return '<button type="button" class="pick-btn' + (g === 고른갈래 ? ' on' : '') +
          '" data-갈래="' + 막(g) + '" aria-pressed="' + (g === 고른갈래) + '">' +
          갈래그림(g) + '<b>' + 막(g) + '</b></button>';
      }).join('');
    }

    var 브랜드들 = [];
    (window.브랜드모음 || []).forEach(function (자료) {
      if (브랜드들.indexOf(자료.이름) < 0) 브랜드들.push(자료.이름);
    });
    var 형태들 = ['데스크형', '스탠드형', '언더싱크', '지하수용'].filter(function (f) {
      return 모두.some(function (p) { return (p.곁 || []).indexOf(f) >= 0; });
    });
    /* 2026-10-06 사장님 — 「지하수용」은 화면에 「지하수용/석회(고경도)」로 보입니다(석회수 지역 손님도 알아보게).
       자료(곁)의 값은 그대로 「지하수용」이라 거르기 동작·다른 도구는 바뀌지 않습니다.
       비교표(dh-compare3.js 「형태」 줄)도 같은 이름표를 씁니다 — 바꾸면 두 곳 함께. */
    /* 2026-12-23 사장님 — 「언더싱크」는 「언더싱크(빌트인)」으로 함께 적습니다(손님은 빌트인으로도 찾음, 경쟁사·코웨이도 섞어 씀). 자료 값은 그대로 */
    var 형태이름표 = { '지하수용': '지하수용/석회(고경도)', '언더싱크': '언더싱크(빌트인)' };
    function 보일말(v) { return 형태이름표[v] || v; }

    /* 약정 — 자료에 실제로 있는 「○년 약정」만, 짧은 차례로 */
    var 약정들 = [];
    모두.forEach(function (p) {
      Object.keys(p.요금 || {}).forEach(function (k) {
        var 약 = k.split('|')[0];
        if (/^\d+년 약정$/.test(약) && 약정들.indexOf(약) < 0) 약정들.push(약);
      });
    });
    약정들.sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });

    var 알약 = [
      ['브랜드', ['전체'].concat(브랜드들)],
      ['형태', ['전체'].concat(형태들)],
      ['정수 방식', ['전체', '직수형', '저수조형'], '정수'],
      ['관리 유형', ['전체', '방문관리', '셀프·자가관리'], '관리'],
      ['약정', ['전체'].concat(약정들)]
    ];
    var 줄 = document.getElementById('거르개');
    if (줄) {
      /* 방식 C — 붙었을 때 큰 기능 칸 대신 쓰는 「기능」 알약. 평소에는 css 가 감춥니다. */
      var 갈래목록 = ['전체', '얼음냉온정', '얼음냉정', '냉온정', '냉온', '냉정', '온정', '정수'].filter(function (g) {
        return g === '전체' || 모두.some(function (p) { return p.갈래 === g; });
      });
      var 갈래알약 = '<div class="pill-wrap g-pill"><button type="button" class="pill' + (고른갈래 !== '전체' ? ' on' : '') +
        '" data-알약="갈래" aria-expanded="false">' + (고른갈래 === '전체' ? '기능 전체' : 막(고른갈래)) +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
        '</button><div class="pill-menu" hidden>' + 갈래목록.map(function (g) {
          return '<button type="button" class="pill-item g-item' + (g === 고른갈래 ? ' on' : '') +
            '" data-알약="갈래" data-값="' + 막(g) + '"><span class="g-slot">' + 갈래그림(g) + '</span><span>' + 막(g) + '</span></button>';
        }).join('') + '</div></div>';
      줄.innerHTML = 갈래알약 + 알약.map(function (a) {
        var 키 = a[2] || a[0];
        var 값 = 고른거름[키];
        var 켬 = 값 !== '전체';
        return '<div class="pill-wrap"><button type="button" class="pill' + (켬 ? ' on' : '') +
          '" data-알약="' + 막(키) + '" aria-expanded="false">' +
          막(켬 ? 보일말(값) : a[0]) +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
          'stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
          '</button><div class="pill-menu" hidden>' +
          a[1].map(function (v) {
            /* 2026-11-05 — 브랜드 항목은 진짜 링크(구글이 브랜드 목록 화면을 따라가게). 손님이 누르면 화면을 옮기지 않고 거르기만 합니다(달기의 preventDefault) */
            if (키 === '브랜드' && !코웨이칸) {   /* 코웨이 전용(/water-c/)은 광고 도착 화면이라 다른 브랜드로 가는 링크를 두지 않고 단추 그대로 */
              return '<a class="pill-item' + (v === 값 ? ' on' : '') + '" href="' + 브랜드주소(v) +
                '" data-알약="' + 막(키) + '" data-값="' + 막(v) + '">' + 막(보일말(v)) + '</a>';
            }
            return '<button type="button" class="pill-item' + (v === 값 ? ' on' : '') +
              '" data-알약="' + 막(키) + '" data-값="' + 막(v) + '">' + 막(보일말(v)) + '</button>';
          }).join('') + '</div></div>';
      }).join('');
    }

    var 정 = document.getElementById('정렬칸');
    if (정) {
      정.innerHTML = '<div class="pill-wrap"><button type="button" class="pill sort" ' +
        'data-알약="정렬" aria-expanded="false">' + 막(고른정렬) +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
        '</button><div class="pill-menu right" hidden>' +
        ['인기순', '낮은 요금순', '높은 요금순'].map(function (v) {
          return '<button type="button" class="pill-item' + (v === 고른정렬 ? ' on' : '') +
            '" data-알약="정렬" data-값="' + 막(v) + '">' + 막(v) + '</button>';
        }).join('') + '</div></div>';
    }
  }

  /* ── 목록 그리기 ──────────────────────────────────────
     처음 24개만 손님에게 보여 주고, 나머지는 화면이 뜬 뒤 20개씩 **숨긴 채로** 뒤에 채웁니다.
     왜 채우나: 구글은 「더 보기」 단추를 누르지 못해, 채워 두지 않으면 나머지 제품 화면으로 가는 길을 못 찾습니다
       (2026-09-22 서치 콘솔 확인 — 제품 89장이 「발견됨·읽지 않음」이었고 참조 페이지가 없었습니다).
     왜 나눠서 뒤에 채우나: 한 번에 199개를 그리면 느린 폰에서 목록이 0.3초쯤 늦게 떴습니다(실측).
     숨긴 칸의 사진은 불러오지 않습니다(loading="lazy" + 안 보이는 칸) — 내려받는 양은 그대로입니다. */
  var 뒤채움 = 0, 다채움 = false, 목수 = 0;
  function 더보기맞추기() {
    var 더 = document.getElementById('더보기');
    if (더) {
      더.hidden = !(목수 > 보임);
      더.textContent = '더 보기 (' + Math.max(0, 목수 - 보임) + '개 남음)';
    }
  }
  function 목록그리기() {
    var 목 = 줄세우기(거른목록());
    var 칸 = document.getElementById('제품칸');
    if (!칸) return;
    clearTimeout(뒤채움); 다채움 = false; 목수 = 목.length;
    /* ⚠ map(카드만들기) 로 바로 넘기지 말 것 — map 이 순번을 둘째 칸(숨김)으로 넘겨 첫 장 빼고 다 숨습니다 */
    칸.innerHTML = 목.slice(0, 보임).map(function (p) { return 카드만들기(p); }).join('') ||
      '<p class="lead">고르신 조건에 맞는 제품이 없습니다. 전화 주시면 찾아 드리겠습니다.</p>';
    if (window.비교함) window.비교함.맞추기();
    더보기맞추기();
    var 남은 = 목.slice(보임);
    function 채우기() {
      if (!남은.length) { 다채움 = true; if (window.비교함) window.비교함.맞추기(); return; }
      칸.insertAdjacentHTML('beforeend', 남은.splice(0, 20).map(function (p) { return 카드만들기(p, true); }).join(''));
      뒤채움 = setTimeout(채우기, 30);
    }
    뒤채움 = setTimeout(채우기, 300);
    상태적기();
  }
  /* 찾기칸을 비웠을 때 찾기 부품(js/dh-find.js)이 부릅니다 — 목록을 처음처럼 24개로 다시 그립니다 (2026-11-03) */
  window.정수기목록처음 = function () { 보임 = 처음보임; 목록그리기(); };

  /* 「더 보기」 — 채워 둔 칸을 24개씩 드러냅니다(새로 그리지 않아 더 빠릅니다) */
  function 더보기누름() {
    보임 += 더보기묶음;
    if (!다채움) { 목록그리기(); return; }
    var 숨은 = document.querySelectorAll('#제품칸 .li-item[hidden]');
    for (var i = 0; i < 숨은.length && i < 더보기묶음; i++) 숨은[i].hidden = false;
    더보기맞추기();
    상태적기();   /* 12/1 검수 — 미리 채운 칸을 펼칠 때도 늘린 개수를 적어 둠(뒤로가기 때 되살림) */
  }

  /* ── 좁은 화면에서 옆으로 미는 줄 (2026-09-17) ────────────────
     폰에서만 옆으로 밉니다. 흐림도 화살표도 없이, 줄을 화면 양끝까지 뻗어 칸이 화면 끝에서 잘리게 합니다
     (아정당 방식 — 사장님 결정 2026-09-17, 모양은 dh-list3.css).
     can-l / can-r 는 지금은 모양에 쓰지 않지만, 어느 쪽에 더 있는지 알려 주는 표시로 남겨 둡니다. */
  function 밀줄만들기(줄, 덧이름) {
    if (!줄 || 줄.parentNode.classList.contains('slide-wrap')) return;
    var 감쌈 = document.createElement('div');
    감쌈.className = 'slide-wrap' + (덧이름 ? ' ' + 덧이름 : '');
    줄.parentNode.insertBefore(감쌈, 줄);
    감쌈.appendChild(줄);
    function 맞추기() {
      var 끝 = 줄.scrollWidth - 줄.clientWidth;
      감쌈.classList.toggle('can-l', 끝 > 4 && 줄.scrollLeft > 4);
      감쌈.classList.toggle('can-r', 끝 > 4 && 줄.scrollLeft < 끝 - 4);
    }
    /* 줄이 밀리면 열린 메뉴도 알약을 따라갑니다 (닫아 버리면 누르자마자 닫히는 일이 생깁니다) */
    줄.addEventListener('scroll', function () { 맞추기(); 열린메뉴따라가기(); }, { passive: true });
    window.addEventListener('resize', 맞추기);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(맞추기);
    감쌈.맞추기 = 맞추기;
    맞추기();
  }

  /* 미는 줄 안의 메뉴는 줄 밖에 띄웁니다.
     줄은 넘침을 감추고 양끝을 흐리게(mask) 하므로, 줄 안에 있는 메뉴는 잘리고 흐려집니다.
     그래서 좁은 화면에서는 메뉴 내용을 화면 맨 위층의 칸(#알약띄움)에 옮겨 적어 알약 바로 아래에 띄웁니다.
     칸 안의 항목도 같은 pill-item 이라 누르면 원래대로 걸러집니다. */
  function 미는줄인가(알) {
    return !!(알 && 알.closest('.slide-wrap') && window.matchMedia('(max-width:560px)').matches);
  }
  function 메뉴자리(알, 메뉴) {
    if (!미는줄인가(알)) return;
    var 띄움 = document.getElementById('알약띄움');
    if (!띄움) {
      띄움 = document.createElement('div');
      띄움.id = '알약띄움';
      띄움.className = 'pill-menu';
      document.body.appendChild(띄움);
    }
    if (메뉴) {
      띄움.innerHTML = 메뉴.innerHTML;
      메뉴.hidden = true;
      띄움.hidden = false;
    }
    var r = 알.getBoundingClientRect();
    띄움.style.position = 'fixed';
    띄움.style.top = Math.round(r.bottom + 6) + 'px';
    var 폭 = 띄움.offsetWidth || 150;
    띄움.style.left = Math.round(Math.min(Math.max(8, r.left), window.innerWidth - 폭 - 8)) + 'px';
    /* 2026-10-30 — 메뉴 끝(브랜드 「현대큐밍」)이 화면 아래 고정 띠에 가려 바로 못 누르던 것.
       띠 위까지만 펼치고 넘치면 메뉴 안에서 굴립니다. */
    var 띠 = document.getElementById('아래띠');
    var 띠높이 = (띠 && getComputedStyle(띠).display !== 'none') ? 띠.getBoundingClientRect().height : 0;
    var 남은 = window.innerHeight - 띠높이 - (r.bottom + 6) - 8;
    띄움.style.maxHeight = Math.max(160, Math.round(남은)) + 'px';
    띄움.style.overflowY = 'auto';
  }
  function 열린메뉴따라가기() {
    var 띄움 = document.getElementById('알약띄움');
    if (!띄움 || 띄움.hidden) return;
    var 알 = document.querySelector('.slide-wrap .pill[aria-expanded="true"]');
    if (알) 메뉴자리(알, null); else 띄움.hidden = true;
  }
  /* 알약 줄 — 화면 끝에 걸리는 알약이 반쯤 보이도록 알약 안쪽 여백을 고릅니다 (2026-09-17)
     알약은 글자 길이가 제각각이라, 폰 폭에 따라 알약이 화면 끝에 딱 맞게 끝나 버리면
     옆에 더 있다는 게 안 보입니다(폭 390 에서 실제로 그랬습니다).
     10~18px 을 차례로 넣어 보고, 걸린 알약이 보이는 비율이 45% 에 가장 가까운 값을 씁니다.
     줄을 밀어 둔 상태여도 되도록 밀린 양(scrollLeft)을 더해 처음 자리로 셉니다. */
  function 알약여백맞추기() {
    var 줄 = document.querySelector('.slide-wrap .filter-row');
    if (!줄) return;
    if (!window.matchMedia('(max-width:560px)').matches) { 줄.style.removeProperty('--pill-px'); return; }
    var 화면끝 = 줄.getBoundingClientRect().right;
    /* 기본 여백(14px)으로 다 들어가면 손대지 않습니다 */
    줄.style.setProperty('--pill-px', '14px');
    if (줄.scrollWidth <= 줄.clientWidth + 1) return;
    var 가장 = 14, 가장차이 = 9;
    for (var px = 10; px <= 18; px++) {
      줄.style.setProperty('--pill-px', px + 'px');
      var 알들 = 줄.querySelectorAll('.pill');
      var 비율 = null;
      for (var i = 0; i < 알들.length; i++) {
        var r = 알들[i].getBoundingClientRect();
        var 왼 = r.left + 줄.scrollLeft, 오 = r.right + 줄.scrollLeft;
        if (오 > 화면끝 + 0.5) { 비율 = Math.max(0, 화면끝 - 왼) / r.width; break; }
      }
      if (비율 === null) continue;   /* 이 여백에선 넘치지 않음 — 걸린 알약이 없어 고르지 않습니다 */
      var 차이 = Math.abs(비율 - 0.45);
      if (차이 < 가장차이) { 가장차이 = 차이; 가장 = px; }
    }
    줄.style.setProperty('--pill-px', 가장 + 'px');
  }
  function 밀줄맞추기() {
    알약여백맞추기();
    [].forEach.call(document.querySelectorAll('.slide-wrap'), function (w) { if (w.맞추기) w.맞추기(); });
  }

  /* 거름을 바꾼 뒤 — 묶음이 머리띠 아래에 붙어 있을 만큼 내려와 있었다면 목록 맨 위로 올립니다.
     목록이 짧아지면 빈 곳에 머물러 「결과가 없다」로 보였습니다(2026-09-17 실측).
     부드럽게 움직이지 않고 바로 옮깁니다(화면이 안 뜬 검사창에서 smooth 가 멈추는 함정). */
  function 목록위로() {
    var 묶음 = document.querySelector('.filter-stick.stuck');
    var 칸 = document.getElementById('제품칸');
    if (!묶음 || !칸) return;
    /* 2026-09-18 — 묶음이 붙는 자리가 머리띠 아래 메뉴 줄 밑으로 내려갔습니다.
       머리띠 높이로 세지 말고, 붙어 있는 묶음의 아래끝을 그대로 씁니다. */
    var 위 = 묶음.getBoundingClientRect().bottom + 8;
    window.scrollTo(0, Math.max(0, window.pageYOffset + 칸.getBoundingClientRect().top - 위));
  }

  /* 거름을 바꾼 뒤 — 찾기칸에 글씨가 남아 있으면 다시 찾습니다 (2026-10-23 사장님 발견).
     찾기(js/dh-find.js)는 그려진 칸을 숨기는 방식이라, 목록을 새로 그리면 숨김이 풀립니다.
     그래서 칸에는 「메가」가 그대로인데 208개가 다 보였습니다. 찾기칸의 input 을 한 번 더 울려
     dh-find.js 의 찾기를 그대로 다시 태웁니다(찾는 잣대를 두 군데 두지 않으려고). */
  function 찾기다시() {
    var 찾칸 = document.querySelector('#찾기칸 input');
    if (찾칸 && 찾칸.value) 찾칸.dispatchEvent(new Event('input'));
  }

  /* ── 눌림 받기 ─────────────────────────────────────── */
  function 알약닫기(빼고) {
    [].forEach.call(document.querySelectorAll('.pill-menu'), function (m) {
      if (m !== 빼고) { m.hidden = true; }
    });
    [].forEach.call(document.querySelectorAll('.pill'), function (b) {
      b.setAttribute('aria-expanded', 'false');
    });
  }

  function 달기() {
    document.addEventListener('click', function (e) {
      var 갈 = e.target.closest('[data-갈래]');
      if (갈) {
        고른갈래 = 갈.getAttribute('data-갈래');
        보임 = 처음보임; 고르개그리기(); 목록그리기(); 찾기다시(); 알약닫기(null); 밀줄맞추기(); 목록위로(); return;
      }

      var 알 = e.target.closest('.pill');
      if (알) {
        var 메뉴 = 알.nextElementSibling;
        var 열림 = 알.getAttribute('aria-expanded') === 'true';
        알약닫기(열림 ? null : 메뉴);
        메뉴.hidden = 열림;
        if (!열림) 메뉴자리(알, 메뉴);
        알.setAttribute('aria-expanded', String(!열림));
        return;
      }

      var 항 = e.target.closest('.pill-item');
      if (항) {
        if (항.tagName === 'A' && !(e.ctrlKey || e.metaKey || e.shiftKey)) e.preventDefault();
        else if (항.tagName === 'A') { 알약닫기(null); return; }   /* 새 탭으로 열기는 그대로 두고 메뉴만 닫습니다 */
        var 키 = 항.getAttribute('data-알약');
        var 값 = 항.getAttribute('data-값');
        if (키 === '정렬') 고른정렬 = 값; else if (키 === '갈래') 고른갈래 = 값; else 고른거름[키] = 값;
        보임 = 처음보임;
        고르개그리기(); 목록그리기(); 찾기다시(); 알약닫기(null); 밀줄맞추기(); 목록위로();
        return;
      }

      if (e.target.closest('#더보기')) { 더보기누름(); return; }
      알약닫기(null);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') 알약닫기(null);
      /* 브랜드 항목은 링크라 스페이스로 눌리지 않습니다 — 단추처럼 스페이스도 받습니다 */
      if ((e.key === ' ' || e.key === 'Spacebar') && e.target.closest && e.target.closest('a.pill-item')) {
        e.preventDefault(); e.target.closest('a.pill-item').click();
      }
    });
  }

  function 그리기() {
    모두 = 모으기();
    if (!모두.length) {
      var 칸0 = document.getElementById('제품칸');
      if (칸0) 칸0.innerHTML = '<p class="lead">제품 정보를 불러오지 못했습니다. ' +
        '전화 주시면 바로 안내해 드리겠습니다.</p>';
      return;
    }
    /* ⚠ 제목은 껍데기(만들기/화면만들기.js)가 적어 둔 것을 그대로 둡니다.
       여기서 덮어쓰면 검색용 제목이 사라집니다 (2026-09-10 고침). */
    넣기('기준', (window.브랜드모음[0] || {}).기준 || '');

    /* 붙는 머리 높이를 재 둡니다 (거르개가 그 아래 붙습니다) */
    function 붙는높이재기() {
      var 머 = document.querySelector('header'), 탭 = document.querySelector('.tabbar');
      var h = (머 ? 머.offsetHeight : 0) + (탭 ? 탭.offsetHeight : 0);
      document.documentElement.style.setProperty('--stick-h', h + 'px');
    }
    window.addEventListener('resize', 붙는높이재기);
    붙는높이재기();

    고르개그리기();
    목록그리기();
    달기();
    밀줄만들기(document.getElementById('갈래고르개'));
    밀줄만들기(document.querySelector('.filter-row'), 'pill-slide');
    /* 거름 묶음 고정 — 갈래 칸과 알약 줄을 한 칸으로 감싸 머리띠 아래에 붙입니다(모양은 dh-list3.css) */
    (function () {
      var 갈 = document.getElementById('갈래고르개'), 알 = document.querySelector('.filter-row');
      var 위 = 갈 && 갈.parentNode, 아래 = 알 && 알.parentNode;
      if (!위 || !아래 || 위.parentNode !== 아래.parentNode || 위.parentNode.classList.contains('filter-stick')) return;
      var 묶음 = document.createElement('div');
      묶음.className = 'filter-stick';
      var 표지 = document.createElement('div');
      표지.className = 'filter-stick-mark';
      위.parentNode.insertBefore(표지, 위);
      위.parentNode.insertBefore(묶음, 위);
      묶음.appendChild(위);
      묶음.appendChild(아래);
      /* 붙어 있을 때만 아래 그림자를 줍니다 */
      /* 방식 C — 묶음 앞 표지가 머리띠 밑으로 들어가면 「붙음」. 붙으면 큰 기능 칸 줄을 접고
         알약 줄 맨 앞에 「기능」 알약을 보입니다. 접힌 높이만큼 아래 여백을 줘 목록이 덜컥 뛰지 않게 합니다. */
      function 붙음보기() {
        var 머 = document.querySelector('header');
        var 줄 = document.getElementById('상단메뉴줄');
        /* 머리띠 + (있으면) 메뉴 줄 아래가 붙는 자리입니다 */
        var 높이 = (머 ? 머.getBoundingClientRect().bottom : 0) +
                   (줄 && getComputedStyle(줄).display !== 'none' ? 줄.offsetHeight : 0);
        /* 2026-10-07 사장님 지시 — 컴퓨터에서도 폰처럼 붙습니다(모양은 dh-list3.css 의 「넓은 화면」 칸) */
        var 붙음 = 표지.getBoundingClientRect().top <= 높이 + 0.5;
        if (붙음 === 묶음.classList.contains('stuck')) return;
        if (붙음) {
          var 전 = 묶음.offsetHeight;
          묶음.classList.add('stuck', 'mini');
          /* 바로 아래 목록의 위 여백(16)과 겹쳐 사라지지 않도록 그만큼 더합니다 */
          var 다음 = 묶음.nextElementSibling;
          var 겹침 = 다음 ? parseFloat(getComputedStyle(다음).marginTop) || 0 : 0;
          묶음.style.marginBottom = (전 - 묶음.offsetHeight + 겹침) + 'px';
        } else {
          묶음.classList.remove('stuck', 'mini');
          묶음.style.marginBottom = '';
        }
        알약닫기(null);
        밀줄맞추기();
      }
      window.addEventListener('scroll', 붙음보기, { passive: true });
      window.addEventListener('resize', 붙음보기);
      붙음보기();
    })();
    밀줄맞추기();
    window.addEventListener('resize', 알약여백맞추기);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(밀줄맞추기);
    window.addEventListener('scroll', 열린메뉴따라가기, { passive: true });

    if (window.아래띠) {
      document.body.classList.add('bar3-on');
      window.아래띠.만들기({
        갈래: '목록',
        누르면: function () { if (typeof window.렌탈신청창열기 === 'function') window.렌탈신청창열기(); }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 그리기);
  else 그리기();
})();
