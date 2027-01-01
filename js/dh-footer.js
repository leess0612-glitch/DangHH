/* ══════════════════════════════════════════════════════════════════════
   발바닥(푸터) 공용 부품 · dh-footer.js   (2026-09-18 사장님 지시)
   ──────────────────────────────────────────────────────────────────────
   ⛔ 왜 만들었나
     발바닥 글이 화면 417장에 그대로 박혀 있어서, 한 줄을 고치려면 417장을 고쳐야 했습니다.
     게다가 화면마다 문장이 달랐습니다(첫 화면 쪽 / 렌탈·정수기 쪽).
     이제 **이 파일 한 곳만 고치면 모든 화면의 발바닥이 바뀝니다.**

   ★ 화면 html 에는 빈 자리만 둡니다 —  <footer data-dh-footer></footer>
     이 부품이 그 안을 채웁니다. 자리가 없으면 본문 끝에 새로 답니다.

   ★ 아래 고정 띠(신청 막대·비교함 띠)와 겹치지 않게, 띠 높이만큼 발바닥 아래 여백을 줍니다.
     띠는 화면마다 높이가 다르고 나중에 나타나기도 해서, 값을 재서 맞춥니다.

   ⚠ 정수기 화면은 js/dh-nocash.js 가 「사은품」을 「혜택」으로 바꿉니다.
     발바닥의 「코웨이는 사은품 등 별도 혜택으로 제공됩니다.」는 그 파일의 「그대로 둘 말」에
     넣어 두었습니다(2026-09-18 사장님 지시 — 첫 화면에 보이는 그대로).
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 여기만 고치면 모든 화면이 바뀝니다 ───────────────────────── */
  var 회사 = {
    이름: '유진텔레콤',
    대표: '조성현',
    등록번호: '291-40-00301',
    주소: '경상남도 함안군 산인면 송산로 122, 2층 201호(은혜벌)',
    전화: '1600-4670',
    전자우편: 'leess612@naver.com'   /* 2026-11-03 사장님 — 경쟁사 4곳 모두 바닥글에 전자우편을 적음 */
  };
  var 고지 = [
    /* 2026-11-03 — 「공식 파트너」 표현을 뺐습니다(경쟁사 바닥글도 쓰지 않음, 판매점이라 과장으로 읽힐 수 있음). */
    '당현함은 인터넷 가입 및 정수기·가전렌탈 상담과 가입 신청을 도와 드립니다.',
    /* 2026-11-03 사장님 — 아정당·미소와 같은 문장(업계 표준 문구)으로, 회사 이름만 우리 것 */
    '유진텔레콤은 통신판매중개자이며 통신판매의 당사자가 아닙니다. 상품, 상품정보, 거래에 관한 의무와 책임은 거래당사자에게 있습니다.',
    /* ⛔ 2026-09-21 「지원금」→「혜택」 (사장님 지시). 이 줄은 코웨이 전용 화면(rental-c)에도 나갑니다.
       코웨이 정책상 「지원금」은 금지 낱말인데, 9/18 발바닥을 이 파일로 모을 때부터 3일간
       rental-c 발바닥에 「지원금」이 보였습니다(그 전 rental-c 문장은 「제시된 혜택은…」).
       모든 화면에 같은 문장을 씁니다. 정수기 400장은 원래부터 이 문장으로 보였습니다. */
    '제시된 요금 및 혜택은 약정 조건에 따라 변경될 수 있으며, 정확한 내용은 상담을 통해 안내드립니다.',
    '코웨이는 사은품 등 별도 혜택으로 제공됩니다.',
    '© 2026 당현함. All rights reserved.'
  ];

  /* ⛔ 2026-11-13 사장님 — 렌탈 첫 화면(rental.html)에는 코웨이가 안 보이게.
     코웨이 브랜드지킴이 메일(「현금·지원금 낱말 + 금액」 위반, rental.html 지목) → 이 화면은 현금 안내를 그대로 두고
     코웨이 쪽을 뺍니다. 후기 사진 띠의 코웨이 정수기 사진(rband-39·44·45)도 같은 날 뺐습니다. */
  function 보일고지() {
    var 렌탈문정수기 = false;   /* 렌탈 화면에서 넘어온 손님의 정수기 화면(js/dh-nocash.js 맨 위와 같은 규칙) */
    try { 렌탈문정수기 = sessionStorage.getItem('dh_door') === 'rental' && /\/water\/|\/internet-find(\.html)?$/.test(location.pathname || ''); } catch (e) {}   /* 12/31 맞춤추천 화면(정수기 칸 포함)도 */
    if (!렌탈문정수기 && !/^\/rental(\.html)?$/.test(location.pathname || '')) return 고지;
    return 고지.filter(function (s) { return s.indexOf('코웨이') < 0; });
  }

  function 막(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 여기서 사이트 꼭대기까지 몇 단계인가 — /water/coway-x/ 면 '../../' */
  function 밑동() {
    var 조각 = (location.pathname || '/').replace(/^\/+/, '').split('/');
    var 끝 = 조각[조각.length - 1];
    if (끝 === '' || 끝.indexOf('.') >= 0) 조각.pop();
    return 조각.map(function () { return '../'; }).join('');
  }

  function 약관링크(글, 이름) {
    /* 개인정보처리방침·이용약관은 대부분 화면에서 창으로 뜹니다(js/dh-terms.js).
       그 부품이 없는 화면에서는 해당 화면으로 보냅니다. */
    if (typeof window[이름] === 'function') {
      return '<a href="javascript:void(0)" onclick="' + 이름 + '()">' + 막(글) + '</a>';
    }
    return '<a href="' + 밑동() + (이름 === 'openPrivacy' ? 'privacy.html' : 'terms.html') + '">' + 막(글) + '</a>';
  }

  function 속() {
    return '<div class="footer-inner">' +
      '<div class="footer-top">' +
        '<div class="footer-logo">' +
          '<svg class="footer-mark" width="21" height="14" viewBox="25.6 68 246.4 162.4" aria-hidden="true">' +
          '<use href="#dh-logo" fill="currentColor"/></svg><span>당현함</span>' +
        '</div>' +
        '<div class="footer-links">' +
          /* 2026-11-05 사장님 — 정보 글 모음(guide/)으로 가는 길 */
          '<a href="' + 밑동() + 'guide/">정보글</a>' +
          약관링크('개인정보처리방침', 'openPrivacy') +
          약관링크('서비스이용약관', 'openTerms') +
          '<a href="tel:' + 막(회사.전화) + '">' + 막(회사.전화) + '</a>' +
        '</div>' +
      '</div>' +
      '<div class="footer-info">' +
        '<strong>' + 막(회사.이름) + '</strong> | 대표: ' + 막(회사.대표) +
        ' | 사업자등록번호: ' + 막(회사.등록번호) + '<br>' +
        '주소: ' + 막(회사.주소) + ' | 대표번호: ' + 막(회사.전화) +
        ' | 이메일: <a href="mailto:' + 막(회사.전자우편) + '">' + 막(회사.전자우편) + '</a>' +
      '</div>' +
      '<div class="footer-disclaimer">' + 보일고지().map(막).join('<br>') + '</div>' +
    '</div>';
  }

  /* ── 아래 고정 띠는 발바닥을 만나면 그 위로 올라붙습니다 (2026-09-18 사장님 지시) ──
     신청 막대(.mobile-cta-bar)·정수기 띠(.bar3)는 화면 맨 아래에 떠 있습니다.
     그대로 두면 발바닥을 덮습니다. 빈 여백을 더해 밀어내는 대신,
     **발바닥이 보이기 시작하면 띠를 그만큼 위로 올려** 발바닥 위에 얹습니다.
     그래서 아래쪽에 쓸데없는 흰 여백이 생기지 않습니다. */
  var 띠목록 = ['.mobile-cta-bar', '.bar3'];
  /* 2026-09-22 — 비교함 줄이 옛 이름(.cmp-bar)으로 적혀 있어, 화면 맨 아래에서 띠만 올라가고
     비교함 줄은 발바닥 위에 남아 회사 정보를 가렸습니다(9/11 판부터 이름은 .cmp3-bar).
     비교함 줄은 띠 바로 위에 붙어 다니는 부품이라 여기서 직접 올리지 않고,
     올린 만큼을 --dh-lift 로 알려 줍니다(css/dh-compare3.css 가 그만큼 같이 올라갑니다). */

  function 띠맞추기(발) {
    var 발윗선 = 발.getBoundingClientRect().top;
    var 올림 = Math.max(0, Math.round(window.innerHeight - 발윗선));
    var 올린띠 = false;
    for (var i = 0; i < 띠목록.length; i++) {
      var 들 = document.querySelectorAll(띠목록[i]);
      for (var j = 0; j < 들.length; j++) {
        var e = 들[j], s = window.getComputedStyle(e);
        if (s.position !== 'fixed') continue;
        e.style.bottom = 올림 ? 올림 + 'px' : '';
        올린띠 = true;
      }
    }
    /* 비교함 줄(.cmp3-bar)은 실제로 올린 띠가 있을 때만 그만큼 같이 올라갑니다. 띠가 아직 안 생긴 순간의
       계산값이 남으면 비교함 줄만 화면 위쪽으로 떠오릅니다(2026-09-22 사본 측정에서 잡음) */
    document.documentElement.style.setProperty('--dh-lift', (올린띠 ? 올림 : 0) + 'px');
    /* 본문 마지막 줄이 띠에 가리지 않도록, 발바닥 바로 앞에 띠 높이만큼만 자리를 둡니다.
       (2026-09-18 — 0 으로 두었더니 목록 맨 아래 주석이 띠에 가렸습니다) */
    var 높이 = 0;
    for (var k = 0; k < 띠목록.length; k++) {
      var 것 = document.querySelectorAll(띠목록[k]);
      for (var m = 0; m < 것.length; m++) {
        var s2 = window.getComputedStyle(것[m]);
        if (s2.position !== 'fixed' || s2.display === 'none' || s2.visibility === 'hidden') continue;
        var h2 = 것[m].getBoundingClientRect().height;
        if (h2 > 높이) 높이 = h2;
      }
    }
    /* 비교함 줄이 띠 위에 떠 있으면 그 높이만큼 더 비웁니다 (2026-09-22) */
    var 비교줄 = document.querySelector('.cmp3-bar');
    if (높이 && 비교줄) {
      var s3 = window.getComputedStyle(비교줄);
      if (s3.position === 'fixed' && s3.display !== 'none' && s3.visibility !== 'hidden') 높이 += 비교줄.getBoundingClientRect().height;
    }
    발.style.marginTop = 높이 ? Math.round(높이 + 12) + 'px' : '';
    document.body.style.paddingBottom = '0px';
  }

  function 그리기() {
    var 발 = document.querySelector('footer');
    if (!발) {
      발 = document.createElement('footer');
      document.body.appendChild(발);
    }
    발.innerHTML = 속();
    var 맞추기 = function () { 띠맞추기(발); };
    맞추기();
    window.addEventListener('scroll', 맞추기, { passive: true });
    window.addEventListener('resize', 맞추기);
    /* 띠는 스크롤 도중 새로 나타나기도 하고, 목록이 길어지며 자리가 바뀌기도 합니다 */
    var n = 0;
    var 되풀이 = setInterval(function () {
      맞추기();
      if (++n > 8) clearInterval(되풀이);
    }, 700);
    /* 2026-10-23 — 스크롤 없이 본문 길이만 바뀌어도 다시 맞춥니다 (사장님 발견).
       정수기 목록에서 찾은 결과가 0개 → 발바닥이 보여 띠를 176 올림 → 거름을 풀어 목록이 길어짐.
       이때는 스크롤이 일어나지 않아 띠가 176 올라간 채 화면 가운데 떠 있었고, 손으로 굴려야 내려왔습니다.
       ⚠ 맞추기()가 발바닥 윗여백을 바꿔 본문 길이가 또 바뀌므로, 한 틀에 한 번만 부릅니다(같은 값이면 멈춤). */
    if (window.ResizeObserver) {
      var 예약 = 0;
      new ResizeObserver(function () {
        if (예약) return;
        예약 = requestAnimationFrame(function () { 예약 = 0; 맞추기(); });
      }).observe(document.body);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 그리기);
  else 그리기();

  /* 2026-11-30 — AI 상담 단추를 모든 화면에 (사장님 「모바일 포함 모든 곳에 넣어줘」).
     발바닥 부품은 거의 모든 화면이 부르므로, 여기서 AI 상담 부품(dh-aichat.js)을 같이 불러옵니다.
     화면에 이미 dh-aichat.js 줄이 있으면 그 줄이 그대로 쓰이고(두 번 뜨지 않음), 다른 화면 안에 끼워진 화면(iframe)에서는 띄우지 않습니다.
     AI 상담 판을 올릴 때는 아래 AI판 숫자도 같이 올립니다. */
  var AI판 = '23';
  var 나 = document.currentScript && document.currentScript.src;
  function AI상담붙이기() {
    try {
      /* 화면 끝에 dh-aichat.js 줄이 있는지는 화면을 다 읽은 뒤에야 알 수 있어 이때 봅니다 */
      if (!나 || window.__dhAiChat || window.top !== window || window.DH_NO_AICHAT || document.querySelector('script[src*="dh-aichat.js"]')) return;
      var 상담 = document.createElement('script');
      상담.src = 나.replace(/dh-footer\.js(\?.*)?$/, 'dh-aichat.js?v=' + AI판);
      (document.head || document.documentElement).appendChild(상담);
    } catch (e) { /* AI 상담 단추가 없어도 화면은 그대로 */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', AI상담붙이기); else AI상담붙이기();
})();
