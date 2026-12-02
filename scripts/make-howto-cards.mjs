// 카드뉴스: "성수 팝업 코스 짜는 법" (1080x1350) — 한국어(인스타) / 일본어(X·인스타)
// 실행: node scripts/make-howto-cards.mjs ko   → docs/instagram/course-howto/
//       JA_FONT_DIR=<NotoSansJP ttf 폴더> node scripts/make-howto-cards.mjs ja → docs/instagram/course-howto-ja/
//       (일본어 글꼴: npm @expo-google-fonts/noto-sans-jp 의 NotoSansJP_500Medium/700Bold/900Black.ttf)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import satori from 'satori';
import sharp from 'sharp';

const LANG = process.argv[2] === 'ja' ? 'ja' : 'ko';
const OUT = new URL(`../docs/instagram/course-howto${LANG === 'ja' ? '-ja' : ''}/`, import.meta.url);
mkdirSync(OUT, { recursive: true });
const font = (f) => readFileSync(new URL(`../assets/fonts/${f}`, import.meta.url));
const fonts = [
  { name: 'P', data: font('Pretendard-Medium.otf'), weight: 500, style: 'normal' },
  { name: 'P', data: font('Pretendard-Bold.otf'), weight: 700, style: 'normal' },
  { name: 'P', data: font('Pretendard-ExtraBold.otf'), weight: 800, style: 'normal' },
];
if (LANG === 'ja') {
  const dir = process.env.JA_FONT_DIR;
  if (!dir) throw new Error('JA_FONT_DIR 에 Noto Sans JP ttf 폴더를 지정하세요');
  const jf = (f) => readFileSync(`${dir}/${f}`);
  fonts.unshift(
    { name: 'J', data: jf('NotoSansJP_500Medium.ttf'), weight: 500, style: 'normal' },
    { name: 'J', data: jf('NotoSansJP_700Bold.ttf'), weight: 700, style: 'normal' },
    { name: 'J', data: jf('NotoSansJP_900Black.ttf'), weight: 800, style: 'normal' },
  );
}
const FAM = LANG === 'ja' ? 'J, P' : 'P';
// ── 언어별 문구 ──
const TEXTS = {
  ko: {
    open: '운영중', wantPopup: '가고 싶은 팝업', cardMeta: '12/1 – 12/14 · 뷰티', detail: '상세보기 →',
    favAdded: '찜했어요', viewCourse: '내 코스 보기 →',
    optimize: '최단 동선으로 정렬', gmapShort: '구글맵 길찾기', startFrom: '성수역 3번 출구 출발', exit3: '성수역 3번 출구',
    walk: '4곳 · 도보 약 20분 (1.4km)', walkShort: '4곳 · 도보 20분',
    sample: [['뷰티 팝업', '~12/14 · 뷰티'], ['캐릭터 전시', '~1/24 · 캐릭터'], ['패션 팝업', '~12/27 · 패션'], ['디저트 팝업', '~12/7 · 음식·카페']],
    visitDate: '방문 날짜', dateVal: '12월 6일 (토)', notOpenTitle: '선택한 날짜에 갈 수 없는 팝업', dessert: '디저트 팝업', notOpen: '이 날은 운영하지 않아요',
    gmap: '구글맵으로 전체 길찾기', gmapSub: '모든 팝업을 순서대로 도는 도보 길안내가 한 번에 열려요',
    chat1: '이번 주말 성수 이 코스 어때?', courseTitle: '나만의 성수 팝업 코스', chat2: '좋아! 내 찜에 모두 추가했어', addAll: '내 찜에 모두 추가',
    chatBg: '#b2c7da', myBubble: '#fee500',
    inApp: '카톡·인스타 안에서 열린 화면', copyLink: '링크 복사', openBrowser: '다른 브라우저로 열기', shareMenu: '공유하기',
    coverKicker: 'HOW TO · 성수 팝업 코스', coverSize: 132, coverTitle: ['성수 팝업,', '코스 짜서', '가자'], coverSteps: ['♡ 찜하기', '최단 동선 코스', '친구에게 공유'], coverPill: '로그인 없이 1분이면 끝!',
    outroTitle: ['이번 주말,', '내 코스로 성수 가기'], outroSub: '프로필 링크에서 바로 시작하세요', outroNote: '저장해두고 주말에 꺼내 보세요',
    cards: [
      ['가고 싶은 팝업에\n♡를 눌러요', '지도 카드 · 목록 · 상세페이지\n어디서든 ♡ 한 번이면 찜 완료'],
      ['찜한 팝업은\n위쪽 ♥에 모여요', '숫자가 찜한 개수예요.\n♥를 누르면 나만의 코스로 이동!'],
      ['버튼 하나로\n최단 동선 완성', '성수역 3번 출구에서 출발해\n가까운 순서로 자동 정렬해요'],
      ['동선과 도보 시간을\n지도로 확인', '번호 순서대로 점선을 따라가면 끝.\n↑↓ 버튼으로 순서도 바꿀 수 있어요'],
      ['방문 날짜를 고르면\n쉬는 팝업을 알려줘요', '그날 문 닫는 팝업은 따로 표시!\n구글맵 길찾기도 한 번에'],
      ['코스 공유로\n친구에게 보내기', '친구는 [내 찜에 모두 추가]\n한 번이면 같은 코스 완성'],
      ['카톡·인스타에서\n찜이 안 보이면?', '오른쪽 위 메뉴 → 다른 브라우저로 열기\n(앱 안 화면은 저장 공간이 따로예요)'],
    ],
    caption: `📍 성수 팝업, 코스 짜서 가자! (저장 필수 📌)

가고 싶은 팝업이 많은데 어디부터 가야 할지 고민이라면?
K-Popup Map에서 1분 만에 나만의 코스를 만들어 보세요.

1️⃣ 가고 싶은 팝업에 ♡ 찜하기
2️⃣ 위쪽 ♥ → [최단 동선으로 정렬]
   성수역 3번 출구 출발, 도보 시간까지 한 번에
3️⃣ [코스 공유]로 친구에게 보내기
   친구는 [내 찜에 모두 추가]만 누르면 끝

✔️ 로그인·가입 없이 무료
✔️ 방문 날짜에 쉬는 팝업은 미리 알려줘요
✔️ 구글맵 도보 길찾기 연결

💡 카톡·인스타에서 열었을 때 찜이 안 보이면
오른쪽 위 메뉴 → '다른 브라우저로 열기'

👉 프로필 링크에서 바로 시작하기

🌏 English / 日本語 OK — link in bio

#성수팝업 #성수동팝업 #팝업스토어 #성수데이트 #성수핫플
`,
  },
  ja: {
    open: '開催中', wantPopup: '行きたいポップアップ', cardMeta: '12/1 – 12/14 · ビューティー', detail: '詳細を見る →',
    favAdded: 'お気に入りに追加', viewCourse: 'マイコースを見る →',
    optimize: '最短ルートに並べ替え', gmapShort: 'Googleマップ', startFrom: '聖水駅3番出口から出発', exit3: '聖水駅3番出口',
    walk: '4か所・徒歩 約20分(1.4km)', walkShort: '4か所・徒歩20分',
    sample: [['コスメ ポップアップ', '~12/14 · ビューティー'], ['キャラクター展示', '~1/24 · キャラクター'], ['ファッション ポップアップ', '~12/27 · ファッション'], ['スイーツ ポップアップ', '~12/7 · グルメ・カフェ']],
    visitDate: '訪問日', dateVal: '12月6日(土)', notOpenTitle: '選んだ日に行けないポップアップ', dessert: 'スイーツ ポップアップ', notOpen: 'この日は営業していません',
    gmap: 'Googleマップでルートを開く', gmapSub: 'すべてのポップアップを順番に回る徒歩ルートが一発で開きます',
    chat1: '今度の渡韓、このコースどう?', courseTitle: '聖水ポップアップ マイコース', chat2: 'いいね!お気に入りに追加した', addAll: 'すべてお気に入りに追加',
    chatBg: '#8aa4cc', myBubble: '#8de055',
    inApp: 'LINE・Instagramの中の画面', copyLink: 'リンクをコピー', openBrowser: 'ブラウザで開く', shareMenu: '共有',
    coverKicker: 'HOW TO · 聖水ポップアップ巡り', coverSize: 96, coverTitle: ['聖水ポップアップ、', 'コースを作って', '回ろう'], coverSteps: ['♡ お気に入り', '最短ルートのコース', '友達にシェア'], coverPill: 'ログイン不要・1分で完成!',
    outroTitle: ['渡韓の日は、', 'マイコースで聖水へ'], outroSub: 'プロフィールのリンクからすぐ始められます', outroNote: '保存して、渡韓の日に見返してね',
    cards: [
      ['行きたいポップアップの\n♡をタップ', 'マップのカード・リスト・詳細ページ\nどこでも♡をタップするだけ'],
      ['お気に入りは\n上の♥に集まる', '数字はお気に入りの数。\n♥をタップでマイコースへ!'],
      ['ボタンひとつで\n最短ルート完成', '聖水駅3番出口から出発して\n近い順に自動で並べ替え'],
      ['ルートと徒歩時間を\n地図でチェック', '番号順に点線をたどるだけ。\n↑↓ボタンで順番も変えられます'],
      ['訪問日を選ぶと\nお休みのお店がわかる', 'その日に営業していないポップアップを表示。\nGoogleマップのルートも一発'],
      ['コースをシェアして\n友達に送ろう', '友達は[すべてお気に入りに追加]で\n同じコースが完成'],
      ['LINE・Instagramで\nお気に入りが見えない?', '右上のメニュー → ブラウザで開く\n(アプリ内の画面は保存場所が別です)'],
    ],
    caption: `【保存推奨📌】聖水ポップアップ、コースを作って回ろう🇰🇷

行きたいポップアップが多すぎて、どこから回るか迷ったら👇
K-Popup Mapなら1分でマイコースが作れます。

1️⃣ 行きたいポップアップの♡をタップ
2️⃣ 上の♥ →[最短ルートに並べ替え]
　 聖水駅3番出口から出発、徒歩時間もわかる
3️⃣[コースをシェア]で友達に送る
　 友達は[すべてお気に入りに追加]だけ

✔️ ログイン・会員登録なし、無料
✔️ 訪問日にお休みのポップアップもお知らせ
✔️ Googleマップの徒歩ルートにつながる

💡 LINE・Instagramで開いてお気に入りが見えないときは
右上のメニュー →「ブラウザで開く」

👉 https://kpopupmap.com/ja/

#渡韓 #聖水 #ソンス #韓国ポップアップ #韓国旅行
`,
  },
};
const S = TEXTS[LANG];
const W = 1080, H = 1350;
const PINK = '#ff4f7b', PINK_D = '#d9305d', PINK_L = '#fff0f3', INK = '#1d2129', INK2 = '#5b6270', LINE = '#e7e9ee', BG = '#f6f7f9';

const h = (type, style, ...kids) => ({ type, props: { style: { display: 'flex', ...style }, children: kids.flat().filter((k) => k !== null && k !== false && k !== undefined) } });
const img = (src, style) => ({ type: 'img', props: { src, style } });
const svg = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');

// 아이콘
const HEART = (fill, stroke = fill) => svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/></svg>`);
const PIN = (fill, hole) => svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 128 168"><path d="M0-62c-35 0-63 27-63 62 0 46 63 102 63 102s63-56 63-102c0-35-28-62-63-62z" fill="${fill}"/><circle cx="0" cy="-2" r="25" fill="${hole}"/></svg>`);
const TAP = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="${PINK}" fill-opacity=".18"/><circle cx="32" cy="32" r="16" fill="${PINK}" fill-opacity=".35"/><circle cx="32" cy="32" r="7" fill="${PINK}"/></svg>`);

// 공통 틀
const footer = (light) =>
  h('div', { position: 'absolute', left: 72, width: W - 144, top: H - 92, justifyContent: 'space-between', alignItems: 'center', fontSize: 28, fontWeight: 700, color: light ? 'rgba(255,255,255,.9)' : INK2 },
    h('div', { alignItems: 'center', gap: 12 }, img(PIN(light ? '#fff' : PINK, light ? PINK : '#fff'), { width: 26, height: 34 }), 'K-Popup Map'),
    h('div', {}, 'kpopupmap.com'));

function stepCard(step, title, sub, mock, pageNo) {
  return h('div', { width: W, height: H, flexDirection: 'column', background: '#fff', fontFamily: FAM, color: INK, position: 'relative', padding: '84px 72px 0' },
    h('div', { alignItems: 'center', gap: 18 },
      h('div', { background: PINK, color: '#fff', borderRadius: 999, padding: '10px 26px', fontSize: 30, fontWeight: 800, letterSpacing: 1 }, step),
      h('div', { fontSize: 28, color: INK2, fontWeight: 700 }, pageNo)),
    h('div', { flexDirection: 'column', marginTop: 30, fontSize: 70, fontWeight: 800, lineHeight: 1.2, letterSpacing: -2 }, ...title.split('\n').map((t) => h('div', {}, t))),
    h('div', { flexDirection: 'column', marginTop: 22, fontSize: 36, fontWeight: 500, color: INK2, lineHeight: 1.45 }, ...sub.split('\n').map((t) => h('div', {}, t))),
    h('div', { marginTop: 46, width: W - 144, height: 640, background: BG, borderRadius: 36, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }, mock),
    footer(false));
}

// ── 화면 그림(목업) ──
const btn = (txt, primary, extra = {}) =>
  h('div', { alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 18, padding: '16px 26px', fontSize: 30, fontWeight: 800, background: primary ? PINK : '#fff', color: primary ? '#fff' : INK, border: primary ? 'none' : `3px solid ${LINE}`, ...extra }, txt);

const popupCardMock = () =>
  h('div', { width: 600, flexDirection: 'column', background: '#fff', borderRadius: 30, boxShadow: '0 16px 40px rgba(20,24,33,.14)', overflow: 'hidden', position: 'relative' },
    h('div', { height: 210, background: '#fde3ea', alignItems: 'center', justifyContent: 'center', color: PINK_D, fontSize: 40, fontWeight: 800, letterSpacing: 2 }, 'POP-UP STORE'),
    h('div', { flexDirection: 'column', padding: '26px 30px 30px' },
      h('div', { gap: 10 }, h('div', { background: '#e8f8f0', color: '#08965a', borderRadius: 999, padding: '6px 16px', fontSize: 24, fontWeight: 800 }, S.open)),
      h('div', { marginTop: 14, fontSize: 40, fontWeight: 800 }, S.wantPopup),
      h('div', { marginTop: 6, fontSize: 26, color: INK2 }, S.cardMeta),
      h('div', { marginTop: 24, gap: 14 },
        btn(S.detail, true, { flex: 1 }),
        h('div', { width: 86, height: 76, borderRadius: 18, border: `4px solid ${PINK}`, background: PINK_L, alignItems: 'center', justifyContent: 'center', position: 'relative' },
          img(HEART('none', PINK), { width: 40, height: 40 })))),
    img(TAP, { position: 'absolute', right: -6, bottom: 2, width: 120, height: 120 }));

const headerMock = () =>
  h('div', { width: 820, flexDirection: 'column', gap: 34, alignItems: 'center' },
    h('div', { width: 820, height: 110, background: '#fff', borderRadius: 26, alignItems: 'center', padding: '0 34px', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(20,24,33,.1)' },
      h('div', { alignItems: 'center', gap: 10, fontSize: 32, fontWeight: 800 }, img(PIN(PINK, '#fff'), { width: 26, height: 34 }), 'K-Popup', h('span', { color: PINK }, 'Map')),
      h('div', { alignItems: 'center', gap: 24 },
        h('div', { position: 'relative', width: 64, height: 64, borderRadius: 999, background: PINK_L, alignItems: 'center', justifyContent: 'center', border: `4px solid ${PINK}` },
          img(HEART(PINK), { width: 34, height: 34 }),
          h('div', { position: 'absolute', top: -14, right: -18, background: PINK, color: '#fff', borderRadius: 999, minWidth: 40, height: 40, alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, padding: '0 10px' }, '4')),
        h('div', { border: `3px solid ${LINE}`, borderRadius: 999, padding: '8px 18px', fontSize: 24, color: INK2, fontWeight: 700 }, 'KO · JA · EN'))),
    h('div', { alignItems: 'center', gap: 16, background: INK, color: '#fff', borderRadius: 20, padding: '18px 28px', fontSize: 30, fontWeight: 700 },
      img(HEART(PINK), { width: 30, height: 30 }), S.favAdded, h('span', { color: '#ffb3c6' }, S.viewCourse)));

const SAMPLE = S.sample.map(([n, m], i) => [n, ['#e8457c', '#2fb344', '#1c7ed6', '#f08c00'][i], m]);
const listMock = () =>
  h('div', { width: 820, flexDirection: 'column', gap: LANG === 'ja' ? 12 : 18 },
    h('div', { gap: 14 },
      h('div', { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 18, padding: '18px 10px', fontSize: 30, fontWeight: 800, background: PINK_L, color: PINK_D, border: `4px solid ${PINK}` }, S.optimize),
      btn(S.gmapShort, false, { flex: 1 })),
    h('div', { alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 700, color: INK2, paddingLeft: 6 },
      h('div', { width: 40, height: 40, borderRadius: 999, background: INK, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800 }, 'S'), S.startFrom),
    ...SAMPLE.map(([n, c, m], i) =>
      h('div', { alignItems: 'center', gap: 20, background: '#fff', borderRadius: 22, padding: LANG === 'ja' ? '12px 22px' : '18px 22px', boxShadow: '0 4px 14px rgba(20,24,33,.06)' },
        h('div', { width: 48, height: 48, borderRadius: 999, background: c, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800 }, String(i + 1)),
        h('div', { flexDirection: 'column', flex: 1 }, h('div', { fontSize: 32, fontWeight: 800 }, n), h('div', { fontSize: 22, color: INK2, marginTop: 4 }, m)),
        h('div', { gap: 8 }, ...['↑', '↓', '×'].map((x) => h('div', { width: 46, height: 46, borderRadius: 12, border: `3px solid ${LINE}`, alignItems: 'center', justifyContent: 'center', fontSize: 24, color: INK2 }, x))))));

// 지도 그림: 거리 격자 + 점선 동선 (숫자 핀은 위에 겹쳐 그림)
const MAPPTS = [[640, 150], [430, 210], [300, 330], [470, 430], [200, 470]]; // S,1,2,3,4 (820x560 안 좌표)
const mapSvg = svg(`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="560">
<rect width="820" height="560" rx="30" fill="#eef2f5"/>
${[60, 170, 290, 400, 510].map((y, i) => `<line x1="0" y1="${y}" x2="820" y2="${y + (i % 2 ? 30 : -20)}" stroke="#fff" stroke-width="${i === 2 ? 26 : 14}"/>`).join('')}
${[90, 250, 420, 600, 740].map((x, i) => `<line x1="${x}" y1="0" x2="${x + (i % 2 ? -40 : 30)}" y2="560" stroke="#fff" stroke-width="${i === 3 ? 22 : 12}"/>`).join('')}
<rect x="610" y="330" width="170" height="170" rx="20" fill="#d7ecd9"/>
<polyline points="${MAPPTS.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${PINK}" stroke-width="9" stroke-dasharray="18 14" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`);
const mapMock = () =>
  h('div', { width: 820, flexDirection: 'column', gap: 22, alignItems: 'center' },
    h('div', { width: 820, height: 560, position: 'relative' },
      img(mapSvg, { width: 820, height: 560, position: 'absolute', left: 0, top: 0 }),
      ...MAPPTS.map(([x, y], i) =>
        h('div', { position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 999, border: '5px solid #fff', background: i === 0 ? INK : SAMPLE[i - 1][1], color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, boxShadow: '0 4px 10px rgba(0,0,0,.25)' }, i === 0 ? 'S' : String(i))),
      h('div', { position: 'absolute', left: 560, top: 205, background: '#fff', borderRadius: 14, padding: '8px 14px', fontSize: 22, fontWeight: 700, color: INK2, boxShadow: '0 2px 8px rgba(0,0,0,.12)' }, S.exit3)),
    h('div', { background: PINK, color: '#fff', borderRadius: 999, padding: '16px 36px', fontSize: 36, fontWeight: 800 }, S.walk));

const dateMock = () =>
  h('div', { width: 820, flexDirection: 'column', gap: 20 },
    h('div', { alignItems: 'center', gap: 20, background: '#fff', borderRadius: 24, padding: '24px 28px' },
      h('div', { fontSize: 32, fontWeight: 800 }, S.visitDate),
      h('div', { border: `4px solid ${PINK}`, borderRadius: 16, padding: '12px 22px', fontSize: 32, fontWeight: 800, color: PINK_D }, S.dateVal)),
    h('div', { fontSize: 28, fontWeight: 800, color: '#d45d00', paddingLeft: 6 }, S.notOpenTitle),
    h('div', { alignItems: 'center', gap: 20, background: '#fff', borderRadius: 22, padding: '18px 22px', opacity: 0.85, border: '3px solid #ffd8b5' },
      h('div', { width: 48, height: 48, borderRadius: 999, background: '#f08c00', color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800 }, '!'),
      h('div', { flexDirection: 'column', flex: 1 }, h('div', { fontSize: 32, fontWeight: 800 }, S.dessert), h('div', { fontSize: 24, color: '#d45d00', fontWeight: 700, marginTop: 4 }, S.notOpen))),
    h('div', { marginTop: 14, alignItems: 'center', justifyContent: 'center', gap: 14, background: '#fff', borderRadius: 22, padding: '24px', fontSize: 34, fontWeight: 800, border: `4px solid ${LINE}` },
      img(PIN('#1a73e8', '#fff'), { width: 30, height: 40 }), S.gmap),
    h('div', { fontSize: 26, color: INK2, textAlign: 'center', justifyContent: 'center' }, S.gmapSub));

const bubble = (txt, me) =>
  h('div', { alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 560, background: me ? S.myBubble : '#fff', borderRadius: 26, padding: '20px 26px', fontSize: 32, fontWeight: 700, lineHeight: 1.35 }, txt);
const chatMock = () =>
  h('div', { width: 820, flexDirection: 'column', gap: 18, background: S.chatBg, borderRadius: 30, padding: 34 },
    bubble(S.chat1, true),
    h('div', { alignSelf: 'flex-end', width: 560, flexDirection: 'column', background: '#fff', borderRadius: 26, overflow: 'hidden' },
      h('div', { height: 150, backgroundImage: `linear-gradient(135deg, #ff6b8f, ${PINK_D})`, alignItems: 'center', justifyContent: 'center', gap: 16, color: '#fff', fontSize: 34, fontWeight: 800 }, img(PIN('#fff', PINK), { width: 34, height: 44 }), S.walkShort),
      h('div', { flexDirection: 'column', padding: '18px 24px' }, h('div', { fontSize: 28, fontWeight: 800 }, S.courseTitle), h('div', { fontSize: 22, color: INK2, marginTop: 4 }, 'kpopupmap.com'))),
    bubble(S.chat2, false),
    h('div', { alignSelf: 'flex-start', alignItems: 'center', gap: 12, background: PINK, color: '#fff', borderRadius: 18, padding: '14px 24px', fontSize: 28, fontWeight: 800 },
      img(HEART('#fff'), { width: 28, height: 28 }), S.addAll));

const tipMock = () =>
  h('div', { width: 820, flexDirection: 'column', background: '#fff', borderRadius: 30, overflow: 'hidden', boxShadow: '0 10px 30px rgba(20,24,33,.1)', position: 'relative' },
    h('div', { height: 96, alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', borderBottom: `3px solid ${LINE}`, fontSize: 30, fontWeight: 700 },
      h('div', { fontSize: 44, color: INK2 }, '×'), h('div', {}, 'kpopupmap.com'), h('div', { fontSize: 40, fontWeight: 800, color: PINK, letterSpacing: 2 }, '···')),
    h('div', { height: 330, background: BG, alignItems: 'center', justifyContent: 'center', color: '#b8bec7', fontSize: 30, fontWeight: 700 }, S.inApp),
    h('div', { position: 'absolute', right: 24, top: 82, width: 430, flexDirection: 'column', background: '#fff', borderRadius: 20, boxShadow: '0 12px 34px rgba(20,24,33,.2)', overflow: 'hidden' },
      h('div', { padding: '22px 26px', fontSize: 28, color: INK2, borderBottom: `2px solid ${LINE}` }, S.copyLink),
      h('div', { padding: '22px 26px', fontSize: 30, fontWeight: 800, color: PINK_D, background: PINK_L }, S.openBrowser),
      h('div', { padding: '22px 26px', fontSize: 28, color: INK2 }, S.shareMenu)));

// ── 카드 구성 ──
const cover = () =>
  h('div', { width: W, height: H, flexDirection: 'column', padding: '130px 72px', backgroundImage: `linear-gradient(135deg, #ff6b8f, ${PINK_D})`, color: '#fff', fontFamily: FAM, position: 'relative', overflow: 'hidden' },
    img(PIN('rgba(255,255,255,0.16)', 'rgba(255,255,255,0)'), { position: 'absolute', right: -60, bottom: 40, width: 520, height: 683 }),
    h('div', { fontSize: 40, fontWeight: 700, opacity: 0.92 }, S.coverKicker),
    h('div', { flexDirection: 'column', marginTop: 44, fontSize: S.coverSize, fontWeight: 800, lineHeight: LANG === 'ja' ? 1.15 : 1.1, letterSpacing: LANG === 'ja' ? -2 : -4 }, ...S.coverTitle.map((t) => h('div', {}, t))),
    h('div', { marginTop: 80, flexDirection: 'column', gap: 26 },
      ...S.coverSteps.map((t, i) => [String(i + 1), t]).map(([n, t]) =>
        h('div', { alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 },
          h('div', { width: 64, height: 64, borderRadius: 999, background: '#fff', color: PINK_D, alignItems: 'center', justifyContent: 'center', fontSize: 34 }, n), t))),
    h('div', { marginTop: 80, alignSelf: 'flex-start', background: '#fff', color: PINK_D, borderRadius: 999, padding: '18px 36px', fontSize: 38, fontWeight: 800 }, S.coverPill),
    footer(true));

const outro = () =>
  h('div', { width: W, height: H, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundImage: `linear-gradient(135deg, #ff6b8f, ${PINK_D})`, color: '#fff', fontFamily: FAM, textAlign: 'center' },
    img(PIN('#fff', PINK), { width: 140, height: 184 }),
    h('div', { flexDirection: 'column', alignItems: 'center', marginTop: 50, fontSize: 80, fontWeight: 800, lineHeight: 1.22, letterSpacing: -2 }, ...S.outroTitle.map((t) => h('div', {}, t))),
    h('div', { marginTop: 36, fontSize: 40, fontWeight: 500, opacity: 0.95 }, S.outroSub),
    h('div', { marginTop: 56, background: '#fff', color: PINK_D, borderRadius: 999, padding: '20px 50px', fontSize: 46, fontWeight: 800 }, 'kpopupmap.com'),
    h('div', { marginTop: 40, fontSize: 32, fontWeight: 700, opacity: 0.9 }, S.outroNote));

const T = 9;
const C = S.cards;
const cards = [
  ['01-cover', cover()],
  ['02-fav', stepCard('STEP 1', C[0][0], C[0][1], popupCardMock(), `2 / ${T}`)],
  ['03-heart', stepCard('STEP 1', C[1][0], C[1][1], headerMock(), `3 / ${T}`)],
  ['04-sort', stepCard('STEP 2', C[2][0], C[2][1], listMock(), `4 / ${T}`)],
  ['05-map', stepCard('STEP 2', C[3][0], C[3][1], mapMock(), `5 / ${T}`)],
  ['06-date', stepCard('STEP 2', C[4][0], C[4][1], dateMock(), `6 / ${T}`)],
  ['07-share', stepCard('STEP 3', C[5][0], C[5][1], chatMock(), `7 / ${T}`)],
  ['08-tip', stepCard('TIP', C[6][0], C[6][1], tipMock(), `8 / ${T}`)],
  ['09-outro', outro()],
];

for (const [name, node] of cards) {
  const svgOut = await satori(node, { width: W, height: H, fonts });
  await sharp(Buffer.from(svgOut)).png({ compressionLevel: 9 }).toFile(new URL(`${name}.png`, OUT).pathname);
  console.log('✓', name);
}

writeFileSync(new URL('caption.txt', OUT), S.caption);
console.log('✓ caption.txt');
