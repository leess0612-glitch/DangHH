/* ══════════════════════════════════════════════════════════════════════
   가전렌탈 목록·상세 · dh-appl.js  (2026-12-02 새로 만듦)

   ★ 핵심: 같은 제품을 여러 렌탈사가 팔면 렌탈사별 요금·제휴카드를 나란히 보여 줍니다.
   ★ 자료: js/appl/<품목>.js (당현함가전\프로그램\사이트자료.py 가 수수료 엑셀로 만듦 — 손으로 고치지 않음)
           요 한 줄 = [렌탈사 번호, 의무개월, 계약개월, 관리, 가입, 선납금, 월요금, [[프로모 번호, 그 기간 월요금, 시작회차, 끝회차]…]]
   ★ 제휴카드: js/dh-card-benefit.js 의 window.제휴카드자료[코드] (정수기 7곳은 js/card/, 나머지는 js/appl/card-etc.js)
   ★ 화면: 목록 = <div id="가전목록" data-품목="air">, 상세 = window.이가전 (화면에 박아 둔 한 제품 자료)
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var 렌탈사코드 = {
    '코웨이': 'coway', 'SK매직': 'sk', '쿠쿠': 'cuckoo', 'LG구독': 'lg', '청호나이스': 'chungho',
    '현대큐밍': 'qming', '교원웰스': 'wells', '렌탈페이': 'rp', '링크온': 'lk', '스마트렌탈': 'sm',
    'BS렌탈': 'bs', '이니렌탈': 'ini', 'LG헬로렌탈': 'hl', '삼성구독': 'ss', 'KT렌탈': 'kt',
    '캐리어': 'cr', '현대유버스': 'ub', '세스코': 'cs', '바디프랜드': 'bf'
  };
  var 품목이름 = { air: '공기청정기', bidet: '비데', mattress: '매트리스', bed: '침대·프레임' };

  function 돈(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function 막(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function 기간(개월) {
    개월 = +개월 || 0;
    return 개월 % 12 === 0 ? (개월 / 12) + '년' : 개월 + '개월';
  }
  function 카드할인(렌탈사) {
    var 카 = (window.제휴카드자료 || {})[렌탈사코드[렌탈사]];
    return 카 ? 카.깎을돈 || 0 : 0;
  }
  /* 사이트 뿌리 — 우리 서버에 둔 그림(img/appl/…)은 화면 깊이와 관계없이 여기서 찾습니다 */
  var 뿌리 = ((document.currentScript && document.currentScript.src) || '').replace(/js\/dh-appl\.js.*$/, '');
  function 그림주소(x) { return !x ? '' : /^(https?:)?\/\//.test(x) ? x : (window.가전그림뿌리 || 뿌리) + x.replace(/^\//, ''); }
  function 사진칸(s, 클래스) {
    if (!s.사진) return '<span class="ap-noimg ' + (클래스 || '') + '" aria-hidden="true">' + 막(s.브) + '</span>';
    return '<img class="' + (클래스 || '') + '" src="' + 막(그림주소(s.사진)) + '" alt="' + 막(s.이) + '" loading="lazy" referrerpolicy="no-referrer">';
  }
  /* 한 상품의 최저 — 선납 없는 조건 중 가장 싼 월요금, 카드 적용가는 렌탈사마다 그 렌탈사 카드로 */
  function 최저셈(s, 거르개) {
    var 최 = null, 카최 = null;
    s.요.forEach(function (o) {
      if (o[5] || (o[4] !== '신규' && s.요.some(function (x) { return x[4] === '신규'; }))) return;
      if (거르개 && 거르개.약정 && String(o[1]) !== 거르개.약정) return;
      if (거르개 && 거르개.약정들 && 거르개.약정들.length && 거르개.약정들.indexOf(String(o[1])) < 0) return;
      var 사 = s.사[o[0]];
      if (거르개 && 거르개.렌탈사 && 사 !== 거르개.렌탈사) return;
      if (거르개 && 거르개.렌탈사들 && 거르개.렌탈사들.length && 거르개.렌탈사들.indexOf(사) < 0) return;
      if (최 == null || o[6] < 최) 최 = o[6];
      var 카 = Math.max(0, o[6] - 카드할인(사));
      if (카최 == null || 카 < 카최) 카최 = 카;
    });
    return { 값: 최, 카드: 카최 };
  }

  /* ══════════════ 목록 ══════════════
     2026-12-04 다시 짬(사장님 「컴퓨터에선 왼쪽에 필터창」) — 왼쪽 거르개 + 오른쪽 결과.
     컴퓨터: 왼쪽 거르개 칸(따라 내려옴) · 폰: 「필터」 단추 → 아래에서 올라오는 거르개 창.
     한 묶음 안은 「또는」, 묶음끼리는 「그리고」. 칸 옆 숫자는 다른 묶음 조건을 넣은 뒤 남는 수. */
  var 가격구간 = [['~2', '2만원 이하', 0, 20000], ['2~3', '2만~3만원', 20001, 30000], ['3~5', '3만~5만원', 30001, 50000], ['5~7', '5만~7만원', 50001, 70000], ['7~10', '7만~10만원', 70001, 100000], ['10~', '10만원 넘게', 100001, 1e9]];
  function 목록() {
    var 틀 = document.getElementById('가전목록');
    if (!틀) return;
    var 품 = 틀.getAttribute('data-품목');
    var 자료 = (window.가전자료 || {})[품];
    if (!자료) { 틀.innerHTML = '<p class="ap-empty">자료를 불러오지 못했습니다.</p>'; return; }
    var 상품 = 자료.상품;
    /* 12/9 품목별 사양 필터(냉장고 용량·도어·기능 등): 자료.규칙 = [[키, 이름, [값 순서]]], 상품.규 = {키: [값]} */
    var 규칙 = 자료.규칙 || [], 규키 = 규칙.map(function (r) { return r[0]; });
    var 묶음들 = ['렌탈사', '브랜드'].concat(규키, ['약정', '가격']);
    var 상태 = { 렌탈사: [], 브랜드: [], 약정: [], 가격: [], 여럿: false, 검색: '', 정렬: '추천', 보일수: 24 };
    var 펼침 = { 렌탈사: true, 브랜드: true, 약정: true, 가격: true };
    /* 12/17 사장님 — 추천순 맨 앞 브랜드. 코웨이 화면(rental-c·water-c)으로 들어온 손님(dh_door=coway)은 모든 품목 코웨이 먼저
       (공기청정기는 그다음 LG), 일반 손님은 공기청정기 LG → 코웨이, 매트리스 쿠쿠 먼저. 나머지는 원래 추천순(렌탈사 많은 순·싼 순). */
    var 문 = '';
    try { 문 = sessionStorage.getItem('dh_door') || (sessionStorage.getItem('dh_coway_door') === '1' ? 'coway' : ''); } catch (e) {}
    var 앞순서 = 문 === 'coway' ? (품 === 'air' ? ['코웨이', 'LG'] : ['코웨이']) : ({ air: ['LG', '코웨이'], mattress: ['쿠쿠'] }[품] || []);
    function 앞(s) { var i = 앞순서.indexOf(s.브); return i < 0 ? 앞순서.length : i; }
    규키.forEach(function (k) { 상태[k] = []; 펼침[k] = true; });
    function 규값(s, k) { return (s.규 && s.규[k]) || []; }
    var 더보기 = { 렌탈사: false, 브랜드: false };

    function 최저(s) { return 최저셈(s, { 렌탈사들: 상태.렌탈사, 약정들: 상태.약정 }); }
    function 맞나(s, 뺄) {
      if (뺄 !== '렌탈사' && 상태.렌탈사.length && !s.사.some(function (x) { return 상태.렌탈사.indexOf(x) >= 0; })) return false;
      if (뺄 !== '브랜드' && 상태.브랜드.length && 상태.브랜드.indexOf(s.브 || '기타') < 0) return false;
      if (뺄 !== '약정' && 상태.약정.length && !s.요.some(function (o) { return 상태.약정.indexOf(String(o[1])) >= 0; })) return false;
      for (var i = 0; i < 규키.length; i++) {
        var gk = 규키[i];
        if (뺄 !== gk && 상태[gk].length && !규값(s, gk).some(function (v) { return 상태[gk].indexOf(v) >= 0; })) return false;
      }
      if (상태.여럿 && s.사.length < 2) return false;
      if (상태.검색) {
        var 낱말 = 상태.검색.toLowerCase().replace(/\s+/g, '');
        if ((s.이 + s.모 + s.브).toLowerCase().replace(/\s+/g, '').indexOf(낱말) < 0) return false;
      }
      if (뺄 !== '가격' && 상태.가격.length) {
        var 값 = 최저(s).값;
        if (값 == null || !가격구간.some(function (g) { return 상태.가격.indexOf(g[0]) >= 0 && 값 >= g[2] && 값 <= g[3]; })) return false;
      }
      return true;
    }
    /* 묶음별 칸 목록과 숫자 — 처음 순서는 전체 상품 기준으로 고정(눌러도 칸이 자리를 바꾸지 않게) */
    var 전체수 = {};
    function 세기(키, 대상) {
      var c = {};
      대상.forEach(function (s) {
        if (키 === '렌탈사') s.사.forEach(function (x) { c[x] = (c[x] || 0) + 1; });
        else if (키 === '브랜드') c[s.브 || '기타'] = (c[s.브 || '기타'] || 0) + 1;
        else if (키 === '약정') { var 본 = {}; s.요.forEach(function (o) { if (!본[o[1]]) { 본[o[1]] = 1; c[o[1]] = (c[o[1]] || 0) + 1; } }); }
        else if (규키.indexOf(키) >= 0) 규값(s, 키).forEach(function (x) { c[x] = (c[x] || 0) + 1; });
        else if (키 === '가격') { var v = 최저(s).값; 가격구간.forEach(function (g) { if (v != null && v >= g[2] && v <= g[3]) c[g[0]] = (c[g[0]] || 0) + 1; }); }
      });
      return c;
    }
    묶음들.forEach(function (키) {
      var c = 세기(키, 상품), 열 = Object.keys(c);
      if (키 === '약정') 열.sort(function (a, b) { return a - b; });
      else if (키 === '가격') 열 = 가격구간.map(function (g) { return g[0]; }).filter(function (k) { return c[k]; });
      else if (규키.indexOf(키) >= 0) 열 = 규칙[규키.indexOf(키)][2].filter(function (k) { return c[k]; });
      else 열.sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b, 'ko'); });
      전체수[키] = 열;
    });
    function 칸이름(키, k) {
      if (키 === '약정') return 기간(k);
      if (키 === '가격') return 가격구간.filter(function (g) { return g[0] === k; })[0][1];
      return k;
    }
    var 묶음이름 = { 렌탈사: '렌탈사', 브랜드: '브랜드', 약정: '약정 기간', 가격: '월 렌탈료' };
    규칙.forEach(function (r) { 묶음이름[r[0]] = r[1]; });
    var 화살 = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

    틀.innerHTML =
      '<div class="ap-shop">' +
        '<div class="ap-side-dim" id="가전거르개가림" hidden></div>' +
        '<aside class="ap-side" id="가전거르개" aria-label="상품 거르기">' +
          '<div class="ap-side-head"><h2>필터</h2>' +
            '<button type="button" class="ap-reset" data-할="초기화">초기화</button>' +
            '<button type="button" class="ap-side-x" data-할="닫기" aria-label="필터 닫기"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
          '<div class="ap-side-scroll">' +
            '<div class="ap-side-search"><input type="search" placeholder="제품명·모델명" data-키="검색" aria-label="제품명·모델명 검색" enterkeyhint="search"></div>' +
            '<label class="ap-multi"><input type="checkbox" data-키="여럿"><span>여러 렌탈사 요금 비교 가능</span></label>' +
            '<div id="가전묶음"></div>' +
          '</div>' +
          '<div class="ap-side-foot"><button type="button" class="ap-side-go" data-할="닫기" id="가전보기단추">상품 보기</button></div>' +
        '</aside>' +
        '<div class="ap-main">' +
          '<div class="ap-bar">' +
            '<p class="ap-count" id="가전수" aria-live="polite"></p>' +
            '<div class="ap-sort" role="group" aria-label="정렬">' +
              [['추천', '추천순'], ['낮은', '낮은 가격순'], ['높은', '높은 가격순']].map(function (x, i) {
                return '<button type="button" data-정렬="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>';
              }).join('') +
            '</div>' +
            '<button type="button" class="ap-filter-btn" data-할="열기" aria-controls="가전거르개"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>필터<em id="가전거르개수" hidden></em></button>' +
          '</div>' +
          '<div class="ap-chips" id="가전고른것"></div>' +
          '<div class="ap-grid" id="가전칸"></div>' +
          '<div class="ap-more-wrap"><button type="button" class="ap-more" id="가전더보기">상품 더 보기</button></div>' +
        '</div>' +
      '</div>';

    var 옆 = document.getElementById('가전거르개'), 가림 = document.getElementById('가전거르개가림');
    function 창열기() { 옆.classList.add('open'); 가림.hidden = false; document.documentElement.classList.add('ap-lock'); var x = 옆.querySelector('.ap-side-x'); if (x) x.focus(); }
    function 창닫기() { 옆.classList.remove('open'); 가림.hidden = true; document.documentElement.classList.remove('ap-lock'); }
    가림.addEventListener('click', 창닫기);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && 옆.classList.contains('open')) 창닫기(); });

    틀.addEventListener('click', function (e) {
      var t = e.target.closest('[data-할],[data-정렬],[data-묶음열기],[data-더],[data-뺌]');
      if (!t) return;
      if (t.hasAttribute('data-정렬')) {
        상태.정렬 = t.getAttribute('data-정렬');
        Array.prototype.forEach.call(틀.querySelectorAll('[data-정렬]'), function (b) { b.setAttribute('aria-pressed', String(b === t)); });
        상태.보일수 = 24; return 그리기();
      }
      if (t.hasAttribute('data-묶음열기')) { var k = t.getAttribute('data-묶음열기'); 펼침[k] = !펼침[k]; return 묶음그리기(); }
      if (t.hasAttribute('data-더')) { var d = t.getAttribute('data-더'); 더보기[d] = !더보기[d]; return 묶음그리기(); }
      if (t.hasAttribute('data-뺌')) {
        var 뺌 = t.getAttribute('data-뺌').split('|');
        if (뺌[0] === '여럿') { 상태.여럿 = false; 틀.querySelector('[data-키="여럿"]').checked = false; }
        else if (뺌[0] === '검색') { 상태.검색 = ''; 틀.querySelector('[data-키="검색"]').value = ''; }
        else 상태[뺌[0]] = 상태[뺌[0]].filter(function (v) { return v !== 뺌[1]; });
        상태.보일수 = 24; return 모두그리기();
      }
      var 할 = t.getAttribute('data-할');
      if (할 === '열기') 창열기();
      if (할 === '닫기') 창닫기();
      if (할 === '초기화') {
        묶음들.forEach(function (k) { 상태[k] = []; }); 상태.여럿 = false; 상태.검색 = '';
        틀.querySelector('[data-키="검색"]').value = ''; 틀.querySelector('[data-키="여럿"]').checked = false;
        상태.보일수 = 24; 모두그리기();
      }
    });
    틀.addEventListener('change', function (e) {
      var t = e.target;
      if (t.getAttribute('data-키') === '여럿') { 상태.여럿 = t.checked; 상태.보일수 = 24; return 모두그리기(); }
      var 묶 = t.getAttribute('data-칸');
      if (!묶) return;
      var 열 = 상태[묶].filter(function (v) { return v !== t.value; });
      if (t.checked) 열.push(t.value);
      상태[묶] = 열; 상태.보일수 = 24; 모두그리기();
    });
    var 검색예약;
    틀.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-키') !== '검색') return;
      clearTimeout(검색예약);
      검색예약 = setTimeout(function () { 상태.검색 = e.target.value.trim(); 상태.보일수 = 24; 모두그리기(); }, 150);
    });
    document.getElementById('가전더보기').addEventListener('click', function () { 상태.보일수 += 24; 그리기(); });

    function 묶음그리기() {
      document.getElementById('가전묶음').innerHTML = 묶음들.map(function (키) {
        var 열 = 전체수[키];
        if (열.length < 2) return '';
        var c = 세기(키, 상품.filter(function (s) { return 맞나(s, 키); }));
        var 많음 = (키 === '렌탈사' || 키 === '브랜드') && 열.length > 8, 보일 = 많음 && !더보기[키] ? 열.slice(0, 8) : 열;
        /* 고른 칸은 접혀 있어도 늘 보이게 */
        /* 다른 조건 때문에 0개가 된 칸은 숨김(고른 칸은 그대로) — 렌탈사를 고르면 브랜드 목록이 그 렌탈사 것만 남게 */
        var 다 = 열.filter(function (k) { return c[k] || 상태[키].indexOf(k) >= 0; });
        if (다.length < 2 && !상태[키].length) return '';
        많음 = (키 === '렌탈사' || 키 === '브랜드') && 다.length > 8; 보일 = 많음 && !더보기[키] ? 다.slice(0, 8) : 다;
        if (많음 && !더보기[키]) 상태[키].forEach(function (v) { if (보일.indexOf(v) < 0) 보일 = 보일.concat([v]); });
        var 고른수 = 상태[키].length;
        return '<section class="ap-fg' + (펼침[키] ? ' on' : '') + '">' +
          '<h3><button type="button" class="ap-fg-head" data-묶음열기="' + 키 + '" aria-expanded="' + 펼침[키] + '">' +
            묶음이름[키] + (고른수 ? '<em>' + 고른수 + '</em>' : '') + 화살 + '</button></h3>' +
          '<div class="ap-fg-body"' + (펼침[키] ? '' : ' hidden') + '>' +
            '<ul class="ap-opts-list' + (키 === '약정' ? ' ap-two' : '') + '">' + 보일.map(function (k) {
              var 켬 = 상태[키].indexOf(k) >= 0, n = c[k] || 0;
              return '<li><label class="ap-ck' + (!n && !켬 ? ' zero' : '') + '"><input type="checkbox" data-칸="' + 키 + '" value="' + 막(k) + '"' + (켬 ? ' checked' : '') + '>' +
                '<span class="nm">' + 막(칸이름(키, k)) + '</span><span class="n">' + n + '</span></label></li>';
            }).join('') + '</ul>' +
            (많음 ? '<button type="button" class="ap-fg-more" data-더="' + 키 + '">' + (더보기[키] ? '접기' : '전체 ' + 다.length + '개 보기') + '</button>' : '') +
          '</div></section>';
      }).join('');
    }
    function 고른것그리기() {
      var 칩 = [];
      묶음들.forEach(function (키) { 상태[키].forEach(function (v) { 칩.push([키 + '|' + v, 칸이름(키, v)]); }); });
      if (상태.여럿) 칩.push(['여럿', '여러 렌탈사 비교 가능']);
      if (상태.검색) 칩.push(['검색', '“' + 상태.검색 + '”']);
      var 판 = document.getElementById('가전고른것');
      판.innerHTML = 칩.length ? 칩.map(function (x) {
        return '<button type="button" class="ap-chip" data-뺌="' + 막(x[0]) + '" aria-label="' + 막(x[1]) + ' 조건 빼기">' + 막(x[1]) +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      }).join('') + '<button type="button" class="ap-chip-reset" data-할="초기화">모두 지우기</button>' : '';
      var 수 = document.getElementById('가전거르개수');
      수.hidden = !칩.length; 수.textContent = 칩.length;
    }
    function 그리기() {
      var 남 = 상품.filter(function (s) { return 맞나(s); })
        .map(function (s) { return { s: s, 최: 최저(s) }; })
        .filter(function (x) { return x.최.값 != null; });
      if (상태.정렬 === '낮은') 남.sort(function (a, b) { return a.최.값 - b.최.값; });
      else if (상태.정렬 === '높은') 남.sort(function (a, b) { return b.최.값 - a.최.값; });
      else 남.sort(function (a, b) { return (앞(a.s) - 앞(b.s)) || (b.s.사.length - a.s.사.length) || (a.최.값 - b.최.값); });
      document.getElementById('가전수').innerHTML = '총 <b>' + 돈(남.length) + '</b>개';
      document.getElementById('가전보기단추').textContent = '상품 ' + 돈(남.length) + '개 보기';
      document.getElementById('가전칸').innerHTML = 남.slice(0, 상태.보일수).map(function (x) {
        var s = x.s, 사들 = s.사.slice(0, 3).join(' · ') + (s.사.length > 3 ? ' 외 ' + (s.사.length - 3) + '곳' : '');
        return '<a class="ap-card" href="' + 막(s.k) + '/">' +
          '<div class="ap-card-img">' + 사진칸(s) +
            (s.사.length > 1 ? '<span class="ap-card-tag">렌탈사 ' + s.사.length + '곳 비교</span>' : '') + '</div>' +
          '<div class="ap-card-body">' +
            '<p class="ap-card-brand"><b>' + 막(s.브) + '</b>' + (s.모 ? '<span>' + 막(s.모) + '</span>' : '') + '</p>' +
            '<h3 class="ap-card-name">' + 막(s.이) + '</h3>' +
            '<div class="ap-card-price"><span class="k">월 렌탈료</span><span class="v"><b>' + 돈(x.최.값) + '</b>원~</span></div>' +
            (x.최.카드 < x.최.값 ? '<div class="ap-card-cardp"><span class="k">제휴카드 할인 시</span><span class="v"><b>' + 돈(x.최.카드) + '</b>원~</span></div>' : '') +
            '<p class="ap-card-co">' + 막(사들) + '</p>' +
          '</div></a>';
      }).join('') || '<div class="ap-empty"><p>조건에 맞는 상품이 없습니다.</p><button type="button" class="ap-more" data-할="초기화">조건 모두 지우기</button></div>';
      document.getElementById('가전더보기').hidden = 남.length <= 상태.보일수;
    }
    function 모두그리기() { 묶음그리기(); 고른것그리기(); 그리기(); }
    /* 제휴카드 파일은 뒤에 읽히므로 다 읽힌 뒤 한 번 더 그립니다 */
    모두그리기();
    window.addEventListener('load', 그리기);
  }

  /* ══════════════ 상세 ══════════════ */
  function 상세() {
    var s = window.이가전;
    var 틀 = document.getElementById('가전상세');
    if (!s || !틀) return;
    var 고름 = { 사: null, 약: null, 관: null, 가: null, 선: null };

    /* 처음 조건: 선납 없는 가장 싼 조건 */
    /* 처음 조건: 선납 없는 「신규」 가입 중 가장 싼 것(타사보상·패키지·결합은 손님이 골라야 함) */
    var 처음 = s.요.filter(function (o) { return !o[5] && o[4] === '신규'; }).sort(function (a, b) { return a[6] - b[6]; })[0] ||
               s.요.filter(function (o) { return !o[5]; }).sort(function (a, b) { return a[6] - b[6]; })[0] || s.요[0];
    고름.사 = 처음[0]; 고름.약 = 처음[1]; 고름.관 = 처음[3]; 고름.가 = 처음[4]; 고름.선 = 처음[5];

    function 맞는(조건) {
      return s.요.filter(function (o) {
        return (조건.사 == null || o[0] === 조건.사) && (조건.약 == null || o[1] === 조건.약) &&
               (조건.관 == null || o[3] === 조건.관) && (조건.가 == null || o[4] === 조건.가) &&
               (조건.선 == null || o[5] === 조건.선);
      });
    }
    /* 한 칸을 바꾸면 나머지 칸은 되도록 그대로, 안 되면 가장 싼 조합으로 맞춥니다 */
    function 맞추기(바꾼) {
      var 순서 = ['사', '약', '관', '가', '선'];
      var 칸 = { 사: 0, 약: 1, 관: 3, 가: 4, 선: 5 };
      var 앞 = {};
      순서.forEach(function (k) {
        앞[k] = 고름[k];
        var 후보 = 맞는(앞);
        if (!후보.length) {
          var 느슨 = {}; 순서.slice(0, 순서.indexOf(k)).forEach(function (j) { 느슨[j] = 고름[j]; });
          var 싼 = 맞는(느슨).sort(function (a, b) { return (a[5] - b[5]) || (a[6] - b[6]); })[0];
          고름[k] = 싼 ? 싼[칸[k]] : 고름[k];
          앞[k] = 고름[k];
        }
      });
    }
    function 지금() { return 맞는(고름)[0]; }

    /* ★ 12/18 카톡 고른 내용(js/dh-track.js) — 가전 상세는 정수기 상세처럼 카톡 복사는 안 하고 광고 분석 창고에만 남김.
       처음부터 가장 싼 조건이 눌린 채 열리므로 손님이 직접 단추를 누른 뒤에만 */
    var 직접고름 = false;
    틀.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.it-opt, .ap-pick')) 직접고름 = true; }, true);
    window.DH_KK_PICKS = window.DH_KK_PICKS || {};
    window.DH_KK_PICKS.appl = function () {
      try {
        var o = 지금(); if (!직접고름 || !o) return '';
        return '[가전 상세] ' + [s.브 + ' ' + s.이 + (s.모 ? ' (' + s.모 + ')' : ''), s.사[o[0]], 기간(o[1]), o[3], o[4], o[5] ? '선납' : '',
          o[6] != null ? '월 ' + Number(o[6]).toLocaleString('ko-KR') + '원' : ''].filter(Boolean).join(' · ');
      } catch (e) { return ''; }
    };

    function 단추줄(이름, 키, 값들, 보기, 덧) {
      if (값들.length < 2 && 키 !== '사') return '';
      return '<div class="it-row ap-opt-row"><span class="it-label">' + 이름 + (덧 || '') + '</span>' +
        '<div class="it-opts ap-opts" data-고르개="' + 키 + '">' + 값들.map(function (v) {
          return '<button type="button" class="it-opt' + '" aria-pressed="' + (고름[키] === v) +
            '" data-값="' + 막(JSON.stringify(v)) + '">' + 보기(v) + '</button>';
        }).join('') + '</div></div>';
    }
    function 값모음(i, 조건) {
      var 본 = [], 결 = [];
      맞는(조건 || {}).forEach(function (o) { var k = JSON.stringify(o[i]); if (본.indexOf(k) < 0) { 본.push(k); 결.push(o[i]); } });
      return 결;
    }

    function 그리기() {
      var o = 지금();
      var 사 = s.사[o[0]];
      var 카 = 카드할인(사);
      var 사값들 = 값모음(0);
      사값들.sort(function (a, b) { return 최저셈(s, { 렌탈사: s.사[a] }).값 - 최저셈(s, { 렌탈사: s.사[b] }).값; });
      var 약값들 = 값모음(1, { 사: 고름.사 }).sort(function (a, b) { return a - b; });
      var 관값들 = 값모음(3, { 사: 고름.사, 약: 고름.약 });
      var 가값들 = 값모음(4, { 사: 고름.사, 약: 고름.약, 관: 고름.관 }).sort(function (a, b) { return (a === '신규' ? -1 : 0) - (b === '신규' ? -1 : 0); });
      var 선값들 = 값모음(5, { 사: 고름.사, 약: 고름.약, 관: 고름.관, 가: 고름.가 }).sort(function (a, b) { return a - b; });
      var 프 = (o[7] || []).map(function (p) { return { 글: s.프[p[0]], 값: p[1], 시: p[2], 끝: p[3] }; });
      var 첫프 = 프.filter(function (p) { return p.시 === 1 || p.시 === 2; })[0] || 프[0];

      var 계약덧 = o[2] && o[2] !== o[1] ? ' <em class="it-term">· 소유권 이전 ' + 기간(o[2]) + '</em>' : '';
      document.getElementById('가전조건').innerHTML =
        단추줄('렌탈사', '사', 사값들, function (v) {
          var 최 = 최저셈(s, { 렌탈사: s.사[v] }).값;
          return '<span class="ap-co">' + 막(s.사[v]) + '</span>' + (사값들.length > 1 ? '<small>' + 돈(최) + '원~</small>' : '');
        }) +
        단추줄('약정', '약', 약값들, function (v) { return 기간(v); }, 계약덧) +
        단추줄('관리', '관', 관값들, function (v) { return 막(v || '기본'); }) +
        단추줄('가입 조건', '가', 가값들, function (v) { return 막(v); }) +
        단추줄('선납', '선', 선값들, function (v) { return v ? 돈(v) + '원' : '없음'; });

      var 총 = o[6] * (o[2] || o[1]) + (o[5] || 0);
      document.getElementById('가전요금').innerHTML =
        '<div class="ap-price-main"><span class="ap-price-key">월 렌탈료</span>' +
          '<span class="ap-price-val"><b>' + 돈(o[6]) + '</b>원</span></div>' +
        (프.length ? '<ul class="ap-promo">' + 프.map(function (p) {
          var 값글 = 돈(p.값) + '원';
          return '<li><em>프로모션</em>' + 막(p.글) + (p.값 != null && p.값 !== o[6] && p.글.indexOf(값글) < 0 ? ' → 월 ' + 값글 : '') + '</li>';
        }).join('') + '</ul>' : '') +
        (카 ? '<button type="button" class="ap-card-line" id="가전카드열기"><span>' + 막(사) + ' 제휴카드</span>' +
              '<span>전월 30만원 이상 최대 <b>' + 돈(카) + '원</b> 할인 → 월 <b>' + 돈(Math.max(0, o[6] - 카)) + '원</b></span></button>' : '') +
        '<p class="ap-total">' + 기간(o[2] || o[1]) + ' 기본 총 납부액 <b>' + 돈(총) + '원</b>' +
          (o[5] ? ' (선납 ' + 돈(o[5]) + '원 포함)' : '') + '</p>' +
        '<p class="ap-note">제휴카드 할인은 카드사 실적 조건을 채울 때 적용되며 계약 요금은 할인 전 금액입니다. 최종 조건은 상담에서 확인해 드립니다.</p>';
      var 카단추 = document.getElementById('가전카드열기');
      if (카단추) 카단추.addEventListener('click', function () { 카드창열기(사); });

      비교표();
      if (window.아래띠) {
        /* 프로모션이 없으면 띠의 「프로모션가」 이름을 「월 렌탈료」로 */
        var 띠이름 = document.querySelector('#아래띠 .bar-now .bar-key');
        if (띠이름 && 띠이름.firstChild && 띠이름.firstChild.nodeType === 3) 띠이름.firstChild.nodeValue = 첫프 ? '프로모션가' : '월 렌탈료';
        window.아래띠.값바꾸기({
          정상: o[6], 프로모션: 첫프 && 첫프.값 != null ? 첫프.값 : o[6],
          카드: Math.max(0, (첫프 && 첫프.값 != null ? 첫프.값 : o[6]) - 카), 딱지: 첫프 ? 첫프.글 : ''
        });
      }
    }

    /* 렌탈사별 요금 비교 — 약정마다 그 렌탈사의 가장 싼 월요금(선납 없음) */
    function 비교표() {
      var 칸 = document.getElementById('가전비교');
      if (!칸) return;
      var 약들 = 값모음(1).sort(function (a, b) { return a - b; });
      var 표 = s.사.map(function (사, i) {
        var 줄 = 약들.map(function (약) {
          var 값 = null;
          /* 맨 위 「○원~」(최저셈)과 같은 기준: 신규 가입 줄이 있으면 신규만(결합·타사보상은 손님이 골라야 함, 12/18 검수) */
          var 신규있음 = s.요.some(function (x) { return x[4] === '신규'; });
          s.요.forEach(function (o) { if (o[0] === i && o[1] === 약 && !o[5] && (!신규있음 || o[4] === '신규') && (값 == null || o[6] < 값)) 값 = o[6]; });
          return 값;
        });
        return { 사: 사, i: i, 줄: 줄, 카: 카드할인(사) };
      });
      var 열최저 = 약들.map(function (_, j) {
        var m = null; 표.forEach(function (r) { if (r.줄[j] != null && (m == null || r.줄[j] < m)) m = r.줄[j]; }); return m;
      });
      칸.innerHTML =
        '<h2 class="ap-h2">렌탈사별 월 렌탈료 비교</h2>' +
        '<p class="ap-sub">' + (s.사.length > 1 ? s.사.length + '곳 렌탈사의 약정별 가장 낮은 월 렌탈료입니다(신규 가입·선납 없음, 제휴카드 할인 전).'
                                                 : '약정별 가장 낮은 월 렌탈료입니다(신규 가입·선납 없음, 제휴카드 할인 전).') + '</p>' +
        '<div class="ap-table-wrap"><table class="ap-table"><thead><tr><th scope="col">렌탈사</th>' +
        약들.map(function (약) { return '<th scope="col">' + 기간(약) + '</th>'; }).join('') +
        '<th scope="col">제휴카드</th><th scope="col"><span class="ap-sr">고르기</span></th></tr></thead><tbody>' +
        표.map(function (r) {
          return '<tr' + (r.i === 고름.사 ? ' class="on"' : '') + '><th scope="row">' + 막(r.사) + '</th>' +
            r.줄.map(function (v, j) {
              return '<td' + (v != null && v === 열최저[j] && 표.length > 1 ? ' class="low"' : '') + '>' + (v == null ? '–' : 돈(v)) + '</td>';
            }).join('') +
            '<td class="cd">' + (r.카 ? '최대 ' + 돈(r.카) : '–') + '</td>' +
            '<td><button type="button" class="ap-pick" data-사="' + r.i + '">' + (r.i === 고름.사 ? '선택됨' : '선택') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      칸.querySelectorAll('.ap-pick').forEach(function (b) {
        b.addEventListener('click', function () {
          고름.사 = +b.getAttribute('data-사'); 맞추기('사'); 그리기();
          document.getElementById('가전조건').scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
      총액비교();
    }

    /* 조건 두 개 총 납부액 비교 = 월 렌탈료 × 계약 기간 + 선납 */
    var 비교고름 = null;
    function 조건글(o) {
      return s.사[o[0]] + ' · ' + 기간(o[1]) + (o[3] ? ' · ' + o[3] : '') + (o[4] && o[4] !== '신규' ? ' · ' + o[4] : '') +
        (o[5] ? ' · 선납 ' + 돈(o[5]) : '') + ' · 월 ' + 돈(o[6]) + '원';
    }
    function 총액비교() {
      var 칸 = document.getElementById('가전총액');
      if (!칸) return;
      var 열 = s.요.slice().sort(function (a, b) { return (a[0] - b[0]) || (a[1] - b[1]) || (a[6] - b[6]); });
      if (열.length < 2) { 칸.innerHTML = ''; return; }
      if (!비교고름) {
        var 지 = 지금();
        /* 조건 2 = 같은 약정의 다른 렌탈사 중 가장 싼 것 → 없으면 같은 렌탈사의 다른 약정 */
        var 후보 = 열.filter(function (o) { return o !== 지 && !o[5]; });
        var 둘째 = 후보.filter(function (o) { return o[0] !== 지[0] && o[1] === 지[1]; }).sort(function (a, b) { return a[6] - b[6]; })[0] ||
                   후보.filter(function (o) { return o[0] === 지[0]; }).sort(function (a, b) { return a[6] - b[6]; })[0] || 후보[0] || 열[0];
        비교고름 = [열.indexOf(지), 열.indexOf(둘째)];
      }
      function 고르개(n) {
        return '<select data-n="' + n + '" aria-label="비교 조건 ' + (n + 1) + '">' + 열.map(function (o, i) {
          return '<option value="' + i + '"' + (비교고름[n] === i ? ' selected' : '') + '>' + 막(조건글(o)) + '</option>';
        }).join('') + '</select>';
      }
      function 줄(이름, f) {
        return '<tr><th scope="row">' + 이름 + '</th>' + 비교고름.map(function (i) { return '<td>' + f(열[i]) + '</td>'; }).join('') + '</tr>';
      }
      var 총 = function (o) { return o[6] * (o[2] || o[1]) + (o[5] || 0); };
      칸.innerHTML =
        '<h2 class="ap-h2">조건별 총 납부액 비교</h2>' +
        '<p class="ap-sub">기본 총액 = 월 렌탈료 × 계약 기간 + 최초 선납액. 제휴카드 할인·프로모션은 넣지 않았습니다.</p>' +
        '<div class="ap-total-pick"><label><span>조건 1</span>' + 고르개(0) + '</label><label><span>조건 2</span>' + 고르개(1) + '</label></div>' +
        '<div class="ap-table-wrap"><table class="ap-table ap-table-2"><thead><tr><th scope="col">항목</th><th scope="col">조건 1</th><th scope="col">조건 2</th></tr></thead><tbody>' +
        줄('렌탈사', function (o) { return 막(s.사[o[0]]); }) +
        줄('월 렌탈료', function (o) { return 돈(o[6]) + '원'; }) +
        줄('약정', function (o) { return 기간(o[1]); }) +
        줄('계약 기간', function (o) { return 기간(o[2] || o[1]); }) +
        줄('최초 선납액', function (o) { return 돈(o[5]) + '원'; }) +
        줄('관리', function (o) { return 막(o[3] || '기본'); }) +
        줄('기본 총 납부액', function (o) { return '<b>' + 돈(총(o)) + '원</b>'; }) +
        '</tbody></table></div>' +
        (function () {
          var a = 총(열[비교고름[0]]), b = 총(열[비교고름[1]]);
          if (a === b) return '<p class="ap-diff">두 조건의 기본 총 납부액이 같습니다.</p>';
          return '<p class="ap-diff">조건 ' + (a < b ? 1 : 2) + '이 기본 총 납부액 기준 <b>' + 돈(Math.abs(a - b)) + '원</b> 적습니다.</p>';
        })();
      칸.querySelectorAll('select').forEach(function (sel) {
        sel.addEventListener('change', function () { 비교고름[+sel.getAttribute('data-n')] = +sel.value; 총액비교(); });
      });
    }

    /* 제휴카드 창 — dh-card-benefit.js 가 만든 틀(#카드창)에 그 렌탈사 표를 넣습니다 */
    function 카드창열기(사) {
      var 카 = (window.제휴카드자료 || {})[렌탈사코드[사]];
      var 창 = document.getElementById('카드창'), 몸 = document.getElementById('카드몸통');
      if (!카 || !창 || !몸) return;
      document.getElementById('카드제목').textContent = 사 + ' 제휴카드';
      document.getElementById('카드모델').textContent = 카.기준 + ' 기준 최대 ' + 돈(카.깎을돈) + '원 할인';
      몸.innerHTML = 카.표();
      몸.scrollTop = 0; 창.classList.add('open'); document.body.classList.add('pop-open');
    }
    document.addEventListener('click', function (e) {
      var 창 = document.getElementById('카드창');
      if (!창) return;
      if (e.target.closest('#카드닫기') || e.target === 창) { 창.classList.remove('open'); document.body.classList.remove('pop-open'); }
    });

    틀.addEventListener('click', function (e) {
      var b = e.target.closest('.ap-opts .it-opt');
      if (!b) return;
      var 키 = b.parentNode.getAttribute('data-고르개');
      고름[키] = JSON.parse(b.getAttribute('data-값'));
      맞추기(키);
      그리기();
    });

    function 견적받기() {
      var o = 지금();
      if (typeof window.고른제품담기 === 'function') {
        window.고른제품담기([{
          사진: null, 브랜드: s.브, 이름: s.이, 모델: s.모,
          조건: [s.사[o[0]], 기간(o[1]) + ' 약정', o[3], o[4] !== '신규' ? o[4] : '', o[5] ? '선납 ' + 돈(o[5]) + '원' : '']
            .filter(Boolean).join(' · '),
          값: { 기본: o[6], 프모: o[6], 카드: Math.max(0, o[6] - 카드할인(s.사[o[0]])) }
        }]);
      }
      if (typeof window.렌탈신청창열기 === 'function') window.렌탈신청창열기();
    }
    if (window.아래띠 && window.아래띠.만들기) window.아래띠.만들기({ 갈래: '상세', 누르면: 견적받기 });
    var 신청 = document.getElementById('가전신청');
    if (신청) 신청.addEventListener('click', 견적받기);
    그리기();
    window.addEventListener('load', 그리기);
  }

  function 목록띠() {
    if (document.getElementById('가전목록') && window.아래띠 && window.아래띠.만들기) {
      window.아래띠.만들기({ 갈래: '목록', 누르면: function () { if (window.렌탈신청창열기) window.렌탈신청창열기(); } });
    }
  }
  document.addEventListener('DOMContentLoaded', function () { 목록(); 목록띠(); 상세(); });
})();
