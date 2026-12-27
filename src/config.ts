// ─────────────────────────────────────────────────────────────
//  사이트 설정 — 운영 중 바꿀 값은 대부분 여기에 있습니다.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'K-Popup Map',
  url: 'https://kpopupmap.com',
  timezone: 'Asia/Seoul',
};

export const LANGS = ['ko', 'ja', 'en'] as const;
export type Lang = (typeof LANGS)[number];

// 카테고리 (시트에는 key 또는 한글 이름 어느 쪽을 써도 됩니다)
export const CATEGORIES = [
  { key: 'beauty', color: '#e8457c', icon: '💄', ko: '뷰티', ja: 'ビューティー', en: 'Beauty', alias: ['뷰티', '코스메틱', 'cosmetic'] },
  { key: 'kpop', color: '#7c4dff', icon: '🎤', ko: 'K-pop', ja: 'K-POP', en: 'K-pop', alias: ['케이팝', '연예인', '연예인/셀럽', '셀럽', '아이돌', 'idol'] },
  { key: 'food', color: '#f08c00', icon: '🍰', ko: '음식·카페', ja: 'グルメ・カフェ', en: 'Food & Cafe', alias: ['음식', '카페', 'f&b', 'fnb', '디저트', '음식·카페'] },
  { key: 'fashion', color: '#1c7ed6', icon: '👟', ko: '패션', ja: 'ファッション', en: 'Fashion', alias: ['패션', '의류'] },
  { key: 'character', color: '#2fb344', icon: '🧸', ko: '캐릭터·IP', ja: 'キャラクター', en: 'Character & IP', alias: ['캐릭터', 'ip', '애니', '애니메이션', '게임', '웹툰', '캐릭터·ip'] },
  { key: 'lifestyle', color: '#0ca678', icon: '🏠', ko: '라이프스타일', ja: 'ライフスタイル', en: 'Lifestyle', alias: ['라이프스타일', '리빙', '전시'] },
  { key: 'etc', color: '#868e96', icon: '✨', ko: '기타', ja: 'その他', en: 'Others', alias: ['기타', 'other', 'others'] },
] as const;
export type CategoryKey = (typeof CATEGORIES)[number]['key'];

// 지역 — 홍대·종로를 추가할 때 여기에 한 줄 넣고 시트 region 칸에 key를 쓰면 됩니다.
export const REGIONS = [
  { key: 'seongsu', ko: '성수', ja: '聖水', en: 'Seongsu', center: [127.0557, 37.5445] as [number, number], zoom: 15, active: true },
  { key: 'hongdae', ko: '홍대', ja: '弘大', en: 'Hongdae', center: [126.9236, 37.5563] as [number, number], zoom: 15, active: false },
  { key: 'jongno', ko: '종로', ja: '鍾路', en: 'Jongno', center: [126.9910, 37.5720] as [number, number], zoom: 15, active: false },
];

// 지도 타일 (무료). 트래픽이 커지면 자체 호스팅 스타일 URL로 바꾸면 됩니다.
export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

// 구글 애드센스
//  1) 신청할 때: 애드센스 화면에 나오는 'ca-pub-XXXXXXXX' 를 client 에 넣으면
//     모든 페이지에 확인 코드·메타 태그가 들어가고 /ads.txt 가 자동으로 채워집니다.
//  2) 승인 후: slots 에 광고 단위 ID를 넣으면 광고가 표시됩니다.
export const ADSENSE = {
  client: 'ca-pub-5047192613529132',
  slots: { list: '', detail: '', guide: '' },
};

// 의견 수렴 — 구글 폼 링크를 넣으세요. 비어 있으면 버튼이 숨겨집니다.
export const FORMS = {
  feedback: 'https://forms.gle/CvZMuqFaWebc6iHj8', // 사이트 의견
  report: 'https://forms.gle/DP1NWmHYjGy2Hr4z6', // 팝업 제보 / 정보 오류 신고
  business: 'https://forms.gle/KaFznmtQYHEsjBX17', // 브랜드 입점·광고 문의
};
export const CONTACT_EMAIL = 'kpopupmap@gmail.com';

// 개인정보처리방침 최종 수정일 — 방침 내용을 바꿀 때만 함께 고치세요.
export const PRIVACY_UPDATED = '2026-12-22';

// SNS 채널 — 계정을 만들면 URL을 넣으세요. 비어 있으면 숨김.
export const SOCIAL = {
  instagram: 'https://www.instagram.com/kpopupmap',
  x: 'https://x.com/kpopupmapjp',
  threads: 'https://www.threads.com/@kpopupmap',
  tiktok: 'https://www.tiktok.com/@kpopupmap',
  youtube: 'https://www.youtube.com/@kpopupmap',
  line: '',
};
export const SOCIAL_LABEL: Record<string, string> = {
  instagram: 'Instagram', x: 'X (日本語)', threads: 'Threads', tiktok: 'TikTok', youtube: 'YouTube', line: 'LINE',
};

// 어필리에이트 — 언어별로 다른 상품을 노출합니다. url이 빈 항목은 숨김.
export const AFFILIATES: Record<Lang, { icon: string; title: string; desc: string; url: string }[]> = {
  ko: [
    { icon: '🛍️', title: '성수 팝업 굿즈 모아보기', desc: '쿠팡파트너스 링크', url: '' },
    { icon: '🏨', title: '성수·서울숲 근처 숙소', desc: '숙박 제휴 링크', url: '' },
  ],
  ja: [
    { icon: '📶', title: '韓国eSIM・Wi-Fi', desc: '空港で受け取り不要、到着後すぐ使える', url: '' },
    { icon: '🚄', title: '空港鉄道(AREX)チケット', desc: '仁川空港→ソウル駅 直通', url: '' },
    { icon: '🏨', title: '聖水・ソウルの森周辺ホテル', desc: 'ポップアップ巡りに便利', url: '' },
  ],
  en: [
    { icon: '📶', title: 'Korea eSIM / Wi-Fi', desc: 'Stay online from the moment you land', url: '' },
    { icon: '🚄', title: 'AREX Airport Express ticket', desc: 'Incheon Airport → Seoul Station', url: '' },
    { icon: '🏨', title: 'Hotels near Seongsu', desc: 'Walk to the popups', url: '' },
  ],
};

// Cloudflare Web Analytics (무료) 토큰 — 선택
export const CF_ANALYTICS_TOKEN = '';

// GA4 측정 ID ('G-XXXXXXXXXX'). 비어 있으면 GA4 태그를 넣지 않습니다.
// 제휴 링크 클릭(affiliate_click) 리스너는 항상 들어가며, GA4가 없으면 조용히 무시됩니다.
export const GA4_ID = 'G-MYY49KERD5';

// 검색엔진 소유 확인 — 각 서비스에서 받은 "content" 값만 넣으세요.
//  구글 서치콘솔: <meta name="google-site-verification" content="여기">
//  네이버 서치어드바이저: <meta name="naver-site-verification" content="여기">
//  Bing 웹마스터: <meta name="msvalidate.01" content="여기">
export const SEARCH_VERIFY = {
  google: 'OWH0WFML0KPOFbjbCQZJPC74lY0N3nkXH2u9l_BlXeY',
  naver: '2ea859831a5373232c1469e4255c022914efcac4',
  bing: '',
  // Impact (Ubigi 파트너스) 사이트 소유권 확인
  impact: 'a2182c87-8b4b-4ecb-a306-8739b5e8246f',
};

// ─────────────────────────────────────────────────────────────
//  언어별 운영 설정 — 팝업 정보는 공통, 보여주는 방식은 언어마다 다르게
// ─────────────────────────────────────────────────────────────
export interface LangProfile {
  catOrder: CategoryKey[]; // 카테고리 표시 순서
  foreignBadge: 'hide' | 'full'; // 목록·카드의 "외국인 예약 가능" 배지
  socials: (keyof typeof SOCIAL)[]; // 사이트에 보여줄 SNS
  feature: { label: string; path: string }; // 상단 메뉴의 언어별 기획 페이지
}
export const LANG_PROFILE: Record<Lang, LangProfile> = {
  ko: {
    catOrder: ['beauty', 'fashion', 'food', 'lifestyle', 'character', 'kpop', 'etc'],
    foreignBadge: 'hide',
    socials: ['instagram', 'threads', 'youtube'],
    feature: { label: '이번 주말', path: '/weekend/' },
  },
  ja: {
    catOrder: ['kpop', 'beauty', 'fashion', 'character', 'food', 'lifestyle', 'etc'],
    foreignBadge: 'full',
    socials: ['x', 'instagram'],
    feature: { label: 'K-POP', path: '/kpop/' },
  },
  en: {
    catOrder: ['kpop', 'beauty', 'fashion', 'food', 'character', 'lifestyle', 'etc'],
    foreignBadge: 'full',
    socials: ['instagram', 'tiktok', 'youtube'],
    feature: { label: 'This month', path: '/this-month/' },
  },
};
export const catsFor = (lang: Lang) =>
  LANG_PROFILE[lang].catOrder.map((k) => CATEGORIES.find((c) => c.key === k)!);

// 한국어 "이번 주말" 모음: 매주 목요일 0시(서울)에 공개. 첫 발행 목요일.
export const WEEKEND_LAUNCH = '2026-11-26';

// 시즌 기획 (매년 같은 주소를 재사용 → 검색 노출이 쌓임)
//  - 시트 tags 칸에 key(예: xmas) 를 쓰거나, 이름·소개에 keywords 가 있으면 자동 포함
//  - banner 기간(MM-DD)에는 지도·목록·주말판에 배너 표시
export const SEASONS = [
  {
    key: 'xmas',
    path: '/christmas/',
    banner: { from: '11-20', to: '01-10' },
    keywords: /크리스마스|홀리데이|연말|윈터|겨울|스노우|산타|christmas|x-?mas|holiday|winter|snow|santa|クリスマス|ホリデー|年末|ウィンター|冬|スノー/i,
    label: { ko: '🎄 크리스마스·연말 팝업 모음', ja: '🎄 年末年始の渡韓に!クリスマスポップアップ', en: '🎄 Christmas & holiday pop-ups' },
  },
];
