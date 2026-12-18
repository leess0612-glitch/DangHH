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
  try{
    if(!DH_NAVER_ID || !window.wcs || typeof wcs.trans !== 'function') return;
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

/* 전환 1건을 구글·메타·네이버에 동시에 알림 (개인정보는 보내지 않음) */
function dhTrack(action, opts){
 try{
  opts = opts || {};
  /* SNS 통계는 누를 때마다 센다(한 번만 세기 장치보다 먼저) — 신청은 입력검사를 통과해 보낼 때(lead_submit) */
  var sns메뉴 = { kakao_click: 'kakao', phone_click: 'phone', lead_submit: 'apply' }[action];
  if(sns메뉴) dhSnsSend('click', sns메뉴);
  if(opts.once !== false && !dhOnce(action)) return;

  /* 1) 구글 애널리틱스 */
  if(typeof gtag === 'function'){
    gtag('event', action, { dh_page: DH_PAGE });
  }
  /* 2) 메타 픽셀 */
  if(typeof fbq === 'function'){
    var metaName = { lead_submit:'Lead', kakao_click:'Contact', phone_click:'Contact' }[action];
    if(metaName) fbq('track', metaName, { content_name: DH_PAGE + '/' + action });
    else fbq('trackCustom', action, { content_name: DH_PAGE });
    /* 2026-12-04 이성수 사장님 「고쳐. 사이트의 모든 곳」 — 메타 광고 세트가 배우는 「문의(Contact)」에
       신청서 제출도 넣는다. 우리 판정(전화+카톡+신청서)과 메타가 찾는 손님 기준을 같게 맞추기 위함.
       신청(Lead) 신호는 위에서 그대로 따로 나간다(잠재 고객 숫자는 바뀌지 않음). */
    if(action === 'lead_submit') fbq('track', 'Contact', { content_name: DH_PAGE + '/lead_submit' });
  }
  /* 4) 구글 애즈 전환 (2026-12-11) */
  dhAds(action);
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
(function(){
  if(!DH_NAVER_ID) return;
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
})();

/* 전화·카카오 링크 클릭 자동 감지 (버튼이 몇 개든 자동으로 잡힘) */
document.addEventListener('click', function(e){
  var a = e.target && e.target.closest ? e.target.closest('a') : null;
  if(!a) return;
  var href = a.getAttribute('href') || '';
  if(href.indexOf('tel:') === 0) dhTrack('phone_click');
  else if(href.indexOf('pf.kakao.com') > -1){ dhTrack('kakao_click'); dhKakao(); }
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
function dhKakaoNo(){
  try{ var 있던 = sessionStorage.getItem('dh_kk'); if(/^[2-9A-HJ-NP-Z]{4}$/.test(있던 || '')) return 있던; }catch(e){}
  var 글자 = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', 번호 = '', r = [];
  try{ r = crypto.getRandomValues(new Uint8Array(4)); }catch(e){ for(var i = 0; i < 4; i++) r.push(Math.floor(Math.random() * 256)); }
  for(var j = 0; j < 4; j++) 번호 += 글자.charAt(r[j] % 글자.length);
  try{ sessionStorage.setItem('dh_kk', 번호); }catch(e){}
  return 번호;
}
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
  if(!됨){ try{ if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(글).catch(function(){}); }catch(e){} }
}
function dhKakaoToast(번호){
  try{
    var 옛 = document.getElementById('dh-kk-toast');
    if(옛 && 옛.parentNode) 옛.parentNode.removeChild(옛);
    var d = document.createElement('div');
    d.id = 'dh-kk-toast'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:calc(116px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483647;'
      + 'box-sizing:border-box;width:max-content;max-width:calc(100% - 32px);background:#191F28;color:#fff;padding:12px 16px;border-radius:12px;'
      + 'box-shadow:0 6px 24px rgba(0,0,0,.28);text-align:center;cursor:pointer;font:600 15px/1.45 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all';
    d.innerHTML = '상담번호 <b style="color:#FEE500;letter-spacing:1px">' + 번호 + '</b> · 복사해 두었어요'
      + '<br><span style="font-weight:500;font-size:13px;color:#D1D6DB">카톡 창에 붙여넣기만 하시면 보시던 조건 그대로 안내해 드려요</span>';
    d.onclick = function(){ if(d.parentNode) d.parentNode.removeChild(d); };
    document.body.appendChild(d);
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 8000);
  }catch(e){}
}
/* ★ 2026-12-18 사장님 「구경하다 카톡한 거면 상담번호 자체가 없어야」 — 번호는 손님이 무언가 골랐을 때만 준다.
   고른 내용은 각 화면이 window.DH_KK_PICKS 에 { 이름: 함수 } 로 걸어 둔다(AI 상담·정수기 상세·인터넷/정수기 찾기).
   함수가 돌려준 글을 모두 이어 붙이고, 하나도 없으면 번호·복사·안내 없이 카톡으로 바로 간다.
   (어느 광고로 왔는지는 손님 눈에 안 보이게 번호 칸 「-」으로 계속 남긴다 — 광고 효율 분석용) */
/* 빼기 = 복사에서 뺄 이름들. 12/18 사장님 「정수기 상세는 복사할 필요 없다」 — 상세(detail)는 창고(광고 분석)에만 남기고 복사 안 함 */
function dhKakaoPick(빼기){
  var 조각 = [];
  function 더하기(f){ try{ var 글 = typeof f === 'function' ? f() : f; 글 = String(글 || '').replace(/\s+/g, ' ').trim(); if(글 && 조각.indexOf(글) < 0) 조각.push(글); }catch(e){} }
  try{ var 모음 = window.DH_KK_PICKS || {}; Object.keys(모음).forEach(function(k){ if(!빼기 || 빼기.indexOf(k) < 0) 더하기(모음[k]); }); }catch(e){}
  더하기(window.DH_KK_PICK);   /* 12/15 정수기 찾기 시험본이 쓰던 이름도 받는다 */
  return 조각.join(' / ').slice(0, 600);
}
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
  return '안녕하세요, 당현함 사이트에서 보고 문의드려요.\n\n' + 고른.split(' / ').join('\n');
}
function dhKakaoToast2(){
  try{
    var 옛 = document.getElementById('dh-kk-toast');
    if(옛 && 옛.parentNode) 옛.parentNode.removeChild(옛);
    var d = document.createElement('div');
    d.id = 'dh-kk-toast'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:calc(116px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483647;'
      + 'box-sizing:border-box;width:max-content;max-width:calc(100% - 32px);background:#191F28;color:#fff;padding:12px 16px;border-radius:12px;'
      + 'box-shadow:0 6px 24px rgba(0,0,0,.28);text-align:center;cursor:pointer;font:600 15px/1.45 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all';
    d.innerHTML = '<b style="color:#FEE500">고르신 내용</b>을 복사해 두었어요'
      + '<br><span style="font-weight:500;font-size:13px;color:#D1D6DB">카톡 창에 붙여넣기만 하시면 보시던 조건 그대로 안내해 드려요</span>';
    d.onclick = function(){ if(d.parentNode) d.parentNode.removeChild(d); };
    document.body.appendChild(d);
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 8000);
  }catch(e){}
}
function dhKakao(){
  try{
    var 복사할 = dhKakaoPick(['detail']);          /* 손님이 붙여 넣을 글: AI 상담·맞춤 찾기 결과만 */
    if(복사할){ dhKakaoCopy(dhKakaoText(복사할)); dhKakaoToast2(); }
    dhKakaoSend('-', dhKakaoPick() || '');       /* 광고 분석용 창고에는 상세에서 고른 것까지 모두 */
  }catch(e){}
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
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 붙이기);
  else 붙이기();
})();
