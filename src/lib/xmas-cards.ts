// 크리스마스 카드뉴스 (1080x1350) — 배포 때마다 최신 시트 데이터로 생성
//  /ko/cards/christmas/ (인스타·Threads), /ja/cards/christmas/ (X)
import { readFileSync, existsSync } from 'node:fs';
import satori from 'satori';
import sharp from 'sharp';
import { CATEGORIES } from '../config';
import { getPopups, isSponsored, type Popup } from './data';
import { sortForList, today } from './listing';
import { seasonOf, inSeason, seasonYear } from './season';

type Lang = 'ko' | 'ja';
const W = 1080, H = 1350;
const GREEN = '#0f5c3a', GREEN_L = '#1b7a4d', RED = '#c4244f', GOLD = '#f5c451', INK = '#1d2129', INK2 = '#5b6270', CREAM = '#fffaf0';

const font = (f: string) => readFileSync(new URL(`../../assets/fonts/${f}`, import.meta.url));
let fontCache: Record<Lang, any[]> | null = null;
function fonts(lang: Lang) {
  fontCache ??= {
    ko: [
      { name: 'P', data: font('Pretendard-Medium.otf'), weight: 500, style: 'normal' },
      { name: 'P', data: font('Pretendard-Bold.otf'), weight: 700, style: 'normal' },
      { name: 'P', data: font('Pretendard-ExtraBold.otf'), weight: 800, style: 'normal' },
    ],
    ja: [],
  };
  if (!fontCache.ja.length) {
    const jp = font('NotoSansJP-Bold.ttf');
    fontCache.ja = [
      { name: 'J', data: jp, weight: 500, style: 'normal' },
      { name: 'J', data: jp, weight: 700, style: 'normal' },
      { name: 'J', data: jp, weight: 800, style: 'normal' },
      ...fontCache.ko, // ♡·숫자 등 보조
    ];
  }
  return fontCache[lang];
}
const FAM = (lang: Lang) => (lang === 'ja' ? 'J, P' : 'P');

type N = { type: string; props: Record<string, any> };
const h = (type: string, style: Record<string, any>, ...kids: any[]): N => ({ type, props: { style: { display: 'flex', ...style }, children: kids.flat().filter((k) => k !== null && k !== false && k !== undefined) } });
const img = (src: string, style: Record<string, any>): N => ({ type: 'img', props: { src, style } });
const svg = (s: string) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
const PIN = (fill: string, hole: string) => svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 128 168"><path d="M0-62c-35 0-63 27-63 62 0 46 63 102 63 102s63-56 63-102c0-35-28-62-63-62z" fill="${fill}"/><circle cx="0" cy="-2" r="25" fill="${hole}"/></svg>`);
// 눈송이 배경 (고정 좌표라 매번 같은 그림)
const SNOW = svg(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">${Array.from({ length: 70 }, (_, i) => {
  const x = (i * 157) % 1080, y = (i * 263) % 1350, r = 3 + ((i * 7) % 9);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity="${0.12 + ((i * 13) % 30) / 100}"/>`;
}).join('')}</svg>`);
const TREE = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><polygon points="100,10 30,110 60,110 15,180 85,180 85,220 115,220 115,180 185,180 140,110 170,110" fill="#2f9e6a"/><polygon points="100,0 106,16 123,16 109,26 114,42 100,32 86,42 91,26 77,16 94,16" fill="${GOLD}"/><circle cx="70" cy="140" r="9" fill="${RED}"/><circle cx="125" cy="95" r="8" fill="${GOLD}"/><circle cx="135" cy="155" r="9" fill="#fff"/><circle cx="90" cy="80" r="7" fill="#fff"/></svg>`);

const T = {
  ko: {
    kicker: (y: number) => `SEONGSU CHRISTMAS ${y}`,
    title: ['성수', '크리스마스 팝업'],
    count: '곳',
    sub: '크리스마스·연말 분위기 가득한 성수 팝업 모음',
    open: '지금 운영 중', soon: '곧 오픈',
    until: (d: string) => `~${d}`, from: (d: string) => `${d} 오픈`,
    listHead: '성수 크리스마스 팝업', resv: '예약 필수', pick: '추천',
    tipsTitle: '크리스마스 성수\n덜 기다리는 꿀팁',
    tips: [
      ['📅', '12/24·25·31은 가장 붐벼요', '평일이나 오픈 시간에 맞춰 가세요'],
      ['🎄', '12/25·1/1은 공휴일', '운영 시간이 바뀔 수 있어요. 공식 인스타 확인!'],
      ['🎟️', '인기 팝업은 예약이 빨리 마감', '「예약 필수」 표시를 먼저 확인'],
      ['📸', '사진은 오후 3시 전에', '겨울엔 해가 일찍 져요'],
      ['🧤', '야외 웨이팅 대비', '핫팩·장갑 꼭 챙기기'],
    ],
    courseTitle: '가고 싶은 곳만 골라\n크리스마스 코스 완성',
    courseSteps: ['♡ 찜하기', '최단 동선으로 정렬', '친구에게 공유'],
    courseNote: '로그인 없이 무료 · 도보 시간까지 한 번에',
    outroTitle: ['메리 크리스마스', '성수에서 만나요'],
    outroSub: '날짜별 지도와 전체 목록은 프로필 링크에서',
    outroNote: '저장해두고 데이트 전에 꺼내 보세요',
    empty: '크리스마스 팝업 정보를 모으는 중이에요',
  },
  ja: {
    kicker: (y: number) => `SEONGSU CHRISTMAS ${y}`,
    title: ['聖水(ソンス)', 'クリスマス', 'ポップアップ'],
    count: '件',
    sub: '年末年始の渡韓に!クリスマス・冬の聖水ポップアップまとめ',
    open: '開催中', soon: 'まもなくオープン',
    until: (d: string) => `〜${d}`, from: (d: string) => `${d} オープン`,
    listHead: '聖水クリスマスポップアップ', resv: '予約必須', pick: 'おすすめ',
    tipsTitle: '年末年始の渡韓\nここに注意!',
    tips: [
      ['🎄', '12/25・1/1は韓国の祝日', '営業時間が変わることも。公式Instagramを確認'],
      ['✈️', '年末年始は渡韓ラッシュ', '週末は特に混雑。平日の午前がおすすめ'],
      ['🎟️', '予約必須は早めに埋まる', '「外国人も予約可能」表示をチェック'],
      ['🧤', 'ソウルは氷点下の日も', '屋外で並ぶならカイロ・手袋を'],
      ['📸', '写真は15時までに', '冬は日が暮れるのが早い'],
    ],
    courseTitle: '行きたいお店を選んで\n最短ルートで回ろう',
    courseSteps: ['♡ お気に入り', '最短ルートに並べ替え', '友達にシェア'],
    courseNote: 'ログイン不要・無料 · 徒歩時間もわかる',
    outroTitle: ['メリークリスマス', '聖水で会おう'],
    outroSub: '日付別マップと全リストはプロフィールのリンクから',
    outroNote: '保存して、渡韓の日に見返してね',
    empty: 'クリスマスポップアップ情報を収集中です',
  },
};

const md = (s: string) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;

const footer = (lang: Lang, light: boolean) =>
  h('div', { position: 'absolute', left: 72, width: W - 144, top: H - 92, justifyContent: 'space-between', alignItems: 'center', fontSize: 28, fontWeight: 700, color: light ? 'rgba(255,255,255,.9)' : INK2 },
    h('div', { alignItems: 'center', gap: 12 }, img(PIN(light ? '#fff' : RED, light ? RED : '#fff'), { width: 26, height: 34 }), 'K-Popup Map'),
    h('div', {}, `kpopupmap.com/${lang}/christmas`));

const bg = (children: any[], lang: Lang, extra: Record<string, any> = {}) =>
  h('div', { width: W, height: H, flexDirection: 'column', backgroundImage: `linear-gradient(160deg, ${GREEN_L}, ${GREEN} 55%, #0a3d27)`, color: '#fff', fontFamily: FAM(lang), position: 'relative', overflow: 'hidden', ...extra },
    img(SNOW, { position: 'absolute', left: 0, top: 0, width: W, height: H }),
    ...children);

function cover(lang: Lang, n: number, y: number) {
  const t = T[lang];
  return bg([
    h('div', { flexDirection: 'column', padding: '120px 72px 0' },
      h('div', { fontSize: 36, fontWeight: 700, color: GOLD, letterSpacing: 3 }, t.kicker(y)),
      h('div', { flexDirection: 'column', marginTop: 34, fontSize: lang === 'ja' ? 96 : 128, fontWeight: 800, lineHeight: 1.12, letterSpacing: lang === 'ja' ? -2 : -4 },
        ...t.title.map((x) => h('div', {}, x))),
      h('div', { marginTop: 40, alignItems: 'flex-end', gap: 14 },
        h('div', { fontSize: 200, fontWeight: 800, lineHeight: 1, color: GOLD, letterSpacing: -6 }, String(n)),
        h('div', { fontSize: 72, fontWeight: 800, marginBottom: 20 }, t.count)),
      h('div', { marginTop: 34, maxWidth: 640, fontSize: 38, fontWeight: 700, lineHeight: 1.4, opacity: 0.95 }, t.sub)),
    img(TREE, { position: 'absolute', right: 40, bottom: 120, width: 330, height: 396 }),
    footer(lang, true),
  ], lang);
}

async function thumbData(p: Popup) {
  if (!p.thumb) return null;
  const f = new URL(`../../public${p.thumb}`, import.meta.url);
  if (!existsSync(f)) return null;
  const buf = await sharp(f.pathname).resize(220, 275, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
  return 'data:image/jpeg;base64,' + buf.toString('base64');
}

type Row = { p: Popup; open: boolean };
async function listCard(lang: Lang, rows: Row[], page: string, offset = 0) {
  const t = T[lang];
  const thumbs = await Promise.all(rows.map((r) => thumbData(r.p)));
  const hasImg = thumbs.some(Boolean);
  const big = rows.length <= 4;
  const rowH = big ? 210 : 152, nameFs = (lang === 'ja' ? 38 : 44) + (big ? 8 : 0);
  return h('div', { width: W, height: H, flexDirection: 'column', background: CREAM, fontFamily: FAM(lang), color: INK, position: 'relative' },
    h('div', { padding: '64px 72px 30px', justifyContent: 'space-between', alignItems: 'flex-end', background: GREEN, color: '#fff' },
      h('div', { fontSize: lang === 'ja' ? 44 : 50, fontWeight: 800, letterSpacing: -1 }, `🎄 ${t.listHead}`.replace('🎄 ', '')),
      h('div', { fontSize: 32, fontWeight: 700, color: GOLD }, page)),
    h('div', { flexDirection: 'column', padding: big ? '60px 72px' : '18px 72px', width: W },
      rows.map((r, i) => {
        const c = CATEGORIES.find((x) => x.key === r.p.category)!;
        const th = thumbs[i];
        return h('div', { width: W - 144, height: rowH, alignItems: 'center', gap: 26, borderBottom: i < rows.length - 1 ? '2px solid #efe8da' : 'none' },
          hasImg
            ? th ? img(th, { width: big ? 136 : 92, height: big ? 170 : 115, borderRadius: 14, objectFit: 'cover' })
                 : h('div', { width: big ? 136 : 92, height: big ? 170 : 115, borderRadius: 14, background: c.color + '22', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800, color: c.color }, c[lang].slice(0, 2))
            : h('div', { width: 58, height: 58, borderRadius: 999, background: r.open ? RED : GREEN_L, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }, String(offset + i + 1)),
          h('div', { flexDirection: 'column', flex: 1, minWidth: 0 },
            h('div', { fontSize: nameFs, fontWeight: 800, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }, r.p.name[lang]),
            h('div', { marginTop: 8, gap: 14, alignItems: 'center', fontSize: 28, fontWeight: 700 },
              h('div', { color: '#fff', background: r.open ? RED : GREEN_L, borderRadius: 10, padding: '3px 12px', fontSize: 24 }, r.open ? t.open : t.soon),
              h('div', { color: r.open ? RED : GREEN }, r.open ? t.until(md(r.p.end)) : t.from(md(r.p.start))),
              h('div', { color: INK2, fontWeight: 500 }, c[lang]),
              r.p.reservation === 'required' && h('div', { color: RED }, t.resv),
              isSponsored(r.p, lang) && h('div', { color: '#fff', background: GOLD, borderRadius: 10, padding: '3px 12px', fontSize: 22 }, t.pick))));
      })),
    footer(lang, false));
}

function tipsCard(lang: Lang) {
  const t = T[lang];
  return h('div', { width: W, height: H, flexDirection: 'column', background: CREAM, fontFamily: FAM(lang), color: INK, position: 'relative', padding: '96px 72px 0' },
    h('div', { fontSize: 32, fontWeight: 700, color: RED, letterSpacing: 2 }, 'TIP'),
    h('div', { flexDirection: 'column', marginTop: 16, fontSize: lang === 'ja' ? 66 : 72, fontWeight: 800, lineHeight: 1.2, letterSpacing: -2 }, ...t.tipsTitle.split('\n').map((x) => h('div', {}, x))),
    h('div', { flexDirection: 'column', gap: 20, marginTop: 50, width: W - 144 },
      t.tips.map(([ic, a, b], i) =>
        h('div', { alignItems: 'center', gap: 24, background: '#fff', borderRadius: 24, padding: '24px 28px', border: '3px solid #efe8da' },
          h('div', { width: 68, height: 68, borderRadius: 999, background: i % 2 ? GREEN : RED, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800 }, String(i + 1)),
          h('div', { flexDirection: 'column', flex: 1 },
            h('div', { fontSize: lang === 'ja' ? 34 : 38, fontWeight: 800 }, a),
            h('div', { fontSize: lang === 'ja' ? 25 : 28, color: INK2, marginTop: 6, fontWeight: 500 }, b))))),
    footer(lang, false));
}

function courseCard(lang: Lang) {
  const t = T[lang];
  return bg([
    h('div', { flexDirection: 'column', padding: '120px 72px 0' },
      h('div', { fontSize: 32, fontWeight: 700, color: GOLD, letterSpacing: 2 }, 'MY ROUTE'),
      h('div', { flexDirection: 'column', marginTop: 20, fontSize: lang === 'ja' ? 66 : 76, fontWeight: 800, lineHeight: 1.2, letterSpacing: -2 }, ...t.courseTitle.split('\n').map((x) => h('div', {}, x))),
      h('div', { flexDirection: 'column', gap: 26, marginTop: 70, width: W - 144 },
        t.courseSteps.map((s, i) =>
          h('div', { alignItems: 'center', gap: 26, background: 'rgba(255,255,255,.12)', borderRadius: 26, padding: '28px 32px', fontSize: lang === 'ja' ? 42 : 48, fontWeight: 800 },
            h('div', { width: 70, height: 70, borderRadius: 999, background: GOLD, color: GREEN, alignItems: 'center', justifyContent: 'center', fontSize: 36 }, String(i + 1)), s))),
      h('div', { marginTop: 50, alignSelf: 'flex-start', background: '#fff', color: GREEN, borderRadius: 999, padding: '18px 34px', fontSize: lang === 'ja' ? 32 : 36, fontWeight: 800 }, t.courseNote)),
    footer(lang, true),
  ], lang);
}

function outro(lang: Lang) {
  const t = T[lang];
  return bg([
    h('div', { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: W, height: H, textAlign: 'center' },
      img(TREE, { width: 220, height: 264 }),
      h('div', { flexDirection: 'column', alignItems: 'center', marginTop: 40, fontSize: lang === 'ja' ? 70 : 80, fontWeight: 800, lineHeight: 1.25 }, ...t.outroTitle.map((x) => h('div', {}, x))),
      h('div', { marginTop: 32, fontSize: lang === 'ja' ? 32 : 38, fontWeight: 500, opacity: 0.95 }, t.outroSub),
      h('div', { marginTop: 48, background: '#fff', color: RED, borderRadius: 999, padding: '20px 46px', fontSize: 42, fontWeight: 800 }, `kpopupmap.com/${lang}/christmas`),
      h('div', { marginTop: 34, fontSize: 32, fontWeight: 700, color: GOLD }, t.outroNote)),
  ], lang);
}

/** 이번 시즌 크리스마스 팝업: 운영 중 → 곧 오픈 */
export function xmasRows(d = today()): Row[] {
  const s = seasonOf('xmas');
  const list = getPopups().filter((p) => inSeason(p, s) && p.end >= d);
  const open = sortForList(list.filter((p) => p.start <= d), 'ko', d).map((p) => ({ p, open: true }));
  const soon = list.filter((p) => p.start > d).sort((a, b) => a.start.localeCompare(b.start)).map((p) => ({ p, open: false }));
  return [...open, ...soon];
}

export function xmasCardPlan(lang: Lang) {
  const rows = xmasRows();
  const y = seasonYear();
  const pages: Row[][] = [];
  for (let i = 0; i < rows.length && pages.length < 5; i += 7) pages.push(rows.slice(i, i + 7)); // 목록 최대 5장
  const plan: { name: string; make: () => Promise<N> | N }[] = [{ name: '01', make: () => cover(lang, rows.length, y) }];
  pages.forEach((pg, i) => plan.push({ name: String(plan.length + 1).padStart(2, '0'), make: () => listCard(lang, pg, pages.length > 1 ? `${i + 1}/${pages.length}` : '', i * 7) }));
  plan.push({ name: String(plan.length + 1).padStart(2, '0'), make: () => tipsCard(lang) });
  plan.push({ name: String(plan.length + 1).padStart(2, '0'), make: () => courseCard(lang) });
  plan.push({ name: String(plan.length + 1).padStart(2, '0'), make: () => outro(lang) });
  return { rows, plan };
}

export async function renderXmasCard(lang: Lang, node: N) {
  const out = await satori(node as any, { width: W, height: H, fonts: fonts(lang) });
  return sharp(Buffer.from(out)).png({ compressionLevel: 9 }).toBuffer();
}

export function xmasCaption(lang: Lang) {
  const rows = xmasRows();
  const y = seasonYear();
  const names = rows.slice(0, 8).map((r) => `· ${r.p.name[lang]} (${r.open ? T[lang].until(md(r.p.end)) : T[lang].from(md(r.p.start))})`);
  if (lang === 'ko') {
    return [`🎄 성수 크리스마스 팝업 ${rows.length}곳 총정리 (${y})`, '', '크리스마스·연말 데이트, 성수 어디 갈지 고민이라면 저장 📌', '', ...names, rows.length > 8 ? `…외 ${rows.length - 8}곳은 카드에서` : '', '',
      '💡 12/24·25·31은 가장 붐벼요. 평일·오픈 시간 추천', '💡 12/25·1/1 공휴일엔 운영 시간이 바뀔 수 있어요', '',
      '♡ 찜하고 최단 동선 코스까지 👉 프로필 링크', '', '#성수팝업 #크리스마스팝업 #성수데이트 #크리스마스데이트 #연말데이트'].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n');
  }
  return [`🎄【${y}年末年始】聖水クリスマスポップアップ ${rows.length}件まとめ`, '', '年末年始の渡韓で行きたいお店をチェック📌', '', ...names, rows.length > 8 ? `…ほか${rows.length - 8}件はカードで` : '', '',
    '💡 12/25・1/1は韓国の祝日。営業時間に注意', '💡 年末年始は混雑。平日の午前がおすすめ', '',
    '👉 https://kpopupmap.com/ja/christmas/', '', '#渡韓 #聖水 #ソンス #韓国クリスマス #韓国旅行'].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n');
}

/** X 스레드용 (첫 글 280자 이내 요약) */
export function xmasXPost() {
  const rows = xmasRows();
  const y = seasonYear();
  return [`🎄【${y}年末年始の渡韓に】`, `聖水(ソンス)のクリスマス・冬ポップアップ ${rows.length}件まとめ`, '', '✔️ 開催期間・場所', '✔️ 外国人も予約できるか', '✔️ 年末年始の注意点', '', '保存して渡韓の予定づくりに📌', 'https://kpopupmap.com/ja/christmas/', '', '#渡韓 #聖水 #韓国クリスマス'].join('\n');
}
