/* ══════════════════════════════════════════════════════════════════
   전환추적 공용 부품 · dh-track.js   (2026-09-28 만듦)
   화면 425장이 머리 부분에 똑같이 복사해 갖고 있던 코드를 한 곳으로 모은 것입니다.
   ★ 화면마다 다른 것은 「이 화면을 통계에서 부를 이름」 한 줄뿐입니다.
     화면 쪽에 이렇게 남겨 두고, 이 파일보다 **먼저** 읽히게 둡니다:
         <script>var DH_PAGE = 'danghh-xxx';</script>
   ★ 이 파일을 고치면 부르는 화면 전부의 ?v= 번호도 함께 올리세요.
   ★ 구글·메타 조각 바로 뒤, 다른 코드가 dhTrack 을 쓰기 전에 읽혀야 합니다(자리를 옮기지 마세요).
   ══════════════════════════════════════════════════════════════════ */
/* 네이버 전환추적 공통키(AccountId) — 2026-08-28 발급받아 채움.
   홈페이지 소스에 그대로 드러나는 공개값이라 가려 둘 필요가 없다(구글 측정번호와 같은 성격) */
var DH_NAVER_ID = window.DH_BOT ? '' : 's_2e8bfd0103db';

/* 구글 애즈 전환(2026-12-11 이성수 사장님 「신청·카톡·전화 필요한 모든 곳에 설치해」)
   AW-18623969359 — 신청서 제출·카톡 누름·전화 누름을 구글 애즈 전환으로도 알린다. 화면마다 따로 넣지 않고 여기 한 곳.
   · 화면에 구글 애즈 설정(config) 줄이 없으면 여기서 붙인다(이미 있으면 두 번 붙이지 않음).
   · 화면에 예전부터 있던 「구글 애즈 전환(유튜브 광고)」 조각(dhTrack.__aw)이 있으면 그 조각이 보내므로 여기선 안 보낸다(두 번 세기 막음).
   · 로봇(DH_BOT)은 보내지 않는다. 실패해도 신청·이동은 막지 않는다. */
var DH_AW_ID = 'AW-18623969359';
var DH_AW = { lead_submit: DH_AW_ID + '/a-EuCK6kwMgdEM_wzLBF', kakao_click: DH_AW_ID + '/VlNBCKmlwMgdEM_wzLBF', phone_click: DH_AW_ID + '/mjqvCKylwMgdEM_wzLBF' };
(function(){
  try{
    if(window.DH_BOT || typeof gtag !== 'function') return;
    var 있음 = [].some.call(window.dataLayer || [], function(d){ return d && d[0] === 'config' && d[1] === DH_AW_ID; });
    if(!있음) gtag('config', DH_AW_ID);
  }catch(e){}
})();
function dhAds(action){
  try{
    if(window.DH_BOT || !DH_AW[action] || typeof gtag !== 'function') return;
    if(window.dhTrack && window.dhTrack.__aw) return;
    gtag('event', 'conversion', { send_to: DH_AW[action] });
  }catch(e){}
}

/* 같은 방문에서 한 번만 세도록 막는 장치 */
function dhOnce(key){
  try{
    if(sessionStorage.getItem('dh_'+key)) return false;
    sessionStorage.setItem('dh_'+key,'1'); return true;
  }catch(e){ return true; }
}

/* 네이버 전환 한 건 보내기 (2026-08-28)
   공통키(AccountId) s_2e8bfd0103db · 설치 가이드 https://navercts.gitbook.io/guide
   전환 종류 - lead=신청 완료 / custom001=카카오톡 상담 / custom002=전화 걸기
   ※ custom001·002 는 네이버 광고 화면에서 '사용자 정의' 전환으로 신청돼 있어야 집계된다 */
function dhNaver(종류){
  /* 12/23 신청 순간 사람표 — 모든 신청창(dh-send·jdh-send·dh-apply)이 「진짜 접수된 뒤」 시험 신청이 아닐 때만 dhNaver('lead') 를 부르므로 여기서 함께 보낸다
     (보내기 직전 lead_submit 에서 보내면 접수가 실패한 손님도 신청서 손님으로 잡혀 카톡방이 빠진다) */
  if(종류 === 'lead'){
    dhApplyMark();
    /* 2026-12-30 사장님 「신 계정, 기존 계정, 유튜브 포함 모두 고쳐」 — 메타 신청(Lead)·문의(Contact)와 구글 애즈 신청 전환을
       「보내기 누름」이 아니라 진짜 접수된 뒤(여기)로 옮김. 실패한 신청이 광고 성과에 섞이지 않게.
       유튜브 랜딩(go/*)은 화면 조각 dhAdsLead 가 구글 신청 전환을 따로 보내므로(dhTrack.__aw) 구글은 여기서 건너뜀 — dhAds 안에서 막힘. */
    try{
      if(!window.DH_BOT && typeof fbq === 'function'){
        fbq('track', 'Lead', { content_name: DH_PAGE + '/lead_submit' });
        fbq('track', 'Contact', { content_name: DH_PAGE + '/lead_submit' });
      }
    }catch(e){}
    dhAds('lead_submit');
  }
  try{
    if(window.DH_BOT || !DH_NAVER_ID) return;   /* DH_BOT = 로봇 또는 회사 아이피(12/31) */
    if(!window.wcs || typeof wcs.trans !== 'function'){
      /* 12/31 네이버 스크립트를 회사인지 답(최대 1.5초) 뒤에 부르므로, 그 사이 누른 전환은 버리지 않고
         답을 받은 뒤 스크립트가 올 때까지(최대 8초) 기다렸다가 회사가 아닐 때 한 번만 보낸다(검수에서 찾음) */
      var 기다림 = window.DH_INSIDE_READY;
      if(기다림){
        기다림.then(function(){
          var 남은 = 40;
          (function 봄(){
            if(window.DH_BOT) return;
            if(window.wcs && typeof wcs.trans === 'function'){ try{ if(!window.wcs_add) window.wcs_add = {}; wcs_add['wa'] = DH_NAVER_ID; wcs.trans({ type: 종류 }); }catch(e){} return; }   /* dhNaver 를 다시 부르면 신청(lead)의 메타·구글 신호가 두 번 나가므로 네이버만 */
            if(--남은 > 0) setTimeout(봄, 200);
          })();
        });
      }
      return;
    }
    if(!window.wcs_add) window.wcs_add = {};
    wcs_add['wa'] = DH_NAVER_ID;
    var _conv = {};
    _conv.type = 종류;
    wcs.trans(_conv);
  }catch(e){ /* 추적이 실패해도 신청 접수는 절대 방해하지 않음 */ }
}

/* SNS 광고 기록 (2026-10-26) — 인스타·유튜브 등 SNS 꼬리표로 들어온 손님의 방문과 카톡·전화·신청서 제출을
   당현함 SNS 통계 창고로 보낸다(보는 곳: 성지똑똑 관리자 화면 「당현함」 탭).
   · 주소의 utm_source 가 SNS 일 때만 「방문」 한 줄 + 이 방문 꼬리표를 창 저장소(dh_sns)에 둔다.
     같은 창에서 다른 화면으로 옮겨 다녀도 누른 것은 이 꼬리표로 이어 센다. SNS 가 아닌 꼬리표로 다시 들어오면 지운다.
   · 로봇(DH_BOT)·?test 가 붙은 방문(그 창이 닫힐 때까지)·danghh.com 이 아닌 곳(내 컴퓨터 시험본 등)은 보내지 않는다.
   · 개인정보는 보내지 않는다. 실패해도 화면·신청은 막지 않는다. */
var DH_SNS_URL = 'https://danghh-sns-stats.danghh.workers.dev/e';
var dhSns = (function(){
  try{
    if(window.DH_BOT || !/(^|\.)danghh\.com$/.test(location.hostname) || !window.sessionStorage) return null;
    var q = new URLSearchParams(location.search);
    if(q.has('test')) sessionStorage.setItem('dh_sns_test', '1');
    if(sessionStorage.getItem('dh_sns_test')) return null;
    var 새표 = function(){ return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)); };
    var 사람 = localStorage.getItem('dh_uid');
    if(!사람){ 사람 = 새표(); localStorage.setItem('dh_uid', 사람); }
    var 출처 = (q.get('utm_source') || '').trim();
    if(출처){
      if(/^(instagram|ig|facebook|fb|meta|youtube|yt|tiktok|threads)$/i.test(출처)){
        var 표 = { s: 출처, md: q.get('utm_medium') || '', c: q.get('utm_campaign') || '', ct: q.get('utm_content') || '', u: 사람, v: 새표() };
        sessionStorage.setItem('dh_sns', JSON.stringify(표));
        dhSnsSend('visit', '', 표);
        return 표;
      }
      sessionStorage.removeItem('dh_sns');
      return null;
    }
    return JSON.parse(sessionStorage.getItem('dh_sns') || 'null');
  }catch(e){ return null; }
})();
function dhSnsSend(k, m, 표){
  try{
    표 = 표 || dhSns;
    if(!표) return;
    var 몸 = JSON.stringify({ k: k, m: m, s: 표.s, md: 표.md, c: 표.c, ct: 표.ct, u: 표.u, v: 표.v, p: window.DH_PAGE || '' });
    if(navigator.sendBeacon && navigator.sendBeacon(DH_SNS_URL, 몸)) return;
    fetch(DH_SNS_URL, { method: 'POST', body: 몸, keepalive: true, mode: 'no-cors' });
  }catch(e){}
}

/* ★ 2026-12-23 신청 순간 사람표 (사장님 「이름은 비어 있을 수 있고 카톡방 이름도 다를 수 있다」)
   카톡 누름은 이미 사람표(dh_uid)와 함께 창고 kk 에 남는다. 신청서를 보내는 순간에도 같은 사람표를 창고 ap 에 한 줄 남겨,
   출처잇기\잇기.py 가 「같은 사람표의 카톡 누름 → 4분 안에 생긴 카톡방」을 신청서 손님 방으로 알아보게 한다.
   · 이름·번호는 보내지 않는다. 신청 접수 길(중간 접수처)과 따로 가므로 실패해도 신청은 그대로 된다.
   · 로봇·?test 방문·danghh.com 이 아닌 곳(내 컴퓨터 시험본 등)은 보내지 않는다(카톡 누름 기록과 같은 규칙). */
var DH_AP_URL = 'https://danghh-sns-stats.danghh.workers.dev/a';
function dhApplyMark(){
  try{
    if(window.DH_BOT || !/(^|\.)danghh\.com$/.test(location.hostname)) return;
    try{
      if(new URLSearchParams(location.search).has('test') || sessionStorage.getItem('dh_sns_test') || sessionStorage.getItem('jdh_test') === '1') return;
    }catch(e){}
    var 사람 = ''; try{ 사람 = localStorage.getItem('dh_uid') || ''; }catch(e){}
    if(!사람) return;
    var 몸 = JSON.stringify({ u: 사람, p: window.DH_PAGE || '', h: location.hostname, pa: location.pathname });
    if(navigator.sendBeacon && navigator.sendBeacon(DH_AP_URL, 몸)) return;
    fetch(DH_AP_URL, { method: 'POST', body: 몸, keepalive: true, mode: 'no-cors' });
  }catch(e){}
}

/* 전환 1건을 구글·메타·네이버에 동시에 알림 (개인정보는 보내지 않음) */
function dhTrack(action, opts){
 try{
  opts = opts || {};
  if ((action === 'kakao_click' || action === 'phone_click') && window.dhChatGPTContactClick) {
    window.dhChatGPTContactClick(action);
  }
  /* SNS 통계는 누를 때마다 센다(한 번만 세기 장치보다 먼저) — 신청은 입력검사를 통과해 보낼 때(lead_submit) */
  var sns메뉴 = { kakao_click: 'kakao', phone_click: 'phone', lead_submit: 'apply' }[action];
  if(sns메뉴) dhSnsSend('click', sns메뉴);  if(opts.once !== false && !dhOnce(action)) return;

  /* 1) 구글 애널리틱스 */
  if(typeof gtag === 'function'){
    gtag('event', action, { dh_page: DH_PAGE });
  }
  /* 2) 메타 픽셀 */
  if(typeof fbq === 'function'){
    var metaName = { lead_submit:'Lead', kakao_click:'Contact', phone_click:'Contact' }[action];
    if(action === 'lead_submit'){ /* 신청은 접수 성공 뒤 dhNaver('lead') 에서 보냄(2026-12-30) */ }
    else if(metaName) fbq('track', metaName, { content_name: DH_PAGE + '/' + action });
    else fbq('trackCustom', action, { content_name: DH_PAGE });
    /* 2026-12-04 이성수 사장님 「고쳐. 사이트의 모든 곳」 — 메타 광고 세트가 배우는 「문의(Contact)」에
       신청서 제출도 넣는다. 우리 판정(전화+카톡+신청서)과 메타가 찾는 손님 기준을 같게 맞추기 위함.
       신청(Lead) 신호는 위에서 그대로 따로 나간다(잠재 고객 숫자는 바뀌지 않음). */
    /* (신청서 제출의 Contact 도 접수 성공 뒤 dhNaver('lead') 로 옮김 — 2026-12-30) */
  }
  /* 4) 구글 애즈 전환 (2026-12-11) */
  if(action !== 'lead_submit') dhAds(action);   /* 신청 전환은 접수 성공 뒤(dhNaver('lead'))에서 — 2026-12-30 */
  /* 3) 네이버 (ID를 채운 경우에만)
     2026-08-28 : 옛 방식 wcs.cnv 는 전환을 번호로만 구분해 신청·카톡·전화가 한 덩어리로 뭉쳤다.
     가이드가 시키는 wcs.trans 로 바꿔 종류를 나눈다.
     신청(lead)은 여기서 안 쏜다 — 이 자리는 '보내기 직전'이라 실패한 신청까지 세어진다.
     진짜 접수된 뒤(성공 화면이 뜰 때) dhNaver('lead') 를 따로 부른다. */
  var 네이버종류 = { kakao_click:'custom001', phone_click:'custom002' }[action];
  if(네이버종류) dhNaver(네이버종류);
 }catch(e){ /* 추적이 실패해도 신청 접수는 절대 방해하지 않음 */ }
}

/* 네이버 스크립트는 ID가 채워졌을 때만 불러옴 */
/* 12/31 회사 아이피 제외 — 회사인지 답(js/dh-meta.js 의 DH_INSIDE_READY)을 받은 뒤 불러온다 */
(window.DH_INSIDE_READY || { then: function(f){ f(); } }).then(function(){
  if(!DH_NAVER_ID || window.DH_BOT) return;
  var s=document.createElement('script'); s.async=true; s.src='//wcs.naver.net/wcslog.js';
  s.onload=function(){
    try{
      if(!window.wcs_add) window.wcs_add={};
      wcs_add['wa']=DH_NAVER_ID;
      if(!window._nasa) window._nasa={};
      if(window.wcs) wcs.inflow();
      wcs_do();   /* 네이버가 발급한 안내문과 같은 형태로 맞춤 (2026-08-28) */
    }catch(e){}
  };
  document.head.appendChild(s);
});

/* 전화·카카오 링크 클릭 자동 감지 (버튼이 몇 개든 자동으로 잡힘) */
document.addEventListener('click', function(e){
  var a = e.target && e.target.closest ? e.target.closest('a') : null;
  if(!a) return;
  var href = a.getAttribute('href') || '';
  if(href.indexOf('tel:') === 0) dhTrack('phone_click');
  else if(href.indexOf('pf.kakao.com') > -1){ dhTrack('kakao_click'); dhKakao(e, a); }
}, true);

/* 페이지를 절반 이상 읽었는지 */
window.addEventListener('scroll', function(){
  var h = document.documentElement.scrollHeight - window.innerHeight;
  if(h > 0 && (window.scrollY / h) >= 0.5) dhTrack('scroll_50');
}, { passive: true });

/* ══ 카톡 상담번호 (2026-12-13 이성수 사장님 「카톡 버튼에 표시 붙여서 정확도 개선 진행」) ══
   카톡으로 온 손님은 어느 광고를 보고 왔는지 알 길이 없었다(신청서는 유입 칸이 있지만 카톡 대화에는 없음).
   카톡 링크를 누르면
     ① 이 창(탭)의 상담번호 4자리를 정한다(헷갈리는 0·1·I·O 뺌. 같은 창에서 여러 번 눌러도 같은 번호)
     ② 「상담번호 ABCD 로 문의드려요」를 복사해 두고 화면 아래에 8초 동안 안내를 띄운다(누르면 닫힘)
     ③ 번호와 유입(신청서 유입 칸과 같은 dhInflow)을 창고(danghh-sns-stats /k, 표 kk)에 남긴다
   상담원은 카톡에 붙은 번호를 「카톡 상담번호 찾기」 화면(당현함광고통계 워커, 금고 DH_KK_PATH)에 넣어 출처를 본다.
   · 링크 이동은 막지도 늦추지도 않는다. 복사가 안 되는 브라우저에서도 안내는 뜬다(번호를 말로 알려 주면 됨).
   · 로봇(DH_BOT)·?test 방문·danghh.com 이 아닌 곳은 창고에 안 보낸다. 개인정보(이름·번호)는 보내지 않는다. */
var DH_KK_URL = 'https://danghh-sns-stats.danghh.workers.dev/k';
function dhKakaoCopy(글){
  /* 누른 순간(손님 동작 안)에 바로 복사해야 휴대폰에서도 된다 — 옛 방식(execCommand)을 먼저, 안 되면 새 방식(clipboard) */
  var 됨 = false, 전 = document.activeElement;
  try{
    var t = document.createElement('textarea');
    t.value = 글; t.setAttribute('readonly', ''); t.setAttribute('aria-hidden', 'true');
    t.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;font-size:16px';
    document.body.appendChild(t);
    /* select() 는 아이폰에서 화면을 맨 위로 튀게 할 수 있어 스크롤 없이 초점만 주고 범위를 잡는다(12/13 검수) */
    try{ t.focus({ preventScroll: true }); }catch(e){}
    try{ t.setSelectionRange(0, 글.length); }catch(e){ t.select(); }
    됨 = document.execCommand('copy'); t.blur(); document.body.removeChild(t);
  }catch(e){}
  /* 키보드로 누른 손님이 돌아왔을 때 자리를 잃지 않게 원래 초점으로 되돌린다(12/13 재검수) */
  try{ if(전 && 전 !== document.body && 전.focus) 전.focus({ preventScroll: true }); }catch(e){}
  return 됨;   /* 12/18 — 됐는지 돌려줌(안 되면 부르는 쪽이 새 방식·손 복사로 넘어감) */
}
/* ★ 2026-12-18 사장님 「구경하다 카톡한 거면 상담번호 자체가 없어야」 — 번호는 손님이 무언가 골랐을 때만 준다.
   고른 내용은 각 화면이 window.DH_KK_PICKS 에 { 이름: 함수 } 로 걸어 둔다(AI 상담·정수기 상세·인터넷/정수기 찾기).
   함수가 돌려준 글을 모두 이어 붙이고, 하나도 없으면 번호·복사·안내 없이 카톡으로 바로 간다.
   (어느 광고로 왔는지는 손님 눈에 안 보이게 번호 칸 「-」으로 계속 남긴다 — 광고 효율 분석용) */
/* 빼기 = 복사에서 뺄 이름들(지금은 없음 — DH_KK_COPY_SKIP) */
function dhKakaoPick(빼기){
  var 조각 = [];
  /* 각 화면 글은 줄바꿈(\n)으로 항목을 나눈다. 줄 안의 겹친 빈칸만 줄이고 줄은 살린다 */
  function 더하기(f){ try{ var 글 = typeof f === 'function' ? f() : f; 글 = String(글 || '').replace(/[ \t\r\f\v]+/g, ' ').replace(/ *\n */g, '\n').trim(); if(글 && 조각.indexOf(글) < 0) 조각.push(글); }catch(e){} }
  /* 같은 탭에서 다른 화면에 남겨 둔 것(인터넷 찾기 결과 등)도 받는다 — 지금 화면에 같은 이름이 살아 있으면 그쪽이 우선 */
  var 모음 = {}, 때 = {};
  try{ var 남김 = JSON.parse(sessionStorage.getItem('dh_kk_saved') || '{}') || {}; Object.keys(남김).forEach(function(k){ 모음[k] = 남김[k]; }); }catch(e){}
  try{ 때 = JSON.parse(sessionStorage.getItem('dh_kk_time') || '{}') || {}; }catch(e){}
  var 지금이름 = [];
  try{ var 지금 = window.DH_KK_PICKS || {}; Object.keys(지금).forEach(function(k){ 모음[k] = 지금[k]; 지금이름.push(k); }); }catch(e){}
  /* 12/22 사장님(손님 평가 7번) — 마지막에 본 품목이 맨 위. 지금 화면에 걸린 것 먼저, 나머지는 남긴 때가 늦은 순 */
  var 차례 = Object.keys(모음).sort(function(가, 나){
    var 가지금 = 지금이름.indexOf(가) >= 0, 나지금 = 지금이름.indexOf(나) >= 0;
    if(가지금 !== 나지금) return 가지금 ? -1 : 1;
    return (때[나] || 0) - (때[가] || 0);
  });
  차례.forEach(function(k){ if(!빼기 || 빼기.indexOf(k) < 0) 더하기(모음[k]); });
  더하기(window.DH_KK_PICK);   /* 12/15 정수기 찾기 시험본이 쓰던 이름도 받는다 */
  /* ★ 12/23 사장님 「체크한 상태면 유심번호이동 희망이라고 전송」 — 신청서 유심 체크칸은 처음엔 꺼져 있어(8/27) 켜져 있으면 손님이 고른 것.
     계산기 「네」는 처음부터 켜져 있어 손님마다 같으므로 여기서는 보지 않는다(계산기 글은 손님이 직접 누른 때만 유심을 적음).
     이미 계산기 글에 유심을 골랐다고 적혀 있으면 두 번 적지 않는다. */
  var 유심켬 = false;
  try{ var 유심칸 = document.getElementById('usimCheck'); 유심켬 = !!(유심칸 && 유심칸.checked); }catch(e){}
  /* 이미 적혔는지는 계산기 글만 본다 — 인터넷 찾기 추천 글의 「유심 번호이동 N만원」은 금액 안내라 손님 희망이 아님(12/23 검수).
     맨 앞에 둬서 글이 1200자를 넘어 잘릴 때도 남게 한다(12/23 검수) */
  var 계산기글 = 조각.filter(function(t){ return t.indexOf('[사은품 계산기]') === 0; }).join('\n');
  if(유심켬 && !/유심 번호이동|유심 함께|유심 안 함/.test(계산기글)) 조각.unshift('[휴대폰] 유심 번호이동 희망');
  /* 너무 길면 줄 단위로 자른다(문장 중간에서 끊기지 않게) */
  var 글 = 조각.join('\n\n').replace(/휴대폰 유심 함께/g, '유심 번호이동 희망');   /* 12/23 상담원이 보는 말을 하나로 */
  /* 계산기에서 「아니요」를 누른 뒤 신청서 체크칸을 켠 경우 — 나중에 고른 체크칸이 맞으므로 「유심 안 함」을 바꿔 적는다(앞뒤가 엇갈린 글 막기) */
  if(유심켬) 글 = 글.replace(/유심 안 함/g, '유심 번호이동 희망');
  if(글.length > 1200){ 글 = 글.slice(0, 1200); 글 = 글.slice(0, Math.max(글.lastIndexOf('\n'), 0)) + '\n(이하 생략)'; }
  return 글;
}
/* 다른 화면으로 옮겨도 실리게 같은 탭 기억에 남겨 두는 도우미(이름, 글 — 빈 글이면 지움) */
window.dhKakaoKeep = function(이름, 글){
  try{ var 남김 = JSON.parse(sessionStorage.getItem('dh_kk_saved') || '{}') || {}; if(글) 남김[이름] = String(글).slice(0, 1200); else delete 남김[이름]; sessionStorage.setItem('dh_kk_saved', JSON.stringify(남김)); }catch(e){}
  try{ var 때 = JSON.parse(sessionStorage.getItem('dh_kk_time') || '{}') || {}; if(글) 때[이름] = Date.now(); else delete 때[이름]; sessionStorage.setItem('dh_kk_time', JSON.stringify(때)); }catch(e){}
};
/* ★ 12/18 공용 부품 — 찾기·고르기 화면은 결과가 나오면 이것 한 줄만 부르면 카톡 「고른 내용 복사」에 실린다.
   dhKakaoResult(이름, 글, 직접고름)
   - 이름: 화면마다 다른 이름(인터넷 finder, 정수기 waterfinder, 공청기 airfinder …)
   - 글: '[○○ 맞춤 찾기]\n고른 조건: …\n추천: …' (빈 글이면 지움 — 「다시 찾기」 때)
   - 직접고름: 손님이 이 탭에서 질문에 답해 나온 결과면 true. 받은 결과 주소(#r=)로 바로 열렸으면 false →
     같은 탭에서 전에 직접 고른 그 결과(새로 고침)일 때만 싣고, 남이 보낸 주소로 연 사람에게는 안 싣는다.
   다른 화면으로 옮겨 카톡을 눌러도 실리게 탭 기억(dhKakaoKeep)에도 남긴다. 돌려주는 값 = 실었는지 */
window.dhKakaoResult = function(이름, 글, 직접고름){
  var 키 = 'dh_kkr_' + 이름, 내것 = !!직접고름;
  try{
    if(직접고름) sessionStorage.setItem(키, location.hash || '-');
    else 내것 = sessionStorage.getItem(키) === (location.hash || '-');
  }catch(e){}
  var 실음 = !!(글 && 내것);
  window.DH_KK_PICKS = window.DH_KK_PICKS || {};
  if(실음) window.DH_KK_PICKS[이름] = function(){ return 글; }; else delete window.DH_KK_PICKS[이름];
  window.dhKakaoKeep(이름, 실음 ? 글 : '');
  return 실음;
};
function dhKakaoSend(번호, 고른){
  try{
    if(window.DH_BOT || !/(^|\.)danghh\.com$/.test(location.hostname)) return;
    try{
      if(new URLSearchParams(location.search).has('test') || sessionStorage.getItem('dh_sns_test') || sessionStorage.getItem('jdh_test') === '1') return;
    }catch(e){}
    var 유입 = (typeof dhInflow === 'function') ? (dhInflow() || {}) : {};
    var 사람 = ''; try{ 사람 = localStorage.getItem('dh_uid') || ''; }catch(e){}
    var 몸 = JSON.stringify({ c: 번호, p: window.DH_PAGE || '', h: location.hostname, pa: location.pathname,
      su: 유입.in_summary || '', so: 유입.in_source || '', ca: 유입.in_campaign || '', de: 유입.in_detail || '', ip: 유입.in_page || '', u: 사람,
      pk: 고른 || '' });
    if(navigator.sendBeacon && navigator.sendBeacon(DH_KK_URL, 몸)) return;
    fetch(DH_KK_URL, { method: 'POST', body: 몸, keepalive: true, mode: 'no-cors' });
  }catch(e){}
}
/* ★ 2026-12-18 오후 사장님 「상담번호를 복사·찾게 하지 말고 상담한 내용을 복사해서 붙이게」 —
   번호 대신 고른 내용 자체를 복사한다. 직원은 카톡 메시지만 보면 되고(찾기 화면 불필요), 봇이 대화방을 열 필요도 없다.
   창고에는 번호 칸 「-」 + 고른 내용 + 유입을 계속 남긴다(광고 효율 분석용). */
function dhKakaoText(고른){
  return '안녕하세요, 당현함 사이트에서 보고 문의드려요.\n\n' + 고른;
}
/* ★ 12/18 전수 조사 — 예전엔 복사하자마자 카톡으로 넘어가 손님이 안내를 거의 못 봤고, 복사가 실패해도 「복사했어요」가 떴다.
   이제 고른 내용이 있으면 카톡으로 가기 전에 작은 창을 한 번 띄운다:
   보낼 글을 보여 주고 [복사하고 카톡 열기] → 복사가 됐을 때만 카톡을 연다. 안 되면 글을 골라 두고 「길게 눌러 복사」 안내.
   손님이 직접 누르는 단추라 클립보드를 말없이 덮어쓰지도 않는다. 고른 게 없으면 예전처럼 바로 카톡. */
var DH_KK_COPY_SKIP = [];   /* 12/18 사장님 「상세에서 골라 카톡하면 넘겨야지」 — 정수기·가전 상세도 복사함(손님이 단추를 직접 누른 경우만). 인터넷 상세는 고르는 기능이 아직 없음 */
function dhKakaoGo(주소, 새창){
  /* 'noopener' 를 넣으면 창이 열려도 null 이 돌아와 두 번 열리므로 넣지 않고 열린 뒤 끊는다 */
  try{ if(새창){ var w = window.open(주소, '_blank'); if(w){ try{ w.opener = null; }catch(e2){} return; } } }catch(e){}
  location.href = 주소;
}
function dhKakaoModal(글, 주소, 새창){
  /* 이미 떠 있으면 그 창의 닫기(키 처리기까지 정리)를 먼저 부름(12/18 검수) */
  var 옛 = document.getElementById('dh-kk-modal'); if(옛){ if(옛.__닫기) 옛.__닫기(); else if(옛.parentNode) 옛.parentNode.removeChild(옛); }
  var 연때 = Date.now();
  var 막 = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); };
  var 판 = document.createElement('div');
  판.id = 'dh-kk-modal'; 판.setAttribute('role', 'dialog'); 판.setAttribute('aria-modal', 'true'); 판.setAttribute('aria-label', '카톡으로 보낼 내용');
  판.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(17,24,39,.55);display:flex;align-items:flex-end;justify-content:center;'
    + 'font:15px/1.5 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all';
  판.innerHTML = '<div style="box-sizing:border-box;width:100%;max-width:440px;max-height:88vh;overflow:auto;background:#fff;color:#191F28;border-radius:18px 18px 0 0;padding:20px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 24px rgba(0,0,0,.18)">'
    + '<div style="display:flex;align-items:flex-start;gap:8px"><b style="flex:1;font-size:17px">카톡에 이 내용을 붙여 보내 주세요</b>'
    + '<button type="button" data-kk="x" aria-label="닫기" style="border:0;background:none;font-size:20px;line-height:1;color:#8B95A1;padding:2px 4px;cursor:pointer">✕</button></div>'
    + '<p style="margin:4px 0 12px;font-size:13px;color:#4E5968">고르신 조건 그대로 상담원이 바로 안내해 드려요.</p>'
    + '<textarea readonly data-kk="t" style="box-sizing:border-box;width:100%;height:150px;resize:none;border:1px solid #E5E8EB;border-radius:12px;padding:12px;background:#F9FAFB;color:#333D4B;font-size:14px;line-height:1.55;font-family:inherit">' + 막(글) + '</textarea>'
    + '<p data-kk="m" style="display:none;margin:8px 0 0;font-size:13px;color:#F04452">자동 복사가 안 되는 브라우저예요. 위 글을 길게 눌러 복사한 뒤 「카톡 열기」를 눌러 주세요.</p>'
    + '<button type="button" data-kk="c" style="display:block;width:100%;height:50px;margin-top:12px;border:0;border-radius:12px;background:#FEE500;color:#191919;font-weight:700;font-size:16px;font-family:inherit;cursor:pointer">복사하고 카톡 열기</button>'
    + '<button type="button" data-kk="g" style="display:block;width:100%;height:40px;margin-top:6px;border:0;background:none;color:#6B7684;font-weight:500;font-size:14px;font-family:inherit;cursor:pointer">복사 없이 카톡만 열기</button></div>';
  document.body.appendChild(판);
  var 글칸 = 판.querySelector('[data-kk="t"]');
  /* Esc 는 가장 먼저 받는 단계(window 캡처)에서 받고 다른 처리기로 안 넘김 — AI 상담 창까지 같이 닫히지 않게(12/18 검수) */
  function 닫기(){ if(판.parentNode) 판.parentNode.removeChild(판); window.removeEventListener('keydown', 키, true); }
  function 키(e){ if(e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); 닫기(); } }
  window.addEventListener('keydown', 키, true);
  판.__닫기 = 닫기;
  판.addEventListener('click', function(e){
    var 누른 = e.target.closest ? e.target.closest('[data-kk]') : null;
    /* 카톡 단추를 빠르게 두 번 누르면 두 번째가 바깥에 떨어져 바로 닫히던 것 — 연 뒤 0.4초 안의 바깥 누르기는 무시(12/18 검수) */
    if(e.target === 판 && Date.now() - 연때 < 400) return;
    var k = e.target === 판 ? 'x' : (누른 ? 누른.getAttribute('data-kk') : '');
    if(k === 'x'){ 닫기(); return; }
    if(k === 'g'){ dhTrack('kakao_nocopy', { once:false }); 닫기(); dhKakaoGo(주소, 새창); return; }
    if(k === 'c'){
      if(dhKakaoCopy(글)){ dhTrack('kakao_copy', { once:false }); 닫기(); dhKakaoGo(주소, 새창); return; }
      /* 옛 방식이 안 되면 새 방식(비동기) — 되면 연다. 그래도 안 되면 글을 골라 두고 손으로 복사하게 */
      var 실패 = function(){
        판.querySelector('[data-kk="m"]').style.display = 'block';
        var 단추 = 판.querySelector('[data-kk="c"]'); 단추.textContent = '카톡 열기'; 단추.setAttribute('data-kk', 'g');
        try{ 글칸.focus(); 글칸.select(); }catch(e2){}
      };
      try{
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(글).then(function(){ dhTrack('kakao_copy', { once:false }); 닫기(); dhKakaoGo(주소, false); }, 실패);
          return;
        }
      }catch(e3){}
      실패();
    }
  });
  try{ 판.querySelector('[data-kk="c"]').focus({ preventScroll: true }); }catch(e){}
}
function dhKakao(e, a){
  try{
    dhKakaoSend('-', dhKakaoPick() || '');                /* 광고 분석용 창고에는 상세에서 고른 것까지 모두 */
    if (a && /^\/(?:index\.html|plans(?:-[a-z]+)?\.html)?$/.test(location.pathname) &&
        a.hostname === 'pf.kakao.com' && /^\/_yxgTAs(?:\/chat)?\/?$/.test(a.pathname)) {
      a.pathname = '/_yxgTAs/chat';
      return;
    }
    var 복사할 = dhKakaoPick(DH_KK_COPY_SKIP);            /* 손님이 붙여 넣을 글 */
    if(!복사할 || !e || !a) return;                        /* 고른 게 없으면 그대로 카톡으로 */
    e.preventDefault();
    dhKakaoModal(dhKakaoText(복사할), a.href, a.target === '_blank');
  }catch(err){}
}

/* ══ 마이크로소프트 클래리티 — 모든 화면 (2026-12-13 사장님 「필요하면 사이트들에도 클래리티 붙여」) ══
   화면을 어디까지 보고 어디를 눌렀는지(녹화·히트맵). 처리방침 4-1 에 이미 적혀 있다.
   · 랜딩 7장은 화면 안에 직접 넣어 두었다 → 화면을 다 읽은 뒤 window.clarity 가 없을 때만 붙인다(두 번 안 붙음).
   · 당현함(danghh.com) = 프로젝트 「당현함 랜딩」 zr57xmh30s, 정당함(jdh.danghh.com) = 프로젝트 「정당함 사이트」 zsaf8abbap.
   · 로봇(DH_BOT)·?test 방문(그 창)·그 밖의 주소(내 컴퓨터 시험본 등)에는 붙이지 않는다.
   · AI 상담 채팅 창은 녹화에서 통째로 가린다(손님이 쓴 말에 이름·번호가 섞일 수 있음). */
(function(){
  /* AI 상담 채팅 창(dh-aichat.js 의 .dhai-panel, body 바로 아래에 붙음)은 손님이 쓴 말이 화면 글로 다시 그려지므로
     통째로 녹화에서 가린다(입력칸만 가리는 기본 설정으로는 못 막음). 클래리티를 화면 안에 직접 넣은 랜딩에도 걸리게 따로 둔다(12/13 재검수) */
  function 채팅가림(){
    try{
    var 가림 = function(n){ if(n && n.nodeType === 1 && n.classList && n.classList.contains('dhai-panel')) n.setAttribute('data-clarity-mask', 'true'); };
    [].forEach.call(document.querySelectorAll('.dhai-panel'), 가림);
    if(window.MutationObserver && document.body) new MutationObserver(function(바뀜){
      for(var i = 0; i < 바뀜.length; i++) for(var j = 0; j < 바뀜[i].addedNodes.length; j++) 가림(바뀜[i].addedNodes[j]);
    }).observe(document.body, { childList: true });
    }catch(e){}
  }
  function 붙이기(){
    채팅가림();
    try{
      if(window.DH_BOT || window.clarity) return;
      try{ if(/[?&]test(=|&|$)/.test(location.search) || sessionStorage.getItem('dh_sns_test') || sessionStorage.getItem('jdh_test') === '1') return; }catch(e){}
      var h = location.hostname;
      var id = h === 'jdh.danghh.com' ? 'zsaf8abbap' : (/(^|\.)danghh\.com$/.test(h) ? 'zr57xmh30s' : '');
      if(!id) return;
      (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",id);
      clarity('set', 'dh_page', window.DH_PAGE || location.pathname);
    }catch(e){}
  }
  /* 12/31 회사 아이피면 붙이지 않는다 — 회사인지 답을 받은 뒤 붙인다 */
  function 때되면(){ (window.DH_INSIDE_READY || { then: function(f){ f(); } }).then(붙이기); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 때되면);
  else 때되면();
})();

/* 긁기 살피기 (2026-12-22 사장님 「크롤링 추적 최대한 완벽하게」) — 화면이 열릴 때마다 AI 상담 다리(/v)에 「화면 하나 봄」만 한 번 알린다.
   보내는 것: 화면 경로와 자동 브라우저(navigator.webdriver) 여부뿐. 이름·번호·쿠키는 보내지 않는다.
   다리가 같은 곳에서 하루 150장 넘게 보거나 자동 브라우저·서버에서 몰려오면 텔레그램으로 알린다(막지는 않음 — 손님 화면에 영향 없음).
   · 로봇도 일부러 보낸다(DH_BOT 이어도) — 자동 브라우저로 훑는 것을 보려는 장치라서.
   · ?test 방문(그 창)·danghh.com / www.danghh.com 이 아닌 곳(jdh·내 컴퓨터 시험본)은 보내지 않는다. */
(function(){
  try{
    if(!/^(www\.)?danghh\.com$/.test(location.hostname) || !navigator.sendBeacon) return;
    try{ if(/[?&]test(=|&|$)/.test(location.search) || sessionStorage.getItem('dh_sns_test')) return; }catch(e){}
    navigator.sendBeacon('https://danghh-ai.danghh.workers.dev/v', JSON.stringify({ p: location.pathname.slice(0, 120), w: navigator.webdriver ? 1 : 0 }));
  }catch(e){}
})();

/* ChatGPT 광고: 접수처가 확인한 신청번호 한 건만 기록한다. */
(function () {
  if (window.dhChatGPTConfirmed) return;
  if (location.hostname !== 'danghh.com' && location.hostname !== 'www.danghh.com') return;
  if (window.DH_BOT || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  var pixelId = 'PWvPxd9zdiBPBY4yAGZJUz';
  var initialized = false;
  var sent = new Set();

  // Only pass the ad click reference for a direct fallback submission; never include form fields.
  var clickRefs = new URLSearchParams(location.search).getAll('oppref');
  var clickRef = clickRefs.length === 1 && clickRefs[0].trim() ? clickRefs[0] : '';
  var params = new URLSearchParams(location.search);
  var testVisit = params.has('oaiq_test_session_id') || params.has('test');
  try {
    if (testVisit) sessionStorage.setItem('dh_oai_test_visit', '1');
    if (clickRefs.length) sessionStorage.setItem('dh_oai_click', clickRef);
    else clickRef = sessionStorage.getItem('dh_oai_click') || '';
    testVisit = testVisit || sessionStorage.getItem('dh_oai_test_visit') === '1' ||
      !!sessionStorage.getItem('dh_sns_test') || sessionStorage.getItem('jdh_test') === '1';
  } catch (error) { /* Storage may be disabled. */ }
  window.dhMarkFallbackMeasurement = function (payload) {
    if (testVisit || window.DH_BOT || navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
        window.dh시험신청(payload.name)) return;
    payload.oai_fallback = { measure: true };
    if (clickRef) payload.oai_fallback.oppref = clickRef;
  };

  function initialize() {
    if (initialized) return;
    if (!window.oaiq) {
      var queue = function () { queue.q.push(arguments); };
      queue.q = [];
      window.oaiq = queue;
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
      document.head.appendChild(script);
    }
    window.oaiq('init', { pixelId: pixelId });
    initialized = true;
  }

  window.dhChatGPTContactClick = function (action) {
    if (window.DH_BOT) return;   /* 회사 아이피(12/31) */
    if (action !== 'kakao_click' && action !== 'phone_click') return;
    try {
      initialize();
      window.oaiq('measure', 'custom', { type: 'custom' },
        { custom_event_name: action, opt_out: true });
    } catch (error) { /* 클릭과 기존 통계는 계속 동작한다. */ }
  };

  window.dhChatGPTConfirmed = function (requestId, isTest) {
    if (isTest || window.DH_BOT || !requestId || sent.has(requestId)) return;   /* DH_BOT = 회사 아이피 포함(12/31) */
    try {
      initialize();
      window.oaiq('measure', 'lead_created', { type: 'customer_action' },
        { event_id: requestId, opt_out: true });
      sent.add(requestId);
    } catch (error) { /* 광고 태그 오류가 상담 접수를 막으면 안 된다. */ }
  };

  /* 광고 클릭 식별자가 있는 방문에서만 미리 초기화해 다른 페이지로 이동해도 이어진다. */
  if (new URLSearchParams(location.search).get('oppref')) initialize();
})();
