/* ══════════════════════════════════════════════════════════════════════
   폰 화면 — 햄버거 대신 머리띠 아래 메뉴 줄 (2026-09-18 라이브, 사장님 지시)
   ──────────────────────────────────────────────────────────────────────
   · 폭 768 이하에서만 켭니다. 컴퓨터 화면은 원래 머리띠 메뉴가 그대로 보입니다.
   · 줄의 항목은 **그 화면의 햄버거 메뉴를 그대로 옮겨** 만듭니다.
     그래서 화면마다 주소가 달라도(첫 화면·렌탈·코웨이 렌탈·요금표·정수기) 원래 가던 곳으로 갑니다.
     코웨이 문 기억(js/dh-inflow.js)이 메뉴 주소를 바꾸면 이 줄도 같이 바뀝니다(모든 링크를 고치므로).
   · 「무료상담」은 넣지 않습니다 — 아래 띠에 늘 있습니다.
   · 차례는 상품(인터넷·정수기)을 앞으로 뺍니다.
   · 줄은 화면 끝까지 뻗어 끝 항목이 잘려 보이게 합니다(거름 알약 줄과 같은 방식, 흐림·화살표 없음).
   · 머리띠 바로 아래에 늘 떠 있습니다. 붙는 줄(요금표 탭·정수기 기능 줄)은 이 줄 아래(머리띠+44)로 내려 붙습니다.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var 차례 = ['인터넷가입', '유심요금제', '정수기렌탈', '가전렌탈', '혜택안내', '설치후기', '정보글', '사은품지급명단', '자주묻는질문'];

  function 글(a) { return (a.textContent || '').replace(/\s+/g, '').trim(); }

  /* ══ 메뉴 목록 한 곳 (2026-12-22 사장님 「메뉴가 화면마다 박혀 있어 1만 1천 장을 고쳐야 하면 개선부터」) ══
     메뉴는 화면마다 글로 박혀 있습니다(컴퓨터 nav + 폰 #mobileMenu). 새 메뉴를 더할 때 1만 장을 고치지 않도록,
     여기 「더할메뉴」에 한 줄만 적으면 모든 화면이 읽을 때 그 자리에 끼워 넣습니다(이 부품은 거의 모든 화면이 부릅니다).
     - 뒤: 이 글자 메뉴 바로 뒤에 넣습니다. 그 화면 메뉴 하나를 복제해 쓰므로 모양·누름 동작(메뉴 닫기)이 그대로입니다.
     - 주소는 / 로 시작(화면 깊이와 상관없이 같은 곳으로 갑니다).
     - 이미 같은 글자 메뉴가 있으면 넣지 않습니다(화면에 직접 적어 둔 경우).
     ⚠ 판 번호(?v=)는 안 올려도 됩니다 — 이 사이트는 파일을 10분만 기억(max-age=600)하므로 10분 안에 모두 새 것을 받습니다. */
  var 더할메뉴 = [
    { 글: '유심요금제', 주소: '/usim.html', 뒤: '인터넷가입', 이화면: /\/usim(-plan)?\.html$/ }
  ];
  function 메뉴채우기() {
    [].forEach.call(document.querySelectorAll('header nav, #mobileMenu'), function (상자) {
      더할메뉴.forEach(function (m) {
        var 모두 = [].slice.call(상자.querySelectorAll('a'));
        if (모두.some(function (a) { return 글(a) === m.글; })) return;
        var 앞 = 모두.filter(function (a) { return 글(a) === m.뒤; })[0];
        if (!앞) return;
        var 새 = 앞.cloneNode(false);
        새.textContent = m.글;
        새.setAttribute('href', m.주소);
        새.removeAttribute('aria-current');
        새.classList.remove('on', 'active');
        새.removeAttribute('data-coway-door');
        새.style.display = '';
        if (m.이화면.test(location.pathname)) {
          새.classList.add('on'); 새.setAttribute('aria-current', 'page');
          if (앞.classList.contains('on')) 앞.classList.remove('on');
        }
        앞.parentNode.insertBefore(새, 앞.nextSibling);
        /* 줄바꿈·띄어쓰기 글자도 앞 메뉴와 똑같이 둡니다(메뉴 사이 간격이 글자 간격으로 정해지는 화면이 있음) */
        if (앞.previousSibling && 앞.previousSibling.nodeType === 3) 앞.parentNode.insertBefore(document.createTextNode(앞.previousSibling.nodeValue), 새);
      });
    });
  }

  function 만들기() {
    메뉴채우기();
    if (document.getElementById('상단메뉴줄')) return;
    var 메뉴 = document.querySelector('#mobileMenu');
    var 머리 = document.querySelector('header');
    if (!메뉴 || !머리) return;
    var 링크들 = [].slice.call(메뉴.querySelectorAll('a')).filter(function (a) {
      var g = 글(a);
      return g && g.indexOf('무료상담') < 0;
    });
    링크들.sort(function (a, b) {
      var ia = 차례.indexOf(글(a)), ib = 차례.indexOf(글(b));
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    /* nav 요소로 만들면 각 화면 css 의 「폰에서는 nav 를 감춤」 규칙에 걸립니다 — div + 역할 표시로 만듭니다 */
    var 줄 = document.createElement('div');
    줄.id = '상단메뉴줄';
    줄.setAttribute('role', 'navigation');
    줄.setAttribute('aria-label', '주요 메뉴');
    var 안 = document.createElement('div');
    안.className = 'tn-row';
    var 지금 = location.pathname.replace(/index\.html$/, '');
    링크들.forEach(function (a) {
      var b = document.createElement('a');
      b.href = a.getAttribute('href');
      b.textContent = a.textContent.replace(/\s*→\s*$/, '').trim();
      /* 같은 화면 안의 칸으로 가는 링크(#…)는 원래 메뉴의 누름 동작(메뉴 닫기 등)이 필요 없습니다 */
      var 갈곳 = b.pathname.replace(/index\.html$/, '');
      if (!b.hash && 갈곳 === 지금) b.setAttribute('aria-current', 'page');
      안.appendChild(b);
    });
    줄.appendChild(안);
    document.body.appendChild(줄);
    document.documentElement.classList.add('tn-on');
    /* 2026-09-18 — 줄을 스크롤에 따라 감추지 않습니다.
       감추면 머리띠 아래 44px 이 비어, 그 사이로 본문이 지나가는 것이 보였습니다(사장님 지적).
       늘 떠 있게 두고, 아래에 붙는 줄들(요금표 탭·정수기 기능 줄)은 이 줄 아래로 내려 붙입니다. */
  }

  /* 2026-09-29 — 이 줄의 모양은 css/dh-frame.css 로 옮겼습니다.
     (전에는 여기서 <style> 을 만들어 머리에 붙였습니다) */

  /* 2026-11-03 — 줄 자리(44px)는 **처음 그리기 전에** 비워 둡니다.
     전에는 줄을 만든 뒤(문서를 다 읽은 뒤)에야 tn-on 을 붙여, 이미 그려진 본문이 44px 덜컥 내려갔습니다
     (정수기 목록 화면 흔들림 점수 0.41 = 구글 기준 「나쁨」). 이 부품은 머리(head)에서 읽히므로 여기서 붙이면 첫 그림부터 자리가 맞습니다.
     이 부품을 부르는 화면 474장은 모두 #mobileMenu 가 있어 줄이 반드시 만들어집니다(빈 자리만 남는 일 없음).
     ⚠ 폭을 재지 않고 늘 붙입니다 — 41장은 이 부품이 화면폭 설정(viewport) 줄보다 먼저 읽혀, 이 순간 폭을 재면
       980 으로 나와 폰인데도 안 붙었습니다. 넓은 화면에서는 css 가 폭 768 이하에서만 tn-on 을 쓰므로 아무 일 없습니다
       (원래도 만들기() 가 폭과 상관없이 붙였습니다). */
  document.documentElement.classList.add('tn-on');

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 만들기);
  else 만들기();
  /* 코웨이 문 기억이 load 때 한 번 더 고치므로, 감춤 표시만 다시 맞춥니다 */
  /* 코웨이 문 기억은 컴퓨터 메뉴(nav)의 항목에만 감춤 표시를 남기는 화면이 있습니다.
     어느 메뉴에서든 감춰진 글자는 이 줄에서도 감춥니다. */
  function 감춤맞추기() {
    var 줄 = document.getElementById('상단메뉴줄');
    if (!줄) return;
    var 감춘 = [].slice.call(document.querySelectorAll('nav a, #mobileMenu a')).filter(function (a) {
      return a.style.display === 'none' || a.getAttribute('data-coway-door') === 'hide';
    }).map(글);
    [].forEach.call(줄.querySelectorAll('a'), function (b) { b.hidden = 감춘.indexOf(글(b)) >= 0; });
  }
  window.addEventListener('load', 감춤맞추기);
  document.addEventListener('DOMContentLoaded', function () { setTimeout(감춤맞추기, 0); });
})();
