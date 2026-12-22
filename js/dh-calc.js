/* ===== 인터넷 + 핸드폰 유심 번호이동 계산기 — 공용 부품 (2026-12-22) =====
   쓰는 곳: 통신사 요금표(plans-kt·sk·lg). 나중에 첫 화면·유심 화면·추천기도 이 부품을 같이 쓴다.

   ★ 사장님이 정한 것 (12/22)
     - 「유심만 할 때 정책이 너무 않좋대. 따로 하는건 철회하자. 같이하는 것만 고려해줘」
         → 첫 질문은 「인터넷만」 / 「인터넷 + 핸드폰 유심 번호이동」 둘뿐. 유심만 하는 선택지는 없다.
     - 「유심지원금을 미리 다 오픈해버리면 실제 상담에서 저거보다 못 줄 수도」
         → 유심 금액 숫자는 화면 어디에도 쓰지 않는다. 유심 줄은 「상담 때 확정」.
     - 「금액 자체(숫자)도 최대라고 적어야… 렌탈 50만원 다 주는 거 아니야」 → 숫자 앞에 「최대」.
     - 「+비밀지원금 얘기도 없잖아」 → 결과 칸과 내역에 비밀지원금 줄.
     - 「그게 있어야 제대로 된 선택과 사은품 차등안내가 계산되잖아」 → 휴대폰 요금제 고르기 창.

   ★ 숫자는 어디서 오나
     - 인터넷·TV 사은품과 월 요금: js/dh-plans.js 의 「요금자료」 그대로(요금표와 같은 값 — 한 곳만 고치면 됨).
       요금표 화면은 그 파일을 이미 불러 두므로 그대로 쓰고, 없는 화면에서는 internet-find 처럼 자료 부분만 떼어 읽는다.
     - 휴대폰 요금제 목록: js/dh-usim-data.js(window.DH_유심) — 요금제 창을 처음 열 때만 불러온다(196KB).
     - 유심 수수료·지원금 금액은 이 파일에 넣지 않는다. 누구나 열어 볼 수 있는 파일이라 넣으면 그대로 드러난다.
       아래 「묶음」은 요금제 창에서 가격대 제목을 다는 데만 쓴다(정책의 요금제 구간 경계와 같게).

   쓰는 법:  <div data-dh-calc="kt"></div>  를 두고 이 파일을 dh-plans.js 다음에 부른다.
   ===================================================================== */
(function () {
  'use strict';

  var 정책 = {
    기준일: '12월 22일',
    렌탈최대: 50,
    통신사: {
      kt: { 이름: 'KT', 자료이름: 'KT', 색: '#E60012',
            기본요금제: 'kt-초이스90',
            묶음: [[90000, '9만원 이상 요금제'], [69000, '6.9만원 이상 요금제'], [61000, '6.1만원 이상 요금제'],
                   [55000, '5.5만원 이상 요금제'], [37000, '3.7만원 이상 요금제']],
            최소: 37000 },
      sk: { 이름: 'SK', 자료이름: 'SKT', 색: '#EA002C',
            기본요금제: 'sk-베스트89',
            묶음: [[89000, '8.9만원 이상 요금제'], [69000, '6.9만원 이상 요금제'], [43000, '4.3만원 이상 요금제'],
                   [33000, '3.3만원 이상 요금제']],
            최소: 33000 },
      lg: { 이름: 'LG U+', 자료이름: 'LG유플러스', 색: '#E6007E',
            기본요금제: 'lg-플러스플랜115',
            묶음: [[95000, '9.5만원 이상 요금제'], [75000, '7.5만원 이상 요금제'], [61000, '6.1만원 이상 요금제'],
                   [44000, '4.4만원 이상 요금제']],
            최소: 44000 }
    },
    /* 요금제 창을 열기 전에도 기본 요금제 이름·값을 보여야 해서 따로 적어 둔다(dh-usim-data 와 같은 값) */
    기본요금제값: {
      'kt-초이스90':      { 이름: '초이스90', 정가: 90000, 할인가: 67500, 데이터: '무제한' },
      'sk-베스트89':      { 이름: '베스트 89', 정가: 89000, 할인가: 66750, 데이터: '무제한' },
      'lg-플러스플랜115': { 이름: '플러스플랜115', 정가: 115000, 할인가: 86250, 데이터: '무제한' }
    }
  };
  window.DH_계산정책 = 정책;

  var 속도들 = ['100M', '500M', '1G'];
  var 속도이름 = { '100M': '100메가', '500M': '500메가', '1G': '1기가' };
  var 속도설명 = { '100M': '1~2인', '500M': '3~4인', '1G': '업무·게임' };

  function 원(s) { var n = Number(String(s || '').replace(/[^0-9]/g, '')); return isFinite(n) && n > 0 ? n : null; }
  function 만원(s) { var m = /^(\d+)만원$/.exec(s || ''); return m ? Number(m[1]) : null; }
  function 쉼표(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function 글(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function 기록(이름) { try { if (typeof window.dhTrack === 'function') window.dhTrack(이름, { once: false }); } catch (e) {} }

  /* ── 요금자료 받기 ── */
  var 요금약속 = null;
  function 요금자료받기() {
    if (요금약속) return 요금약속;
    if (typeof window.요금자료 === 'object' && window.요금자료) { 요금약속 = Promise.resolve(window.요금자료); return 요금약속; }
    요금약속 = fetch('js/dh-plans.js', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('자료 못 받음');
      return r.text();
    }).then(function (t) {
      var 끝 = t.indexOf('\n(function () {');
      if (끝 < 0) throw new Error('자료 모양이 바뀜');
      return new Function(t.slice(0, 끝) + '\n;return 요금자료;')();
    });
    return 요금약속;
  }

  var 유심약속 = null;
  function 유심자료받기() {
    if (window.DH_유심) return Promise.resolve(window.DH_유심);
    if (유심약속) return 유심약속;
    유심약속 = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'js/dh-usim-data.js?v=1';
      s.onload = function () { if (window.DH_유심) ok(window.DH_유심); else { 유심약속 = null; no(new Error('유심 자료 없음')); } };
      s.onerror = function () { 유심약속 = null; no(new Error('유심 자료 못 받음')); };
      document.head.appendChild(s);
    });
    return 유심약속;
  }

  /* 인터넷만 = 「인터넷 단독」, 인터넷+TV = 요금표에서 「추천」 표시된 TV 상품(없으면 첫 TV 상품) */
  function 상품찾기(자료c, tv) {
    var 목록 = (자료c && 자료c.상품) || [];
    if (!tv) return 목록.filter(function (p) { return /단독/.test(p.이름); })[0] || 목록[0];
    var TV들 = 목록.filter(function (p) { return !/단독/.test(p.이름); });
    return TV들.filter(function (p) { return p.추천; })[0] || TV들[0];
  }

  /* 한 조합의 사은품(만원)·월 요금(원) */
  function 값구하기(자료, c, 상태) {
    var 자료c = 자료 && 자료[c];
    if (!자료c) return null;
    var 상품 = 상품찾기(자료c, 상태.tv);
    if (!상품) return null;
    var 칸 = 자료c.속도.indexOf(속도이름[상태.속도]);
    if (칸 < 0) return null;
    var 결합줄 = 상품.요금.filter(function (r) { return r[0] === '휴대폰결합'; })[0];
    var 미결합줄 = 상품.요금.filter(function (r) { return r[0] === '미결합' || r[0] === '월 요금'; })[0];
    var 줄 = (상태.유심 && 결합줄) ? 결합줄 : 미결합줄;
    return {
      상품이름: 상품.이름,
      사은품: 만원(상품.사은품[칸]),
      월: 줄 ? 원(줄[1][칸]) : null,
      결합: !!(상태.유심 && 결합줄)
    };
  }

  /* ── 모양 ── */
  var 모양넣음 = false;
  function 모양넣기() {
    if (모양넣음) return; 모양넣음 = true;
    var css = [
      '.dhc,.dhc-ov{--dhc-blue:#1257C9;--dhc-or:#F26100;}',
      '.dhc{font-family:inherit;color:#0F172A;margin:0 0 28px}',
      '.dhc *{box-sizing:border-box}',
      '.dhc-h{font-size:22px;font-weight:800;margin:0 0 4px;letter-spacing:-.02em}',
      '.dhc-sub{color:#64748B;margin:0 0 16px;font-size:14px}',
      '.dhc-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:18px;align-items:start}',
      '.dhc-card{background:#fff;border:1px solid #E5E7EB;border-radius:16px;padding:20px 22px}',
      '.dhc-q{font-weight:700;font-size:15px;margin:18px 0 8px}.dhc-q:first-child{margin-top:0}',
      '.dhc-row{display:flex;gap:8px;flex-wrap:wrap}',
      '.dhc-b{flex:1 1 0;min-width:64px;min-height:44px;text-align:center;padding:11px 6px;border:1px solid #E5E7EB;border-radius:10px;background:#F8FAFC;font:inherit;font-size:15px;color:#0F172A;cursor:pointer}',
      '.dhc-b small{display:block;font-size:12px;color:#64748B;font-weight:400;margin-top:2px}',
      '.dhc-b.on{border:2px solid var(--dhc-blue);background:#EFF6FF;color:var(--dhc-blue);font-weight:700;padding:10px 5px}',
      '.dhc-pick{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}',
      '.dhc-pk{position:relative;border:1px solid #E5E7EB;border-radius:14px;padding:16px 10px 14px;text-align:center;background:#F8FAFC;font:inherit;color:#0F172A;cursor:pointer}',
      '.dhc-pk b{display:block;font-size:17px;line-height:1.35}.dhc-pk span{display:block;font-size:13px;color:#64748B;margin-top:4px}',
      '.dhc-pk.on{border:2px solid var(--dhc-blue);background:#EFF6FF;padding:15px 9px 13px}.dhc-pk.on b{color:var(--dhc-blue)}',
      '.dhc-pk.us{border:2px solid var(--dhc-or);background:#FFF7ED;padding:15px 9px 13px}.dhc-pk.us b{color:#C2410C}.dhc-pk.us.on{box-shadow:0 0 0 3px #FED7AA}',
      '.dhc-bd{position:absolute;top:-11px;left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--dhc-or);color:#fff;font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;font-style:normal}',
      '.dhc-hint{background:#FFF7ED;border-radius:10px;padding:10px 12px;font-size:14px;color:#9A3412;margin-top:10px;line-height:1.5}',
      '.dhc-plan{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;border:2px solid var(--dhc-blue);border-radius:12px;padding:12px 14px;background:#fff;box-shadow:0 0 0 4px #DBEAFE;font:inherit;text-align:left;cursor:pointer;color:#0F172A}',
      '.dhc-plan b{display:block;font-size:17px;color:#0F172A}.dhc-plan .ds{font-size:13px;color:#64748B}',
      '.dhc-plan em{flex:none;font-style:normal;color:#fff;background:var(--dhc-blue);border-radius:8px;padding:8px 12px;font-weight:700;font-size:14px}',
      '.dhc-tnote{font-size:13px;color:#64748B;margin:8px 0 0;line-height:1.55}',
      '.dhc-res{background:var(--dhc-blue);color:#fff;border-radius:16px;padding:20px}',
      '.dhc-res .l{font-size:14px;opacity:.85}.dhc-res .n{font-size:38px;font-weight:800;margin:4px 0;letter-spacing:-.02em}',
      '.dhc-res .n small{font-size:20px;font-weight:700;margin-right:4px}.dhc-res .p{color:#FFD43B;font-weight:700}',
      '.dhc-btns{display:flex;gap:8px;margin-top:14px}',
      '.dhc-btns a,.dhc-btns button{flex:1;display:block;background:#fff;color:var(--dhc-blue);border:0;border-radius:10px;padding:12px 6px;text-align:center;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;min-height:44px}',
      '.dhc-btns .kk{background:#FEE500;color:#191919}',
      '.dhc-g{margin-top:12px;background:rgba(255,255,255,.12);border-radius:10px;padding:10px 12px;font-size:13px}',
      '.dhc-res .s{font-size:12px;opacity:.8;margin-top:8px}',
      '.dhc-det{margin-top:12px;background:#fff;border:1px solid #E5E7EB;border-radius:16px;padding:14px 16px;font-size:14px}',
      '.dhc-det div{display:flex;justify-content:space-between;gap:10px;padding:5px 0}.dhc-det .o{color:var(--dhc-or);font-weight:700}',
      '.dhc-det .t{border-top:1px solid #E5E7EB;margin-top:6px;padding-top:10px;font-weight:800;font-size:16px}',
      '.dhc-det .t small{display:block;font-size:12px;font-weight:400;color:#64748B}',
      '.dhc-fam{margin-top:12px;background:#FFF3EB;border:1px solid #FFD8BF;border-radius:12px;padding:12px 14px;font-size:14px;color:#465368}.dhc-fam b{color:var(--dhc-or)}',
      '.dhc-us{margin:14px 0 0;border:1px solid #FED7AA;background:#FFF7ED;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.6;color:#465368}',
      '.dhc-us b{color:#C2410C}',
      /* 요금제 창 */
      '.dhc-ov{position:fixed;inset:0;z-index:9000;background:rgba(15,23,42,.55);display:flex;justify-content:center;align-items:flex-start;padding:30px 12px;overflow:auto}',
      '.dhc-sh{width:520px;max-width:100%;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.3)}',
      '.dhc-sh .hd{padding:18px 20px 12px;border-bottom:1px solid #E5E7EB;position:relative}',
      '.dhc-sh h3{margin:0;font-size:20px;padding-right:40px}.dhc-sh .hd p{margin:6px 0 0;font-size:13px;color:#64748B}',
      '.dhc-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border:0;background:none;font-size:22px;color:#94A3B8;cursor:pointer}',
      '.dhc-flt{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}',
      '.dhc-flt button{border:1px solid #E5E7EB;background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;cursor:pointer;color:#0F172A}',
      '.dhc-flt button.on{background:var(--dhc-blue);color:#fff;border-color:var(--dhc-blue)}',
      '.dhc-ls{padding:4px 14px 14px}.dhc-th{margin:14px 4px 6px;font-size:13px;color:#465368;font-weight:700}',
      '.dhc-it{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;border:1px solid #E5E7EB;border-radius:12px;padding:12px 14px;margin-bottom:6px;background:#fff;font:inherit;text-align:left;cursor:pointer;color:#0F172A}',
      '.dhc-it.on{border:2px solid var(--dhc-blue);background:#EFF6FF;padding:11px 13px}.dhc-it b{font-size:16px;display:block;color:#0F172A}.dhc-it .ds{font-size:12px;color:#64748B}',
      '.dhc-it .pr{text-align:right;flex:none}.dhc-it .pr s{font-size:12px;color:#94A3B8;display:block}.dhc-it .pr b{color:var(--dhc-blue)}',
      '.dhc-it.no{opacity:.55}.dhc-tag{display:inline-block;font-size:11px;font-weight:700;color:#7C3AED;background:#F3E8FF;border-radius:999px;padding:1px 7px;margin-left:4px;vertical-align:2px}',
      '.dhc-sh .ft{padding:12px 20px 18px;border-top:1px solid #E5E7EB;font-size:12px;color:#64748B;line-height:1.55}',
      '.dhc-load{padding:30px;text-align:center;color:#64748B}',
      /* AI·검색용 전체 정리 — 접어 두고 작게(사람용 아님). 접혀 있어도 글은 화면 파일 안에 있어 AI 가 읽는다 */
      '.dh-geo{margin:18px 0 6px;font-size:13px;color:#64748B;line-height:1.6}.dh-geo summary{cursor:pointer;padding:6px 0}',
      '.dh-geo h3{font-size:15px;margin:10px 0 6px;color:#334155}.dh-geo h4{font-size:14px;margin:14px 0 6px;color:#334155}',
      '.dh-geo table{width:100%;border-collapse:collapse;margin:8px 0;font-size:12.5px}.dh-geo caption{text-align:left;font-weight:700;padding:4px 0;color:#334155}',
      '.dh-geo th,.dh-geo td{border:1px solid #E5E7EB;padding:5px 6px;text-align:center}.dh-geo dt{font-weight:700;margin-top:8px;color:#334155}.dh-geo dd{margin:2px 0 0}',
      '.dh-geo-body{overflow-x:auto}',
      '@media (max-width:900px){.dhc-grid{grid-template-columns:1fr}}',
      '@media (max-width:480px){.dhc-card{padding:16px 14px}.dhc-pk b{font-size:15px}.dhc-res .n{font-size:32px}.dhc-b{font-size:14px}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'dhc-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ── 계산기 하나 ── */
  function 붙이기(자리) {
    var c = 자리.getAttribute('data-dh-calc');
    var 사 = 정책.통신사[c];
    if (!사) return;
    모양넣기();
    var 상태 = { 유심: true, tv: true, 속도: '1G', 대수: 1, 렌탈: true, 요금제: 사.기본요금제 };
    var 만짐 = {};
    var 요금 = null, 요금실패 = false;
    var 기본 = 정책.기본요금제값[사.기본요금제];
    var 고른요금제 = { id: 사.기본요금제, 이름: 기본.이름, 정가: 기본.정가, 할인가: 기본.할인가, 데이터: 기본.데이터 };

    자리.classList.add('dhc');
    자리.innerHTML =
      '<h2 class="dhc-h">' + 글(사.이름) + ' 인터넷·유심 예상 현금 사은품</h2>' +
      '<p class="dhc-sub">조건을 고르면 예상 월 요금과 현금 사은품을 바로 보여 드려요.</p>' +
      '<div class="dhc-grid"><div class="dhc-card" data-q></div><div data-r></div></div>' +
      '<div data-us></div>';
    var 질문칸 = 자리.querySelector('[data-q]');
    var 결과칸 = 자리.querySelector('[data-r]');

    function 단추(키, 값, 글자, 작은) {
      var on = String(상태[키]) === String(값);
      return '<button type="button" class="dhc-b' + (on ? ' on' : '') + '" data-k="' + 키 + '" data-v="' + 값 + '" aria-pressed="' + on + '">' +
        글자 + (작은 ? '<small>' + 작은 + '</small>' : '') + '</button>';
    }

    function 질문그리기() {
      var h = '<div class="dhc-q">무엇을 알아보세요?</div><div class="dhc-pick">' +
        '<button type="button" class="dhc-pk' + (!상태.유심 ? ' on' : '') + '" data-k="유심" data-v="false" aria-pressed="' + !상태.유심 + '"><b>인터넷만</b><span>인터넷·TV 새로 가입</span></button>' +
        '<button type="button" class="dhc-pk us' + (상태.유심 ? ' on' : '') + '" data-k="유심" data-v="true" aria-pressed="' + 상태.유심 + '"><i class="dhc-bd">유심도 옮기면 현금이 더 늘어요</i><b>인터넷 + 핸드폰 유심 번호이동</b><span>번호·휴대폰은 그대로, 유심만 옮겨요</span></button>' +
        '</div>';
      if (상태.유심) h += '<div class="dhc-hint">유심 지원금은 <b>인터넷과 함께 가입할 때</b> 드려요. 가족 휴대폰까지 옮기면 더 커져요.</div>';
      h += '<div class="dhc-q">TV도 시청하세요?</div><div class="dhc-row">' + 단추('tv', true, '네') + 단추('tv', false, '아니요') + '</div>';
      h += '<div class="dhc-q">인터넷 속도</div><div class="dhc-row">' +
        속도들.map(function (s) { return 단추('속도', s, s, 속도설명[s]); }).join('') + '</div>';
      if (상태.유심) {
        h += '<div class="dhc-q">유심 몇 대 옮기세요? <span style="font-weight:400;color:#64748B;font-size:13px">(번호·휴대폰 그대로)</span></div><div class="dhc-row">' +
          단추('대수', 1, '1대') + 단추('대수', 2, '가족 2대') + 단추('대수', 3, '가족 3대') + 단추('대수', 4, '가족 4대') + '</div>';
        h += '<div class="dhc-q">휴대폰 요금제' + (상태.대수 > 1 ? ' <span style="font-weight:400;color:#64748B;font-size:13px">(대표 1대)</span>' : '') + '</div>' +
          '<button type="button" class="dhc-plan" data-open-plan><span><b>' + 글(사.이름 + ' ' + 고른요금제.이름) + '</b><span class="ds">' +
          (고른요금제.데이터 === '무제한' ? '데이터 무제한' : '데이터 ' + 글(고른요금제.데이터)) +
          ' · 선택약정 25% 적용 월 ' + 쉼표(고른요금제.할인가) + '원</span></span><em>요금제 고르기 ▾</em></button>' +
          '<p class="dhc-tnote">요금제가 높을수록 유심 지원금이 커져요. 정확한 금액은 상담 때 알려 드려요. ' +
          (사.최소 / 10000) + '만원 미만 요금제는 지원 대상이 아니에요.' +
          (상태.대수 > 1 ? ' 가족 회선 요금제는 상담 때 하나씩 맞춰 드려요.' : '') + '</p>';
      }
      h += '<div class="dhc-q">정수기·가전렌탈</div><div class="dhc-row">' +
        단추('렌탈', false, '안 함') + 단추('렌탈', true, '함께 할게요', '최대 +' + 정책.렌탈최대 + '만') + '</div>';
      질문칸.innerHTML = h;
    }

    function 결과그리기() {
      if (요금실패) {
        결과칸.innerHTML = '<div class="dhc-res"><div class="l">예상 현금 사은품</div><div class="n" style="font-size:22px">상담 때 바로 알려 드려요</div>' +
          '<div class="dhc-btns"><button type="button" data-apply>무료 상담 신청</button><a class="kk" href="https://pf.kakao.com/_yxgTAs" data-kakao>카톡 상담</a></div></div>';
        return;
      }
      var 값 = 요금 ? 값구하기(요금, c, 상태) : null;
      var 인터넷 = 값 && 값.사은품 != null ? 값.사은품 : null;
      var 합 = 인터넷 == null ? null : 인터넷 + (상태.렌탈 ? 정책.렌탈최대 : 0);
      var 대상아님 = 상태.유심 && 고른요금제.정가 < 사.최소;
      var 조건 = [사.이름, 상태.속도, 상태.tv ? '인터넷+TV' : '인터넷만'];
      if (상태.유심) 조건.push('유심 ' + 상태.대수 + '대');
      if (상태.렌탈) 조건.push('렌탈');
      var h = '<div class="dhc-res"><div class="l">' + 글(조건.join(' · ')) + '</div>' +
        '<div class="l" style="margin-top:8px">예상 현금 사은품</div>' +
        '<div class="n">' + (합 == null ? '…' : '<small>최대</small>' + 합 + '만원') + '</div>' +
        '<div class="p">' + (상태.유심 && !대상아님 ? '+ 유심 지원금 + 추가 비밀지원금' : '+ 추가 비밀지원금') + '</div>' +
        '<div class="dhc-btns"><button type="button" data-apply>무료 상담 신청</button><a class="kk" href="https://pf.kakao.com/_yxgTAs" data-kakao>카톡 상담</a></div>' +
        '<div class="dhc-g">다른 곳이 더 준다면? 차액 120%, 최소 1만원 더</div>' +
        (상태.유심 ? '<div class="s">유심 지원금은 고른 요금제·대수로 상담 때 확정해 드려요</div>' : '') +
        '</div>';
      h += '<div class="dhc-det">' +
        '<div><span>' + (상태.tv ? '인터넷+TV' : '인터넷') + ' 사은품</span><b>' + (인터넷 == null ? '…' : '최대 ' + 인터넷 + '만') + '</b></div>';
      if (상태.유심) {
        h += '<div><span>유심 ' + 상태.대수 + '대 (' + 글(사.이름 + ' ' + 고른요금제.이름) + ')</span>' +
          (대상아님 ? '<b style="color:#64748B">지원 대상 아님</b>' : '<b class="o">상담 때 확정</b>') + '</div>';
      }
      if (상태.렌탈) h += '<div><span>렌탈 (제품에 따라)</span><b>최대 ' + 정책.렌탈최대 + '만</b></div>';
      h += '<div><span class="o">+ 추가 비밀지원금</span><b class="o">상담 시 추가 지급</b></div>';
      if (값 && 값.월) {
        h += '<div class="t"><span>월 납부요금<small>' + 글(값.상품이름) + ' · ' + (값.결합 ? '휴대폰결합 적용' : '결합 없을 때') + '</small></span><span>' + 쉼표(값.월) + '원</span></div>';
      }
      h += '</div>';
      if (상태.유심) {
        h += '<div class="dhc-fam">' + (상태.대수 === 1
          ? '가족 휴대폰까지 유심을 옮기면 <b>지원금이 대수만큼 늘어요</b>'
          : '가족 ' + 상태.대수 + '대 모두 <b>대수만큼 지원금을 드려요</b> · 상담 때 확정') + '</div>';
      }
      결과칸.innerHTML = h;
    }

    function 그리기() { 질문그리기(); 결과그리기(); }

    자리.addEventListener('click', function (e) {
      var t = e.target.closest('[data-k],[data-open-plan],[data-apply],[data-kakao]');
      if (!t || !자리.contains(t)) return;
      if (t.hasAttribute('data-open-plan')) { 요금제창열기(); return; }
      if (t.hasAttribute('data-apply')) {
        기록('calc2_apply_' + c);
        if (typeof window.신청창열기 === 'function') {
          window.신청창열기();
          신청감싸기();
          /* 신청창의 유심 체크·렌탈 탭을 계산기에서 고른 대로 맞춘다(첫 화면 계산기와 같은 원칙 — 손님이 직접 누른 것만) */
          if (유심만짐()) { var 유 = document.getElementById('usimCheck'); if (유) 유.checked = !!상태.유심; }
          if (만짐.렌탈) {
            var 탭 = document.getElementById('tab-rental');
            if (탭 && typeof window.toggleService === 'function' && 탭.classList.contains('active') !== !!상태.렌탈) window.toggleService('rental');
          }
        } else location.href = 'index.html#apply';
        return;
      }
      if (t.hasAttribute('data-kakao')) { 기록('calc2_kakao_' + c); return; }
      var 키 = t.getAttribute('data-k'), v = t.getAttribute('data-v');
      var 새값 = v === 'true' ? true : v === 'false' ? false : (키 === '대수' ? Number(v) : v);
      /* 이미 켜진 칸을 다시 눌러도 손님이 고른 것으로 센다(처음 켜진 1기가·렌탈을 눌러 확인한 경우) */
      만짐[키] = 1; window.DH_APPLY_CALC = 신청줄;   /* 한 화면에 계산기가 여럿이면 마지막에 만진 것 */
      if (상태[키] === 새값) return;
      상태[키] = 새값;
      기록('calc2_' + c + '_' + ({ 유심: 'usim', tv: 'tv', 속도: 'speed', 대수: 'count', 렌탈: 'rental' }[키] || 'etc'));
      그리기();
    });

    /* 고른 조건 한 줄 — 카톡 글과 신청서가 같이 쓴다. 손님이 하나라도 누른 뒤에만(첫 화면 계산기와 같은 원칙) */
    function 유심만짐() { return !!(만짐.유심 || 만짐.대수 || 만짐.요금제); }
    function 고른조건() {
      /* 처음부터 켜져 있던 칸이 고른 것처럼 보이지 않게 — 손님이 직접 누른 칸만(통신사는 화면이 정하므로 늘) */
      var 조각 = [사.이름];
      if (만짐.tv) 조각.push(상태.tv ? '인터넷+TV' : '인터넷만');
      if (만짐.속도) 조각.push(속도이름[상태.속도]);
      if (유심만짐()) 조각.push(상태.유심 ? '유심 번호이동 ' + 상태.대수 + '대(' + 고른요금제.이름 + ')' : '유심 안 함');
      if (만짐.렌탈) 조각.push(상태.렌탈 ? '렌탈 관심' : '렌탈 안 함');
      return 조각.join(' · ');
    }
    function 예상글() {
      var 값 = 요금 ? 값구하기(요금, c, 상태) : null;
      if (!값 || 값.사은품 == null) return '';
      var 대상아님 = 상태.유심 && 고른요금제.정가 < 사.최소;
      return '최대 ' + (값.사은품 + (상태.렌탈 ? 정책.렌탈최대 : 0)) + '만원' +
        (상태.유심 && !대상아님 ? ' + 유심 지원금' : '') + ' + 추가 비밀지원금';
    }
    window.DH_KK_PICKS = window.DH_KK_PICKS || {};
    window.DH_KK_PICKS['calc2_' + c] = function () {
      if (!Object.keys(만짐).length) return '';
      var 예 = 예상글();
      return '[사은품 계산기]\n고른 조건: ' + 고른조건() + (예 ? '\n예상: ' + 예 : '');
    };
    /* 신청서 — 요청사항 칸 맨 위에 [계산기] 줄을 붙여 보낸다(dh-pick.js 와 같은 방식, 공용 신청창 파일은 그대로).
       구글 쪽이 요청사항을 200자에서 자르므로 짧게, 손님 글보다 위에 둔다. */
    function 신청줄() { return Object.keys(만짐).length ? '[계산기] ' + 고른조건() : ''; }
    신청감싸기();

    /* ── 요금제 고르기 창 ── */
    var 거르기 = '전체';
    function GB(데이터) { var m = /([\d.]+)\s*GB/i.exec(데이터 || ''); return m ? Number(m[1]) : null; }
    function 거름맞음(p) {
      if (거르기 === '전체') return true;
      if (거르기 === '무제한') return p.데이터 === '무제한';
      var g = p.데이터 === '무제한' ? Infinity : GB(p.데이터);
      if (g == null) return false;
      if (거르기 === '100GB 이상') return g >= 100 && g !== Infinity;
      if (거르기 === '30~99GB') return g >= 30 && g < 100;
      if (거르기 === '30GB 미만') return g < 30;
      return true;
    }
    function 요금제창열기() {
      기록('calc2_plan_open_' + c);
      var 덮개 = document.createElement('div');
      덮개.className = 'dhc-ov';
      덮개.setAttribute('role', 'dialog');
      덮개.setAttribute('aria-modal', 'true');
      덮개.setAttribute('aria-label', 사.이름 + ' 휴대폰 요금제 고르기');
      덮개.innerHTML = '<div class="dhc-sh"><div class="hd"><button type="button" class="dhc-x" data-x aria-label="닫기">✕</button>' +
        '<h3>' + 글(사.이름) + ' 휴대폰 요금제 고르기</h3><p>선택약정 25% 적용 월 요금 · 요금제가 높을수록 유심 지원금이 커져요</p>' +
        '<div class="dhc-flt">' + ['전체', '무제한', '100GB 이상', '30~99GB', '30GB 미만'].map(function (f) {
          return '<button type="button" data-f="' + f + '"' + (f === 거르기 ? ' class="on"' : '') + '>' + f + '</button>'; }).join('') + '</div></div>' +
        '<div class="dhc-ls"><div class="dhc-load">요금제를 불러오는 중…</div></div>' +
        '<div class="ft">' + (사.최소 / 10000) + '만원 미만 요금제는 유심 지원 대상이 아니에요. ' + 정책.기준일 + ' 정책 기준 예상이고, 정확한 지원금은 상담 때 확정해 드려요.</div></div>';
      document.body.appendChild(덮개);
      var 전에초점 = document.activeElement;
      var 목록칸 = 덮개.querySelector('.dhc-ls');
      var 요금제들 = null;

      function 닫기() {
        document.removeEventListener('keydown', 키);
        if (덮개.parentNode) 덮개.parentNode.removeChild(덮개);
        try { if (전에초점 && 전에초점.focus) 전에초점.focus(); } catch (e) {}
      }
      function 키(e) {
        if (e.key === 'Escape') { 닫기(); return; }
        if (e.key !== 'Tab') return;
        var 칸들 = 덮개.querySelectorAll('button');
        if (!칸들.length) return;
        var 처음 = 칸들[0], 끝 = 칸들[칸들.length - 1];
        if (!덮개.contains(document.activeElement)) { e.preventDefault(); 처음.focus(); }
        else if (e.shiftKey && document.activeElement === 처음) { e.preventDefault(); 끝.focus(); }
        else if (!e.shiftKey && document.activeElement === 끝) { e.preventDefault(); 처음.focus(); }
      }
      document.addEventListener('keydown', 키);

      function 목록그리기() {
        if (!요금제들) return;
        var 보일것 = 요금제들.filter(거름맞음).slice().sort(function (a, b) { return b.정가 - a.정가 || b.할인가 - a.할인가; });
        if (!보일것.length) { 목록칸.innerHTML = '<div class="dhc-load">이 조건의 요금제가 없어요</div>'; return; }
        var 묶음들 = 사.묶음.concat([[0, '지원 대상이 아닌 요금제']]);
        var h = '';
        묶음들.forEach(function (m, i) {
          var 위 = i === 0 ? Infinity : 묶음들[i - 1][0];
          var 속 = 보일것.filter(function (p) { return p.정가 >= m[0] && p.정가 < 위; });
          if (!속.length) return;
          h += '<div class="dhc-th">' + m[1] + '</div>';
          속.forEach(function (p) {
            var on = p.id === 고른요금제.id;
            var 설명 = p.데이터 === '무제한' ? '데이터 무제한' : '데이터 ' + p.데이터 + (p.속도 ? ' · 다 쓰면 ' + p.속도 : '');
            h += '<button type="button" class="dhc-it' + (on ? ' on' : '') + (p.정가 < 사.최소 ? ' no' : '') + '" data-p="' + 글(p.id) + '" aria-pressed="' + on + '">' +
              '<span><b>' + 글(p.이름) + (p.대상 && p.대상 !== '일반' ? '<i class="dhc-tag">' + 글(p.대상) + '</i>' : '') + '</b>' +
              '<span class="ds">' + 글(설명) + (p.조건 ? ' · ' + 글(p.조건) : '') + '</span></span>' +
              '<span class="pr"><s>' + 쉼표(p.정가) + '원</s><b>월 ' + 쉼표(p.할인가) + '원</b></span></button>';
          });
        });
        목록칸.innerHTML = h;
      }

      덮개.addEventListener('click', function (e) {
        if (e.target === 덮개 || e.target.closest('[data-x]')) { 닫기(); return; }
        var f = e.target.closest('[data-f]');
        if (f) {
          거르기 = f.getAttribute('data-f');
          덮개.querySelectorAll('[data-f]').forEach(function (b) { b.classList.toggle('on', b === f); });
          목록그리기();
          return;
        }
        var it = e.target.closest('[data-p]');
        if (it && 요금제들) {
          var p = 요금제들.filter(function (x) { return x.id === it.getAttribute('data-p'); })[0];
          if (!p) return;
          고른요금제 = { id: p.id, 이름: p.이름, 정가: p.정가, 할인가: p.할인가, 데이터: p.데이터 };
          상태.요금제 = p.id; 만짐.요금제 = 1; window.DH_APPLY_CALC = 신청줄;
          기록('calc2_plan_pick_' + c);
          닫기();
          그리기();
        }
      });

      유심자료받기().then(function (d) {
        요금제들 = ((d.통신사 || {})[사.자료이름] || []).slice();
        var 지금것 = 요금제들.filter(function (x) { return x.id === 고른요금제.id; })[0];
        if (지금것 && (지금것.할인가 !== 고른요금제.할인가 || 지금것.정가 !== 고른요금제.정가 || 지금것.이름 !== 고른요금제.이름)) {
          고른요금제 = { id: 지금것.id, 이름: 지금것.이름, 정가: 지금것.정가, 할인가: 지금것.할인가, 데이터: 지금것.데이터 };
          그리기();
        }
        목록그리기();
        var 고른칸 = 목록칸.querySelector('.dhc-it.on');
        if (고른칸 && 고른칸.scrollIntoView) 고른칸.scrollIntoView({ block: 'center' });
        var x = 덮개.querySelector('[data-x]'); if (x) x.focus();
      }).catch(function () {
        목록칸.innerHTML = '<div class="dhc-load">요금제를 불러오지 못했어요. 상담 때 맞춰 드릴게요.</div>';
      });
    }

    그리기();
    요금자료받기().then(function (d) { 요금 = d; 결과그리기(); }).catch(function () { 요금실패 = true; 결과그리기(); });
  }

  /* 신청 보내기를 감싼다 — 보낼 때만 요청사항 칸에 [계산기] 줄을 붙였다가 곧바로 손님 글로 되돌린다 */
  function 신청감싸기() {
    if (typeof window.submitForm !== 'function' || window.submitForm.__calc) return;
    var 옛보내기 = window.submitForm;
    window.submitForm = function () {
      var 줄 = '';
      try { 줄 = window.DH_APPLY_CALC ? window.DH_APPLY_CALC() : ''; } catch (e) {}
      if (!줄) return 옛보내기.apply(this, arguments);
      /* 통화 시간 부품(dh-callhope.js)이 있으면 그 결과 맨 아래에 붙인다 — 구글 쪽이 200자에서 뒤를 자르므로 손님 글이 먼저 남게 */
      var 옛통화 = window.dh통화붙이기;
      if (typeof 옛통화 === 'function') {
        window.dh통화붙이기 = function (memo) { var 몸 = 옛통화(memo); return 몸 ? 몸 + '\n' + 줄 : 줄; };
        try { return 옛보내기.apply(this, arguments); }
        finally { window.dh통화붙이기 = 옛통화; }
      }
      var 칸 = document.getElementById('inputMemo');
      if (!칸) return 옛보내기.apply(this, arguments);
      var 원문 = 칸.value;
      칸.value = (원문.trim() ? 원문.trim() + '\n' : '') + 줄;
      try { return 옛보내기.apply(this, arguments); }
      finally { 칸.value = 원문; }
    };
    window.submitForm.__calc = true;
  }
  window.addEventListener('load', 신청감싸기);

  /* 요금표 아래 「+ 핸드폰 유심」 글자 줄 — AI·검색이 읽을 수 있게 화면 파일에 글자로 직접 적어 둔다(숫자 없이).
     여기서는 모양만 입힌다(자바스크립트로 채운 글은 AI 가 못 읽으니 글은 화면 파일에만 둔다). */
  function 유심줄넣기(자리) {
    var c = 자리.getAttribute('data-dh-usim-note');
    var 사 = 정책.통신사[c];
    if (!사) return;
    모양넣기();
    자리.classList.add('dhc-us');
    /* 글은 화면 파일에 그대로 두고, 보이는 자리만 요금표 바로 아래로 옮긴다.
       요금표(.rate-body)는 dh-plans.js 가 다시 그리므로, 다시 그려져 빠지면 또 넣는다. */
    var 판 = 자리.closest('.panel');
    var 몸 = 판 && 판.querySelector('.rate-body');
    if (!몸) return;
    function 자리잡기() {
      var 표 = 몸.querySelector('.rate-wrap');
      if (표 && 표.nextSibling !== 자리) 표.parentNode.insertBefore(자리, 표.nextSibling);
    }
    자리잡기();
    window.addEventListener('load', 자리잡기);
    if (window.MutationObserver) new MutationObserver(자리잡기).observe(몸, { childList: true });
  }

  function 시작() {
    document.querySelectorAll('[data-dh-calc]').forEach(붙이기);
    document.querySelectorAll('[data-dh-usim-note]').forEach(유심줄넣기);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 시작);
  else 시작();
})();
