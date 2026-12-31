/* 당현함 메타 픽셀 공용 부품 (2026-10-21 화면 508장에 복사돼 있던 것을 여기 한 곳으로 모음)
   · 화면마다 <script src="(../)js/dh-meta.js?v=N"></script> 한 줄로 부른다. 바꾸면 ?v= 판 번호를 올릴 것.
   · 로봇 막음(navigator.webdriver → window.fbq 빈 함수)은 화면 머리에서 먼저 돈다 — 아래 첫 줄이 fbq 가 이미 있으면 그냥 넘어간다.
   · 신청(Lead)·카톡/전화(Contact) 신호는 js/dh-track.js 가 fbq('track',…) 로 보내므로, 여기 init 된 픽셀 모두에 간다. */

/* ══ 회사 아이피 제외 (2026-12-31 사장님 「우리 회사 아이피는 수집에서 모든 곳에서 제외」) ══
   회사 인터넷에서 열면 이 방문은 통계에 넣지 않는다 — 메타 픽셀·네이버(방문·전환)·구글 광고 전환·클래리티·챗GPT 광고 신호를 모두 끈다.
   · 회사인지는 SNS 통계 서버(danghh-sns-stats /me)에 묻는다. 회사 주소는 서버 비밀값에만 있고 이 파일에는 없다.
   · 끄는 방법은 로봇 막음과 같다(window.DH_BOT = true) — 다른 부품들이 모두 이 표시를 보고 신호를 안 보낸다.
   · 메타 방문(PageView)·네이버 방문은 답을 받은 뒤 보낸다. 1.5초 안에 답이 없으면 평소처럼 보낸다(손님 통계가 빠지지 않게).
   · 한 번 회사로 확인된 브라우저는 6시간 동안 첫 화면부터 바로 끈다(답 기다리는 사이 새는 것 막기). 회사 밖이라는 답은 그 창에서만 기억한다.
   · 구글 애널리틱스 방문은 구글 쪽 「당현함 사무실」 규칙이 따로 거른다. SNS 통계 창고는 서버가 회사 줄을 제외 보관함으로 보낸다. */
(function(w){
  if(w.DH_INSIDE_READY) return;   /* 한 화면에서 두 번 읽혀도 처음 것을 그대로 쓴다 */
  var 기억칸 = 'dh_inside', 유효 = 6 * 3600 * 1000;
  var 묻는곳 = w.DH_ME_URL || 'https://danghh-sns-stats.danghh.workers.dev/me';
  function 끄기(){
    w.DH_BOT = true; w.DH_INSIDE = true;
    w['ga-disable-G-NBGKQ2Y301'] = true; w['ga-disable-AW-18623969359'] = true;
    w.fbq = w._fbq = function(){};
    try{ if(typeof w.clarity === 'function') w.clarity('stop'); }catch(e){}
    /* 구글 광고 재방문 표시(viewthroughconversion·rmkt)는 ga-disable 로 안 막혀서 동의 거부로 막는다. 화면의 gtag 는 DH_BOT 이면 아무것도 안 넣으므로 dataLayer 에 직접 넣는다 */
    try{ w.dataLayer = w.dataLayer || []; (function(){ w.dataLayer.push(arguments); })('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' }); }catch(e){}
  }
  function 적기(안){
    try{ sessionStorage.setItem(기억칸, 안 ? '1' : '0'); }catch(e){}
    try{ if(안) localStorage.setItem(기억칸, String(Date.now())); else localStorage.removeItem(기억칸); }catch(e){}
  }
  var 창기억 = null, 오래기억 = false;
  try{ 창기억 = sessionStorage.getItem(기억칸); }catch(e){}
  try{ var t = +localStorage.getItem(기억칸) || 0; 오래기억 = t > 0 && Date.now() - t < 유효; }catch(e){}
  if(창기억 === '1' || (창기억 !== '0' && 오래기억)) 끄기();

  var 우리주소 = /(^|\.)danghh\.com$/.test(location.hostname) || /jeongdangham\.pages\.dev$/.test(location.hostname) || !!w.DH_ME_URL;
  if((w.DH_BOT && !w.DH_INSIDE) || 창기억 !== null || !우리주소 || !w.fetch || typeof Promise !== 'function'){
    w.DH_INSIDE_READY = typeof Promise === 'function' ? Promise.resolve(!!w.DH_INSIDE) : null;   /* 로봇·이미 아는 창·시험본: 묻지 않는다 */
    return;
  }
  /* 화면 맨 아래에 직접 넣어 둔 네이버 방문 줄(if(window.wcs && !window.DH_BOT) wcs_do();)도 답을 받은 뒤에 나가게 한다.
     네이버 스크립트가 window.wcs_do = … 로 함수를 넣는 순간을 가로채, 부르면 답을 기다렸다가 회사가 아닐 때만 진짜 함수를 부른다. */
  try{
    var 진짜 = null;
    var 기다려부름 = function(){ var 이것 = this, 값 = arguments; w.DH_INSIDE_READY.then(function(){ if(!w.DH_BOT && 진짜) 진짜.apply(이것, 값); }); };
    Object.defineProperty(w, 'wcs_do', { configurable: true, enumerable: true,
      get: function(){ return 진짜 ? 기다려부름 : undefined; },
      set: function(f){ 진짜 = typeof f === 'function' ? f : null; } });
  }catch(e){}
  w.DH_INSIDE_READY = new Promise(function(끝){
    var 끝남 = false;
    function 마침(v){ if(끝남) return; 끝남 = true; 끝(v); }
    setTimeout(function(){ 마침(!!w.DH_INSIDE); }, 1500);
    fetch(묻는곳, { method: 'GET', cache: 'no-store', credentials: 'omit' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(d){
        if(!d || typeof d.inside !== 'boolean'){ 마침(!!w.DH_INSIDE); return; }
        적기(d.inside);
        if(d.inside) 끄기();
        마침(d.inside);
      })
      .catch(function(){ 마침(!!w.DH_INSIDE); });
  });
})(window);

/* 아래 메타 픽셀은 window.DH_NO_PIXEL 인 화면(개인정보처리방침·이용약관 — 원래 픽셀 없음)에서는 붙이지 않는다. 회사 확인(위)만 쓴다(12/31) */
if(!window.DH_NO_PIXEL){
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','4048280455303580');   /* 당현함 포트폴리오 「당현함 픽셀」 — 광고 계정 당현함 광고(1103190795798508)와 연결됨 */
fbq('init','1885498002603835');   /* 2026-12-30 새 포트폴리오 유진텔레콤 당현함(1487575160206982) 「당현함v 픽셀」 — 광고 계정 act_1180738691022838(원화)용. 아래 PageView·dh-track 신호가 두 픽셀 모두에 간다 */
/* 방문(PageView)은 회사인지 답을 받은 뒤 보낸다(회사면 fbq 가 빈 함수라 안 나감) */
if(window.DH_INSIDE_READY) window.DH_INSIDE_READY.then(function(){ if(!window.DH_BOT) fbq('track','PageView'); });
else if(!window.DH_BOT) fbq('track','PageView');
}
