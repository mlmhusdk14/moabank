/**
 * 개발 연동 전 임시 데이터 (설계서 "데이터 정의" 필드명과 동일)
 * 실제 연동 시 각 API 응답으로 교체
 */

// GET /api/session
window.MOCK_SESSION = {
  isLogin: false, // 데모: 주소 뒤에 ?login 을 붙이면 로그인 상태로 표시
  custNm: '홍길동',
  lastLoginDt: '2026-12-21T14:30:00',
  remainSec: 600,
  mainAcctNm: '모아 생활통장',
  mainAcctNo: '1234567895678',
  mainAcctBal: 1250000
};

// GET /api/products?type=
window.MOCK_BASE_DATE = '2026-12-22'; // 조회기준일

window.MOCK_PRODUCTS = {
  deposit: [
    { prdCd: 'SV001', prdTypeNm: '적금', prdNm: '모아 자유적금', prdDesc: '매달 자유롭게 넣는 비대면 전용 적금', termText: '1~36개월', rateType: 'max', rate: 3.5, baseRate: 2.5, tags: ['비대면 전용', '신상품'] },
    { prdCd: 'DP001', prdTypeNm: '예금', prdNm: '모아 정기예금', prdDesc: '목돈을 안정적으로 맡기는 정기예금', termText: '1~60개월', rateType: 'max', rate: 3.2, baseRate: 2.8, tags: ['영업점·비대면'] },
    { prdCd: 'SV002', prdTypeNm: '적금', prdNm: '모아 청년 도약적금', prdDesc: '만 19~34세 청년을 위한 우대금리 적금', termText: '12~36개월', rateType: 'max', rate: 4.5, baseRate: 3.0, tags: ['청년 우대', '비대면 전용'] },
    { prdCd: 'DD001', prdTypeNm: '입출금', prdNm: '모아 생활통장', prdDesc: '수수료 면제 혜택이 있는 입출금 통장', termText: '제한 없음', rateType: 'base', rate: 0.1, tags: ['수수료 면제'] }
  ],
  loan: [
    { prdCd: 'LN001', prdTypeNm: '대출', prdNm: '모아 생활안정대출', prdDesc: '꼭 필요할 때 부담을 덜어주는 신용대출', termText: '1~5년', rateType: 'min', rate: 4.9, tags: ['비대면 전용'] },
    { prdCd: 'LN002', prdTypeNm: '대출', prdNm: '모아 전세자금대출', prdDesc: '전세 보증금 마련을 돕는 대출', termText: '최대 2년', rateType: 'min', rate: 3.8, tags: ['영업점·비대면'] }
  ],
  fund: [],
  fx: [
    { prdCd: 'FX001', prdTypeNm: '외화', prdNm: '모아 외화 자유예금', prdDesc: '여행·유학 자금을 외화로 모으는 통장', termText: '제한 없음', rateType: 'base', rate: 1.0, tags: ['USD·JPY·EUR'] }
  ]
};
// ※ 금리는 포트폴리오용 예시 값이며 실제 상품이 아닙니다.
