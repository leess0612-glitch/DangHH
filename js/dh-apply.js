/* ===========================================================
   당현함 신청창 + 창 다루기 공용 부품 (2026-09-02 새로 만듦)

   ★ 무엇을 하나 — 두 가지다
     ① 요금표(plans.html)·사은품명단(gift.html)처럼 신청칸이 없던 페이지에서도
        메인과 똑같은 신청창이 '그 자리에서' 뜨게 한다.
        전에는 단추를 누르면 메인 주소(#apply-now)로 페이지를 통째로 갈아탔고,
        그래서 손님 화면이 메인 맨 위로 튀었다.
     ② 그 페이지들의 '창 다루기'를 메인과 똑같이 맞춘다 (2026-09-02 2차)
        - ESC 를 누르면 맨 위 창 하나만 닫힌다 (폰 메뉴·약관창·신청창)
        - 뒤로가기를 누르면 페이지를 떠나지 않고 맨 위 창 하나만 닫힌다
        ⚠ 이게 없을 때: 폰에서 메뉴나 약관을 열어 본 손님이 뒤로가기를 누르면
          요금표가 통째로 사라지고 앞 페이지로 튕겨 나갔다 (2026-09-02 실측).

   ★ 쓰는 법 — 페이지에 이 한 줄만 넣으면 된다 (js/dh-terms.js 와 같은 방식)
       <script src="js/dh-apply.js?v=1"></script>
     그 뒤로 단추에 onclick="신청창열기()" 를 걸면 창이 뜬다.
     폰 메뉴(햄버거)는 onclick="toggleMenu()" 로 걸면 위 규칙을 함께 받는다.
     (창 모양 규칙도 창 상자도 이 파일이 알아서 만들어 붙인다)

   ⚠ 이 파일을 고치면 이 파일을 부르는 모든 화면의 ?v= 숫자를 같이 올려야 한다.
     안 올리면 전에 와 본 손님의 브라우저가 옛 파일을 그대로 쓴다.
     처음 오는 손님만 새 것을 보게 돼서, 같은 화면을 둘이 다르게 보는 상태가 된다.
     (설명 글만 고쳤을 때는 안 올려도 된다 — 화면 동작이 그대로이기 때문이다)
     지금 부르는 곳: 7곳. 찾는 법(DangHH 폴더에서):  grep -l "dh-apply.js" *.html

   ★ 메인·렌탈은 건드리지 않는다
     그 두 페이지는 이 파일을 부르지 않는다. 같은 규칙을 자기 안에 이미 갖고 있다
     (index.html 의 창목록·맨위창닫기 — 2026-08-25부터). 여기 있는 것은 그 규칙을
     요금표·명단으로 옮겨 온 것이다.

   ★ 약관 파일(js/dh-terms.js)은 손대지 않았다
     그 파일은 메인·렌탈도 함께 쓰기 때문이다. 대신 이 파일이 약관창을 '지켜보다가'
     열리고 닫히는 것을 창 관리자에 알려 준다.

   ★ 함께 봐야 하는 것
     - js/dh-inflow.js : 유입경로(광고 갈래) — dhInflow() 로 값을 받아 함께 보낸다
     - 구글 쪽 당현함_신청폼.gs : "같은 번호가 2분 안에 또 오면 무시" 규칙과 한 쌍이다.
       아래 '다시 보내기 3번'과 짝이므로 한쪽만 되돌리면 시트에 중복 줄이 생긴다.
   =========================================================== */
/* 시험 신청 (2026-11-05 사장님 지시) — 이름에 「테스트·시험·test」가 있으면 광고 통계(구글·메타·네이버·SNS 통계)에
   신청으로 세지 않는다. 접수(시트·알림톡)는 그대로 된다. 마케팅 보드도 같은 이름을 뺀다.
   dh-send.js·dh-apply.js 둘 다 갖고 있다(한 화면이 하나만 부를 수 있어서) — 먼저 읽힌 쪽을 쓴다. */
window.dh시험신청 = window.dh시험신청 || function (이름) { return /테스트|시험|test/i.test(String(이름 || '')); };
(function () {
  'use strict';

  /* ===== 통화 희망 시간 부품을 함께 싣는다 (2026-09-21) =====
     js/dh-callhope.js — 이 파일을 부르는 화면이 많아(412쪽) 한 줄씩 넣지 않고 여기서 부른다.
     ⚠ 그 파일을 고치면 아래 ?v= 숫자를 올리고, 그러면 이 파일도 바뀐 것이므로 이 파일을 부르는 화면들의
       dh-apply.js?v= 도 함께 올린다(2026-09-22 바로잡음 — 안 올리면 재방문 손님이 최대 10분 옛 이 파일로 옛 번호를 부른다.
       건강검진 빠른 점검이 「번호 안 올림」으로 잡는다). */
  (function () {
    if (window.dh통화칸넣기 || document.getElementById('dhCallhopeJs')) return;
    var 나 = document.currentScript && document.currentScript.src;
    if (!나) return;
    var s = document.createElement('script');
    s.id = 'dhCallhopeJs';
    s.src = 나.replace(/[^/]*$/, 'dh-callhope.js?v=8');
    s.onload = function () { if (document.getElementById('applyOverlay') && window.dh통화칸넣기) window.dh통화칸넣기(); };
    document.head.appendChild(s);
  })();

  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxmkjm-U5m29WEkjKpAV8RovWAo9JMFJmR6t2BCgQPboPdpLSVwORTJ1_-kRXeCAeS84A/exec';

  var 고른서비스 = { internet: true, rental: false };

  /* ═══════════════════════════════════════════════════════════
     0) 창 관리자 — 지금 떠 있는 창을 기억해 두고 맨 위 것 하나만 닫는다
     index.html 이 2026-08-25부터 쓰고 있는 규칙을 그대로 옮겼다.

     핵심은 '빈 칸 한 개'다. 창을 열 때 뒤로가기 기록에 빈 칸을 하나 넣어 두고,
     뒤로가기가 오면 그 칸이 소모되면서 창만 닫힌다. X 나 ESC 로 닫았을 때는
     우리가 넣은 빈 칸을 스스로 치운다. 그래서 열고 닫기를 아무리 반복해도
     기록이 쌓이지 않고, 손님이 사이트 밖으로 튕겨 나가지도 않는다.
     ═══════════════════════════════════════════════════════════ */
  var 창목록 = [];             // 지금 떠 있는 창들 (나중에 연 것이 뒤)
  var 뒤로가기처리중 = false;   // 뒤로가기가 부른 닫기인지 구분
  var 되돌리기예약 = false;     // 우리가 스스로 부른 되돌리기인지 구분
  var 뺄칸수 = 0;               // 닫혔지만 아직 안 치운 빈 칸
  var 정리타이머 = null;

  function 창열림기록(이름, 닫기함수) {
    창목록.push({ 이름: 이름, 닫기: 닫기함수 });
    /* 방금 닫힌 창이 쓰던 빈 칸이 아직 남아 있으면 그대로 물려받는다.
       (폰 메뉴에서 '무료상담'을 누르면 메뉴가 닫히는 것과 신청창이 열리는 것이
        같은 순간에 일어난다. 이때 칸을 뺐다 넣었다 하면 순서가 꼬인다) */
    if (뺄칸수 > 0) {
      뺄칸수--;
      if (!뺄칸수 && 정리타이머) { clearTimeout(정리타이머); 정리타이머 = null; }
      return;
    }
    try { history.pushState({ dh창: 1 }, '', location.href); } catch (e) {}
  }
  function 창목록에서빼기(이름) {
    for (var i = 창목록.length - 1; i >= 0; i--) {
      if (창목록[i].이름 === 이름) { 창목록.splice(i, 1); return; }
    }
  }
  function 창닫힘기록(이름) {
    var 자리 = -1;
    for (var i = 창목록.length - 1; i >= 0; i--) { if (창목록[i].이름 === 이름) { 자리 = i; break; } }
    if (자리 === -1) return;                 // 뒤로가기가 이미 처리한 창
    창목록.splice(자리, 1);
    if (뒤로가기처리중) return;              // 기록은 이미 스스로 물러났다
    /* X·바깥·ESC 로 닫은 경우: 우리가 넣은 빈 칸을 스스로 치운다.
       곧바로 다른 창이 열릴 수도 있으므로 한 박자 뒤에 정리한다. */
    뺄칸수++;
    if (정리타이머) clearTimeout(정리타이머);
    정리타이머 = setTimeout(빈칸정리, 0);
  }
  function 빈칸정리() {
    정리타이머 = null;
    if (뺄칸수 <= 0) return;
    뺄칸수 = 0;
    /* ★ 지금 자리가 우리가 넣은 빈 칸일 때만 되돌린다.
         아니면 손님이 사이트 밖으로 나가 버린다. 한 칸씩만 되돌려 절대 넘치지 않게 한다. */
    if (!(history.state && history.state.dh창)) return;
    되돌리기예약 = true;
    try { history.back(); } catch (e) { 되돌리기예약 = false; }
    setTimeout(function () { 되돌리기예약 = false; }, 600);   // 신호가 안 오는 경우 대비
  }
  function 맨위창닫기() {
    if (!창목록.length) return;
    창목록[창목록.length - 1].닫기();
  }

  window.addEventListener('popstate', function () {
    /* 우리가 스스로 부른 되돌리기면 그냥 흘려보낸다.
       (창이 두 개 겹쳐 있을 때 위 창을 닫으면서 아래 창까지 닫히던 문제를 막는다) */
    if (되돌리기예약) { 되돌리기예약 = false; return; }
    if (!창목록.length) return;
    var 맨위 = 창목록[창목록.length - 1];
    뒤로가기처리중 = true;
    var 닫혔나;
    try { 닫혔나 = 맨위.닫기(); } catch (e) { 닫혔나 = true; }
    뒤로가기처리중 = false;
    if (닫혔나 === false) {
      /* 신청을 보내는 중이라 닫으면 안 되는 상황 — 빈 칸을 도로 넣어 제자리에 붙잡는다 */
      try { history.pushState({ dh창: 1 }, '', location.href); } catch (e) {}
      return;
    }
    var 자리 = 창목록.indexOf(맨위);
    if (자리 > -1) 창목록.splice(자리, 1);
  });

  /* ⚠ 마지막 인자 true(먼저 듣기)가 중요하다.
     약관 파일(js/dh-terms.js)도 ESC 를 듣는데 그 파일이 먼저 실려 있다.
     그냥 두면 약관 창이 닫힌 '뒤에' 이 코드가 돌아, 한 번의 ESC 로
     그 아래 신청창까지 같이 닫혔다 (2026-09-02 실측). */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    맨위창닫기();
  }, true);

  /* ───────────────────────────────────────────────────────────
     1) 창 모양 규칙 심기
     값은 index.html 것과 같다. 다만 바깥 페이지(요금표·명단)의 글자·표 모양을
     건드리지 않도록, 창 안쪽 규칙에는 전부 #applyOverlay 이름표를 붙였다.
     ─────────────────────────────────────────────────────────── */
  function 모양심기() {
    if (document.getElementById('dh-apply-style')) return;
    var st = document.createElement('style');
    st.id = 'dh-apply-style';
    st.textContent = [
      /* ===== 창(덮개) 자체 ===== */
      '#applyOverlay{position:fixed;inset:0;z-index:2100;background:rgba(6,18,54,.62);',
      'display:flex;align-items:flex-start;justify-content:center;padding:62px 16px 28px;',
      'overflow-y:auto;-webkit-overflow-scrolling:touch;opacity:0;visibility:hidden;',
      'transition:opacity .30s ease, visibility 0s linear .30s;}',
      '#applyOverlay.open{opacity:1;visibility:visible;transition:opacity .30s ease, visibility 0s linear 0s;}',
      '#applyOverlay .apply-modal{position:relative;width:100%;max-width:420px;margin:auto;',
      'transform:translateY(18px) scale(.985);transition:transform .34s cubic-bezier(.22,.72,.28,1);',
      'max-height:calc(100vh - 96px);max-height:calc(100dvh - 96px);}',
      '#applyOverlay.open .apply-modal{transform:none;}',
      '#applyOverlay .hero-form-wrap{flex:none;width:100%;}',
      /* 닫기(X) 단추가 화면 밖으로 밀리지 않도록 '창 안쪽'만 굴러가게 한다 */
      '#applyOverlay .form-card{background:#fff;border-radius:12px;padding:40px;max-width:100%;margin:0;',
      'box-shadow:0 30px 80px rgba(2,10,40,.55);',
      'max-height:calc(100vh - 96px);max-height:calc(100dvh - 96px);',
      'overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;}',
      '#applyOverlay .apply-close{position:absolute;top:-44px;right:0;width:36px;height:36px;padding:0;',
      'border:none;border-radius:50%;background:rgba(255,255,255,.92);color:#0f172a;font-size:15px;',
      'line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;',
      'box-shadow:0 4px 14px rgba(0,0,0,.28);font-family:\'Pretendard Variable\',Pretendard,sans-serif;}',
      '#applyOverlay .apply-close:hover{background:#fff;}',
      /* 창이 떠 있는 동안 뒷 페이지가 같이 밀리지 않게 */
      'body.apply-open{overflow:hidden;}',
      /* 창이 떠 있는 동안 화면에 붙어 따라다니는 단추들을 감춘다 (메인과 같은 동작).
         자바스크립트로 켜고 끄지 않고 화면 규칙만 쓰므로, 창이 닫히면 저절로 되돌아온다. */
      'body.apply-open .mobile-cta-bar,body.apply-open .desk-cta-bar,',
      'body.apply-open .follow-cta-wrap,body.apply-open .consult-panel{display:none;}',

      /* ===== 창 안 신청칸 ===== */
      '#applyOverlay .form-headline{font-size:17px;font-weight:800;color:var(--dark,#0f172a);',
      'text-align:center;margin:0 0 24px;}',
      '#applyOverlay .form-headline span{color:var(--primary,#1257C9);}',
      '#applyOverlay .service-tabs{display:flex;gap:12px;margin-bottom:0;}',
      '#applyOverlay .service-tab{flex:1;border:2px solid var(--border,#e2e8f0);border-radius:12px;',
      'padding:14px 10px;text-align:center;cursor:pointer;transition:all .2s;font-size:14px;',
      'font-weight:600;color:var(--gray,#64748b);background:#fff;user-select:none;}',
      '#applyOverlay .service-tab.active{border-color:var(--primary,#1257C9);background:#eff6ff;color:var(--primary,#1257C9);}',
      '#applyOverlay .service-tab:active{transform:scale(0.98);}',
      '#applyOverlay .service-tab-icon{font-size:24px;margin-bottom:4px;}',
      '#applyOverlay .usim-check{display:flex;align-items:flex-start;gap:10px;padding:13px 15px;',
      'background:#fffbeb;border:1px solid #fde68a;border-radius:8px;margin-bottom:16px;cursor:pointer;}',
      '#applyOverlay .usim-check input[type="checkbox"]{width:17px;height:17px;accent-color:var(--primary,#1257C9);',
      'flex-shrink:0;margin-top:2px;cursor:pointer;}',
      '#applyOverlay .usim-check label{font-size:13px;font-weight:600;color:#92400e;cursor:pointer;line-height:1.5;}',
      '#applyOverlay .form-group{margin-bottom:14px;}',
      '#applyOverlay .form-group label{display:block;font-size:13px;font-weight:600;color:var(--gray,#64748b);margin-bottom:5px;}',
      '#applyOverlay .form-group input{width:100%;padding:13px 16px;border:2px solid var(--border,#e2e8f0);',
      'border-radius:8px;font-size:15px;font-family:\'Pretendard Variable\',Pretendard,sans-serif;transition:border-color .2s;outline:none;}',
      '#applyOverlay .form-group input:focus{border-color:var(--primary,#1257C9);}',
      '#applyOverlay .form-group input::placeholder{color:#cbd5e1;}',
      '#applyOverlay .form-group textarea{width:100%;padding:13px 16px;border:2px solid var(--border,#e2e8f0);',
      'border-radius:8px;font-size:15px;font-family:\'Pretendard Variable\',Pretendard,sans-serif;transition:border-color .2s;outline:none;',
      'line-height:1.6;resize:vertical;min-height:84px;color:var(--dark,#0f172a);}',
      '#applyOverlay .form-group textarea:focus{border-color:var(--primary,#1257C9);}',
      '#applyOverlay .form-group textarea::placeholder{color:#cbd5e1;}',
      '#applyOverlay .memo-hint{font-size:12px;color:#94a3b8;line-height:1.65;margin-bottom:7px;}',
      '#applyOverlay .memo-count{text-align:right;font-size:12px;color:#94a3b8;margin-top:5px;}',
      '#applyOverlay .memo-count.over{color:#dc2626;font-weight:700;}',
      '#applyOverlay .memo-toggle{display:inline-flex;align-items:center;gap:6px;background:none;border:none;',
      'padding:14px 0;margin:-12px 0 0;font-family:\'Pretendard Variable\',Pretendard,sans-serif;font-size:13px;font-weight:600;',
      'color:var(--gray,#64748b);cursor:pointer;text-decoration:underline;text-underline-offset:3px;',
      'text-decoration-color:#cbd5e1;}',
      '#applyOverlay .memo-toggle:hover{color:var(--primary,#1257C9);text-decoration-color:var(--primary,#1257C9);}',
      '#applyOverlay .memo-toggle .plus{display:inline-flex;align-items:center;justify-content:center;',
      'width:16px;height:16px;border-radius:50%;background:var(--border,#e2e8f0);color:var(--gray,#64748b);',
      'font-size:12px;font-weight:700;line-height:1;text-decoration:none;}',
      '#applyOverlay .memo-toggle:hover .plus{background:#dbeafe;color:var(--primary,#1257C9);}',
      '#applyOverlay .memo-fold{display:none;}',
      '#applyOverlay .memo-fold.open{display:block;}',
      '#applyOverlay .form-urgency{text-align:center;font-size:13px;color:#dc2626;font-weight:700;',
      'margin-bottom:12px;background:#fff5f5;border-radius:8px;padding:8px 12px;}',
      '#applyOverlay .form-submit{width:100%;padding:18px;background:#1257C9;color:#fff;font-size:17px;',
      'font-weight:700;border:none;border-radius:12px;cursor:pointer;transition:all .2s;',
      'letter-spacing:-0.3px;font-family:\'Pretendard Variable\',Pretendard,sans-serif;}',
      '#applyOverlay .form-submit:hover{background:#0E48CC;transform:translateY(-1px);box-shadow:0 8px 24px rgba(20,97,240,0.4);}',
      '#applyOverlay .form-submit:disabled{background:#94a3b8;transform:none;box-shadow:none;cursor:not-allowed;}',
      '#applyOverlay .form-success{display:none;text-align:center;padding:40px 20px;}',
      '#applyOverlay .form-success .s-icon{font-size:56px;margin-bottom:16px;}',
      '#applyOverlay .form-success h3{font-size:22px;font-weight:800;margin-bottom:8px;color:var(--dark,#0f172a);}',
      '#applyOverlay .form-success p{color:var(--gray,#64748b);font-size:15px;line-height:1.8;}',
      '#applyOverlay .fold-br{display:none;}',
      /* 폰에서는 창 안쪽 여백을 줄인다 (메인과 같은 값) */
      '@media (max-width:768px){#applyOverlay .form-card{padding:24px 18px;}',
      '#applyOverlay .form-submit:hover{transform:none;box-shadow:none;}}',
      /* 아주 좁은 폰(폴드류)에서만 유심 안내 글을 두 줄로 */
      '@media (max-width:360px){#applyOverlay .fold-br{display:block;}}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }
  모양심기();

  /* ───────────────────────────────────────────────────────────
     2) 창 상자 만들기 (처음 열 때 한 번만)
     페이지에 이미 상자가 있으면(메인·렌탈) 그것을 그대로 쓴다.
     ─────────────────────────────────────────────────────────── */
  function 상자만들기() {
    var 이미 = document.getElementById('applyOverlay');
    if (이미) return 이미;
    if (!document.body) return null;

    var 덮개 = document.createElement('div');
    덮개.className = 'apply-overlay';
    덮개.id = 'applyOverlay';
    덮개.setAttribute('aria-hidden', 'true');
    덮개.innerHTML =
      '<div class="apply-modal" role="dialog" aria-modal="true" aria-label="놓친 지원금 무료 확인 신청">' +
        '<button type="button" class="apply-close" aria-label="닫기">&#10005;</button>' +
        '<div class="hero-form-wrap" id="applyForm">' +
          '<div class="form-card">' +
            '<div id="formContent">' +
              '<p class="form-headline"><span>내 지원금</span>이 얼마인지 확인해보세요</p>' +
              '<div class="service-tabs">' +
                '<div class="service-tab active" id="tab-internet"><div class="service-tab-icon">📡</div>인터넷</div>' +
                '<div class="service-tab" id="tab-rental"><div class="service-tab-icon">🏠</div>렌탈</div>' +
              '</div>' +
              '<p style="font-size:12px;color:var(--gray,#64748b);margin-top:0;margin-bottom:14px;text-align:center;">(둘 다 선택 가능)</p>' +
              '<div class="usim-check">' +
                '<input type="checkbox" id="usimCheck">' +
                '<label for="usimCheck">휴대폰 기종 변경 없이<br class="fold-br"> 통신사만 바꾸고 추가 현금 받기 <span style="white-space:nowrap;">(유심 번호이동)</span></label>' +
              '</div>' +
              '<div class="form-group">' +
                '<label for="inputName">이름 <span style="font-size:11px;color:#94a3b8;font-weight:600;">(선택)</span></label>' +
                '<input type="text" id="inputName" placeholder="이름을 입력해주세요" maxlength="20">' +
              '</div>' +
              '<div class="form-group">' +
                '<label for="inputPhone">휴대폰 번호 <span style="font-size:11px;color:#b0b8c1;font-weight:600;">(필수)</span></label>' +
                '<input type="tel" id="inputPhone" placeholder="휴대폰번호를 입력해주세요" maxlength="13">' +
              '</div>' +
              '<button type="button" class="memo-toggle" id="memoToggle"><span class="plus">+</span> 요청사항 남기기</button>' +
              '<div class="form-group memo-fold" id="memoFold">' +
                '<p class="memo-hint">예) 통화는 오후 2시 이후에 부탁드려요 · 지금 SK 쓰는데 KT로 바꾸면 얼마 받나요?</p>' +
                '<textarea id="inputMemo" maxlength="200" placeholder="남기실 말씀을 적어주세요"></textarea>' +
                '<div class="memo-count"><span id="memoCount">0</span> / 200자</div>' +
              '</div>' +
              '<div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:18px;">' +
                '<input type="checkbox" id="c1" checked style="width:12px;height:12px;accent-color:#9ca3af;flex-shrink:0;margin-top:3px;cursor:pointer;opacity:0.7;">' +
                '<label for="c1" style="font-size:13px;color:var(--gray,#64748b);cursor:pointer;line-height:1.5;">(필수) 개인정보 수집·이용·제3자 제공 동의 <a href="javascript:void(0)" onclick="openPrivacy()" aria-label="개인정보 내용 보기" style="color:var(--gray,#64748b);font-weight:600;font-size:12px;text-decoration:none;display:inline-block;padding:6px 10px;margin:-6px -6px;">›</a></label>' +
              '</div>' +
              '<p class="form-urgency">⏰ 오후 5:30 이전 설치 시 당일 현금 입금</p>' +
              '<button type="button" class="form-submit" id="submitBtn">놓친 지원금 무료 확인</button>' +
              '<p style="margin-top:10px;font-size:13px;color:var(--gray,#64748b);text-align:center;">다른 곳이 더 준다면? <strong style="color:var(--primary,#1257C9);">차액 120%, 최소 1만원 더</strong></p>' +
            '</div>' +
            '<div class="form-success" id="formSuccess">' +
              '<div class="s-icon">✅</div>' +
              '<h3>신청이 완료되었습니다!</h3>' +
              '<p>담당 상담사가 빠른 시간 내에<br>연락드리겠습니다.<br><br>바로 문의하시려면<br><strong style="color:var(--primary,#1257C9);font-size:17px;">1600-4670</strong></p>' +
              '<button type="button" id="resetBtn" style="margin-top:16px;background:none;border:1px solid #d1d5db;border-radius:8px;padding:10px 20px;font-size:14px;color:var(--gray,#64748b);cursor:pointer;font-family:\'Pretendard Variable\',Pretendard,sans-serif;">다른 번호로 추가 신청</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(덮개);

    /* 누름·입력 동작 걸기 */
    덮개.addEventListener('click', function (e) { if (e.target === 덮개) 닫기(); });
    덮개.querySelector('.apply-close').addEventListener('click', function () { 닫기(); });
    document.getElementById('tab-internet').addEventListener('click', function () { window.toggleService('internet'); });
    document.getElementById('tab-rental').addEventListener('click', function () { window.toggleService('rental'); });
    document.getElementById('memoToggle').addEventListener('click', function () { window.요청사항펴기(); });
    document.getElementById('submitBtn').addEventListener('click', function () { window.submitForm(); });
    document.getElementById('resetBtn').addEventListener('click', function () { window.resetForm(); });

    /* 번호를 적는 대로 010-1234-5678 모양으로 다듬는다 */
    document.getElementById('inputPhone').addEventListener('input', function () {
      var v = this.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length >= 8) v = v.slice(0, 3) + '-' + v.slice(3, 7) + '-' + v.slice(7);
      else if (v.length >= 4) v = v.slice(0, 3) + '-' + v.slice(3);
      this.value = v;
    });
    document.getElementById('inputMemo').addEventListener('input', function () {
      var 표시 = document.getElementById('memoCount');
      표시.textContent = this.value.length;
      표시.parentNode.classList.toggle('over', this.value.length >= 200);
    });
    return 덮개;
  }

  /* ───────────────────────────────────────────────────────────
     3) 열고 닫기
     ─────────────────────────────────────────────────────────── */
  function 인터넷선택() {
    return 고른서비스.internet && typeof window.DH_APPLY_CALC === 'function' ? window.DH_APPLY_CALC() : '';
  }

  function 선택표시() {
    var 글 = 인터넷선택();
    var 상자 = document.getElementById('planQuoteSummary');
    if (!글) { if (상자) 상자.remove(); return; }
    if (!상자) {
      상자 = document.createElement('p');
      상자.id = 'planQuoteSummary';
      상자.className = 'plan-quote-summary';
      document.getElementById('formContent').prepend(상자);
    }
    상자.textContent = '선택한 조건 · ' + 글.replace(/^\[[^\]]+\]\s*/, '');
  }

  function 열기() {
    var 창 = 상자만들기();
    if (!창 || 창.classList.contains('open')) return;
    if (window.dh통화칸넣기) window.dh통화칸넣기();   /* 통화 희망 시간 칸 — 열 때마다 지금 시각으로 목록을 새로 만든다 */
    선택표시();
    창.classList.add('open');
    창.setAttribute('aria-hidden', 'false');
    document.body.classList.add('apply-open');
    창열림기록('apply', 신청창닫기);   /* 뒤로가기·ESC 로 이 창만 닫히게 */
    if (typeof dhTrack === 'function') dhTrack('apply_open', { once: false });
    /* 컴퓨터에서만 번호 칸에 커서를 놓는다(폰은 자판이 갑자기 올라와 놀란다) */
    if (window.innerWidth > 768) {
      setTimeout(function () { var p = document.getElementById('inputPhone'); if (p) p.focus(); }, 340);
    }
  }

  function 닫기() {
    var 창 = document.getElementById('applyOverlay');
    if (!창 || !창.classList.contains('open')) return true;
    /* ★ 구글 시트로 신청을 보내는 중에는 닫지 않는다.
         보내기는 최대 45초까지 걸릴 수 있고, 화면에도 '닫지 말아 주세요'가 뜬다.
         false 를 돌려주면 창 관리자가 뒤로가기 칸을 도로 넣어 제자리에 붙잡는다. */
    var 단추 = document.getElementById('submitBtn');
    var 성공 = document.getElementById('formSuccess');
    var 보내는중 = !!(단추 && 단추.disabled && 성공 && getComputedStyle(성공).display === 'none');
    if (보내는중) return false;

    창.classList.remove('open');
    창.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('apply-open');
    창닫힘기록('apply');
    return true;
  }

  /* ───────────────────────────────────────────────────────────
     4) 신청 보내기 (실패하면 다시 시도)
     한 번에 40초까지 기다리고, 전체 45초에서 끊는다.
     ⚠ 구글 쪽 중복막기(같은 번호 120초)와 한 쌍이다 — 한쪽만 되돌리면 중복이 생긴다.
     ─────────────────────────────────────────────────────────── */
  /* ===== 신청 중간 접수처 (2026-09-17) =====
     신청을 먼저 클라우드플레어 접수처로 보낸다. 접수처는 창고에 넣고 0.1초 안에 "받았다"고 답한 뒤,
     뒤에서 구글시트로 넘긴다(구글이 느리거나 실패하면 5분마다 다시 보낸다).
     ★신청번호(req_id): 손님이 신청을 한 번 누를 때마다 새로 만든다. 같은 신청을 여러 번 보내도
       구글이 같은 신청번호는 한 번만 적는다. 손님이 다시 누르면 새 번호라 새 줄로 적힌다.
     ★비상구: 접수처가 3초 안에 답하지 않으면(2번까지) 예전처럼 구글로 직접 보낸다 — 아래 구글직접().
       같은 신청번호를 그대로 쓰므로 접수처가 나중에 넘겨도 두 줄이 되지 않는다.
     ★같은 번호로 사람이 누를 수 없는 속도(10분 20번)면 접수처가 막는다(429). 그때는 구글 직접으로 돌리지 않는다.
     ⚠ 짝: 안티그라비티\신청중간접수처\src\index.js · 구글스크립트정리\당현함_신청폼.gs */
  var DH_접수처 = 'https://danghh-apply.danghh.workers.dev/apply';
  var DH_갈래 = 'main';

  function dh신청번호() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function dhSend(payload, 상태알림) {
    /* apply_page — 손님이 신청을 누른 화면(2026-12-09, 시트 「신청화면」 칸). 처음 들어온 곳은 in_page(도착페이지) */
    var 신청화면 = '';
    try { 신청화면 = decodeURIComponent(location.pathname || '/'); } catch (e) { 신청화면 = location.pathname || '/'; }
    var 보낼것 = Object.assign({ apply_page: 신청화면 }, payload, { req_id: dh신청번호(), req_target: DH_갈래 });
    function 한번(회) {
      if (회 > 2) {
        if (typeof 상태알림 === 'function') { try { 상태알림('연결이 느려요. 다시 시도 중...'); } catch (e) {} }
        return 구글직접(보낼것, 상태알림);
      }
      var controller = new AbortController();
      var 시간끝 = setTimeout(function () { controller.abort(); }, 3000);
      return fetch(DH_접수처, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(보낼것), signal: controller.signal
      }).then(function (r) {
        clearTimeout(시간끝);
        if (r.status === 429) { var 막힘 = new Error('too_many'); 막힘.막힘 = true; throw 막힘; }
        if (!r.ok) return 한번(회 + 1);
        return r.json().catch(function () { return null; }).then(function (답) {
          if (!답 || 답.ok !== true) return 한번(회 + 1);
          if (window.dhChatGPTConfirmed) {
            window.dhChatGPTConfirmed(보낼것.req_id, window.dh시험신청(보낼것.name));
          }
        });
      }, function () {
        clearTimeout(시간끝);
        return 한번(회 + 1);
      });
    }
    return 한번(1);
  }

  /* 비상구: 구글로 직접 보내기 (예전 dhSend 그대로, 이름만 바꿈) */
  function 구글직접(payload, 상태알림) {
    try { if (window.dhMarkFallbackMeasurement) window.dhMarkFallbackMeasurement(payload); }
    catch (error) { /* Measurement must not interrupt submission. */ }
    var 최대횟수 = 3, 한번한도 = 40000, 전체한도 = 45000;
    var 시작 = Date.now();
    var 말하기 = function (문구) {
      if (typeof 상태알림 === 'function') { try { 상태알림(문구); } catch (e) {} }
    };

    function 한번(회, 마지막오류) {
      var 남은 = 전체한도 - (Date.now() - 시작);
      if (회 > 최대횟수 || 남은 <= 0) {
        return Promise.reject(마지막오류 || new Error('신청 전송 실패'));
      }
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, Math.min(한번한도, 남은));
      /* 오래 걸릴 때 화면이 멈춘 것처럼 보이지 않도록 문구를 단계별로 바꿔 준다 */
      var 단계알림 = [
        setTimeout(function () { 말하기('확인 중입니다...'); }, 8000),
        setTimeout(function () { 말하기('거의 다 됐어요. 화면을 닫지 말아 주세요'); }, 20000)
      ];
      var 치우기 = function () {
        clearTimeout(timeout);
        단계알림.forEach(function (t) { clearTimeout(t); });
      };
      return fetch(SCRIPT_URL, {
        method: 'POST', mode: 'no-cors', signal: controller.signal,
        body: JSON.stringify(payload)
      }).then(function () { 치우기(); }, function (err) {
        치우기();
        if (회 >= 최대횟수) return Promise.reject(err);
        말하기('연결이 느려요. 다시 시도 중...');
        return new Promise(function (r) { setTimeout(r, 회 * 1200); })
          .then(function () { return 한번(회 + 1, err); });
      });
    }
    return 한번(1, null);
  }

  /* ───────────────────────────────────────────────────────────
     5) 페이지 곳곳에서 부르는 이름들
     ─────────────────────────────────────────────────────────── */
  window.신청창열기 = 열기;
  window.신청창닫기 = function () { return 닫기(); };
  window.신청창바깥닫기 = function (e) { if (e && e.target && e.target.id === 'applyOverlay') 닫기(); };

  /* ===== 폰 위쪽 메뉴(햄버거)도 ESC·뒤로가기로 닫히게 =====
     페이지의 햄버거 단추를 onclick="toggleMenu()" 로 걸면 된다.
     ⚠ closeMobileMenu(true) 로 부르면 뒤로가기 기록을 건드리지 않는다.
        메뉴 항목을 눌러 '다른 페이지로 가는' 경우가 그렇다. 그때 우리가 빈 칸을
        되돌리면 그 이동 자체와 부딪혀 엉뚱한 데로 간다. */
  window.toggleMenu = function () {
    var e = document.getElementById('mobileMenu');
    if (!e) return;
    if (e.classList.contains('open')) { window.closeMobileMenu(); return; }
    e.classList.add('open');
    창열림기록('menu', window.closeMobileMenu);
  };
  window.closeMobileMenu = function (떠남) {
    var e = document.getElementById('mobileMenu');
    if (!e || !e.classList.contains('open')) return true;
    e.classList.remove('open');
    if (떠남 === true) 창목록에서빼기('menu');
    else 창닫힘기록('menu');
    return true;
  };

  /* ===== 개인정보처리방침·서비스이용약관 창도 같은 규칙으로 =====
     약관 파일(js/dh-terms.js)은 메인·렌탈도 함께 쓰므로 손대지 않는다.
     대신 여는 함수를 한 겹 감싸고, 창이 닫히는 것은 '지켜보기'로 알아챈다.

     왜 지켜보나: 그 파일이 만든 X 단추와 바깥 누르기는 파일 안쪽 함수를 직접 부른다.
     바깥에서 closePrivacy() 를 감싸는 것만으로는 그 두 경우를 놓친다.

     ⚠ 지켜보기는 한 박자 늦게 알려 준다. 그래서 뒤로가기로 닫는 길에서는
        아래 닫기함수가 '그 자리에서' 창닫힘기록을 부른다. 지켜보기가 뒤늦게
        같은 것을 또 불러도, 이미 목록에서 빠졌으므로 그냥 무시된다. */
  (function () {
    [['privacy', 'privacyOverlay'], ['terms', 'termsOverlay']].forEach(function (짝) {
      var 종류 = 짝[0], 상자id = 짝[1];
      var 여는이름 = (종류 === 'privacy') ? 'openPrivacy' : 'openTerms';
      var 닫는이름 = (종류 === 'privacy') ? 'closePrivacy' : 'closeTerms';
      var 원래열기 = window[여는이름];
      if (typeof 원래열기 !== 'function') return;   // 약관 파일을 못 받아 온 경우
      var 지켜봄 = false;

      window[여는이름] = function () {
        원래열기.apply(null, arguments);
        var 상자 = document.getElementById(상자id);
        if (!상자 || !상자.classList.contains('open')) return;
        if (!지켜봄 && window.MutationObserver) {
          지켜봄 = true;
          new MutationObserver(function () {
            if (!상자.classList.contains('open')) 창닫힘기록(종류);
          }).observe(상자, { attributes: true, attributeFilter: ['class'] });
        }
        창열림기록(종류, function () {
          var 닫기함수 = window[닫는이름];
          if (typeof 닫기함수 === 'function') 닫기함수();
          창닫힘기록(종류);      // 뒤로가기 처리 중에 '그 자리에서' 알린다
          return true;
        });
      };
    });
  })();

  /* 인터넷·렌탈 탭 켜고 끄기 — 메인(index.html)과 똑같이 움직인다.
     둘 다 꺼도 막지 않는다. 그 상태로 보내기를 누르면 "하나 이상 선택" 알림이 뜬다. */
  window.toggleService = function (종류) {
    if (종류 !== 'internet' && 종류 !== 'rental') return;
    고른서비스[종류] = !고른서비스[종류];
    var 탭 = document.getElementById('tab-' + 종류);
    if (탭) 탭.classList.toggle('active', 고른서비스[종류]);
    선택표시();
  };

  window.요청사항펴기 = function () {
    var 접힘 = document.getElementById('memoFold');
    var 단추 = document.getElementById('memoToggle');
    var 칸 = document.getElementById('inputMemo');
    if (접힘) 접힘.classList.add('open');
    if (단추) 단추.style.display = 'none';
    if (칸) 칸.focus();
  };

  /* ── 이름 칸 거르기 (2026-10-06 사장님 「이름칸에 특수문자 못넣게 막아」) ──
     한글·영문·띄어쓰기만. 시트가 '='로 시작하는 글을 계산식으로 읽는 것을 막는다.
     js/dh-send.js 에도 같은 것이 있고, 한 화면에 둘 다 있어도 한 번만 설치된다. */
  window.dh이름거르기 = window.dh이름거르기 || function (s) {
    return String(s || '').replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z\s]/g, '').replace(/\s+/g, ' ').trim();
  };
  if (!window.__dh이름막기) {
    window.__dh이름막기 = true;
    var 이름칸거르기 = function (e) {
      var t = e.target;
      if (!t || (t.id !== 'inputName' && t.id !== 'deskName') || e.isComposing) return;   /* 한글 조합 중엔 건드리지 않음 */
      var 걸러짐 = t.value.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z\s]/g, '');
      if (걸러짐 !== t.value) t.value = 걸러짐;
    };
    document.addEventListener('input', 이름칸거르기);
    document.addEventListener('compositionend', 이름칸거르기);
  }

  window.submitForm = function () {
    var name = window.dh이름거르기(document.getElementById('inputName').value);
    var phone = document.getElementById('inputPhone').value.trim();
    var memo = document.getElementById('inputMemo').value.trim();
    var 선택 = 인터넷선택();
    if (!고른서비스.internet && !고른서비스.rental) { alert('서비스를 하나 이상 선택해주세요.'); return; }
    if (!phone || phone.replace(/\D/g, '').length !== 11) {
      alert('휴대폰 번호 11자리를 정확히 입력해주세요.\n(예: 010-1234-5678)'); return;
    }
    if (!document.getElementById('c1').checked || (document.getElementById('c2') && !document.getElementById('c2').checked)) { alert('필수동의를 체크해야 상담신청이 가능합니다.'); return; }

    var btn = document.getElementById('submitBtn');
    btn.disabled = true; btn.textContent = '신청 중...';
    var 시험 = window.dh시험신청(name);           /* 시험 신청은 광고 통계에 안 센다 (2026-11-05) */
    if (!시험 && typeof dhTrack === 'function') dhTrack('lead_submit', { once: false });   /* 입력 검사 통과 시점에 전환 집계 */

    var 이름표 = [];
    if (고른서비스.internet) 이름표.push('인터넷');
    if (고른서비스.rental) 이름표.push('가전렌탈');
    var 보낼값 = {
      name: name,
      phone: phone,
      usim: document.getElementById('usimCheck').checked ? 'Y' : 'N',
      service: 이름표.join('+'),
      memo: memo
    };
    if (typeof dhInflow === 'function') {
      try { 보낼값 = Object.assign(보낼값, dhInflow()); } catch (e) {}
    }

    if (window.dh통화붙이기) 보낼값.memo = window.dh통화붙이기(보낼값.memo, 선택);
    else if (선택) 보낼값.memo = 선택 + (memo ? '\n[요청] ' + memo : '');
    dhSend(보낼값, function (문구) { btn.textContent = 문구; }).then(function () {
      document.getElementById('formContent').style.display = 'none';
      document.getElementById('formSuccess').style.display = 'block';
      if (window.dh통화완료) window.dh통화완료();   /* 완료창에 전화 드릴 때를 적는다 */
      if (!시험 && typeof dhNaver === 'function') dhNaver('lead');   /* 네이버 전환: 진짜 접수된 뒤에만 */
    }, function () {
      alert('오류가 발생했습니다. 잠시 후 다시 시도하거나\n1600-4670으로 직접 문의해주세요.');
      btn.disabled = false; btn.textContent = '놓친 지원금 무료 확인';
    });
  };

  window.resetForm = function () {
    if (window.DH_APPLY_CALC) { window.DH_APPLY_CALC = null; 선택표시(); }
    document.getElementById('formContent').style.display = 'block';
    document.getElementById('formSuccess').style.display = 'none';
    document.getElementById('inputName').value = '';
    document.getElementById('inputPhone').value = '';
    document.getElementById('usimCheck').checked = false;
    document.getElementById('inputMemo').value = '';
    document.getElementById('memoCount').textContent = '0';
    document.getElementById('memoCount').parentNode.classList.remove('over');
    document.getElementById('memoFold').classList.remove('open');
    document.getElementById('memoToggle').style.display = '';
    if (window.dh통화비우기) window.dh통화비우기();
    document.getElementById('c1').checked = true;
    if (document.getElementById('c2')) document.getElementById('c2').checked = true;
    고른서비스 = { internet: true, rental: false };
    document.getElementById('tab-internet').classList.add('active');
    document.getElementById('tab-rental').classList.remove('active');
    var btn = document.getElementById('submitBtn');
    btn.disabled = false; btn.textContent = '놓친 지원금 무료 확인';
  };

  /* ───────────────────────────────────────────────────────────
     6) 옛 주소로 들어온 손님 받아주기
     광고·즐겨찾기에 남아 있는 '주소#apply-now' 로 이 페이지에 오면 창을 바로 띄운다.
     자리표는 곧바로 지운다 — 그래야 새로고침할 때마다 창이 튀어나오지 않는다.
     (요금표의 #kt·#sk 같은 자리표는 건드리지 않는다)
     ─────────────────────────────────────────────────────────── */
  (function () {
    if (location.hash !== '#apply-now') return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    var 띄우기 = function () { setTimeout(열기, 250); };
    if (document.readyState === 'complete') 띄우기();
    else window.addEventListener('load', 띄우기);
  })();
})();
