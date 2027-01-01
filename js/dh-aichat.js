/* ══════════════════════════════════════════════════════════════════════
   당현함 AI 상담 창 · js/dh-aichat.js  (2026-11-06 처음 만듦)

   모든 화면에 「AI 상담」 단추를 띄우고, 누르면 대화창이 열립니다.
   부르는 법: 발바닥 부품(js/dh-footer.js)이 모든 화면에서 자동으로 불러옵니다(2026-11-30). 발바닥 부품이 없는 화면만 <script src="../js/dh-aichat.js?v=10" defer></script> 한 줄
   ★ AI 열쇠는 여기 없습니다 — 중간 다리(danghh-ai.danghh.workers.dev)가 갖고 있습니다.
   ★ 요금 숫자는 AI 가 아니라 사이트 계산기(dh-calc3.js) 셈으로 미리 만든 자료에서 옵니다.
   ★ 크레딧 부족·하루 상한·장애 때는 다리가 {쉼, 말} 을 보내고, 여기서는 오류 글자 없이
     「상담원 연결」 단추만 보여 줍니다.
   ★ 질문마다 클라우드플레어 Turnstile(보이지 않는 사람 확인) 표를 받아 다리로 보냅니다. AI 답의 서명은 받은 그대로 돌려보냅니다.
   대화는 이 탭 안에서만 기억합니다(다른 정수기 화면으로 넘어가도 이어짐, 탭 닫으면 사라짐).
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__dhAiChat) return;
  window.__dhAiChat = true;

  var 다리 = 'https://danghh-ai.danghh.workers.dev/chat';
  var 카톡 = 'https://pf.kakao.com/_yxgTAs';
  var 전화 = '1600-4670';
  var 저장열쇠 = 'dh-aichat-v2';   /* v2: 화면 HTML 대신 글 자료로 저장(11/6) */

  /* ── 모양 ── 2026-11-30 새 디자인(사장님이 준 시안 danghh-design-reference 를 보고):
     · 오른쪽 아래 남색 단추 = 헤드셋 쓴 마스코트 얼굴 + 「AI 상담」
     · 누르면 오른쪽에서 화면 높이 가득 미끄러져 나오는 대화창(뒤는 어둡게), 휴대폰은 화면 전체
     · 남색 머리띠 + 마스코트, 말풍선, 알약 모양 입력칸 + 동그란 보내기 단추
     색: 남색 #152F52·#112B51→#174C91, 파랑 #1954AB·#204E94, 바탕 #F5F7FB, 선 #DCE4EE */
  var 뿌리 = (function () { try { var s = document.currentScript && document.currentScript.src; if (s && /\/js\/dh-aichat\.js/.test(s)) return s.replace(/js\/dh-aichat\.js.*$/, ''); } catch (e) { } return 'https://danghh.com/'; })();
  var 그림 = 뿌리 + 'img/aichat/';
  var 모양 = [
    /* 떠 있는 단추 */
    '.dhai-fab{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + var(--dhai-bar,0px) + env(safe-area-inset-bottom,0px));z-index:960;display:flex;align-items:center;gap:9px;',
    'height:60px;padding:0 20px 0 7px;border:0;border-radius:16px;background:#152F52;color:#fff;font-family:inherit;font-size:18px;font-weight:750;letter-spacing:-.03em;line-height:1;',
    'box-shadow:0 6px 20px rgba(20,45,80,.28);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,transform .15s}',
    '.dhai-fab:hover{background:#20436E}.dhai-fab:active{transform:scale(.97)}',
    '.dhai-fab:focus-visible{outline:3px solid #1954AB;outline-offset:3px}',
    '.dhai-face{position:relative;width:46px;height:46px;flex:none;border-radius:50%;background:#fff url("' + 그림 + 'face.webp") center/cover no-repeat}',
    '.dhai-face::after{content:"";position:absolute;right:0;bottom:1px;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #152F52}',
    '.dhai-fab[hidden]{display:none}',
    '@media (max-width:640px){.dhai-fab{right:max(10px,env(safe-area-inset-right,0px));bottom:calc(10px + var(--dhai-bar,0px) + env(safe-area-inset-bottom,0px));height:50px;padding:0 14px 0 5px;gap:6px;border-radius:14px;font-size:15px}.dhai-face{width:40px;height:40px}.dhai-face::after{width:10px;height:10px}}',
    /* 뒤 가림막 + 대화창 */
    '.dhai-dim{position:fixed;inset:0;z-index:2147483000;background:rgba(14,29,54,.43);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}',
    '.dhai-dim[hidden]{display:none}',
    '.dhai-panel{position:fixed;top:var(--dhai-top,0px);right:0;z-index:2147483001;width:min(480px,100%);height:var(--dhai-h,100vh);height:var(--dhai-h,100dvh);margin:0;padding:0;box-sizing:border-box;',
    'background:#F5F7FB;border-radius:24px 0 0 24px;box-shadow:-14px 0 64px rgba(13,30,58,.21);display:flex;flex-direction:column;overflow:hidden;color:#223652;font-family:inherit;text-align:left}',
    '.dhai-panel[hidden]{display:none}',
    '.dhai-panel *,.dhai-panel *::before,.dhai-panel *::after{box-sizing:border-box}',
    '@media (prefers-reduced-motion:no-preference){.dhai-panel:not([hidden]){animation:dhai-in .24s ease-out}.dhai-dim:not([hidden]){animation:dhai-fade .24s ease-out}}',
    '@keyframes dhai-in{from{opacity:.4;transform:translateX(32px)}}@keyframes dhai-fade{from{opacity:0}}',
    '@media (max-width:640px){.dhai-panel{width:100%;border-radius:0;box-shadow:none}}',
    /* 머리띠 */
    '.dhai-head{position:relative;isolation:isolate;overflow:hidden;flex:none;min-height:128px;padding:20px 24px;padding-top:calc(20px + env(safe-area-inset-top,0px));display:flex;flex-direction:column;justify-content:flex-end;color:#fff;',
    'background:radial-gradient(ellipse at 89% 105%,#517FC9 0%,transparent 53%),linear-gradient(112deg,#112B51,#174C91)}',
    '.dhai-logo{width:24px;height:auto;display:block;margin-bottom:9px;filter:brightness(0) invert(1)}',
    '.dhai-title{max-width:calc(100% - 120px)}',
    '.dhai-title b{display:block;font-size:25px;font-weight:800;line-height:1.2;letter-spacing:-.05em;color:#fff}',
    '.dhai-title span{display:block;margin-top:5px;font-size:13px;line-height:1.45;color:#D9E6FC;word-break:keep-all}',
    '.dhai-mascot{position:absolute;right:44px;bottom:-6px;z-index:-1;width:96px;aspect-ratio:299/270;background:url("' + 그림 + 'mascot.webp") center/contain no-repeat;transform:rotate(-5deg);pointer-events:none}',
    '.dhai-tools{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:8px;display:flex;gap:6px}',
    '.dhai-icon{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:background .15s}',
    '.dhai-icon:hover{background:rgba(255,255,255,.26)}.dhai-icon:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    '.dhai-icon svg{width:20px;height:20px}',
    '@media (max-width:640px){.dhai-head{min-height:108px;padding:16px 20px;padding-top:calc(16px + env(safe-area-inset-top,0px))}.dhai-title b{font-size:22px}.dhai-mascot{width:82px;right:30px}}',
    /* 대화 */
    '.dhai-body{flex:1;min-height:0;overflow-y:auto;padding:22px 20px;display:flex;flex-direction:column;gap:18px;background:#F5F7FB;overscroll-behavior:contain}',
    '@media (max-width:640px){.dhai-body{padding:18px 14px}}',
    '.dhai-me{align-self:flex-end;max-width:85%;background:#204E94;color:#fff;padding:11px 16px;border-radius:17px 4px 17px 17px;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;font-size:15px;line-height:1.6}',
    '.dhai-ai{align-self:stretch;min-width:0;font-size:15px;line-height:1.7;word-break:keep-all;overflow-wrap:anywhere;color:#223652}',
    '.dhai-who{display:flex;align-items:center;gap:7px;margin-bottom:7px;font-size:13px;font-weight:700;color:#53647A}',
    '.dhai-who i{width:26px;height:26px;flex:none;border-radius:50%;background:#fff url("' + 그림 + 'face.webp") center/cover no-repeat;border:1px solid #DCE4EE}',
    '.dhai-bub{display:block;width:fit-content;max-width:100%;background:#fff;border:1px solid #DCE4EE;border-radius:4px 17px 17px 17px;padding:13px 16px;box-shadow:0 1px 2px rgba(20,45,80,.04)}',
    '.dhai-bub p{margin:0 0 12px}.dhai-bub p:last-child{margin-bottom:0}.dhai-bub ul{margin:0 0 12px;padding-left:20px}.dhai-bub ul:last-child{margin-bottom:0}.dhai-bub li{margin:4px 0}',
    '.dhai-ai a{color:#184B94}',
    '.dhai-q{font-size:16px;font-weight:750;color:#14294A;margin:2px 0 2px}.dhai-hint{font-size:13px;line-height:1.6;color:#53647A;margin:2px 0 0}.dhai-picked{font-size:13px;color:#53647A;margin-bottom:8px}',
    '.dhai-note-pv{font-size:12px;line-height:1.6;color:#7A8899;margin-top:12px}',
    '.dhai-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}',
    '.dhai-chips button{min-height:38px;border:1px solid #CCD9EA;background:#fff;color:#284C7C;border-radius:19px;padding:7px 14px;font-family:inherit;font-size:14px;font-weight:650;line-height:1.3;cursor:pointer;transition:background .15s,border-color .15s}',
    '.dhai-chips button:hover{background:#E2EDFD;border-color:#9BB6DD}',
    '.dhai-chips button.dhai-chip-sub{background:transparent;border-color:transparent;color:#53647A;font-weight:550;text-decoration:underline;text-underline-offset:3px;padding:7px 8px}',
    '.dhai-chips button:active{transform:scale(.98)}',
    '.dhai-bub .dhai-cmps{margin:4px 0 12px}.dhai-bub .dhai-cmps:last-child{margin-bottom:0}',
    '.dhai-cmps{display:flex;flex-direction:column;gap:10px}',
    '.dhai-cmp{border:1px solid #E3E9F2;border-radius:12px;background:#F8FAFD}',
    '.dhai-cmp-h{font-size:15px;font-weight:750;line-height:1.4;color:#14294A;padding:12px 14px 0}',
    '.dhai-cmp dl{display:grid;grid-template-columns:88px 1fr;gap:8px 12px;margin:0;padding:10px 14px 14px}',
    '.dhai-cmp dt{color:#53647A;font-size:14px;line-height:1.5}',
    /* 12/11 사장님 「사양 표도 제품카드처럼 옆으로 넘기도록」 */
    '.dhai-bub .dhai-cmprow{margin:8px 0 12px;padding:0 0 4px;flex-direction:row}.dhai-cmprow .dhai-cmp{flex:none;width:252px;scroll-snap-align:start}.dhai-bub .dhai-cwrap .dhai-arr{top:40%}',
    '.dhai-cmp dd{margin:0;font-size:14px;line-height:1.5;font-weight:650;color:#223652}',
    '.dhai-wait{align-self:flex-start;display:flex;align-items:center;gap:10px;font-size:14px;color:#53647A;background:#fff;border:1px solid #DCE4EE;border-radius:4px 17px 17px 17px;padding:11px 16px}',
    '.dhai-dots{display:inline-flex;gap:4px;color:#1954AB}.dhai-dots i{width:6px;height:6px;border-radius:50%;background:currentColor;animation:dhai-b 1.2s infinite ease-in-out}',
    '.dhai-dots i:nth-child(2){animation-delay:.2s}.dhai-dots i:nth-child(3){animation-delay:.4s}',
    '@keyframes dhai-b{0%,80%,100%{opacity:.2}40%{opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.dhai-dots i{animation:none;opacity:.6}}',
    /* 제품 카드 */
    '.dhai-cards{display:flex;gap:10px;overflow-x:auto;margin:12px -20px 0;padding:0 20px 4px;scroll-padding:0 20px;scrollbar-width:none;scroll-snap-type:x mandatory}',
    '@media (max-width:640px){.dhai-cards{margin:12px -14px 0;padding:0 14px 4px;scroll-padding:0 14px}}',
    '.dhai-cards::-webkit-scrollbar{display:none}',
    /* 12/11 사장님 「제품 카드가 양옆에 더 있는데 가려져서 몰랐어」 — 반투명 화살표 + 「1 / 5」 */
    '.dhai-cwrap{position:relative}',
    '.dhai-arr{position:absolute;top:96px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;background:rgba(21,51,88,.62);color:#fff;font-size:22px;line-height:36px;padding:0;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18)}',
    '.dhai-arr:hover{background:rgba(21,51,88,.85)}',
    '.dhai-arr.l{left:-10px}.dhai-arr.r{right:-10px}.dhai-arr[hidden]{display:none}',
    '.dhai-cnt{text-align:center;font-size:12.5px;color:#4A5B70;margin-top:8px;font-weight:600}',
    '.dhai-cnt i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#C9D3E0;margin:0 3px;vertical-align:middle}.dhai-cnt i.on{background:#1F4E8C}',
    '.dhai-card{flex:none;width:208px;scroll-snap-align:start;background:#fff;border:1px solid #DCE4EE;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 2px 8px rgba(21,51,88,.05)}',
    '.dhai-card>a{display:block;color:inherit;text-decoration:none}',
    '.dhai-cb a{color:inherit;text-decoration:none}',
    '.dhai-card img{width:100%;height:132px;object-fit:contain;background:#fff;display:block;padding:10px}',
    '.dhai-cb{padding:4px 14px 12px;display:flex;flex-direction:column;gap:2px;flex:1}',
    '.dhai-brand{color:#53647A;font-size:13px;line-height:1.4}.dhai-name{font-size:15px;font-weight:750;line-height:1.4;word-break:keep-all;color:#14294A}',
    '.dhai-model{color:#7A8899;font-size:12px;line-height:1.5}',
    '.dhai-price{display:block;margin-top:8px;font-weight:800;color:#1954AB;font-size:18px;line-height:1.3}',
    '.dhai-cond{display:block;font-size:13px;color:#53647A;line-height:1.5}',
    '.dhai-opt{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}',
    '.dhai-opt button{border:1px solid #DCE4EE;background:#fff;color:#53647A;border-radius:6px;padding:5px 10px;font-family:inherit;font-size:13px;line-height:1.3;cursor:pointer;max-width:100%;text-align:left;word-break:keep-all}',
    '.dhai-opt button.on{border-color:#1954AB;background:#EDF3FD;color:#184B94;font-weight:750}',
    '.dhai-rounds{margin:8px 0 4px;background:#F5F7FB;border-radius:8px;padding:4px 10px;font-size:13px}',
    '.dhai-rounds div{display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:28px}',
    '.dhai-rounds span{color:#53647A;white-space:nowrap}.dhai-rounds b{white-space:nowrap;font-weight:750;color:#223652}',
    '.dhai-note{display:block;color:#53647A;font-size:12px;line-height:1.5}',
    '.dhai-cbtn{padding:0 14px 14px;display:grid;grid-template-columns:1fr 1fr;gap:6px}',
    '.dhai-cbtn a{height:40px;display:flex;align-items:center;justify-content:center;border:1px solid #CFDAE8;background:#fff;color:#223652;border-radius:9px;font-size:14px;font-weight:750;text-decoration:none}.dhai-cbtn a:hover{background:#F5F8FC}',
    '.dhai-cbtn button{width:100%;height:40px;border:0;background:#EDF3FD;color:#184B94;border-radius:9px;font-family:inherit;font-size:14px;font-weight:750;cursor:pointer}',
    '.dhai-cbtn button:hover{background:#E2EDFD}',
    /* 12/11 인터넷 카드 — 정수기 카드와 같은 틀에 통신사 색 띠·큰 요금·속도 단추 */
    '.dhai-ic{flex:none;width:248px;scroll-snap-align:start;background:#fff;border:1px solid #DCE4EE;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 4px 14px rgba(21,51,88,.08)}',
    '.dhai-ich{padding:14px 16px 12px;color:#fff;background:var(--tc,#1954AB)}',
    '.dhai-ich .t{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:800;letter-spacing:.2px}',
    '.dhai-ich .t i{font-style:normal;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.22);border-radius:999px;padding:3px 9px;white-space:nowrap}',
    '.dhai-ich .n{font-size:17px;font-weight:800;line-height:1.35;margin-top:6px;word-break:keep-all}',
    '.dhai-ich .k{font-size:12.5px;opacity:.9;margin-top:2px}',
    '.dhai-icb{padding:14px 16px 6px;display:flex;flex-direction:column;flex:1}',
    '.dhai-icp{font-size:24px;font-weight:850;color:#14294A;line-height:1.2}.dhai-icp small{font-size:13px;font-weight:700;color:#53647A;margin-right:4px}',
    '.dhai-icc{font-size:12.5px;color:#6B7A8C;margin-top:3px}',
    '.dhai-ics{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}',
    '.dhai-ics button{border:1px solid #DCE4EE;background:#fff;color:#53647A;border-radius:8px;padding:6px 9px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.dhai-ics button.on{border-color:var(--tc,#1954AB);color:var(--tc,#1954AB);background:#F7F9FC;box-shadow:inset 0 0 0 1px var(--tc,#1954AB)}',
    '.dhai-icx{margin-top:12px;border-top:1px dashed #DCE4EE;padding-top:10px;display:flex;flex-direction:column;gap:8px}',
    '.dhai-icx div{display:flex;justify-content:space-between;gap:10px;font-size:13px;line-height:1.45}.dhai-icx span{color:#53647A;white-space:nowrap}.dhai-icx b{text-align:right;color:#223652;font-weight:750;word-break:keep-all}',
    '.dhai-icx em{display:block;font-style:normal;color:#0F8A5F;font-size:12px;font-weight:750}',
    '.dhai-icf{padding:10px 16px 16px}.dhai-icf button{width:100%;height:42px;border:0;border-radius:10px;background:var(--tc,#1954AB);color:#fff;font-family:inherit;font-size:14.5px;font-weight:800;cursor:pointer}',
    '.dhai-cbtn .dhai-cardbtn{background:#fff;border:1px solid #CFDAE8;color:#223652}.dhai-cbtn .dhai-cardbtn:hover{background:#F5F8FC}.dhai-cbtn .wide{grid-column:1/-1}',
    /* 12/11 제품 카드 「제휴카드」 창 — 상세페이지 제휴카드 창과 같은 모양(카드 이름 → 전월 실적별 월 할인) */
    '.dhai-pop{position:absolute;inset:0;z-index:5;background:rgba(15,30,50,.45);display:flex;align-items:flex-end;justify-content:center}',
    '.dhai-popbox{background:#fff;width:100%;max-height:82%;border-radius:18px 18px 0 0;display:flex;flex-direction:column;box-shadow:0 -6px 24px rgba(0,0,0,.18)}',
    '.dhai-pophead{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 10px;border-bottom:1px solid #E6ECF3}.dhai-pophead b{font-size:17px;color:#14233A}',
    '.dhai-pophead button{border:0;background:none;font-size:20px;color:#5B6B80;cursor:pointer;padding:4px 6px}',
    '.dhai-popbody{overflow-y:auto;padding:12px 18px 6px}.dhai-popwhen{font-size:12.5px;color:#6B7A8C;margin:0 0 10px}',
    '.dhai-pc{border:1px solid #E1E8F0;border-radius:12px;padding:10px 12px;margin-bottom:10px}.dhai-pc p{margin:0 0 6px;font-weight:800;font-size:14.5px;color:#14233A}',
    '.dhai-pc table{width:100%;border-collapse:collapse;font-size:14px}.dhai-pc th{text-align:left;font-weight:500;color:#4A5B70;padding:4px 0}.dhai-pc td{text-align:right;font-weight:800;color:#14233A;padding:4px 0}',
    '.dhai-popnote{font-size:12px;color:#6B7A8C;padding:8px 18px 16px;margin:0;border-top:1px solid #EEF2F6}',
    /* 상담 단추 3칸 */
    '.dhai-act{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px}.dhai-act.two{grid-template-columns:1fr 1fr}',
    '.dhai-act button,.dhai-act a{height:44px;display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:14px;font-weight:750;border-radius:10px;text-decoration:none;cursor:pointer;border:0;padding:0 6px;white-space:nowrap}',
    '.dhai-act .ap{background:#1954AB;color:#fff}.dhai-act .ap:hover{background:#0F4594}.dhai-act .kk{background:#FEE500;color:rgba(0,0,0,.85)}.dhai-act .tel{background:#fff;color:#223652;border:1px solid #DCE4EE}',
    '.dhai-warn{margin-top:10px;font-size:12px;line-height:1.6;color:#7A8899}',
    /* 입력칸 */
    '.dhai-foot{flex:none;border-top:1px solid #DDE4EE;padding:12px 16px calc(8px + env(safe-area-inset-bottom,0px));background:#fff}',
    '.dhai-form{display:flex;align-items:flex-end;gap:8px;padding:5px 5px 5px 16px;border:1px solid #C8D3E2;border-radius:24px;background:#F8FAFD;transition:border-color .15s,box-shadow .15s}',
    '.dhai-form:focus-within{border-color:#3266AC;box-shadow:0 0 0 3px #E3ECFA;background:#fff}',
    '.dhai-form textarea{flex:1;min-width:0;resize:none;overflow:hidden;height:40px;max-height:110px;border:0;outline:0;padding:10px 0;margin:0;font-family:inherit;font-size:16px;line-height:1.25;background:transparent;color:#223652;box-shadow:none}',
    '.dhai-form textarea::placeholder{color:#8A97A8}',
    '.dhai-send{flex:none;width:40px;height:40px;border:0;border-radius:50%;padding:0;background:#1954AB;color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .15s}',
    '.dhai-send:hover{background:#0F4594}.dhai-send svg{width:21px;height:21px}',
    '.dhai-send:disabled{background:#AEB9C8;cursor:default}',
    '.dhai-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 6px 0;font-size:12px;color:#7A8899}',
    '.dhai-subr{display:flex;align-items:center;gap:12px}.dhai-reset{color:#6B7A8C!important}',
    '.dhai-agent{border:0;background:none;padding:6px 0 6px 4px;color:#1954AB;font-family:inherit;font-size:13px;font-weight:800;text-decoration:underline;text-underline-offset:3px;cursor:pointer;white-space:nowrap}',
    '@media (max-width:640px){.dhai-foot{padding:10px 12px calc(6px + env(safe-area-inset-bottom,0px))}}',
    /* 2026-11-30 2차(사장님) — ① 오른쪽 연락 상자가 있으면 그 안에 「AI 상담」 단추를 넣고 따로 뜨는 단추는 숨김
       ② 동그란 전화·카톡 단추가 있는 화면은 「+」 하나로 뭉치고 누르면 AI 상담·전화·카톡이 펼쳐짐 */
    'html[data-dhai-mode=box] .dhai-fab,html[data-dhai-mode=menu] .dhai-fab,html[data-dhai-mode=stack] .dhai-fab,html[data-dhai-mode=bar] .dhai-fab{display:none!important}',
    /* 2026-12-11 사장님 「떠 있는 단추는 파란 CTA 버튼 오른쪽에 넣자. 공용 부품이니 다른 화면에도」 —
       폰(720 미만)에서 아래 띠(.mobile-cta-bar · 정수기 .bar3)가 보이면 「인터넷 요금 찾기」·「AI 상담」을 띠 맨 오른쪽 작은 칸으로 넣고 떠 있는 단추는 숨김 */
    'html[data-dhai-mode=mbar] .dhai-fab,html[data-dhai-mode=mbar] .dhai-findfab{display:none!important}',
    'html:not([data-dhai-mode=mbar]) .dhai-mb{display:none!important}',
    '.dhai-mb{flex:none;width:50px;height:48px;margin:0;padding:3px 0 0;border:0;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-family:inherit;font-size:10.5px;font-weight:750;letter-spacing:-.04em;line-height:1;text-decoration:none;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}',
    '.dhai-mb:active{transform:translateY(1px) scale(.97)}',
    '.dhai-mb-ai{background:#152F52;color:#fff}.dhai-mb-ai .dhai-face{width:26px;height:26px}.dhai-mb-ai .dhai-face::after{width:7px;height:7px;border-width:1.5px}',
    '.dhai-mb-find{background:#F26100!important;color:#fff!important}.dhai-mb-find i{width:24px;height:24px;flex:none;display:grid;place-items:center}.dhai-mb-find svg{width:19px;height:19px}',
    'html[data-dhai-mode=mbar] .mobile-cta-bar{gap:6px;padding-left:12px;padding-right:12px}',
    'html[data-dhai-mode=mbar] .mobile-cta-bar .mobile-cta-btn,html[data-dhai-mode=mbar] .bar3 .bar-cta{font-size:15px;line-height:1.25;white-space:normal;word-break:keep-all;text-wrap:balance;text-align:center;padding:0 6px}',
    'html[data-dhai-mode=mbar] .bar3 .bar-acts{gap:6px}',
    /* 2026-12-04 사장님 — 컴퓨터 화면에서 아래 띠(.bar3) 오른쪽에 「AI 상담」이 혼자 떠 있어서 띠 안(카톡 옆)으로 넣음. 폰은 띠가 좁아 그대로 */
    '.bar-acts .dhai-inbar{flex:none;display:inline-flex;align-items:center;gap:8px;height:var(--h-control,48px);margin:0;padding:0 18px 0 6px;border:0;border-radius:var(--r-control,10px);background:#152F52;color:#fff;font-family:inherit;font-size:16px;font-weight:700;letter-spacing:-.02em;line-height:1;cursor:pointer;white-space:nowrap}',
    '.bar-acts .dhai-inbar:hover{background:#20436E}.bar-acts .dhai-inbar:active{transform:translateY(1px)}',
    '.bar-acts .dhai-inbar .dhai-face{width:36px;height:36px}.bar-acts .dhai-inbar .dhai-face::after{width:9px;height:9px;border-width:2px}',
    'html:not([data-dhai-mode=bar]) .dhai-inbar{display:none!important}',
    'html[data-dhai-mode=stack] .floating-btns{display:none!important}',
    '.dhai-inbox{display:flex!important;align-items:center;justify-content:center;gap:7px;width:100%;min-height:44px;margin:0 0 8px;padding:0 10px;border:0!important;border-radius:8px;background:#152F52!important;color:#fff!important;font-family:inherit;font-size:15px;font-weight:750;letter-spacing:-.02em;line-height:1;cursor:pointer;box-sizing:border-box}',
    '.dhai-inbox:hover{background:#20436E!important}',
    '.dhai-inbox .dhai-face{width:28px;height:28px}.dhai-inbox .dhai-face::after{width:8px;height:8px;border-width:1.5px}',
    '.dhf-fab .dhai-inbox{width:auto;margin:0;padding:0 18px 0 6px;border-radius:22px;box-shadow:0 4px 12px rgba(0,0,0,.10)}',
    '.dhf-box .dhai-inbox{margin:0}',
    '.dhai-stack{display:none;position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + var(--dhai-bar,0px) + env(safe-area-inset-bottom,0px));z-index:960;flex-direction:column;align-items:flex-end;gap:10px;font-family:inherit}',
    'html[data-dhai-mode=stack] .dhai-stack{display:flex}',
    'html.dhai-open .dhai-stack{display:none!important}',
    '.dhai-menu{display:flex;flex-direction:column;align-items:flex-end;gap:9px;visibility:hidden;opacity:0;transform:translateY(10px);transition:opacity .18s,transform .18s,visibility 0s .18s}',
    '.dhai-stack.open .dhai-menu{visibility:visible;opacity:1;transform:none;transition:opacity .18s,transform .18s}',
    '.dhai-mi{display:flex;align-items:center;gap:8px;height:48px;padding:0 18px 0 8px;border:0;border-radius:24px;font-family:inherit;font-size:15px;font-weight:750;letter-spacing:-.02em;line-height:1;cursor:pointer;white-space:nowrap;box-shadow:0 4px 14px rgba(20,45,80,.18);text-decoration:none}',
    '.dhai-mi i{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center}',
    '.dhai-mi i svg{width:18px;height:18px}',
    '.dhai-mi-ai{background:#152F52;color:#fff}.dhai-mi-ai .dhai-face{width:34px;height:34px}.dhai-mi-ai .dhai-face::after{width:9px;height:9px}',
    '.dhai-mi-tel{background:#1257C9;color:#fff}.dhai-mi-tel i{background:rgba(255,255,255,.18)}',
    '.dhai-mi-kk{background:#FEE500;color:rgba(0,0,0,.85)}.dhai-mi-kk i{background:rgba(0,0,0,.08)}',
    '.dhai-plus{position:relative;width:58px;height:58px;border:0;border-radius:50%;padding:0;background:#152F52;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 20px rgba(20,45,80,.3);-webkit-tap-highlight-color:transparent}',
    '.dhai-plus svg{width:26px;height:26px;transition:transform .2s}',
    '.dhai-stack.open .dhai-plus svg{transform:rotate(45deg)}',
    /* 2026-12-09 사장님 — 「내게 맞는 인터넷 찾기」를 오른쪽 떠 있는 메뉴 AI 상담 바로 위에(자리마다 같은 순서) */
    '.dhai-findfab{display:none;position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(86px + var(--dhai-bar,0px) + env(safe-area-inset-bottom,0px));z-index:960;align-items:center;gap:8px;height:48px;padding:0 16px 0 8px;border-radius:14px;background:#F26100;color:#fff;border:0;font-family:inherit;font-size:15px;font-weight:750;letter-spacing:-.02em;line-height:1;text-decoration:none;box-shadow:0 6px 18px rgba(242,97,0,.32);-webkit-tap-highlight-color:transparent}',
    'html[data-dhai-mode=fab] .dhai-findfab{display:flex}html.dhai-open .dhai-findfab,html.fd-loading .dhai-findfab{display:none!important}',
    '.dhai-findfab i,.dhai-mi-find i,.dhai-findbox i,.dhai-findbar i{width:32px;height:32px;flex:none;border-radius:50%;background:rgba(255,255,255,.22);color:#fff;display:grid;place-items:center}',
    '.dhai-findfab svg,.dhai-mi-find svg,.dhai-findbox svg,.dhai-findbar svg{width:18px;height:18px}',
    '@media (max-width:640px){.dhai-findfab{right:max(10px,env(safe-area-inset-right,0px));bottom:calc(68px + var(--dhai-bar,0px) + env(safe-area-inset-bottom,0px));height:44px;font-size:14px;padding:0 13px 0 6px}}',
    '.dhai-mi-find{background:#F26100;color:#fff}','.dhai-findfab:hover,.dhai-findbox:hover,.dhai-findbar:hover,.dhai-mi-find:hover{background:#D95500!important}',
    '.dhai-findbox{display:flex!important;align-items:center;justify-content:center;gap:7px;width:100%;min-height:44px;margin:0 0 8px;padding:0 10px;border:0!important;border-radius:8px;background:#F26100!important;color:#fff!important;font-family:inherit;font-size:15px;font-weight:750;letter-spacing:-.02em;line-height:1;text-decoration:none!important}',
    '.dhai-findbox i{width:26px;height:26px}',
    '.dhf-fab .dhai-findbox{width:auto;margin:0;padding:0 16px 0 6px;border-radius:22px;box-shadow:0 4px 12px rgba(0,0,0,.10)}',
    '.bar-acts .dhai-findbar{flex:none;display:inline-flex;align-items:center;gap:8px;height:var(--h-control,48px);margin:0;padding:0 16px 0 6px;border:0;border-radius:var(--r-control,10px);background:#F26100;color:#fff;font-family:inherit;font-size:16px;font-weight:750;text-decoration:none}',
    'html:not([data-dhai-mode=bar]) .dhai-findbar{display:none!important}',
    '.dhai-plus b{position:absolute;top:-6px;right:-6px;min-width:26px;height:20px;padding:0 6px;border-radius:10px;background:#22C55E;color:#fff;font-size:11px;font-weight:800;line-height:20px;letter-spacing:0;border:2px solid #fff}',
    '.dhai-stack.open .dhai-plus b{display:none}',
    '@media (max-width:640px){.dhai-stack{right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + var(--dhai-bar,0px) + env(safe-area-inset-bottom,0px))}.dhai-plus{width:54px;height:54px}.dhai-mi{height:46px;font-size:14px}}',
    '@media (prefers-reduced-motion:reduce){.dhai-menu,.dhai-plus svg{transition:none}}'
  ].join('');

  function 이스케이프(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function 돈(n) { return Number(n).toLocaleString('ko-KR'); }
  function 줄꾸밈(s) {
    s = 이스케이프(s);
    /* 링크는 danghh.com 안쪽 주소만 — 「danghh.com.다른곳」「danghh.com@다른곳」은 링크로 안 만듦(11/6 보안 점검) */
    s = s.replace(/\[([^\]]+)\]\((https:\/\/danghh\.com(?:\/[^)\s]*)?)\)/g, '<a href="$2">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    return s;
  }
  function 넘김상자(밖) {
    var 수 = (밖.match(/class="dhai-cmp"/g) || []).length;
    if (수 < 2) return '<div class="dhai-cmps">' + 밖 + '</div>';
    return '<div class="dhai-cwrap"><button type="button" class="dhai-arr l" data-dhai-arr="-1" aria-label="이전" hidden>‹</button><button type="button" class="dhai-arr r" data-dhai-arr="1" aria-label="다음">›</button>' +
      '<div class="dhai-cards dhai-cmps dhai-cmprow">' + 밖 + '</div><div class="dhai-cnt"><span>1 / ' + 수 + '</span> ' + new Array(수 + 1).join('<i></i>').replace('<i>', '<i class="on">') + ' <span>옆으로 넘겨 보세요</span></div></div>';
  }
  function 표카드(행) {
    if (!행.length) return '';
    var 머리줄 = 행[0], 몸줄 = 행.slice(1), 칸수 = 머리줄.length, 밖 = '';
    /* 1칸짜리 표는 카드로 만들 것이 없어 줄글로 보여 줍니다 */
    if (칸수 < 2) { var 줄글 = 행.map(function (r) { return r.join(' '); }).filter(function (x) { return x.trim(); }).join('<br>'); return 줄글 ? '<p>' + 줄글 + '</p>' : ''; }
    function 목록(쌍) {
      var 줄 = 쌍.filter(function (x) { return x[1] && x[1] !== '-'; });
      return 줄.length ? '<dl>' + 줄.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>' : '';
    }
    /* 표 방향 알아보기 — 모델 번호(CP-AE502HW 같은 꼴)가 왼쪽 칸에 더 많으면 「줄 = 제품」 표라서 줄마다 카드 한 장 */
    var 모델꼴 = function (x) { return /[A-Z]{1,5}-?[A-Z0-9]*\d[A-Z0-9-]{2,}/.test(String(x).replace(/<[^>]+>/g, '')) ? 1 : 0; };
    var 위점수 = 머리줄.slice(1).reduce(function (n, x) { return n + 모델꼴(x); }, 0);
    var 왼점수 = 몸줄.reduce(function (n, r) { return n + 모델꼴(r[0] || ''); }, 0);
    if (칸수 >= 3 && 몸줄.length && 왼점수 > 위점수) {
      몸줄.forEach(function (r) {
        var 목1 = 목록(머리줄.slice(1).map(function (h, i) { return [h || '', r[i + 1] || '']; }));
        if (목1) 밖 += '<div class="dhai-cmp"><div class="dhai-cmp-h">' + (r[0] || '') + '</div>' + 목1 + '</div>';
      });
      return 밖 ? 넘김상자(밖) : '';
    }
    if (칸수 >= 3 && 몸줄.length) {
      for (var k = 1; k < 칸수; k++) {
        var 목2 = 목록(몸줄.map(function (r) { return [r[0] || '', r[k] || '']; }));
        if (목2) 밖 += '<div class="dhai-cmp"><div class="dhai-cmp-h">' + (머리줄[k] || '') + '</div>' + 목2 + '</div>';
      }
      return 밖 ? 넘김상자(밖) : '';
    }
    var 남은 = 목록(((칸수 === 2 && 몸줄.length) ? 몸줄 : 행).map(function (r) { return [r[0] || '', r.slice(1).join(' · ')]; }));
    /* 12/11 인터넷 상품 하나짜리 표(「속도 | SK B tv 스탠다드」)는 상자 위에 상품 이름 */
    var 이름칸 = 칸수 === 2 && 몸줄.length && /^속도/.test(String(머리줄[0]).replace(/<[^>]+>/g, '')) ? '<div class="dhai-cmp-h">' + (머리줄[1] || '') + '</div>' : '';
    return 남은 ? '<div class="dhai-cmps"><div class="dhai-cmp">' + 이름칸 + 남은 + '</div></div>' : '';
  }
  /* AI 답(마크다운 일부: 표·목록·굵게·제목)을 화면 글로 */  function 꾸미기(글) {
    var 줄들 = String(글 || '').split('\n'), 밖 = [], i, 표, 목, 행;
    for (i = 0; i < 줄들.length; i++) {
      var 줄 = 줄들[i];
      if (/^\s*\|/.test(줄)) {
        표 = [];
        while (i < 줄들.length && /^\s*\|/.test(줄들[i])) 표.push(줄들[i++]);
        i--;
        행 = 표.filter(function (r) { return !/^\s*\|?\s*:?-{2,}/.test(r); }).map(function (r) {
          return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return 줄꾸밈(c.trim()); });
        });
        /* 표는 좁은 대화창에서 글자가 세로로 쌓여 보기 흉해서(11/6 사장님), 「항목: 값」 카드로 바꿔 보여 줍니다.
           3칸 이상(항목 × 제품 여럿) → 제품마다 카드 한 장 / 2칸 → 항목: 값 목록 한 장 */
        밖.push(표카드(행));
      } else if (/^\s*[-*]\s+/.test(줄)) {
        목 = [];
        while (i < 줄들.length && /^\s*[-*]\s+/.test(줄들[i])) 목.push(줄들[i++].replace(/^\s*[-*]\s+/, ''));
        i--;
        밖.push('<ul>' + 목.map(function (x) { return '<li>' + 줄꾸밈(x) + '</li>'; }).join('') + '</ul>');
      } else if (/^#{1,4}\s/.test(줄)) {
        밖.push('<p><b>' + 줄꾸밈(줄.replace(/^#+\s/, '')) + '</b></p>');
      } else if (줄.trim()) {
        밖.push('<p>' + 줄꾸밈(줄) + '</p>');
      }
    }
    return 밖.join('');
  }

  /* ── 상태 ── 탭 안에서만 기억(sessionStorage). 화면 HTML 이 아니라 「글 자료」만 저장했다가 다시 그립니다(11/6 보안 점검).
     기록 항목: {종류:'me', 글} · {종류:'ai', 답, 카드, 질문, 고름:[카드마다 고른 약정·관리]} · {종류:'쉼', 말, 질문} */
  function 새상태() { return { 대화: [], 기록: [], 도우미: { 답: {}, 끝: false }, 번호: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }; }
  var 상태 = 새상태();
  try { var 옛 = JSON.parse(sessionStorage.getItem(저장열쇠) || 'null'); if (옛 && Array.isArray(옛.대화) && Array.isArray(옛.기록)) 상태 = 옛; } catch (e) { /* 기억 없이 */ }
  function 기억() { try { sessionStorage.setItem(저장열쇠, JSON.stringify(상태)); } catch (e) { /* 무시 */ } }

  /* ★ 2026-12-18 카톡 상담번호에 실을 「AI 상담에서 고른 내용」(js/dh-track.js dhKakaoPick 이 카톡 누를 때 부름).
     고르기 단추 답 · 마지막으로 보여 준 제품 카드(고른 약정·관리·월 요금) · 마지막 질문(전화·이메일 가림).
     아무것도 안 했으면 빈 글 → 번호를 주지 않음. 대화는 같은 탭 안에서 기억하므로 다른 화면에서 카톡을 눌러도 실림 */
  function 카톡요약() {
    try {
      var 조각 = [], 답 = 상태.도우미.답 || {};
      /* 12/18 전수 조사 — 「아니요」「필요해요」만으로는 무엇에 대한 답인지 몰라 짧은 이름표를 붙임 */
      var 이름표 = { 품목: '상담', 기능: '물', 관리: '필터 관리', 타사: '지금 다른 정수기 렌탈', 통신사: '휴대폰', 구성: '필요한 것', TV대수: 'TV', 공유기: '공유기' };
      var 타사말 = { '네, 쓰고 있어요': '쓰는 중', '아니요': '없음' }, 공유기말 = { '필요해요': '필요', '집에 있어요': '집에 있음' };
      var 고른 = 순서(답).filter(function (k) { return k in 답; }).map(function (k) {
        var v = k === '타사' ? (타사말[답[k]] || 답[k]) : k === '공유기' ? (공유기말[답[k]] || 답[k]) : 답[k];
        return (이름표[k] || k) + ' ' + v;
      });
      if (고른.length) 조각.push('고른 조건: ' + 고른.join(' · '));
      /* 정수기 카드와 인터넷 카드를 종류별로 「가장 최근 답」에서 따로 가져옴 — 정수기를 묻고 인터넷을 이어 물어도 둘 다 실림 */
      var 정수기답 = null, 인터넷답 = null, 마지막질문 = '';
      상태.기록.forEach(function (x) {
        if (x.종류 === 'me' && x.글) 마지막질문 = x.글;
        if (x.종류 === 'ai' && x.카드 && x.카드.length) 정수기답 = x;
        if (x.종류 === 'ai' && x.인터넷카드 && x.인터넷카드.length) 인터넷답 = x;
      });
      /* 손님이 단추를 만진 카드는 ★ 를 붙여 맨 앞으로 */
      function 앞으로(줄들, 만짐) {
        if (만짐 == null || !줄들[만짐]) return 줄들;
        var 별 = '★ ' + 줄들[만짐];
        return [별].concat(줄들.filter(function (s, i) { return i !== 만짐; }));
      }
      if (정수기답) {
        var 제품 = 정수기답.카드.slice(0, 5).map(function (c, i) {
          /* 카드를 아직 이 화면에 안 그렸으면 고름이 비어 있음 → 카드가 처음 보여 주는 조합과 같은 셈으로 채움(12/18 검수) */
          var 고 = (정수기답.고름 || [])[i] || 첫조합(c, 정수기답.답), 글 = c.브랜드 + ' ' + c.이름 + ' (' + c.모델 + ')';
          var 칸 = 고 && c.조합 && c.조합[고.약정] && c.조합[고.약정][고.관리] && c.조합[고.약정][고.관리][고.가입];
          if (고) 글 += ' · ' + 짧은약정(고.약정) + ' · ' + 고.관리 + (고.가입 === '타사보상' ? ' · 타사보상' : '');
          if (칸 && 칸.줄) 글 += ' · 월 ' + 돈(Math.min.apply(null, 칸.줄.map(function (r) { return r[2]; }))) + '원~';
          return 글;
        });
        조각.push('본 정수기:\n- ' + 앞으로(제품, 정수기답.만짐).join('\n- '));
      }
      if (인터넷답) {
        var 인터넷 = 인터넷답.인터넷카드.slice(0, 5).map(function (c, i) {
          var 번 = (인터넷답.인고름 || [])[i];
          if (번 === undefined) { 번 = 0; c.요금.forEach(function (r, j) { if (!번 && r[0] === '500메가') 번 = j; }); }   /* 카드가 처음 고르는 속도(500메가)와 같게 */
          var r = c.요금[번] || c.요금[0] || [];
          var 결합 = r[1] || c.결합;   /* 12/18 — 속도 줄마다 결합이 다를 수 있어 고른 줄의 결합을 씀 */
          return c.통신사 + ' ' + c.상품 + (r[0] ? ' ' + r[0] : '') + (r[2] ? ' · 월 ' + r[2] : '') + (결합 ? ' · ' + (결합 === '미결합' ? '결합 없음' : 결합) : '');
        });
        조각.push('본 인터넷:\n- ' + 앞으로(인터넷, 인터넷답.인만짐).join('\n- '));
      }
      /* 12/18 검수 — 손님이 직접 쓴 질문은 싣지 않음(이름·전화·주소가 섞일 수 있고, 창고 kk 는 30일 지우기 밖). 질문이 있었다는 것만 */
      /* 고르기 단추를 끝까지 누르면 프로그램이 만든 글(묶은글)이 손님 말로 들어가므로 그건 질문으로 안 셈(12/18 재검수) */
      var 단추글 = ''; try { 단추글 = 묶은글(답); } catch (e) {}
      if (마지막질문 && 마지막질문 !== 단추글) 조각.push('AI 상담에 질문도 남기셨어요');
      return 조각.length ? '[AI 상담]\n' + 조각.join('\n') : '';
    } catch (e) { return ''; }
  }
  window.DH_KK_PICKS = window.DH_KK_PICKS || {};
  window.DH_KK_PICKS.aichat = 카톡요약;

  /* ── 사람 확인(Turnstile, 보이지 않음) ── 질문마다 새 표를 받아 다리에 같이 보냅니다 */
  var 시험설정 = window.DH_AICHAT_TEST || null;           /* 내 PC 시험 사이트만 넣어 줌. 라이브에는 없음 */
  var 사이트키 = 시험설정 ? 시험설정.사이트키 : '0x4AAAAAAF17Fb8QqLgCtfPz';
  var 표상자 = null, 표번호 = null, 표대기 = null, 표불러옴 = null;
  function 표장치() {
    if (표불러옴) return 표불러옴;
    표불러옴 = new Promise(function (풀, 막) {
      if (window.turnstile) return 풀();
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true; s.onload = function () { 풀(); }; s.onerror = function () { 표불러옴 = null; 막(new Error('표 장치')); };
      document.head.appendChild(s);
    });
    return 표불러옴;
  }
  function 표받기() {
    return 표장치().then(function () {
      return new Promise(function (풀, 막) {
        var 시계 = setTimeout(function () { 표대기 = null; 막(new Error('표 시간 초과')); }, 15000);
        표대기 = function (표) { clearTimeout(시계); 표대기 = null; 풀(표); };
        if (표번호 == null) {
          표상자 = document.createElement('div'); 표상자.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden';
          document.body.appendChild(표상자);
          표번호 = window.turnstile.render(표상자, { sitekey: 사이트키, size: 'invisible', execution: 'execute',
            callback: function (t) { if (표대기) 표대기(t); },
            'error-callback': function (코드) { if (표대기) { clearTimeout(시계); 표대기 = null; var e = new Error('표 오류'); e.코드 = 코드; 막(e); } return true; } });
        } else {
          window.turnstile.reset(표번호);
        }
        window.turnstile.execute(표번호);
      });
    });
  }

  /* ── 처음 고르기 단추 ── AI 를 부르지 않습니다(비용 0). 다 고르면 한 문장으로 묶어 보냅니다 */
  var 물음 = {
    품목: { 물음: '어떤 상담이 필요하세요?', 고름: ['정수기', '인터넷·TV', '둘 다'] },
    기능: { 물음: '어떤 물이 필요하세요?', 고름: ['냉수·온수·정수', '냉수·정수', '정수만', '얼음까지', '잘 모르겠어요'] },
    관리: { 물음: '필터 관리는 어떻게 할까요?', 풀이: '방문 관리는 기사님이 주기마다 와서 갈아 드리고, 셀프 관리는 필터를 택배로 받아 직접 갈아요.', 고름: ['방문 관리', '셀프 관리', '상관없어요'] },
    타사: { 물음: '지금 다른 회사 정수기를 렌탈로 쓰고 계세요?', 풀이: '쓰고 계시면 타사보상 요금과도 비교해 드려요.', 고름: ['네, 쓰고 있어요', '아니요'] },
    통신사: { 물음: '휴대폰은 어느 통신사 쓰세요?', 풀이: '휴대폰과 같은 통신사로 묶으면 결합 할인이 붙을 수 있어요.', 고름: ['KT', 'SK', 'LG U+', '알뜰폰·기타'] },
    구성: { 물음: '무엇이 필요하세요?', 고름: ['인터넷만', '인터넷+TV'] },
    /* 12/14 사장님 「공유기·TV 대수 둘 다」 묻기 */
    TV대수: { 물음: 'TV는 몇 대 보세요?', 풀이: '두 번째 TV부터는 셋톱 임대료와 설치비가 조금 더 붙어요.', 고름: ['1대', '2대', '3대 이상'] },
    공유기: { 물음: '와이파이 공유기가 필요하세요?', 풀이: '쓰시던 공유기가 집에 있으면 임대료 없이 그대로 쓸 수 있어요.', 고름: ['필요해요', '집에 있어요'] }
  };
  function 순서(답) {
    var 순 = ['품목'];
    if (답.품목 && 답.품목 !== '인터넷·TV') 순.push('기능', '관리', '타사');
    if (답.품목 && 답.품목 !== '정수기') { 순.push('통신사', '구성'); if (답.구성 === '인터넷+TV') 순.push('TV대수'); if (답.구성) 순.push('공유기'); }
    return 순;
  }
  function 묶은글(답) {
    var 글 = [];
    if (답.품목 !== '인터넷·TV') {
      var 물 = { '냉수·온수·정수': '냉수·온수·정수 되는 걸로', '냉수·정수': '냉수·정수 되는 걸로', '정수만': '정수만 되는 걸로', '얼음까지': '얼음 나오는 걸로' }[답.기능];
      var 관 = { '방문 관리': '방문 관리 원해요.', '셀프 관리': '셀프 관리 원해요.', '상관없어요': '관리 방식은 상관없어요.' }[답.관리];
      글.push('정수기 찾고 있어요.', 물 ? 물 + ', ' + 관 : 관,
        답.타사 === '네, 쓰고 있어요' ? '지금 다른 회사 정수기를 렌탈로 쓰고 있어요.' : '지금 쓰는 렌탈 정수기는 없어요.');
    }
    if (답.품목 !== '정수기') {
      var 폰 = 답.통신사 === '알뜰폰·기타' ? '휴대폰은 알뜰폰(또는 기타 통신사)이고' : 답.통신사 + ' 휴대폰 쓰는데';
      글.push(폰 + ' ' + (답.구성 === '인터넷+TV' ? '인터넷이랑 TV 같이' : '인터넷만') + ' 알아보고 싶어요.' +
        (답.구성 === '인터넷+TV' && 답.TV대수 ? ' TV는 ' + 답.TV대수 + (/이상$/.test(답.TV대수) ? '이에요.' : '예요.') : '') + (답.공유기 ? ' 공유기는 ' + 답.공유기 + '.' : ''));
    }
    글.push('맞는 걸로 추천해 주세요.');
    return 글.join(' ');
  }
  var 누구 = '<div class="dhai-who"><i aria-hidden="true"></i>당현함 AI</div>';
  function 도우미글() {
    if (상태.도우미.끝 || 상태.기록.length) return '';
    var 답 = 상태.도우미.답, 다음 = 순서(답).filter(function (k) { return !(k in 답); })[0];
    if (!다음) return '';
    var q = 물음[다음], 고른 = Object.keys(답).map(function (k) { return 답[k]; });
    return '<div class="dhai-ai">' + 누구 +
      '<div class="dhai-bub">' +
      (고른.length ? '<div class="dhai-picked">고른 것: ' + 고른.map(이스케이프).join(' · ') + '</div>'
                   : '<p>안녕하세요, 당현함 AI 상담입니다. 몇 가지를 고르시면 맞는 제품을 찾아 드립니다. 궁금한 점을 바로 적으셔도 됩니다.</p>') +
      '<div class="dhai-q">' + 이스케이프(q.물음) + '</div>' + (q.풀이 ? '<div class="dhai-hint">' + 이스케이프(q.풀이) + '</div>' : '') +
      '</div>' +
      '<div class="dhai-chips">' + q.고름.map(function (x) { return '<button type="button" data-dhai-key="' + 다음 + '" data-dhai-val="' + 이스케이프(x) + '">' + 이스케이프(x) + '</button>'; }).join('') +
      (고른.length ? '<button type="button" class="dhai-chip-sub" data-dhai-back>이전으로</button><button type="button" class="dhai-chip-sub" data-dhai-reset>처음부터</button>' : '') +
      '<button type="button" class="dhai-chip-sub" data-dhai-skip>직접 물어볼게요</button></div>' +
      (고른.length ? '' : '<p class="dhai-note-pv">질문은 답을 만드는 데만 쓰고 30일 뒤 지웁니다. <a href="https://danghh.com/privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></p>') + '</div>';
  }

  /* ── 제품 카드 ── 약정·관리 단추로 회차별 월 요금 줄을 바꿔 봅니다. 고른 것은 기록 항목(고름)에 남아 다른 화면에서도 그대로 */
  var 카드보관 = {};
  function 짧은약정(s) { return String(s).replace(' 약정', ''); }
  function 답의약정(답) {
    var 수 = {}, m, re = /([3-7])\s*년/g;
    while ((m = re.exec(String(답 || '')))) 수[m[1] + '년 약정'] = (수[m[1] + '년 약정'] || 0) + 1;
    return Object.keys(수).sort(function (a, b) { return 수[b] - 수[a]; });
  }
  function 첫조합(c, 답, 관리무시) {
    var 조 = c.조합 || {}, 원약정 = 답의약정(답).filter(function (약) { return 조[약]; })[0];
    var 약정들 = 원약정 ? [원약정] : Object.keys(조);
    var 원관리 = 관리무시 ? null : { '방문 관리': /^방문/, '셀프 관리': /^셀프/ }[상태.도우미.답.관리];
    var 타사원함 = typeof c.타사보상 === 'boolean' ? c.타사보상 : 상태.도우미.답.타사 === '네, 쓰고 있어요';   /* 12/11 프로그램이 카드마다 정해 보냄 */
    var 고른 = null;
    약정들.forEach(function (약) {
      Object.keys(조[약]).forEach(function (관) {
        if (원관리 && !원관리.test(관)) return;
        var 가들 = 조[약][관], 가 = 타사원함 && 가들.타사보상 ? '타사보상' : '신규';
        if (!가들[가]) return;
        /* 첫 달이 아니라 의무약정 기간 전체로 고릅니다(화면에는 평균을 보이지 않음) */
        var 줄 = 가들[가].줄, 평균 = 줄.reduce(function (s, r) { return s + (r[1] - r[0] + 1) * r[2]; }, 0) / 줄[줄.length - 1][1];
        if (!고른 || 평균 < 고른.평균) 고른 = { 약정: 약, 관리: 관, 가입: 가, 평균: 평균 };
      });
    });
    if (!고른 && 원관리) return 첫조합(c, 답, true);
    return 고른 && { 약정: 고른.약정, 관리: 고른.관리, 가입: 고른.가입 };
  }
  function 카드요금(id) {
    var 보 = 카드보관[id], c = 보.c, 고 = 보.항목.고름[보.번];
    if (!고 || !c.조합 || !c.조합[고.약정] || !c.조합[고.약정][고.관리]) return c.가장싼 && c.가장싼.월 != null ? '<span class="dhai-price">월 ' + 돈(c.가장싼.월) + '원~</span>' : '';
    var 조 = c.조합, 관리들 = Object.keys(조[고.약정]), 칸 = 조[고.약정][고.관리][고.가입];
    function 단추(종류, 값, 글, 켬) { return '<button type="button" data-dhai-card="' + id + '" data-dhai-' + 종류 + '="' + 이스케이프(값) + '"' + (켬 ? ' class="on"' : '') + '>' + 이스케이프(글) + '</button>'; }
    return '<span class="dhai-price">월 ' + 돈(Math.min.apply(null, 칸.줄.map(function (r) { return r[2]; }))) + '원~</span>' +
      '<span class="dhai-cond">' + 이스케이프(짧은약정(고.약정)) + ' 약정 · ' + 이스케이프(고.관리) + (고.가입 === '타사보상' ? ' · 타사보상' : '') + '</span>' +
      '<div class="dhai-opt">' + Object.keys(조).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); }).map(function (약) { return 단추('y', 약, 짧은약정(약), 약 === 고.약정); }).join('') + '</div>' +
      (관리들.length > 1 ? '<div class="dhai-opt">' + 관리들.map(function (관) { return 단추('m', 관, 관, 관 === 고.관리); }).join('') + '</div>' : '') +
      '<div class="dhai-rounds" title="' + 이스케이프(짧은약정(고.약정)) + ' 의무약정 기간 동안 회차별 월 요금">' +
      칸.줄.map(function (r) { return '<div><span>' + (r[0] === r[1] ? r[0] : r[0] + '~' + r[1]) + '회차</span><b>' + 돈(r[2]) + '원</b></div>'; }).join('') + '</div>' +
      (칸.카드 != null ? '<span class="dhai-note">' + (칸.카드뒤 ? '이후 ' : '') + '제휴카드(전월 실적 충족 시) 월 ' + 돈(칸.카드) + '원</span>' : '');
  }
  function 카드들(항목, k) {
    var 목록 = 항목.카드;
    if (!목록 || !목록.length) return '';
    항목.고름 = 항목.고름 || [];
    var 여럿 = 목록.length > 1;
    return '<div class="dhai-cwrap">' + (여럿 ? '<button type="button" class="dhai-arr l" data-dhai-arr="-1" aria-label="이전 제품" hidden>‹</button><button type="button" class="dhai-arr r" data-dhai-arr="1" aria-label="다음 제품">›</button>' : '') +
      '<div class="dhai-cards">' + 목록.map(function (c, i) {
      var id = 'dhai-c' + k + '-' + i;
      /* 12/11 상세보기로 넘어가도 AI 상담 내역이 남게 — 같은 사이트 주소로(대화는 같은 사이트 탭 안에서만 기억) */
      if (c.화면) c = Object.assign({}, c, { 화면: String(c.화면).replace(/^https?:\/\/(?:www\.)?danghh\.com(?=\/)/, '') });
      카드보관[id] = { c: c, 항목: 항목, 번: i };
      if (항목.고름[i] === undefined) 항목.고름[i] = 첫조합(c, 항목.답);
      var 품목 = c.브랜드 + ' ' + c.이름 + ' (' + c.모델 + ')';
      /* 12/11 사장님 「제품 눌렀을 때 넘어가도록 하지 말고 상세보기 버튼으로만」 */
      return '<div class="dhai-card"><div><img src="' + 이스케이프(c.사진) + '" alt="' + 이스케이프(c.이름) + '" loading="lazy" onerror="this.style.visibility=\'hidden\'"></div>' +
        '<div class="dhai-cb"><div><span class="dhai-brand">' + 이스케이프(c.브랜드) + '</span><br><span class="dhai-name">' + 이스케이프(c.이름) + '</span></div>' +
        '<span class="dhai-model">' + 이스케이프(c.모델) + (c.크기mm ? ' · ' + 이스케이프(c.크기mm) + 'mm' : '') + '</span>' +
        '<div id="' + id + '">' + 카드요금(id) + '</div></div>' +
        '<div class="dhai-cbtn"><a href="' + 이스케이프(c.화면) + '" data-dhai-ev="detail">상세보기</a>' +
          (c.제휴카드 ? '<button type="button" class="dhai-cardbtn" data-dhai-cardpop="' + id + '">제휴카드</button>' : '') +
          '<button type="button"' + (c.제휴카드 ? ' class="wide"' : '') + ' data-dhai-apply="' + 이스케이프(품목) + '" data-dhai-cardref="' + id + '">상담 신청</button></div></div>';
    }).join('') + '</div>' +
      (여럿 ? '<div class="dhai-cnt"><span>1 / ' + 목록.length + '</span> ' + 목록.map(function (c, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + ' <span>옆으로 넘겨 보세요</span></div>' : '') + '</div>';
  }
  /* 카드 줄을 넘길 때 화살표·「n / 5」를 맞춥니다 */
  function 카드창닫기() { var 창 = 판.querySelector('.dhai-pop'); if (창) 창.parentNode.removeChild(창); }
  function 카드창(자) {
    카드창닫기();
    var 창 = document.createElement('div'); 창.className = 'dhai-pop';
    창.innerHTML = '<div class="dhai-popbox" role="dialog" aria-label="' + 이스케이프(자.브랜드) + ' 제휴카드"><div class="dhai-pophead"><b>' + 이스케이프(자.브랜드) + ' 제휴카드</b><button type="button" data-dhai-popclose aria-label="닫기">✕</button></div>' +
      '<div class="dhai-popbody"><p class="dhai-popwhen">' + 이스케이프(자.기준달) + ' 기준</p>' +
      자.카드들.map(function (k) { return '<div class="dhai-pc"><p>' + 이스케이프(k.이름) + '</p><table>' + k.구간.map(function (g) { return '<tr><th>전월 ' + g[0] + '만원 이상</th><td>월 ' + 돈(g[1]) + '원</td></tr>'; }).join('') + '</table></div>'; }).join('') +
      '</div><p class="dhai-popnote">전월 카드 사용 실적에 따라 할인이 달라져요. 발급과 등록은 상담에서 도와드려요.</p></div>';
    창.addEventListener('click', function (e) { if (e.target === 창) 카드창닫기(); });
    판.appendChild(창);
  }
  function 넘김맞추기(줄) {
    var 감싸 = 줄.parentNode, 카드 = 줄.children; if (카드.length < 2) return;
    var 폭 = 카드[0].offsetWidth + 10, 번 = Math.min(카드.length - 1, Math.round(줄.scrollLeft / 폭));
    var 끝 = 줄.scrollLeft + 줄.clientWidth >= 줄.scrollWidth - 4;
    if (끝) 번 = 카드.length - 1;
    var l = 감싸.querySelector('.dhai-arr.l'), r = 감싸.querySelector('.dhai-arr.r'), 셈 = 감싸.querySelector('.dhai-cnt');
    if (l) l.hidden = 줄.scrollLeft < 4; if (r) r.hidden = 끝;
    if (셈) { 셈.firstChild.textContent = (번 + 1) + ' / ' + 카드.length; [].forEach.call(셈.querySelectorAll('i'), function (x, i) { x.className = i === 번 ? 'on' : ''; }); }
  }
  function 넘김달기() {
    [].forEach.call(몸.querySelectorAll('.dhai-cards'), function (줄) {
      줄.addEventListener('scroll', function () { 넘김맞추기(줄); }, { passive: true });
      넘김맞추기(줄);
    });
  }
  /* 12/11 사장님 「상담신청 버튼도 두번 나오네」 — 카드마다 「상담 신청」이 있으면 아래 줄에서는 빼고 카톡·전화만 */
  var 통신사색 = { 'KT': '#E4002B', 'SK': '#EA5A00', 'LG U+': '#D1007E', '스카이라이프': '#0067B3', '헬로비전': '#7A3FC4' };
  function 인터넷카드요금(id) {
    var 보 = 카드보관[id], c = 보.c, 고 = 보.항목.인고름[보.번] || 0, r = c.요금[고] || c.요금[0];
    return '<div class="dhai-icp"><small>월</small>' + 이스케이프(r[2]) + '</div><div class="dhai-icc">' + 이스케이프(r[0]) + ' · 3년 약정 · 부가세 포함</div>';
  }
  function 인터넷카드들(항목, k) {
    var 목록 = 항목.인터넷카드; if (!목록 || !목록.length) return '';
    항목.인고름 = 항목.인고름 || [];
    var 여럿 = 목록.length > 1;
    return '<div class="dhai-cwrap">' + (여럿 ? '<button type="button" class="dhai-arr l" data-dhai-arr="-1" aria-label="이전" hidden>‹</button><button type="button" class="dhai-arr r" data-dhai-arr="1" aria-label="다음">›</button>' : '') +
      '<div class="dhai-cards">' + 목록.map(function (c, i) {
        var id = 'dhai-i' + k + '-' + i;
        카드보관[id] = { c: c, 항목: 항목, 번: i, 인터넷: true };
        if (항목.인고름[i] === undefined) { var 오 = -1; c.요금.forEach(function (r, j) { if (오 < 0 && r[0] === '500메가') 오 = j; }); 항목.인고름[i] = 오 < 0 ? 0 : 오; }
        var 결합말 = c.결합 && c.결합 !== '미결합' ? c.결합 : '결합 없음';
        var 품목 = c.통신사 + ' ' + c.상품;
        return '<div class="dhai-ic" style="--tc:' + (통신사색[c.통신사] || '#1954AB') + '">' +
          '<div class="dhai-ich"><div class="t">' + 이스케이프(c.통신사) + '<i>' + 이스케이프(결합말) + '</i></div><div class="n">' + 이스케이프(c.상품) + '</div><div class="k">' + (/단독/.test(c.상품) ? '인터넷만' : '인터넷 + TV') + '</div></div>' +
          '<div class="dhai-icb"><div id="' + id + '">' + 인터넷카드요금(id) + '</div>' +
          (c.요금.length > 1 ? '<div class="dhai-ics">' + c.요금.map(function (r, j) { return '<button type="button" data-dhai-icard="' + id + '" data-dhai-ispd="' + j + '"' + (j === 항목.인고름[i] ? ' class="on"' : '') + '>' + 이스케이프(r[0]) + (r[1] && r[1] !== c.결합 ? ' ' + 이스케이프(r[1]) : '') + '</button>'; }).join('') + '</div>' : '') +
          '<div class="dhai-icx">' +
            (c.설치비 ? '<div><span>설치비</span><b>' + 이스케이프(c.설치비.split(' · ')[0]) + (/혜택/.test(c.설치비) ? '<em>가입 혜택에서 챙겨 드려요</em>' : '') + '</b></div>' : '') +
            (c.더 || []).map(function (x) { return '<div><span>' + 이스케이프(x[0]) + '</span><b>' + 이스케이프(x[1]) + '</b></div>'; }).join('') +
            (c.공유기 ? '<div><span>와이파이 공유기</span><b>' + 이스케이프(c.공유기) + '</b></div>' : '') +
          '</div></div>' +
          '<div class="dhai-icf"><button type="button" data-dhai-apply="' + 이스케이프(품목) + '">상담 신청</button></div></div>';
      }).join('') + '</div>' +
      (여럿 ? '<div class="dhai-cnt"><span>1 / ' + 목록.length + '</span> ' + 목록.map(function (c, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + ' <span>옆으로 넘겨 보세요</span></div>' : '') + '</div>';
  }
  function 연결단추(질문, 카드있음) {
    return '<div class="dhai-act' + (카드있음 ? ' two' : '') + '">' + (카드있음 ? '' : '<button type="button" class="ap" data-dhai-apply="' + 이스케이프(String(질문 || '').slice(0, 80)) + '">상담 신청</button>') +
      '<a class="kk" href="' + 카톡 + '" target="_blank" rel="noopener" data-dhai-ev="kakao">카톡 상담</a>' +
      '<a class="tel" href="tel:' + 전화 + '" data-dhai-ev="tel">전화 상담</a></div>';
  }
  function 항목글(항목, k) {
    if (항목.종류 === 'me') return '<div class="dhai-me">' + 이스케이프(항목.글) + '</div>';
    if (항목.종류 === '쉼') return '<div class="dhai-ai">' + 누구 + '<div class="dhai-bub"><p>' + 이스케이프(항목.말) + '</p></div>' + 연결단추(항목.질문) + '</div>';
    return '<div class="dhai-ai">' + 누구 + '<div class="dhai-bub">' + 꾸미기(항목.답) + '</div>' + 카드들(항목, k) + 인터넷카드들(항목, k) + 연결단추(항목.질문, !!((항목.카드 && 항목.카드.length) || (항목.인터넷카드 && 항목.인터넷카드.length))) +
      '<div class="dhai-warn">AI 답변은 정확하지 않을 수 있어요. 실제 조건은 상담에서 확인해 주세요.</div></div>';
  }

  /* ── 화면 만들기 ── */
  var 판, 가림, 몸, 입력, 보내기, 단추, 바쁨 = false;
  function 만들기() {
    var st = document.createElement('style'); st.textContent = 모양; document.head.appendChild(st);
    단추 = document.createElement('button');
    단추.type = 'button'; 단추.className = 'dhai-fab'; 단추.setAttribute('aria-label', 'AI 상담 열기');
    단추.innerHTML = '<span class="dhai-face" aria-hidden="true"></span>AI 상담';
    가림 = document.createElement('div'); 가림.className = 'dhai-dim'; 가림.hidden = true; 가림.setAttribute('aria-hidden', 'true');
    판 = document.createElement('div');   /* section 은 사이트 모양(위아래 32px 여백)을 물려받아 div 로 */
    판.className = 'dhai-panel'; 판.hidden = true; 판.setAttribute('role', 'dialog'); 판.setAttribute('aria-modal', 'true'); 판.setAttribute('aria-label', '당현함 AI 상담');
    판.innerHTML = '<div class="dhai-head"><span class="dhai-mascot" aria-hidden="true"></span>' +
      '<img class="dhai-logo" src="' + 뿌리 + 'images/logo.svg" alt="" aria-hidden="true">' +
      '<div class="dhai-title"><b>당현함 AI 상담</b><span>정수기·인터넷 요금을 바로 찾아 드려요</span></div>' +
      '<div class="dhai-tools"><button type="button" class="dhai-icon" data-dhai-new aria-label="새 대화" title="새 대화"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>' +
      '<button type="button" class="dhai-icon" data-dhai-close aria-label="닫기" title="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>' +
      '<div class="dhai-body" aria-live="polite"></div>' +
      '<div class="dhai-foot"><div class="dhai-form"><textarea rows="1" maxlength="500" placeholder="궁금한 점을 물어보세요" aria-label="질문"></textarea>' +
      '<button type="button" class="dhai-send" aria-label="질문 보내기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button></div>' +
      '<div class="dhai-sub"><span>이름·연락처는 적지 말아 주세요.</span><span class="dhai-subr"><button type="button" class="dhai-agent dhai-reset" data-dhai-new>초기화</button><button type="button" class="dhai-agent" data-dhai-apply="AI 상담 창에서 상담원 연결 요청">상담원 연결</button></span></div></div>';
    if (찾기있음) document.body.appendChild(찾기링크('dhai-findfab', 'AI 맞춤추천'));
    document.body.appendChild(단추); document.body.appendChild(가림); document.body.appendChild(판);
    가림.addEventListener('click', 닫기);
    /* 글이 길어지면 입력칸을 몇 줄까지 늘립니다 */
    입력 = 판.querySelector('textarea');
    입력.addEventListener('input', function () { 입력.style.height = '40px'; 입력.style.height = Math.min(110, 입력.scrollHeight) + 'px'; 입력.style.overflowY = 입력.scrollHeight > 110 ? 'auto' : 'hidden'; });
    몸 = 판.querySelector('.dhai-body'); 입력 = 판.querySelector('textarea'); 보내기 = 판.querySelector('.dhai-send');
    띠찾기(); 아래띠맞추기();
    var 찾기예약 = 0;
    window.addEventListener('resize', function () { clearTimeout(찾기예약); 찾기예약 = setTimeout(function () { 띠찾기(); 아래띠맞추기(); }, 300); });
    /* 스크롤하다가 새로 나타나는 띠(.dlbar 등)도 잡게, 스크롤 중에는 2초에 한 번만 다시 훑습니다 */
    var 마지막훑기 = 0;
    window.addEventListener('scroll', function () { var 지금 = Date.now(); if (지금 - 마지막훑기 < 2000) return; 마지막훑기 = 지금; setTimeout(function () { 띠찾기(); 아래띠맞추기(); }, 400); }, { passive: true });
    window.addEventListener('resize', 띠살피기);
    window.addEventListener('load', 띠살피기);
    window.addEventListener('scroll', 띠살피기, { passive: true });
    var 지켜봄 = null;
    if (window.ResizeObserver) { 지켜봄 = new ResizeObserver(띠살피기); Array.prototype.forEach.call(document.querySelectorAll(비킬것), function (el) { 지켜봄.observe(el); }); }
    document.addEventListener('transitionend', 띠살피기, true);
    document.addEventListener('click', 띠살피기, true);   /* 「비교」를 눌러 비교 띠가 새로 생기거나 사라질 때 */   /* 띠가 미끄러져 다 올라온 뒤 한 번 더 */
    /* 아래 띠는 다른 부품(dh-bar3.js)이 나중에 만들기도 해서 처음 몇 초 동안 몇 번 더 봅니다 */
    [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(function () { 띠찾기(); 아래띠맞추기(); if (window.ResizeObserver && 지켜봄) Array.prototype.forEach.call(document.querySelectorAll(비킬것), function (el) { 지켜봄.observe(el); }); if (지켜봄) 찾은띠.forEach(function (el) { 지켜봄.observe(el); }); }, ms); });
  }
  /* 화면 아래·오른쪽에 고정된 것(정수기 화면 아래 띠 .bar3, 렌탈 첫 화면 아래 띠·떠 있는 전화/카톡) 위로 단추·창을 올립니다.
     띠는 스크롤하면 나타나거나 높이가 바뀌므로 크기 변화와 스크롤을 지켜봅니다(11/6 렌탈 첫 화면 붙이기) */
  /* 2026-11-13 — 정수기 비교 띠(.cmp3-bar, js/dh-compare3.js)도 비킵니다. 휴대폰에서 단추가 「비교 N」을 덮어 비교 창이 안 열렸음(검수에서 발견) */
  var 비킬것 = '.bar3, .mobile-cta-bar, .desk-cta-bar, .floating-btns, .cmp3-bar';
  /* 2026-11-30 — 모든 화면에 붙이면서, 이름을 모르는 아래 고정 띠(광고 도착 화면 .bar·.dlbar 등)도 찾아서 비킵니다.
     화면 전체를 훑는 일은 무거워서 처음 몇 번·화면 크기 바뀔 때만 하고, 찾은 것만 스크롤마다 잽니다. */
  var 찾은띠 = [];
  function 띠찾기() {
    var 키 = window.innerHeight, 새 = [];
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
      if (el.className && String(el.className).indexOf('dhai-') >= 0) return;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none') return;
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < 키 * 0.5 && r.bottom > 키 * 0.6) 새.push(el);
    });
    찾은띠 = 새;
  }
  /* ── 자리 고르기(2026-11-30 2차) ──
     box   : 오른쪽 연락 상자(.consult-panel · 글 화면 .dhf-box)가 보이면 그 맨 위에 「AI 상담」을 넣음
     menu  : 글 화면의 「+」 단추(.dhf-fab)가 보이면 그 펼침 목록 맨 위에 넣음
     stack : 동그란 전화·카톡 단추(.floating-btns)가 보이면 셋을 「+」 하나로 뭉침
     fab   : 그 밖에는 따로 뜨는 「AI 상담」 단추 */
  var 뭉치 = null;
  function 보임(el) {
    if (!el) return false;
    var cs = getComputedStyle(el);
    /* 글 화면 부품은 발바닥 근처에서 상자·「+」를 투명하게(.dhf-off) 잠깐 감춥니다 — 그때도 자리는 그대로 둡니다(검수 1회 ①) */
    if (cs.display === 'none' || cs.visibility === 'hidden' || (cs.opacity === '0' && !el.classList.contains('dhf-off'))) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  /* 「AI 맞춤추천」 — 12/31 맞춤추천은 한 화면(internet-find.html, 탭 인터넷·정수기·다른 렌탈). 화면에 맞는 칸부터 열림. 맞춤추천 화면 안에서는 띄우지 않음(위 탭이 있음) */
  var 찾기주소 = 뿌리 + (function (길) {
    if (/\/guide\/internet-/.test(길)) return 'internet-find.html';   /* 인터넷+정수기 결합 글 등은 인터넷 */
    if (/water|purifier/i.test(길) || /^\/rental(-[a-z]+)?(\.html)?$/.test(길)) return 'internet-find.html#water';   /* 정수기 화면·정수기 글·정수기 전용·코웨이 전용은 맞춤추천의 정수기 칸부터 */
    if (/\/appliance\/|rental|subscription|bidet|clothing|coffee|humidifier|massage|mattress|refrigerator|robot-vacuum|washer|as-visit/i.test(길)) return 'internet-find.html#etc';
    return 'internet-find.html';
  })(location.pathname);
  var 찾기있음 = !/\/(internet-find(-test)?(\.html)?|recommend\/(index\.html|test\.html)?|water\/find(-test)?\.html)\/?$/.test(location.pathname);
  var 찾기아이콘 = '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></i>';
  function 찾기링크(클래스, 글) {
    var a = document.createElement('a');
    a.className = 클래스; a.href = 찾기주소; a.innerHTML = 찾기아이콘 + 글;
    a.addEventListener('click', function () { 통계('finder_float', { at: 클래스 }); });
    return a;
  }
  function 상자단추(자리, 클래스) {
    if (자리.querySelector('.dhai-inbox')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = (클래스 ? 클래스 + ' ' : '') + 'dhai-inbox'; b.setAttribute('aria-label', 'AI 상담 열기');
    b.innerHTML = '<span class="dhai-face" aria-hidden="true"></span>AI 상담';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); 열기(); });
    자리.insertBefore(b, 자리.firstChild);
    if (찾기있음 && !자리.querySelector('.dhai-findbox')) 자리.insertBefore(찾기링크((클래스 ? 클래스 + ' ' : '') + 'dhai-findbox', 'AI 맞춤추천'), b);
  }
  /* 2026-12-11 폰 아래 띠 맨 오른쪽 작은 칸(찾기 → AI 상담 순) */
  function 폰띠단추(칸) {
    if (칸.querySelector('.dhai-mb-ai')) return;
    if (찾기있음) { var a = 찾기링크('dhai-mb dhai-mb-find', 'AI 추천'); a.setAttribute('aria-label', 'AI 맞춤추천'); 칸.appendChild(a); }
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dhai-mb dhai-mb-ai'; b.setAttribute('aria-label', 'AI 상담 열기');
    b.innerHTML = '<span class="dhai-face" aria-hidden="true"></span>AI 상담';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); 열기(); });
    칸.appendChild(b);
  }
  function 화면안(el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.top < window.innerHeight - 8; }
  /* 아래 띠 단추 줄: 맨 끝(파란 신청 단추 오른쪽)에 넣음 */
  function 띠단추(칸) {
    if (칸.querySelector('.dhai-inbar')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dhai-inbar'; b.setAttribute('aria-label', 'AI 상담 열기');
    b.innerHTML = '<span class="dhai-face" aria-hidden="true"></span>AI 상담';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); 열기(); });
    if (찾기있음 && !칸.querySelector('.dhai-findbar')) 칸.appendChild(찾기링크('dhai-findbar', 'AI 맞춤추천'));
    칸.appendChild(b);
  }
  function 뭉치만들기(원) {
    var 전화원 = 원.querySelector('a[href^="tel:"]'), 카톡원 = 원.querySelector('a[href*="kakao"]');
    뭉치 = document.createElement('div'); 뭉치.className = 'dhai-stack';
    var 전화아이콘 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>';
    var 카톡아이콘 = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.477 3 2 6.477 2 10.5c0 2.667 1.556 5.011 3.9 6.4L5 21l4.1-2.7c.94.2 1.91.3 2.9.3 5.523 0 10-3.477 10-7.5S17.523 3 12 3z"/></svg>';
    뭉치.innerHTML = '<div class="dhai-menu" id="dhai-menu">' +
      (찾기있음 ? '<a class="dhai-mi dhai-mi-find" href="' + 찾기주소 + '" data-dhai-find>' + 찾기아이콘 + 'AI 맞춤추천</a>' : '') +
      '<button type="button" class="dhai-mi dhai-mi-ai" data-k="ai"><span class="dhai-face" aria-hidden="true"></span>AI 상담</button>' +
      (전화원 ? '<button type="button" class="dhai-mi dhai-mi-tel" data-k="tel"><i>' + 전화아이콘 + '</i>전화 상담</button>' : '') +
      (카톡원 ? '<button type="button" class="dhai-mi dhai-mi-kk" data-k="kk"><i>' + 카톡아이콘 + '</i>카톡 상담</button>' : '') +
      '</div><button type="button" class="dhai-plus" aria-expanded="false" aria-controls="dhai-menu" aria-label="상담 단추 펼치기">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><b>상담</b></button>';
    document.body.appendChild(뭉치);
    var 더하기 = 뭉치.querySelector('.dhai-plus');
    function 접기() { 뭉치.classList.remove('open'); 더하기.setAttribute('aria-expanded', 'false'); 더하기.setAttribute('aria-label', '상담 단추 펼치기'); }
    더하기.addEventListener('click', function () {
      var 열림 = 뭉치.classList.toggle('open');
      더하기.setAttribute('aria-expanded', String(열림)); 더하기.setAttribute('aria-label', 열림 ? '상담 단추 접기' : '상담 단추 펼치기');
      if (열림) 통계('ai_stack_open');
    });
    뭉치.querySelector('.dhai-menu').addEventListener('click', function (e) {
      if (e.target.closest('[data-dhai-find]')) { 통계('finder_float', { at: 'stack' }); return; }
      var t = e.target.closest('[data-k]'); if (!t) return;
      var k = t.getAttribute('data-k'); 접기();
      if (k === 'ai') return 열기();
      /* 전화·카톡은 원래 동그란 단추를 대신 눌러 줍니다 — 원래 단추에 걸린 전환 기록이 그대로 남게 */
      var 원단추 = k === 'tel' ? 전화원 : 카톡원;
      if (원단추) 원단추.click();
    });
    document.addEventListener('click', function (e) { if (뭉치.classList.contains('open') && !뭉치.contains(e.target)) 접기(); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && 뭉치.classList.contains('open')) { 접기(); 더하기.focus(); } });
    뭉치.접기 = 접기;
  }
  var 지난자리 = '', 동그라미열쇠 = '', 동그라미보임 = false;
  function 자리정하기() {
    var 뿌리칸 = document.documentElement, 자리 = 'fab';
    var 상자 = document.querySelector('.consult-panel'), 글상자 = document.querySelector('.dhf-box'), 글더하기 = document.querySelector('.dhf-fab'), 동그라미 = document.querySelector('.floating-btns');
    var 띠칸 = document.querySelector('.bar3 .bar-acts');
    var 폰띠 = document.querySelector('.mobile-cta-bar');
    if (띠칸 && window.innerWidth >= 720 && 보임(띠칸)) { 띠단추(띠칸); 자리 = 'bar'; }
    /* 정수기 띠는 720 미만(그 위는 위 'bar'), 인터넷 쪽 파란 띠는 띠가 보이는 768 이하까지 */
    else if ((window.innerWidth < 720 && 띠칸 && 보임(띠칸) && 화면안(띠칸)) || (window.innerWidth <= 768 && 폰띠 && 보임(폰띠) && 화면안(폰띠))) { 폰띠단추(띠칸 && 보임(띠칸) && 화면안(띠칸) ? 띠칸 : 폰띠); 자리 = 'mbar'; }
    else if (상자 && 보임(상자)) { 상자단추(상자); 자리 = 'box'; }
    else if (글상자 && 보임(글상자)) { 상자단추(글상자, 'dhf-b'); 자리 = 'box'; }
    else if (글더하기 && 보임(글더하기)) { var 목록 = 글더하기.querySelector('.dhf-menu'); if (목록) { 상자단추(목록, 'dhf-b'); 자리 = 'menu'; } }
    else if (동그라미 && 동그라미.querySelector('a')) {
      /* 내가 숨긴 상태에서는 원래 보이는지 알 수 없어 잠깐 숨김을 풀고 잽니다(그리기 전이라 화면에 깜빡이지 않음).
         배치를 다시 계산하게 하는 일이라 화면 폭이나 아래 띠 상태가 바뀔 때만 다시 잽니다(검수 1회 ⑤) */
      var 띠 = document.querySelector('.mobile-cta-bar'), 열쇠 = window.innerWidth + '|' + window.innerHeight + '|' + (띠 ? 띠.className : '') + '|' + document.body.className;
      if (열쇠 !== 동그라미열쇠) {
        var 옛 = 뿌리칸.getAttribute('data-dhai-mode'); 뿌리칸.removeAttribute('data-dhai-mode');
        동그라미보임 = 보임(동그라미);
        if (옛) 뿌리칸.setAttribute('data-dhai-mode', 옛);
        동그라미열쇠 = 열쇠;
      }
      if (동그라미보임) { if (!뭉치) 뭉치만들기(동그라미); 자리 = 'stack'; }
    }
    if (자리 !== 'stack' && 뭉치 && 뭉치.접기) 뭉치.접기();
    if (자리 !== 지난자리) { 뿌리칸.setAttribute('data-dhai-mode', 자리); 지난자리 = 자리; }
  }
  /* 2027-01-01 — 혜택 말투로 바꾸는 동안(js/dh-nocash.js, 최대 2.5초) 본문 전체가 감춰져(body visibility:hidden) 모든 부품이 「안 보임」으로 재짐.
     그때 잰 값이 기억돼 코웨이 문 맞춤추천에서 「+」가 안 생기고 띠 높이도 0 이었음 → 감춤 중에는 재지 않고, 풀리면 곧바로 한 번 잼 */
  var 감춤기다림 = false;
  function 감춤중() {
    if (!document.getElementById('dh-nocash-wait')) return false;
    if (!감춤기다림) {
      감춤기다림 = true;
      (function 살피기() {
        if (document.getElementById('dh-nocash-wait')) { setTimeout(살피기, 80); return; }
        감춤기다림 = false;
        try { 띠찾기(); } catch (e) {}
        아래띠맞추기();
      })();
    }
    return true;
  }
  function 아래띠맞추기() {
    if (감춤중()) return;
    try { 자리정하기(); } catch (e) { /* 자리 고르기가 안 돼도 따로 뜨는 단추는 그대로 */ }
    var 높이 = 0, 띠만 = 0, 폭 = window.innerWidth, 키 = window.innerHeight;   /* 높이: 단추가 피할 것 전부 · 띠만: 대화창이 피할 가로 띠만 */
    var 볼것 = Array.prototype.slice.call(document.querySelectorAll(비킬것));
    찾은띠.forEach(function (el) { if (볼것.indexOf(el) < 0 && document.body.contains(el)) 볼것.push(el); });
    볼것.forEach(function (el) {
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0' || cs.position !== 'fixed' && !el.matches(비킬것)) return;
      /* 렌탈 첫 화면 아래 띠는 스크롤하면 미끄러져 올라옴(.visible) — 움직이는 중에도 「다 올라온 높이」로 셉니다 */
      /* 2026-11-30 — 요금표·가이드·후기 화면은 이 띠가 .visible 없이 늘 떠 있어서, 그때는 아래 「실제 자리」로 잽니다 */
      if (el.classList.contains('mobile-cta-bar') && el.classList.contains('visible')) { 높이 = Math.max(높이, el.offsetHeight + (parseFloat(cs.bottom) || 0)); 띠만 = Math.max(띠만, el.offsetHeight + (parseFloat(cs.bottom) || 0)); return; }
      var r = el.getBoundingClientRect();
      if (r.height <= 0 || r.top >= 키) return;
      /* 아래 띠는 컴퓨터 화면에서 가운데 좁게 놓이기도 해서(정수기 .bar3) 이름으로도 띠로 셉니다 */
      var 가로띠 = r.width > 폭 * 0.6 || el.classList.contains('bar3') || el.classList.contains('desk-cta-bar') || r.bottom >= 키 - 2, 오른쪽 = r.right > 폭 - 140;
      if (가로띠 || 오른쪽) 높이 = Math.max(높이, 키 - r.top);
      if (가로띠) 띠만 = Math.max(띠만, 키 - r.top);
    });
    document.documentElement.style.setProperty('--dhai-bar', Math.round(높이) + 'px');
    document.documentElement.style.setProperty('--dhai-bar-wide', Math.round(띠만) + 'px');
  }
  var 띠예약 = false;
  function 띠살피기() { if (띠예약) return; 띠예약 = true; setTimeout(function () { 띠예약 = false; 아래띠맞추기(); }, 60); }  function 그리기(답부터) {
    카드보관 = {};
    몸.innerHTML = 상태.기록.map(항목글).join('') + 도우미글();
    넘김달기();
    var 내말 = 답부터 ? 몸.querySelectorAll('.dhai-me') : null;
    if (내말 && 내말.length) 몸.scrollTop = Math.max(0, 내말[내말.length - 1].offsetTop - 몸.offsetTop - 8);
    else 몸.scrollTop = 몸.scrollHeight;
  }
  /* 휴대폰 자판이 올라오면 보이는 높이만큼만 창을 씁니다(입력칸이 자판 뒤로 숨지 않게) */
  var 보이는곳 = window.visualViewport;
  function 높이맞추기() {
    if (보이는곳 && 보이는곳.scale === 1) {
      판.style.setProperty('--dhai-top', 보이는곳.offsetTop + 'px');
      판.style.setProperty('--dhai-h', 보이는곳.height + 'px');
    } else {
      판.style.removeProperty('--dhai-top'); 판.style.removeProperty('--dhai-h');
    }
  }
  /* ── 휴대폰 「뒤로」 = 창 닫기(신청창 부품과 같은 방식, 검수 1회 ③ · 2회에서 다듬음) ──
     · 기록 칸에는 {dhai:1} 표시를 달고, 늘 「지금 칸이 내 칸인가」를 실제 기록(history.state)으로 확인합니다.
     · X·Esc·바깥으로 닫으면 내 칸을 한 번 되돌리되, 그 사이 스크롤 자리는 그대로 지킵니다.
     · 신청창·신청 칸으로 넘어갈 때는 되돌림이 끝난 뒤에 엽니다(신청창 칸과 섞이지 않게). */
  var 앞초점 = null, 내가뒤로 = false, 되돌림뒤 = null, 지킬스크롤 = 0, 되돌림시계 = 0;
  function 내칸() { try { return !!(history.state && history.state.dhai); } catch (e) { return false; } }
  function 되돌림끝() {
    if (!내가뒤로) return;
    내가뒤로 = false; clearTimeout(되돌림시계);
    try { window.scrollTo(0, 지킬스크롤); history.scrollRestoration = 'auto'; } catch (e) { }
    var 할일 = 되돌림뒤; 되돌림뒤 = null;
    if (할일) 할일();
  }
  window.addEventListener('popstate', function () {
    if (내가뒤로) return 되돌림끝();
    if (판 && !판.hidden && !내칸()) { 닫기(true); try { history.scrollRestoration = 'auto'; } catch (e) { } }
  });
  /* 4) 다른 화면에 갔다가 저장본으로 되살아난 화면: 창은 열려 있는데 내 칸이 없으면 닫습니다(검수 3회 ④) */
  window.addEventListener('pageshow', function (e) { if (e.persisted && 판 && !판.hidden && !내칸()) 닫기(true); });
  function 열기() {
    앞초점 = document.activeElement;
    try {
      /* 휴대폰 메뉴가 열린 채면 기록은 그대로 두고 메뉴만 닫은 뒤, 메뉴가 쓰던 칸을 이어 씁니다 */
      var 메뉴 = document.getElementById('mobileMenu');
      var 메뉴칸 = 메뉴 && 메뉴.classList.contains('open') && typeof window.closeMobileMenu === 'function' && history.state && history.state.dh창;
      if (메뉴 && 메뉴.classList.contains('open') && typeof window.closeMobileMenu === 'function') window.closeMobileMenu(true);
      if (메뉴칸) history.replaceState({ dhai: 1 }, '');
      else if (!내칸()) history.pushState({ dhai: 1 }, '');
      /* 창이 열린 동안 「뒤로」로 닫아도 브라우저가 스크롤을 옛 자리로 돌리지 않게(검수 3회 ③) */
      history.scrollRestoration = 'manual';
    } catch (e) { }
    판.hidden = false; 가림.hidden = false; 단추.hidden = true; document.documentElement.classList.add('dhai-open');
    높이맞추기();
    if (보이는곳) { 보이는곳.addEventListener('resize', 높이맞추기); 보이는곳.addEventListener('scroll', 높이맞추기); }
    그리기();
    표장치().catch(function () { /* 보낼 때 다시 시도 */ });
    if (window.matchMedia('(min-width:641px)').matches) 입력.focus({ preventScroll: true });
    else 판.querySelector('[data-dhai-close]').focus({ preventScroll: true });
    /* 화면 고정은 휴대폰만 — 컴퓨터는 스크롤 막대가 사라지며 화면이 옆으로 밀려서(검수 1회 ④) */
    if (window.matchMedia('(max-width:640px)').matches) document.documentElement.style.overflow = 'hidden';
    통계('ai_chat_open');
  }
  function 닫기(기록그대로, 그다음) {
    if (판.hidden) { if (그다음) 그다음(); return; }
    판.hidden = true; 가림.hidden = true; 단추.hidden = false; document.documentElement.classList.remove('dhai-open');
    if (보이는곳) { 보이는곳.removeEventListener('resize', 높이맞추기); 보이는곳.removeEventListener('scroll', 높이맞추기); }
    document.documentElement.style.overflow = '';
    /* 뒤로 단추가 아닌 닫기(X·Esc·바깥)는 넣어 둔 기록 한 칸을 되돌립니다. 신청으로 넘어갈 때는 신청창이 기록을 쓰므로 그대로 둡니다 */
    if (기록그대로 !== true && 내칸()) {
      내가뒤로 = true; 되돌림뒤 = 그다음 || null; 지킬스크롤 = window.pageYOffset || 0;
      try { history.scrollRestoration = 'manual'; } catch (e) { }
      try { history.back(); } catch (e) { }
      되돌림시계 = setTimeout(function 대비(n) { n = n || 0;
        if (!내가뒤로) return;
        /* 느린 휴대폰: 아직 되돌림이 안 끝났으면(지금 칸이 내 칸) 조금 더 기다립니다(검수 3회 ①) */
        if (내칸() && n < 4) { 되돌림시계 = setTimeout(function () { 대비(n + 1); }, 300); return; }
        되돌림끝();
      }, 400);   /* 신호가 안 오는 브라우저 대비 */
    } else {
      try { history.scrollRestoration = 'auto'; } catch (e) { }
      if (그다음) 그다음();
    }
    /* 연 자리로 초점을 돌려줍니다 — 「+」 목록 안에서 열었으면 접힌 뒤라 「+」로(검수 1회 ②) */
    try {
      var 갈곳 = 앞초점;
      if (갈곳 && 뭉치 && 뭉치.contains(갈곳)) 갈곳 = 뭉치.querySelector('.dhai-plus');
      if (갈곳 && 갈곳 !== document.body && document.body.contains(갈곳) && 갈곳.getClientRects().length > 0 && !(갈곳.closest && 갈곳.closest('.dhf-off'))) 갈곳.focus({ preventScroll: true });
      else if (!단추.hidden && getComputedStyle(단추).display !== 'none') 단추.focus({ preventScroll: true });
    } catch (e) { }
  }
  function 통계(이름, 덧) {
    try { if (window.gtag) window.gtag('event', 이름, 덧 || {}); } catch (e) { /* 무시 */ }
  }

  /* 상담 신청 — 사이트의 기존 신청창을 열고 요청사항 칸을 미리 채웁니다 */
  function 신청(품목글) {
    통계('ai_chat_apply');
    if (typeof window.신청창열기 !== 'function') {
      /* 신청창 대신 화면 안에 신청 칸(#apply)이 있는 화면(렌탈 첫 화면 등) — 그리로 내려가 요청사항을 채웁니다 */
      var 칸자리 = document.getElementById('apply');
      if (!칸자리) {
        try { if (typeof window.dhTrack === 'function') window.dhTrack('phone_click'); } catch (e) { }   /* 2026-12-04 링크 누름이 아니라 전화 신호가 빠지던 곳 — 문의(Contact)로 셈 */
        location.href = 'tel:' + 전화; return;
      }
      닫기(false, function () {
        (document.getElementById('formContent') || 칸자리).scrollIntoView({ behavior: 'smooth', block: 'start' });   /* 신청 칸(이름 칸)부터 보이게 */
        요청사항채우기(품목글);
      });
      return;
    }
    닫기(false, function () { 신청창으로(품목글); });
  }
  function 신청창으로(품목글) {
    window.신청창열기();
    /* 렌탈 칸은 누를 때마다 켜졌다 꺼지므로(11/6 재검수) 꺼져 있을 때만 켭니다. 정수기 화면은 인터넷 칸이 켜져 있으면 끕니다(메인은 그대로) */
    try {
      var 렌 = document.getElementById('tab-rental'), 인 = document.getElementById('tab-internet');
      if (window.toggleService && 렌 && !렌.classList.contains('active')) window.toggleService('rental');
      if (window.toggleService && 인 && 인.classList.contains('active') && /\/water\//.test(location.pathname)) window.toggleService('internet');
    } catch (e) { /* 무시 */ }
    요청사항채우기(품목글);
  }
  /* 요청사항 칸을 펼치고 내용만 채웁니다 — 커서는 넣지 않습니다(휴대폰 자판이 갑자기 올라와 화면이 튀지 않게) */
  function 요청사항채우기(품목글) {
    try {
      var 접힘 = document.getElementById('memoFold'), 펴기단추 = document.getElementById('memoToggle'), 메모 = document.getElementById('inputMemo');
      if (접힘) 접힘.classList.add('open');
      if (펴기단추) 펴기단추.style.display = 'none';
      if (메모) { 메모.value = ('AI 상담 문의: ' + 품목글).slice(0, 200); 메모.dispatchEvent(new Event('input', { bubbles: true })); }
    } catch (e) { /* 메모 칸이 없어도 신청은 됨 */ }
  }
  function 묻기(글) {
    글 = String(글 || '').trim();
    if (!글 || 바쁨) return;
    상태.도우미.끝 = true;
    상태.대화.push({ role: 'user', content: 글.slice(0, 500) });
    상태.기록.push({ 종류: 'me', 글: 글 });
    입력.value = ''; 입력.style.height = ''; 입력.style.overflowY = '';
    바쁨 = true; 보내기.disabled = true;
    그리기();
    var 단계 = ['질문을 살피고 있어요', '맞는 제품을 추리고 있어요', '약정·관리별 요금을 맞춰 보고 있어요', '답을 정리하고 있어요'];
    몸.insertAdjacentHTML('beforeend', '<div class="dhai-wait" role="status"><span class="dhai-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>' + 단계[0] + '</span></div>');
    몸.scrollTop = 몸.scrollHeight;
    var 시작 = Date.now(), 돌기 = setInterval(function () {
      var w = 몸.querySelector('.dhai-wait span:last-child'); if (!w) return;
      var n = Math.min(단계.length - 1, Math.floor((Date.now() - 시작) / 3500));
      w.textContent = (Date.now() - 시작 > 20000) ? '자료를 꼼꼼히 맞춰 보느라 조금 더 걸리고 있어요' : 단계[n];
    }, 500);
    통계('ai_chat_send');
    var 끝 = function (항목, 성공) {
      clearInterval(돌기);
      if (성공) 상태.대화.push({ role: 'assistant', content: 항목.답, 서명: 성공 }); else 상태.대화.pop();
      상태.기록.push(항목);
      if (상태.기록.length > 40) 상태.기록 = 상태.기록.slice(-40);
      if (상태.대화.length > 12) 상태.대화 = 상태.대화.slice(-12);
      while (상태.대화.length && 상태.대화[0].role !== 'user') 상태.대화.shift();
      바쁨 = false; 보내기.disabled = false;
      기억(); 그리기(true);
    };
    var 쉼 = function (말) {
      끝({ 종류: '쉼', 말: 말 || '지금은 AI 상담이 잠시 쉬고 있어요. 상담원이 직접 안내해 드릴게요.', 질문: 글 }, null);
    };
    var 머리 = { 'Content-Type': 'application/json' };
    if (시험설정 && 시험설정.시험키) 머리['X-DH-Test'] = 시험설정.시험키;
    var 멈춤 = typeof AbortController === 'function' ? new AbortController() : null;
    var 시계;
    /* 확인 장치가 이 기기에서 안 돌면(앱 속 브라우저 등) 「없음」 표로 보내 작은 몫으로라도 상담되게 합니다(11/6) */
    표받기().catch(function (e) { return '없음:' + String((e && e.코드) || (e && e.message) || 'x').slice(0, 40); }).then(function (표) {
      시계 = setTimeout(function () { if (멈춤) 멈춤.abort(); }, 60000);
      return fetch(다리, { method: 'POST', headers: 머리, signal: 멈춤 ? 멈춤.signal : undefined,
        body: JSON.stringify({ 대화: 상태.대화, 대화번호: 상태.번호, 표: 표, 카드판: 2 }) });
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(시계);
        /* 다리 쪽 서명값이 바뀌어 지난 답이 안 맞으면(드묾) 대화 기억을 비우고 다시 묻게 합니다 */
        if (j && j.오류 === '서명') { 상태.대화 = []; return 쉼('대화가 오래되어 새로 시작했어요. 질문을 한 번만 다시 보내 주세요.'); }
        if (!j || j.쉼 || !j.답 || !j.서명) return 쉼(j && j.말);
        끝({ 종류: 'ai', 답: j.답, 카드: j.카드 || [], 인터넷카드: j.인터넷카드 || [], 질문: 글 }, j.서명);
      })
      .catch(function () { clearTimeout(시계); 쉼(); });
  }

  /* ── 누르기 ── */
  function 누름(e) {
    var t = e.target.closest ? e.target.closest('button, a') : null;
    if (!t || !판.contains(t)) return;
    if (t.hasAttribute('data-dhai-close')) return 닫기();
    if (t.hasAttribute('data-dhai-icard')) {
      var iid = t.getAttribute('data-dhai-icard'), 보i = 카드보관[iid]; if (!보i) return;
      보i.항목.인고름[보i.번] = +t.getAttribute('data-dhai-ispd'); 보i.항목.인만짐 = 보i.번; 기억();   /* 인만짐 = 손님이 만진 카드(카톡 글에 ★) */
      var 칸i = document.getElementById(iid); if (칸i) 칸i.innerHTML = 인터넷카드요금(iid);
      [].forEach.call(t.parentNode.children, function (b) { b.className = b === t ? 'on' : ''; });
      return;
    }
    if (t.hasAttribute('data-dhai-cardpop')) { var 보2 = 카드보관[t.getAttribute('data-dhai-cardpop')]; if (보2 && 보2.c.제휴카드) 카드창(보2.c.제휴카드); return; }
    if (t.hasAttribute('data-dhai-popclose')) { 카드창닫기(); return; }
    if (t.hasAttribute('data-dhai-arr')) {
      var 줄 = t.parentNode.querySelector('.dhai-cards'), 한칸 = 줄.firstElementChild;
      줄.scrollBy({ left: (+t.getAttribute('data-dhai-arr')) * ((한칸 ? 한칸.offsetWidth : 208) + 10), behavior: 'smooth' });
      return;
    }
    if (t.hasAttribute('data-dhai-new')) {
      if (바쁨) return;
      상태 = 새상태(); 기억(); return 그리기();
    }
    if (t.hasAttribute('data-dhai-reset')) { 상태.도우미.답 = {}; 기억(); return 그리기(); }
    /* 한 단계 앞 물음으로 — 마지막에 고른 답 하나만 지웁니다(11/6 사장님) */
    if (t.hasAttribute('data-dhai-back')) {
      var 고른것 = 순서(상태.도우미.답).filter(function (k) { return k in 상태.도우미.답; });
      if (고른것.length) delete 상태.도우미.답[고른것[고른것.length - 1]];
      기억(); return 그리기();
    }
    if (t.hasAttribute('data-dhai-skip')) { 상태.도우미.끝 = true; 기억(); 그리기(); return 입력.focus(); }
    if (t.hasAttribute('data-dhai-key')) {
      if (바쁨) return;
      상태.도우미.답[t.getAttribute('data-dhai-key')] = t.getAttribute('data-dhai-val');
      기억();   /* 12/18 — 고르다 말고 다른 화면에서 카톡을 눌러도 고른 것이 실리게 */
      if (순서(상태.도우미.답).every(function (k) { return k in 상태.도우미.답; })) return 묻기(묶은글(상태.도우미.답));
      return 그리기();
    }
    if (t.hasAttribute('data-dhai-card')) {
      var id = t.getAttribute('data-dhai-card'), 보 = 카드보관[id]; if (!보) return;
      var 원 = 보.항목.고름[보.번]; if (!원) return;
      var 조 = 보.c.조합, 고 = { 약정: 원.약정, 관리: 원.관리, 가입: 원.가입 };
      if (t.hasAttribute('data-dhai-y')) 고.약정 = t.getAttribute('data-dhai-y');
      if (t.hasAttribute('data-dhai-m')) 고.관리 = t.getAttribute('data-dhai-m');
      if (!조[고.약정]) return;
      if (!조[고.약정][고.관리]) 고.관리 = Object.keys(조[고.약정])[0];
      if (!조[고.약정][고.관리][고.가입]) 고.가입 = '신규';
      보.항목.고름[보.번] = 고; 보.항목.만짐 = 보.번; 기억();
      var 칸 = document.getElementById(id); if (칸) 칸.innerHTML = 카드요금(id);
      return;
    }
    if (t.hasAttribute('data-dhai-apply')) {
      var 글 = t.getAttribute('data-dhai-apply'), 참 = t.getAttribute('data-dhai-cardref');
      var g = 참 && 카드보관[참] && 카드보관[참].항목.고름[카드보관[참].번];
      if (g) 글 += ' ' + 짧은약정(g.약정) + '·' + g.관리 + (g.가입 === '타사보상' ? '·타사보상' : '');
      if (참 && 카드보관[참]) { 카드보관[참].항목.만짐 = 카드보관[참].번; 기억(); }
      return 신청(글);
    }
    if (t.hasAttribute('data-dhai-ev')) 통계('ai_chat_' + t.getAttribute('data-dhai-ev'));
    if (t.tagName === 'A' && !t.target && /^https?:/i.test(t.href || '') && 내칸() && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      if (t.href.split('#')[0] === location.href.split('#')[0]) { 닫기(false, t.hash ? function () { location.hash = t.hash; } : null); return; }
      var 갈곳 = t.href;
      닫기(true);
      try { history.scrollRestoration = 'auto'; } catch (e2) { }
      location.replace(갈곳);
    }
  }

  function 시작() {
    만들기();
    단추.addEventListener('click', 열기);
    판.addEventListener('click', 누름);
    보내기.addEventListener('click', function () { 묻기(입력.value); });
    입력.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); 묻기(입력.value); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !판.hidden) 닫기(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 시작); else 시작();
})();
