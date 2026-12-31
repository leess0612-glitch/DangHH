/* ══════════════════════════════════════════════════════════════════════
   제품 상세 한 장 (세 번째 판) · dh-item3.js

   주소 : /water/{브랜드-모델}/  — 깃허브가 한글 폴더를 못 찾아 영문으로 바꿨습니다 (2026-09-10)
   껍데기 파일이 `window.이제품` 에 모델명을 적어 두면 여기서 찾아 그립니다.

   짜임
     사진 → 브랜드│모델 → 이름 → 색상 → 기능 → 제휴카드(접힘)
     → 계산기(약정·관리·타사보상) → 제품 상세 그림
     아래 따라다니는 띠가 요금 세 줄과 신청 단추를 맡습니다.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var 밑동 = '../../';          // 껍데기가 두 칸 아래에 있습니다
  var p = null, 자료 = null;
  var 셈부품 = window.요금셈;

  function 막(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function 넣기(id, 글) { var e = document.getElementById(id); if (e) e.textContent = 글; }

  var 기능색 = { '냉수': 'fn-cold', '온수': 'fn-hot', '정수': 'fn-pure',
                '얼음': 'fn-ice', '직수형': 'fn-direct', '나노필터': 'fn-pure' };

  /* 껍데기가 알려 준 제품을 자료에서 찾습니다.
     ⚠ 현대큐밍처럼 서로 다른 제품이 같은 모델명을 쓰는 경우가 있어
       사진 이름(제품마다 하나뿐)을 먼저 맞춰 보고, 없을 때만 모델명으로 찾습니다. */
  function 찾기() {
    var 시킴 = window.이제품;
    var 모델 = (시킴 && 시킴.모델) ? 시킴.모델 : 시킴;
    var 사진 = (시킴 && 시킴.사진) ? 시킴.사진 : null;
    var 답 = null;
    (window.브랜드모음 || []).forEach(function (자) {
      (자.제품 || []).forEach(function (x) {
        if (답) return;
        var 맞나 = 사진 ? (x.사진 === 사진) : (x.모델 === 모델);
        if (맞나) { x.코드 = 자.코드; x.브랜드 = 자.이름; 답 = x; 자료 = 자; }
      });
    });
    return 답;
  }

  /* ── 화면 그리기 ───────────────────────────────────── */
  function 그리기() {
    p = 찾기();
    var 몸 = document.getElementById('제품몸통');
    if (!p || !몸) {
      if (몸) 몸.innerHTML = '<p class="lead">제품을 찾지 못했습니다. ' +
        '<a href="../">목록으로 돌아가기</a></p>';
      return;
    }
    /* ⚠ 제목은 껍데기가 요금까지 넣어 적어 둡니다. 덮어쓰지 않습니다 (2026-09-10). */
    넣기('위제목', p.이름);

    var 기능 = (p.기능 || []).filter(function (k) { return k !== '탱크형'; })
      .map(function (k) {
        return '<span class="' + (기능색[k] || 'fn-etc') + '">' + 막(k) + '</span>';
      }).join('');

    /* ★ 2026-10-06 — 처음 골라 둘 색과 큰 사진이 같은 색이 되게 합니다(처음색번호·색사진주소 아래). */
    var 첫번 = 처음색번호();
    var 색 = (p.색 || []).map(function (c, n) {
      return '<button type="button" class="it-color" aria-pressed="' + (n === 첫번) +
             '" data-이름="' + 막(c[0]) + '" aria-label="' + 막(c[0]) + '">' +
             '<i style="background:' + 막(c[1]) + '"></i></button>';
    }).join('');
    var 첫색이름 = ((p.색 || [])[첫번] || [])[0];

    var 카 = (window.제휴카드자료 || {})[p.코드];
    var 첫 = 셈부품.첫조합(p);
    /* 2026-11-03 — 목록에서 「약정」을 골라 들어오면 주소 끝에 #pick=약정|관리 가 붙습니다.
       목록 카드에 보인 그 조합으로 계산기를 엽니다(안 그러면 카드 값과 상세 값이 달라 보입니다).
       자료에 없는 조합이면 무시하고 원래대로 엽니다. */
    try {
      /* ★ 2026-12-01 짧은 주소 「#p=5.1」(약정 5년 · 관리 방식 2번째) — 사장님 「손님께 보낼 주소가 너무 길다」.
         옛 「#pick=5년 약정|셀프 (12개월방문)」 주소도 그대로 열립니다. */
      var 짧 = /[#&]p=(\d+)\.(\d+)/.exec(location.hash);
      if (짧) {
        var 짧관 = 관리목록(p)[+짧[2]];
        var 짧약 = Object.keys(p.요금 || {}).map(function (k) { return k.split('|')[0]; })
          .filter(function (a) { return a.indexOf(짧[1] + '년') === 0; })[0];
        if (짧약 && 짧관 && (p.요금 || {})[짧약 + '|' + 짧관]) 첫 = { 약정: 짧약, 관리: 짧관 };
      }
      var 찍 = /[#&]pick=([^&]*)/.exec(location.hash);
      if (찍) {
        var 쌍 = decodeURIComponent(찍[1]);
        if ((p.요금 || {})[쌍]) { 첫 = { 약정: 쌍.split('|')[0], 관리: 쌍.split('|')[1] }; }
      }
    } catch (e) {}
    var 타사있나 = Object.keys(p.요금 || {}).some(function (k) { return p.요금[k].타사 != null; });

    몸.innerHTML =
      '<div class="it-photo"><img src="' + 막(색사진주소(첫색이름)) + '" alt="' +
        막(사진글(첫색이름)) + '" width="360" height="360"></div>' +

      '<div class="it-head">' +
        '<p class="it-brand">' + 막(p.브랜드) + ' <span>│ ' + 막(p.모델) + '</span></p>' +
        (window.비교함 ? window.비교함.단추(p, true) : '') +
      '</div>' +
      '<h1 class="it-name">' + 막(p.이름) + '</h1>' +

      (색 ? '<div class="it-row"><span class="it-label">색상 <em class="it-color-name"></em></span>' +
            '<div class="it-colors">' + 색 + '</div></div>'
          : (p.색상 ? '<div class="it-row"><span class="it-label">색상</span>' +
                     '<p class="it-color-text">' + 막(p.색상) + '</p></div>' : '')) +

      (기능 ? '<div class="it-fn">' + 기능 + '</div>' : '') +

      /* 2026-09-11 제휴카드 가림 — 스위치는 js/dh-card-benefit.js 맨 위에 있습니다.
         가려 둘 때는 이 단추를 아예 그리지 않습니다. 안내 창도 열 길이 없어집니다. */
      ((카 && !window.카드가림)
          ? '<button type="button" class="it-card-open" id="카드열기">' +
            '<span class="it-label">제휴카드</span>' +
            '<span class="it-card-sum">' + 막(카.기준) + ' 기준 최대 ' +
            셈부품.돈(카.깎을돈) + '원 할인</span>' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' +
            '</button>' : '') +

      '<div class="it-calc">' +
        고르개('약정', p.열 || [], 첫.약정, false) +
        고르개('관리 방식', p.관리 || [], 첫.관리, (p.관리 || []).length === 2, 자료 && 자료.관리제목) +
        (타사있나 ? 고르개('지금 쓰는 정수기', ['없어요', '있어요'], '없어요', true) : '') +
      '</div>' +
      '<div class="it-after" id="설명"></div>' +

      /* 제품 규격 — 2026-12-14 사장님 「타사이트들처럼 상세이미지보다 위로」 → 상세 그림 앞에 둡니다
         (전엔 공홈처럼 상세 다음). 「제조사가 밝힌 값…」 안내 줄은 같은 날 사장님 지시로 뺌.
         그림이 아니라 글자로 넣었습니다. 폰에서 읽기 쉽고 검색에도 잡힙니다. */
      ((p.제원 && p.제원.length)
        ? '<div class="it-spec"><h2>제품 규격</h2><table><tbody>' +
          p.제원.map(function (r) {
            /* 12/23 사장님 「아카이브 개념에 맞게 통일」 — 칸 이름·값을 화면에 보일 때만 표준층 기준으로(자료 원문은 그대로).
               대응표 js/dh-spec-std.js 는 AI상담\사양모으기\사이트표기.mjs 가 만듦(설치형태·설치 타입·형태·제품 유형 → 「설치 형태」,
               데스크탑·카운터탑 → 데스크형, 언더싱크·언더싱크형 → 언더싱크(빌트인)). 대응표가 없으면 원문 그대로 보임 */
            var 표준 = window.제원표준 || { 이름: {}, 값: {} };
            var 칸 = 표준.이름[r[0]] || r[0];
            var 값 = (표준.값[칸] || {})[r[1]] || r[1];
            return '<tr><th scope="row">' + 막(칸) + '</th><td>' +
                   막(값).replace(/ \/ /g, '<br>') + '</td></tr>';
          }).join('') +
          '</tbody></table></div>'
        : '') +

      ((p.상세 && p.상세.length)
        ? '<div class="it-detail"><h2>제품 상세</h2>' +
          p.상세.map(function (c, i) {
            var 번호 = (c[0] < 10 ? '0' : '') + c[0];
            return '<img src="' + 'https://danghh-detail.pages.dev/detail/' + 막(p.사진) + '-' + 번호 + '.webp"' +
                   ' width="' + c[1] + '" height="' + c[2] + '"' +
                   ' loading="' + (i < 1 ? 'eager' : 'lazy') + '"' +
                   ' alt="' + 막(p.이름 + ' 상세 안내 ' + (i + 1)) + '">';
          }).join('') + '</div>'
        : '');

    var 이름칸 = 몸.querySelector('.it-color-name');
    var 첫색 = 몸.querySelector('.it-color[aria-pressed="true"]');
    if (이름칸 && 첫색) 이름칸.textContent = 첫색.getAttribute('data-이름');

    if (window.비교함) window.비교함.다시그리기();
    if (window.아래띠) {
      document.body.classList.add('bar3-on');
      window.아래띠.만들기({ 갈래: '상세', 누르면: 견적받기 });
    }
    var 메뉴상담 = document.querySelector('#mobileMenu a[onclick*="렌탈신청창열기"]');
    if (메뉴상담) 메뉴상담.onclick = function () { window.closeMobileMenu(); 견적받기(); };
    다시셈();
    달기();
  }

  function 고르개(이름, 목, 고름, 두칸, 보임) {
    if (!목.length) return '';
    /* 보임 = 화면에 쓰는 이름(2026-12-04 삼성 「렌탈사·관리」). 이름은 고름()이 찾는 열쇠라 그대로 둡니다. */
    return '<div class="it-row"><span class="it-label">' + 막(보임 || 이름) + (이름 === '약정' ? ' <em class="it-term"></em>' : '') + '</span>' +
      '<div class="it-opts' + (두칸 ? ' two' : '') +
        (목.some(function (v) { return / · /.test(String(v)); }) ? ' wide' : '') +   /* 12/4 렌탈사·관리를 글로 적은 선택지(삼성)만 넓은 칸 */
        '" data-고르개="' + 막(이름) + '">' +
      목.map(function (v) {
        return '<button type="button" class="it-opt" aria-pressed="' + (v === 고름) +
               '" data-값="' + 막(v) + '">' + 막(셈부품.짧게(v)) + '</button>';
      }).join('') + '</div></div>';
  }

  /* ── 값 다시 셈하기 ────────────────────────────────── */
  function 고름(이름) {
    var 칸 = document.querySelector('[data-고르개="' + 이름 + '"]');
    if (!칸) return null;
    var b = 칸.querySelector('[aria-pressed="true"]');
    return b ? (b.getAttribute('data-값') || b.textContent.trim()) : null;
  }

  /* ★ 2026-09-29 — 지금 고른 색. 색마다 요금이 다른 제품이 있어 셈에 함께 넘깁니다. */
  function 고른색() {
    var b = document.querySelector('.it-color[aria-pressed="true"]');
    return b ? b.getAttribute('data-이름') : ((p.색 || [])[처음색번호()] || [])[0];
  }

  /* ★ 2026-10-06 — 색마다 사진
     자료의 색사진 = {'색 이름': 'color/coway-1-1'} (img/ 아래 길, .jpg 는 뺌). 짝이 없는 색은 대표 사진(img/<사진>.jpg).
     처음 골라 둘 색은 맨 앞 색입니다. 단 맨 앞 색에 사진이 없으면 사진이 있는 색 가운데 맨 앞 —
     목록의 대표 사진(img/<사진>.jpg)도 그 색 사진으로 만들어 두어 목록과 상세가 같은 색으로 보입니다. */
  function 색사진주소(색이름) {
    var 길 = (p.색사진 && 색이름 && p.색사진[색이름]) || p.사진;
    return 밑동 + 'img/' + 길 + '.jpg';
  }
  function 사진글(색이름) { return p.이름 + (색이름 ? ' ' + 색이름 : ''); }
  function 처음색번호() {
    var 목 = p.색 || [];
    /* ★ 2026-10-07 — 자료에 처음색(공홈이 제품 화면을 처음 열 때 골라 두는 색)이 있으면 그 색.
       코웨이 일부는 색 단추 맨 앞과 처음 골라진 색이 다릅니다(아이콘 정수기 3 : 맨 앞 플래티넘 실버, 처음 크림 베이지). */
    if (p.처음색) {
      for (var j = 0; j < 목.length; j++) if (목[j][0] === p.처음색) return j;
    }
    /* 2026-11-03 — 처음색이 따로 없으면 **웃돈이 없는 색**부터 고릅니다.
       목록은 색 없이 기본 요금으로 셈하므로, 웃돈 붙은 색(청호 세니타 RO 「티탄」 +1,000원)으로 열면
       목록 값과 상세 값이 달라 보였습니다. 웃돈 없는 색이 없으면 예전 규칙 그대로입니다. */
    var 웃돈 = function (이름) { return !!(p.색요금 && p.색요금[이름]); };
    var i;
    for (i = 0; i < 목.length; i++) {
      if (!웃돈(목[i][0]) && (!p.색사진 || p.색사진[목[i][0]])) return i;
    }
    if (!p.색사진) return 0;
    for (i = 0; i < 목.length; i++) if (p.색사진[목[i][0]]) return i;
    return 0;
  }

  /* 색을 누르면 큰 사진을 그 색으로 — 새 사진을 다 받은 뒤 바꿔 끼워 빈칸이 생기지 않게 합니다.
     여러 색을 빨리 누르면 마지막에 누른 색만 남깁니다. 사진을 못 받으면 지금 사진을 그대로 둡니다. */
  var 사진차례 = 0;
  function 사진바꾸기(색이름) {
    var 그림 = document.querySelector('.it-photo img');
    if (!그림) return;
    var 새 = 색사진주소(색이름), 차례 = ++사진차례, 미리 = new Image();
    미리.onload = function () {
      if (차례 !== 사진차례) return;
      그림.src = 새;
      그림.alt = 사진글(색이름);
    };
    미리.src = 새;
  }
  /* 손님이 색 줄에 손(마우스·손가락)을 올리면 그 제품의 색 사진을 미리 받아 둡니다 — 누르는 즉시 바뀌게. */
  var 미리받음 = false;
  function 색사진미리받기() {
    if (미리받음 || !p || !p.색사진) return;
    미리받음 = true;
    (p.색 || []).forEach(function (c) { (new Image()).src = 색사진주소(c[0]); });
  }

  /* 고른 색이 첫 색보다 얼마나 비싼지 — 색 이름 옆에 적어 줍니다 */
  function 색값차이(약, 관, 타) {
    if (!p.색요금) return 0;
    /* ★ 2026-10-07 — 견줄 기준은 「색요금이 따로 없는 색(본래 요금)」입니다. 색 순서를 공홈대로 바꾸면
       비싼 색이 맨 앞에 올 수 있어(청호 세니타 RO 티탄) 「맨 앞 색」을 기준으로 두면 +1,000원이 사라집니다. */
    var 첫 = ((p.색 || []).filter(function (c) { return !p.색요금[c[0]]; })[0] || (p.색 || [])[0] || [])[0];
    var 지금 = 고른색();
    if (!지금 || 지금 === 첫) return 0;
    var a = 셈부품.셈(p, 약, 관, 타, 첫);
    var b = 셈부품.셈(p, 약, 관, 타, 지금);
    return (a && b) ? (b.값 - a.값) : 0;
  }

  /* ★ 2026-10-24 — 브랜드가 팔지 않는 약정·관리 짝 (사장님 지시)
     약정 줄과 관리 줄을 따로 그려서, 정책에 없는 짝(웰스 6년+방문, 청호 3년+방문 6개월 등)도 골라졌고
     그때 아래 띠에는 정상가·프로모션가가 「—원」으로만 보였습니다(2026-10-23 클릭 전수검사).
     ① 짝이 없는 단추는 흐리게 그립니다.
     ② 그래도 누르면 누른 쪽은 그대로 두고, 다른 줄을 짝이 있는 첫 값으로 옮깁니다 — 막다른 길이 없습니다.
     ⚠ 짝이 있는지는 요금 셈(셈부품.셈)에 그대로 물어봅니다. 기준을 두 군데 두지 않으려고. */
  function 되나(약, 관) {
    return !!셈부품.셈(p, 약, 관, 고름('지금 쓰는 정수기') === '있어요', 고른색());
  }
  function 짝맞추기(누른칸) {
    var 약칸 = document.querySelector('[data-고르개="약정"]');
    var 관칸 = document.querySelector('[data-고르개="관리 방식"]');
    if (!약칸 || !관칸) return;
    var 약 = 고름('약정'), 관 = 고름('관리 방식');
    if (되나(약, 관)) return;
    var 옮길칸 = (누른칸 === 약칸) ? 관칸 : 약칸;
    var 짝 = [].filter.call(옮길칸.querySelectorAll('.it-opt'), function (b) {
      var v = b.getAttribute('data-값');
      return 옮길칸 === 관칸 ? 되나(약, v) : 되나(v, 관);
    })[0];
    if (!짝) return;
    [].forEach.call(옮길칸.children, function (x) {
      x.setAttribute('aria-pressed', x === 짝 ? 'true' : 'false');
    });
  }
  function 흐림표시() {
    var 약 = 고름('약정'), 관 = 고름('관리 방식');
    if (!약 || !관) return;
    [['약정', function (v) { return 되나(v, 관); }],
     ['관리 방식', function (v) { return 되나(약, v); }]].forEach(function (줄) {
      var 칸 = document.querySelector('[data-고르개="' + 줄[0] + '"]');
      if (!칸) return;
      [].forEach.call(칸.querySelectorAll('.it-opt'), function (b) {
        var 없음 = !줄[1](b.getAttribute('data-값'));
        b.classList.toggle('짝없음', 없음);
        if (없음) b.title = '지금 고른 ' + (줄[0] === '약정' ? '관리 방식' : '약정') + '과는 함께 고를 수 없습니다';
        else b.removeAttribute('title');
      });
    });
  }

  function 관리목록(p) {
    if (p.관리 && p.관리.length) return p.관리;
    var 목 = [];
    Object.keys(p.요금 || {}).forEach(function (k) { var 관 = k.split('|')[1]; if (목.indexOf(관) < 0) 목.push(관); });
    return 목;
  }
  function 짧은표시(p, 약, 관) {
    var 년 = /^(\d+)년/.exec(약 || ''), 번 = 관리목록(p).indexOf(관);
    return 년 && 번 >= 0 ? '#p=' + 년[1] + '.' + 번 : '';
  }
  window.짧은선택표시 = 짧은표시;

  /* ★ 2026-12-01 사장님 「사람이 보는 글 문구를 더 깔끔하게 정렬·정리」
     계산기가 한 줄로 이어 준 글(「1~3회차 월 5,500원 → 4~6회차 반값 15,450원 · 그 밖 기간은 30,900원」)을
     ① 회차별 한 줄씩(왼쪽 기간 · 오른쪽 금액) ② 알릴 말(타사보상 증빙 등)은 아래 작은 글 ③ 순신규 혜택은 따로 한 줄로 나눠 보여 줍니다.
     계산기 글(결.말)은 그대로 두므로 AI 상담 자료는 바뀌지 않습니다. */
  function 안내정리(결) {
    var 부분 = 결.말 ? 결.말.split(' · ') : [], 일정 = [], 메모 = [];
    부분.forEach(function (t, i) {
      var 평 = t.replace(/<[^>]+>/g, '');
      if (i === 0 && /회차|처음|이후/.test(평)) {
        t.split(/ → |입니다\. /).forEach(function (s) { 일정.push(s.replace(/입니다\.?$/, '')); });
      } else if (/^그 밖 기간은|^<b>\d+회차부터/.test(t)) 일정.push(t);
      else 메모.push(t);
    });
    function 줄(s) {
      var 평 = s.replace(/<[^>]+>/g, '').trim();
      var m = /^(처음 \d+개월|\d+(~\d+)?회차부터|\d+(~\d+)?회차|이후|그 밖 기간은)\s*(.*)$/.exec(평);
      if (!m) return '<li><span class="it-sch-v">' + s + '</span></li>';
      var 값글 = m[4].replace(/^요금$/, 셈부품.돈(결.값) + '원').replace(/^반값 /, '반값 ');
      return '<li><span class="it-sch-k">' + m[1].replace('그 밖 기간은', '그 밖 기간') + '</span>' +
             '<span class="it-sch-v">' + 값글.replace(/([\d,]+원)/g, '<b>$1</b>') + '</span></li>';
    }
    var 글 = '';
    if (일정.length) 글 += '<ul class="it-sch">' + 일정.map(줄).join('') + '</ul>';
    if (결.더말) 글 += '<p class="it-plus"><em>순신규</em>' + 결.더말 + '</p>';
    if (메모.length) 글 += '<p class="it-note">' + 메모.join('<br>') + '</p>';
    return 글;
  }

  function 다시셈() {
    흐림표시();
    var 약 = 고름('약정'), 관 = 고름('관리 방식');
    /* ★ 2026-12-01 지금 고른 약정·관리를 짧은 주소로 적어 둡니다 — 주소를 복사해 손님께 보내면 같은 조합으로 열림 */
    try {
      var 짧주 = 짧은표시(p, 약, 관);
      if (짧주 && history.replaceState && location.hash !== 짧주) history.replaceState(null, '', location.pathname + location.search + 짧주);
    } catch (e) {}
    var 타 = 고름('지금 쓰는 정수기') === '있어요';
    var 결 = 셈부품.셈(p, 약, 관, 타, 고른색());
    /* 색 이름 옆에 「+1,000원」을 붙여 줍니다 (감추지 않습니다) */
    var 이름칸 = document.querySelector('.it-color-name');
    if (이름칸) {
      var 차 = 색값차이(약, 관, 타);
      이름칸.textContent = (고른색() || '') + (차 > 0 ? ' (+' + 셈부품.돈(차) + '원)' : '');
    }
    var 설 = document.getElementById('설명');
    if (!결) {
      if (설) 설.innerHTML = '이 조합은 없습니다. 다른 약정이나 관리 방식을 골라 주세요.';
      if (window.아래띠) window.아래띠.값바꾸기({});
      return;
    }
    if (설) 설.innerHTML = 안내정리(결);;
    var 소유칸 = document.querySelector('.it-term');
    /* 사장님 11/16 「개월수 말고 년으로」 — 12로 나눠떨어지면 「5년」, 아니면 개월 그대로 */
    var 소유개월 = 결.소유권 ? parseInt(결.소유권, 10) : 0;
    if (소유칸) 소유칸.textContent = 소유개월 ? '· 소유권 이전 ' + (소유개월 % 12 === 0 ? 소유개월 / 12 + '년' : 소유개월 + '개월') : '';
    if (window.아래띠) {
      /* ★ 2026-09-28 — 정상가는 「취소선 그을 값」을 씁니다.
         타사보상에 「몇 개월 얼마 더」가 붙는 칸에서는 이것이 **타사보상가**입니다.
         그 밖에는 예전과 같이 기본요금이고, 할인이 아예 없으면 기본요금으로 되돌립니다. */
      window.아래띠.값바꾸기({
        정상: (결.취소 != null ? 결.취소 : 결.기본),
        프로모션: 결.값, 카드: 결.카드, 딱지: 결.딱글, 딱지들: 결.딱글들
      });
    }
  }

  /* ★ 2026-12-18 카톡 상담번호에 실을 「정수기 상세에서 고른 내용」(js/dh-track.js dhKakaoPick 이 카톡 누를 때 부름) —
     지금 화면의 제품과 고른 약정·관리·색·타사보상, 그 조합의 월 요금. 견적받기()와 같은 셈 */
  /* 12/18 검수 — 화면은 처음부터 약정·관리·색이 하나씩 눌린 채 열리므로, 손님이 직접 단추를 누른 뒤에만 「고른 것」으로 봄
     (구경만 하다 카톡을 누르면 번호 없음 — 사장님 원칙) */
  var 직접고름 = false;
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-고르개] button, .it-opt, .it-color')) 직접고름 = true;
  }, true);
  window.DH_KK_PICKS = window.DH_KK_PICKS || {};
  window.DH_KK_PICKS.detail = function () {
    try {
      if (!p || !직접고름) return '';
      var 약 = 고름('약정'), 관 = 고름('관리 방식'), 타 = 고름('지금 쓰는 정수기') === '있어요', 색 = 고른색();
      var 결 = (약 && 관) ? 셈부품.셈(p, 약, 관, 타, 색) : null;
      return '[정수기 상세] ' + [p.브랜드 + ' ' + p.이름 + ' (' + p.모델 + ')', 약 && 약.replace(' 약정', ''), 관 && 셈부품.짧게(관),
        (p.색 || []).length > 1 && 색, 결 && 결.타사됨 && '타사보상', 결 && 결.값 != null && '월 ' + 셈부품.돈(결.값) + '원'].filter(Boolean).join(' · ');
    } catch (e) { return ''; }
  };

  /* ── 견적 받기 — 신청창을 열고 「선택한 상품」 칸에 이 제품을 담습니다 ──

     ⛔ 2026-09-10 바뀜 : 예전에는 제품 이름을 **요청사항 칸에 대신 적어** 두었습니다.
       손님이 하고 싶은 말을 적을 자리를 우리가 먼저 차지한 셈이었고,
       칸이 이미 펼쳐졌는데 「+ 요청사항 남기기」 단추가 그대로 남아 있었습니다.
       이제 고른 제품은 위에 접힌 칸으로 따로 보여 주고(js/dh-pick.js),
       요청사항은 손님 몫으로 비워 둡니다. 시트에는 보낼 때 한 칸에 함께 적힙니다. */
  function 견적받기() {
    if (typeof window.렌탈신청창열기 !== 'function') return;
    if (typeof window.고른제품담기 === 'function') {
      var 약 = 고름('약정'), 관 = 고름('관리 방식');
      var 결 = (약 && 관)
        ? 셈부품.셈(p, 약, 관, 고름('지금 쓰는 정수기') === '있어요', 고른색()) : null;
      window.고른제품담기([{
        사진: p.사진, 브랜드: p.브랜드, 이름: p.이름, 모델: p.모델,
        /* ★ 2026-11-26 사장님 「타사보상 골랐는데 기록에 안 찍혀」 — 타사보상가로 셈했으면 조건에 붙입니다.
           (「있어요」를 골라도 그 약정에 타사보상가가 없거나 신규가 더 싸면 셈부품이 신규로 셉니다 — 그땐 안 붙임) */
        조건: [약 && 약.replace(' 약정', ''), 관 && 셈부품.짧게(관), 고른색(), 결 && 결.타사됨 && '타사보상'].filter(Boolean).join(' · '),
        값: 결 ? { 기본: 결.기본, 프모: 결.값, 카드: 결.카드, 일정: 결.일정, 뒤값: 결.뒤값 } : {}
      }]);
    }
    window.렌탈신청창열기();
  }

  /* ── 제휴카드 창 ───────────────────────────────────── */
  var 만든카드창 = false;
  function 카드창열기() {
    var 카 = (window.제휴카드자료 || {})[p.코드];
    var 창 = document.getElementById('카드창'), 몸 = document.getElementById('카드몸통');
    if (!카 || !창 || !몸) return;
    넣기('카드제목', p.브랜드 + ' 제휴카드');
    넣기('카드모델', 카.기준 + ' 기준 최대 ' + 셈부품.돈(카.깎을돈) + '원 할인');
    if (!만든카드창) {
      /* 카드사 안내를 그림으로 받아 둔 브랜드는 그림을, 글자로 받아 둔 브랜드는
         글자 표를 보여 줍니다. 글자 쪽이 폰에서 읽기 편합니다. */
      /* 2026-10-06 — 브랜드 파일(js/card/)로 바꾸며 표를 글자로 그립니다(카.표) */
      몸.innerHTML = (typeof 카.표 === 'function') ? 카.표()
        : (카.그림 && 카.그림.length)
        ? 카.그림.map(function (c, i) {
            var 번호 = (c[0] < 10 ? '0' : '') + c[0];
            return '<img src="' + 밑동 + 'img/card/card-' + 막(p.코드) + '-' + 번호 + '.webp"' +
                   ' width="' + c[1] + '" height="' + c[2] + '"' +
                   ' loading="' + (i < 1 ? 'eager' : 'lazy') + '"' +
                   ' alt="' + 막(p.브랜드 + ' 제휴카드 안내 ' + (i + 1)) + '">';
          }).join('')
        : 카드글표(카);
      만든카드창 = true;
    }
    몸.scrollTop = 0;
    창.classList.add('open');
    document.body.classList.add('pop-open');
    var 닫 = document.getElementById('카드닫기');
    if (닫) 닫.focus();
  }
  function 카드글표(카) {
    if (!카.줄 || !카.줄.length) return '';
    return '<div class="card-text">' +
      (카.카드 ? '<p class="card-name">' + 막(카.카드) + '</p>' : '') +
      '<table><thead><tr>' +
        (카.줄머리 || ['구분', '할인']).map(function (h) {
          return '<th scope="col">' + 막(h) + '</th>';
        }).join('') +
      '</tr></thead><tbody>' +
        카.줄.map(function (r) {
          return '<tr><th scope="row">' + 막(r[0]) + '</th><td>' + 막(r[1]) + '</td></tr>';
        }).join('') +
      '</tbody></table>' +
      (카.꼬리 ? '<p class="card-tail">' + 막(카.꼬리) + '</p>' : '') +
      '</div>';
  }

  function 카드창닫기() {
    var 창 = document.getElementById('카드창');
    if (창) 창.classList.remove('open');
    document.body.classList.remove('pop-open');
  }

  /* ── 눌림 받기 ─────────────────────────────────────── */
  function 달기() {
    document.addEventListener('click', function (e) {
      var 색 = e.target.closest('.it-color');
      if (색) {
        var 색칸 = 색.parentElement;
        [].forEach.call(색칸.children, function (x) {
          x.setAttribute('aria-pressed', x === 색 ? 'true' : 'false');
        });
        /* ★ 2026-09-29 — 색마다 요금이 다른 제품이 있어, 색을 바꾸면 요금도 다시 셉니다.
           (예전에는 색 이름만 바꿔서 비싼 색을 골라도 싼 값이 그대로 보였습니다) */
        /* ★ 2026-10-06 — 큰 사진도 그 색으로 바꿉니다(예전에는 사진이 한 장 그대로였습니다) */
        사진바꾸기(색.getAttribute('data-이름'));
        /* 12/4 삼성 — 바꾼 색을 안 파는 렌탈사를 고르고 있었으면 같은 약정에서 파는 첫 선택지로 옮깁니다 */
        짝맞추기(document.querySelector('[data-고르개="약정"]'));
        다시셈();
        return;
      }
      var 옵 = e.target.closest('.it-opt');
      if (옵) {
        var 옵칸 = 옵.parentElement;
        [].forEach.call(옵칸.children, function (x) {
          x.setAttribute('aria-pressed', x === 옵 ? 'true' : 'false');
        });
        짝맞추기(옵칸);
        /* 12/4 삼성 — 그래도 짝이 없으면(그 렌탈사가 지금 색을 안 팖) 색을 그 렌탈사가 파는 첫 색으로 바꿉니다 */
        var 관지금 = 고름('관리 방식'), 허용 = p.색제한 && p.색제한[관지금];
        if (허용 && 허용.indexOf(고른색()) < 0) {
          var 새색 = document.querySelector('.it-color[data-이름="' + 허용[0].replace(/"/g, '') + '"]');
          if (새색) {
            [].forEach.call(새색.parentElement.children, function (x) { x.setAttribute('aria-pressed', x === 새색 ? 'true' : 'false'); });
            사진바꾸기(허용[0]);
            짝맞추기(옵칸);
          }
        }
        다시셈();
        return;
      }
      if (e.target.closest('#카드열기')) { 카드창열기(); return; }
      if (e.target.closest('#카드닫기')) { 카드창닫기(); return; }
      var 카창 = document.getElementById('카드창');
      if (카창 && e.target === 카창) { 카드창닫기(); return; }
    });
    function 색줄이면미리(e) {
      if (e.target && e.target.closest && e.target.closest('.it-colors')) 색사진미리받기();
    }
    document.addEventListener('pointerover', 색줄이면미리, { passive: true });
    document.addEventListener('focusin', 색줄이면미리);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var 창 = document.getElementById('카드창');
      if (창 && 창.classList.contains('open')) 카드창닫기();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 그리기);
  else 그리기();
})();
