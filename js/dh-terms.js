/* ===========================================================
   당현함 약관 글 모음 (2026-09-02 새로 만듦)

   ★ 개인정보처리방침·서비스이용약관 문구는 이 파일에만 있습니다.
     여기만 고치면 홈페이지 모든 곳에 한꺼번에 반영됩니다.
     (예전에는 index.html 과 rental.html 안에 같은 글이 따로따로
      들어 있어서, 한쪽만 고치면 다른 쪽이 옛 글로 남았습니다)

   ⚠ 이 파일을 고치면 이 파일을 부르는 모든 화면의 ?v= 숫자를 같이 올려야 한다.
     안 올리면 전에 와 본 손님의 브라우저가 옛 파일을 그대로 쓴다.
     처음 오는 손님만 새 것을 보게 돼서, 같은 화면을 둘이 다르게 보는 상태가 된다.
     (설명 글만 고쳤을 때는 안 올려도 된다 — 화면 동작이 그대로이기 때문이다)
     지금 부르는 곳: 13곳. 찾는 법(DangHH 폴더에서):  grep -l "dh-terms.js" *.html

   쓰는 법 — 페이지에 이 한 줄만 넣으면 됩니다.
     <script src="js/dh-terms.js?v=1"></script>
   그 뒤로 openPrivacy() · openTerms() 를 부르면 창이 뜹니다.
     (창을 담을 상자도 이 파일이 알아서 만들어 붙입니다)

   전용 페이지(privacy.html · terms.html)도 이 파일에서 글을 읽어 옵니다.
   =========================================================== */
window.DH_약관 = {
  privacy: {
    제목: '개인정보처리방침',
    본문: `<p>유진텔레콤(이하 "회사")은 이용자의 개인정보를 소중히 여기며, 「개인정보 보호법」에 따라 아래와 같이 개인정보처리방침을 수립·공개합니다.</p>
      <p><strong>개인정보를 수집·이용하는 곳:</strong> 유진텔레콤(당현함 운영사, 대표 조성현)<br><strong>상담 연락:</strong> 당현함 상담팀 1600-4670</p>

      <h4>1. 수집하는 개인정보 항목</h4>
      <table>
        <tr><th>항목</th><th>수집 방법</th></tr>
        <tr><td>이름, 휴대폰 번호</td><td>홈페이지 신청폼</td></tr>
        <tr><td>서비스 종류, 유심 동시 변경 여부, 요청사항 메모, 통화 희망 시간</td><td>홈페이지 신청폼</td></tr>
        <tr><td>들어온 경로(광고·검색 등), 접속 기록, 쿠키</td><td>홈페이지 이용 시 자동 수집</td></tr>
        <tr><td>휴대폰 번호를 되돌릴 수 없게 바꾼 값(해시), 광고 클릭 식별자(쿠키), 상담·가입 여부와 날짜</td><td>신청폼·상담 기록·광고 쿠키에서 만듦(4-1 참고)</td></tr>
        <tr><td>AI 상담 창에 적은 질문과 AI 답변</td><td>정수기 화면 AI 상담 창(이름·전화번호는 받지 않습니다)</td></tr>
      </table>

      <h4>2. 개인정보 수집 및 이용 목적</h4>
      <p>인터넷 가입 및 가전렌탈 상담 연락, 서비스 안내 및 신청 처리<br>
      홈페이지 방문 통계와 광고 효과 분석(자동 수집 정보)<br>
      AI 상담 답변 생성과 답변 품질 점검(AI 상담 창 질문)</p>

      <h4>3. 개인정보 보유 및 이용 기간</h4>
      <p>상담 목적 달성 후 1년간 보유 후 파기합니다.<br>
      AI 상담 창에 적은 질문과 답변은 30일 뒤 자동으로 파기합니다.<br>
      단, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.</p>

      <h4>4. 개인정보의 제3자 제공</h4>
      <p>회사는 이용자가 동의한 경우에만 아래와 같이 개인정보를 제공합니다.</p>
      <table>
        <tr><th>제공받는 곳</th><th>목적</th><th>항목</th><th>보유 기간</th></tr>
        <tr><td>통신사(KT·SKT·LG U+)</td><td>인터넷·TV 가입 처리</td><td>이름, 휴대폰 번호, 주소, 생년월일</td><td>가입부터 해지까지</td></tr>
        <tr><td>정수기·가전 렌탈사</td><td>렌탈 가입 처리</td><td>이름, 휴대폰 번호, 주소, 생년월일</td><td>가입부터 해지까지</td></tr>
      </table>
      <p>주소·생년월일은 상담 후 가입을 진행하실 때만 받습니다. 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.<br>
      제3자 제공에 동의하지 않으실 수 있으나, 이 경우 가입 처리가 제한됩니다.</p>

      <h4>4-1. 광고 성과 측정을 위한 정보 제공</h4>
      <p>상담 신청 때 받는 개인정보 수집·이용·제3자 제공 동의에 포함됩니다.</p>
      <table>
        <tr><th>제공받는 곳</th><th>목적</th><th>항목</th><th>보유 기간</th></tr>
        <tr><td>Google LLC (미국)<br>Meta Platforms, Inc. (미국)</td><td>광고를 보고 상담·가입하신 수를 측정해 광고를 개선</td><td>휴대폰 번호를 되돌릴 수 없게 바꾼 값(해시), 광고 클릭 식별자(쿠키), 상담·가입 여부와 날짜</td><td>각 회사가 대조를 마치면 지움(최대 6개월)</td></tr>
      </table>
      <p>휴대폰 번호는 원래 번호로 되돌릴 수 없는 값(SHA-256 해시)으로 바꾼 뒤 보내며, 원래 번호는 보내지 않습니다. 전송 시기·방법: 상담 신청이 접수될 때(Google 광고 성과 측정 — Google 태그가 SHA-256 해시로 바꿔 암호화 연결로 전송)와 상담·가입이 확인된 뒤 인터넷(암호화 연결)으로 전송.<br>
      동의는 언제든 1600-4670 또는 danghh.official@gmail.com 으로 철회하실 수 있으며, 철회하시면 그 뒤로는 보내지 않습니다.</p>

      <h4>5. 개인정보 처리 업무의 위탁</h4>
      <p>회사는 원활한 신청 접수와 상담 안내를 위해 아래와 같이 업무를 맡기고 있습니다.</p>
      <table>
        <tr><th>맡기는 곳</th><th>맡기는 업무</th></tr>
        <tr><td>Google LLC</td><td>신청 내용 저장·관리</td></tr>
        <tr><td>Cloudflare, Inc.</td><td>홈페이지 신청 접수 처리, AI 상담 질문·답변 보관(30일)</td></tr>
        <tr><td>(주)다우기술(뿌리오)</td><td>상담 안내 카카오 알림톡·문자 발송</td></tr>
        <tr><td>Anthropic, PBC</td><td>AI 상담 답변 생성</td></tr>
        <tr><td>Google LLC</td><td>당현함 유튜브 채널 영상 관리(당현함 업로드 도구, YouTube API 서비스)</td></tr>
      </table>
      <p>맡긴 정보는 위 3번의 보유 기간이 끝나거나 위탁 계약이 끝나면 파기합니다.</p>

      <h4>6. 개인정보의 국외 이전</h4>
      <p>위탁 업무 가운데 일부는 해외 서버에서 처리됩니다.</p>
      <table>
        <tr><th>이전받는 곳(국가)</th><th>이전 항목</th><th>이전 시기·방법</th><th>보유 기간</th></tr>
        <tr><td>Google LLC (미국)</td><td>이름, 휴대폰 번호, 신청 내용</td><td>신청할 때 인터넷으로 전송</td><td>위 3번과 같음</td></tr>
        <tr><td>Cloudflare, Inc. (미국)</td><td>이름, 휴대폰 번호, 신청 내용, AI 상담 창 질문·답변</td><td>신청·질문할 때 인터넷으로 전송</td><td>신청 내용은 접수 처리 후 위 3번과 같음, AI 상담은 30일</td></tr>
        <tr><td>Anthropic, PBC (미국)</td><td>AI 상담 창에 적은 질문</td><td>질문할 때 인터넷으로 전송</td><td>답변을 만든 뒤 Anthropic 정책에 따라 처리</td></tr>
        <tr><td>Google LLC·Meta Platforms, Inc. (미국)</td><td>해시한 휴대폰 번호, 상담·가입 여부와 날짜</td><td>상담·가입 확인 뒤 인터넷으로 전송</td><td>대조 후 지움(최대 6개월)</td></tr>
        <tr><td>Microsoft Corporation (미국)</td><td>접속 기록, 화면을 누르고 넘긴 기록(입력칸에 적은 글자는 가려서 수집하지 않음)</td><td>홈페이지 이용 시 인터넷으로 전송</td><td>Microsoft 정책에 따라 최대 13개월</td></tr>
      </table>
      <p>국외 이전을 원하지 않으시면 홈페이지 신청 대신 전화(1600-4670)로 상담을 신청하실 수 있습니다. AI 상담 창은 쓰지 않으셔도 됩니다.</p>

      <h4>7. 개인정보의 파기</h4>
      <p>보유 기간 경과 또는 처리 목적 달성 시 해당 정보를 지체 없이 파기합니다. 전자적 파일 형태의 정보는 복구가 불가능한 방법으로 삭제합니다.</p>

      <h4>8. 개인정보의 안전성 확보 조치</h4>
      <p>① 신청 내용은 암호화된 연결(HTTPS)로 전송합니다.<br>
      ② 저장된 개인정보는 담당자만 볼 수 있도록 계정과 접근 권한을 제한합니다.<br>
      ③ 보유 기간이 지난 정보는 위 7번에 따라 파기합니다.</p>

      <h4>9. 쿠키 등 자동 수집 장치</h4>
      <p>회사는 방문 통계와 광고 효과 측정을 위해 구글 애널리틱스, 구글 애즈 전환 태그, 메타 픽셀, 네이버 애널리틱스, 마이크로소프트 클래리티를 사용하며, 이 과정에서 쿠키가 쓰입니다.<br>마이크로소프트 클래리티는 화면을 어디까지 보고 어디를 눌렀는지를 기록해 페이지를 고치는 데 씁니다. 이름·전화번호 등 입력칸에 적은 내용은 가려서 기록하지 않습니다.<br>
      쿠키 저장을 원하지 않으시면 브라우저 설정에서 쿠키를 차단하실 수 있습니다(예: 크롬 — 설정 › 개인정보 보호 및 보안 › 서드 파티 쿠키). 차단하셔도 상담 신청은 그대로 하실 수 있습니다.</p>

      <h4>10. YouTube API 서비스</h4>
      <p>회사가 당현함 유튜브 채널을 운영할 때 쓰는 「당현함 업로드 도구」는 <strong>YouTube API 서비스</strong>를 사용합니다. 이 도구를 쓰는 것은 <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube 서비스 약관</a>에 동의하는 것이며, 구글이 처리하는 정보에는 <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google 개인정보처리방침</a>이 적용됩니다.</p>
      <p>① <strong>쓰는 사람</strong>: 회사 담당자만 씁니다. 손님에게 구글·유튜브 로그인을 요청하지 않으며, 손님의 유튜브 계정 정보를 받지 않습니다.<br>
      ② <strong>접근하는 정보</strong>: 회사 채널의 기본 정보(채널 이름·핸들), 회사가 올린 영상의 제목·설명·공개 상태, 그 영상의 조회수·좋아요 수 같은 공개 숫자.<br>
      ③ <strong>하는 일</strong>: 회사가 직접 만든 영상을 회사 채널에 올리기, 올린 영상의 제목·설명 고치기, 회사 채널 성과 숫자 보기.<br>
      ④ <strong>보관</strong>: 구글이 내준 허락 기록(접근 토큰)은 회사 컴퓨터에만 저장하고 다른 곳에 보내지 않습니다. 성과 숫자는 회사 내부 보고에만 쓰며, 30일이 지나면 새로 받아 오거나 지웁니다.<br>
      ⑤ <strong>쿠키·기기 정보</strong>: 이 도구는 이용자 기기에 쿠키를 저장하거나 기기 정보를 읽지 않습니다.<br>
      ⑥ <strong>공유</strong>: YouTube API로 받은 정보는 다른 사람이나 회사에 팔거나 넘기지 않습니다.<br>
      ⑦ <strong>허락 취소</strong>: 이 도구에 접근을 허락한 사람은 누구든 언제든 <a href="https://security.google.com/settings/security/permissions" target="_blank" rel="noopener">구글 계정 보안 설정(타사 앱 접근 권한)</a>에서 접근을 끊을 수 있습니다. 끊으면 저장한 허락 기록과 관련 자료를 7일 안에 지웁니다. 삭제 요청은 1600-4670 또는 danghh.official@gmail.com 으로도 받습니다.</p>

      <h4>11. 이용자의 권리</h4>
      <p>이용자는 언제든지 개인정보 열람, 정정, 삭제, 처리 정지를 요청할 수 있습니다.<br>
      요청은 아래 개인정보 보호책임자에게 연락하시면 지체 없이 처리하겠습니다.</p>

      <h4>12. 개인정보 보호책임자</h4>
      <table>
        <tr><th>항목</th><th>내용</th></tr>
        <tr><td>성명</td><td>조성현</td></tr>
        <tr><td>연락처</td><td>1600-4670 · danghh.official@gmail.com</td></tr>
        <tr><td>소속</td><td>유진텔레콤</td></tr>
      </table>

      <h4>13. 개인정보처리방침 변경</h4>
      <p>이 방침은 2026년 12월 23일부터 시행되며, 내용 변경 시 홈페이지를 통해 공지합니다.<br>
      (이전 방침: 2026년 12월 11일 시행)</p>`
  },
  terms: {
    제목: '서비스이용약관',
    본문: `<p>본 약관은 유진텔레콤(이하 "회사")이 운영하는 당현함 서비스(이하 "서비스") 이용에 관한 조건 및 절차를 규정합니다.</p>

      <h4>제1조 (목적)</h4>
      <p>본 약관은 회사가 제공하는 인터넷 가입 및 가전렌탈 상담·중개 서비스의 이용 조건과 절차, 회사와 이용자 간의 권리·의무 및 책임사항을 규정함을 목적으로 합니다.</p>

      <h4>제2조 (서비스의 내용)</h4>
      <p>회사는 이용자에게 다음의 서비스를 무료로 제공합니다.</p>
      <p>① 인터넷 가입 상담 및 통신사 비교 안내 (KT·SKT·LG U+ 등)<br>
      ② 정수기·가전렌탈 상담 및 업체 비교 안내<br>
      ③ 가입 신청 접수 및 설치 일정 조율 대행<br>
      ④ 사은품 지급 안내<br>
      ⑤ 당현함 유튜브 채널 운영(영상 게시·관리에 YouTube API 서비스 사용)</p>
      <p>본 서비스는 이용자에게 별도의 이용 요금을 부과하지 않습니다. 회사는 통신사·렌탈사로부터 가입 유치 수수료를 받는 구조로 운영됩니다.</p>

      <h4>제3조 (서비스 이용 방법)</h4>
      <p>① 이용자는 홈페이지 신청폼을 통해 상담을 신청할 수 있습니다.<br>
      ② 신청 접수 후 회사 담당자가 이용자에게 직접 연락하여 상담을 진행합니다.<br>
      ③ 최종 가입 계약은 이용자와 해당 통신사·렌탈사 간에 체결되며, 회사는 중개 역할을 수행합니다.</p>

      <h4>제4조 (사은품 지급)</h4>
      <p>① 사은품은 설치 완료 후 지급을 원칙으로 합니다.<br>
      ② 지급 금액 및 조건은 통신사·상품·약정 조건에 따라 달라질 수 있으며, 상담 시 정확한 금액을 안내드립니다.<br>
      ③ 타 업체 대비 혜택 부족 시 차액 보상은 동일 조건 비교를 기준으로 하며, 상담을 통해 확인 후 적용됩니다.</p>

      <h4>제5조 (이용자의 의무)</h4>
      <p>① 이용자는 신청 시 정확한 정보를 입력해야 합니다.<br>
      ② 허위 정보 입력으로 인한 불이익은 이용자 본인에게 있습니다.<br>
      ③ 이용자는 서비스를 통해 취득한 정보를 회사의 동의 없이 영리 목적으로 사용할 수 없습니다.</p>

      <h4>제6조 (회사의 면책)</h4>
      <p>① 최종 가입 계약은 이용자와 통신사·렌탈사 간에 체결되므로, 계약 내용에 관한 분쟁은 해당 업체와 직접 해결하셔야 합니다.<br>
      ② 회사는 통신사·렌탈사의 사정으로 인한 요금 변경, 서비스 중단 등에 대해 책임을 지지 않습니다.<br>
      ③ 천재지변, 시스템 장애 등 불가항력적 사유로 인한 서비스 중단에 대해 책임을 지지 않습니다.</p>

      <h4>제7조 (약관의 변경)</h4>
      <p>회사는 필요 시 약관을 변경할 수 있으며, 변경된 약관은 홈페이지 공지 후 7일 이후부터 효력이 발생합니다.</p>

      <h4>제8조 (준거법 및 관할)</h4>
      <p>본 약관과 관련한 분쟁은 대한민국 법률을 준거법으로 하며, 분쟁 발생 시 회사 소재지 관할 법원을 제1심 법원으로 합니다.</p>

      <h4>제9조 (YouTube API 서비스)</h4>
      <p>① 회사는 당현함 유튜브 채널의 영상 게시·관리에 YouTube API 서비스를 사용하는 「당현함 업로드 도구」를 씁니다.<br>
      ② 이 도구를 사용하는 사람은 <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube 서비스 약관</a>을 따르는 데 동의합니다.<br>
      ③ 이 도구가 다루는 정보에는 <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google 개인정보처리방침</a>과 회사의 <a href="https://danghh.com/privacy.html">개인정보처리방침</a>(10. YouTube API 서비스)이 적용됩니다.<br>
      ④ 이 도구에 접근을 허락한 사람은 누구든 언제든 <a href="https://security.google.com/settings/security/permissions" target="_blank" rel="noopener">구글 계정 보안 설정(타사 앱 접근 권한)</a>에서 접근을 끊을 수 있습니다.</p>

      <p style="margin-top:20px;color:#9ca3af;font-size:12px;">시행일: 2026년 4월 1일 · 개정 2026년 12월 7일 | 회사명: 유진텔레콤 | 대표: 조성현</p>`
  }
};

(function () {
  /* 창 모양 규칙을 페이지에 심는다 — 요금표·사은품명단처럼 이 규칙이 없는 페이지에서도
     메인·렌탈과 똑같은 모습으로 뜨게 하기 위해서다. 값은 index.html 것과 같다. */
  function 모양심기() {
    if (document.getElementById('dh-terms-style')) return;
    var st = document.createElement('style');
    st.id = 'dh-terms-style';
    st.textContent = [
      '.privacy-overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.55);',
      'z-index:2300;align-items:center;justify-content:center;padding:20px;}',
      '.privacy-overlay.open{display:flex;}',
      /* 창이 떠 있는 동안 뒷 페이지가 같이 밀리지 않게 —
         사은품명단(gift.html)에는 이 규칙이 없어 뒷 페이지가 함께 굴러갔다 (2026-09-02 고침) */
      'body.locked{overflow:hidden;}',
      '.privacy-modal{background:#fff;border-radius:12px;width:100%;max-width:640px;',
      'max-height:80vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,0.3);}',
      '.privacy-modal-head{padding:20px 24px;border-bottom:1px solid #e5e7eb;display:flex;',
      'justify-content:space-between;align-items:center;flex-shrink:0;}',
      '.privacy-modal-head h3{font-size:17px;font-weight:800;color:#0f172a;}',
      '.privacy-close{width:32px;height:32px;border:none;background:#f1f5f9;border-radius:8px;',
      'cursor:pointer;font-size:18px;color:#64748b;display:flex;align-items:center;justify-content:center;}',
      '.privacy-close:hover{background:#e2e8f0;}',
      '.privacy-modal-body{padding:20px 24px;overflow-y:auto;font-size:13px;color:#374151;line-height:1.8;}',
      '.privacy-modal-body h4{font-size:14px;font-weight:800;color:#0f172a;margin:20px 0 6px;}',
      '.privacy-modal-body h4:first-child{margin-top:0;}',
      '.privacy-modal-body table{width:100%;border-collapse:collapse;margin:8px 0;font-size:12px;}',
      '.privacy-modal-body th{background:#f8fafc;padding:8px 10px;border:1px solid #e5e7eb;font-weight:700;text-align:center;}',
      '.privacy-modal-body td{padding:8px 10px;border:1px solid #e5e7eb;}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }
  모양심기();

  /* 창을 담을 상자가 페이지에 없으면 만들어 붙인다 */
  function 상자만들기(종류) {
    var id = (종류 === 'privacy' ? 'privacyOverlay' : 'termsOverlay');
    var 글 = window.DH_약관[종류];
    var 이미있나 = document.getElementById(id);
    if (이미있나) {
      /* 페이지 안에 옛 창이 남아 있으면 그 안의 글만 이 파일 것으로 갈아 끼운다.
         덕분에 index.html·rental.html 은 불러오는 한 줄만 넣으면 글이 통일된다. */
      var 몸 = 이미있나.querySelector('.privacy-modal-body');
      var 제 = 이미있나.querySelector('.privacy-modal-head h3');
      if (몸) 몸.innerHTML = 글.본문;
      if (제) 제.textContent = 글.제목;
      return 이미있나;
    }

    var 덮개 = document.createElement('div');
    덮개.className = 'privacy-overlay';
    덮개.id = id;
    덮개.innerHTML =
      '<div class="privacy-modal">' +
        '<div class="privacy-modal-head">' +
          '<h3>' + 글.제목 + '</h3>' +
          '<button type="button" class="privacy-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="privacy-modal-body">' + 글.본문 + '</div>' +
      '</div>';
    덮개.addEventListener('click', function (e) { if (e.target === 덮개) 닫기(종류); });
    덮개.querySelector('.privacy-close').addEventListener('click', function () { 닫기(종류); });
    document.body.appendChild(덮개);
    return 덮개;
  }

  function 열기(종류) {
    var 덮개 = 상자만들기(종류);
    if (!덮개) {  /* 만에 하나 실패하면 전용 페이지로 보낸다 */
      location.href = (종류 === 'privacy' ? 'privacy.html' : 'terms.html');
      return;
    }
    덮개.classList.add('open');
    document.body.classList.add('locked');
  }
  function 닫기(종류) {
    var 덮개 = document.getElementById(종류 === 'privacy' ? 'privacyOverlay' : 'termsOverlay');
    if (덮개) 덮개.classList.remove('open');
    document.body.classList.remove('locked');
  }

  /* 페이지에 이미 같은 이름의 함수가 있어도 이 파일 것으로 맞춘다 —
     글이 한 곳에서만 오도록 하기 위해서다 */
  window.openPrivacy  = function () { 열기('privacy'); };
  window.closePrivacy = function () { 닫기('privacy'); };
  window.openTerms    = function () { 열기('terms'); };
  window.closeTerms   = function () { 닫기('terms'); };
  window.closePrivacyOutside = function (e) { if (e && e.target && e.target.id === 'privacyOverlay') 닫기('privacy'); };
  window.closeTermsOutside   = function (e) { if (e && e.target && e.target.id === 'termsOverlay') 닫기('terms'); };

  /* 키보드 ESC 로도 닫히게 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    ['privacy', 'terms'].forEach(function (종류) {
      var 덮개 = document.getElementById(종류 === 'privacy' ? 'privacyOverlay' : 'termsOverlay');
      if (덮개 && 덮개.classList.contains('open')) 닫기(종류);
    });
  });

  /* 전용 페이지(privacy.html·terms.html)에서 글을 뿌려 줄 자리 */
  document.addEventListener('DOMContentLoaded', function () {
    var 자리 = document.getElementById('dh-doc-body');
    if (!자리) return;
    var 종류 = 자리.getAttribute('data-kind');
    var 글 = window.DH_약관[종류];
    if (!글) return;
    자리.innerHTML = 글.본문;
    var 제목칸 = document.getElementById('dh-doc-title');
    if (제목칸) 제목칸.textContent = 글.제목;
    document.title = 글.제목 + ' | 당현함';
  });
})();
