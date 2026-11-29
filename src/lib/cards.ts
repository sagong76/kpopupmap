// 인스타그램 카드뉴스(1080x1350) 자동 생성 — 이번 주말판 데이터를 이미지로
// satori(레이아웃→SVG) + sharp(SVG→PNG). 글꼴은 assets/fonts 에 포함되어 어디서 빌드해도 동일.
import { existsSync, readFileSync } from 'node:fs';
import satori from 'satori';
import sharp from 'sharp';
import { CATEGORIES } from '../config';
import { getPopups, isSponsored, type Popup } from './data';
import { sortForList } from './listing';
import { editionData, addDays } from './weekend';

const W = 1080, H = 1350;
const PINK = '#ff4f7b', PINK_D = '#d9305d', INK = '#1d2129', INK2 = '#5b6270';
const font = (f: string) => readFileSync(new URL(`../../assets/fonts/${f}`, import.meta.url));
let fonts: any[] | null = null;
const getFonts = () =>
  (fonts ??= [
    { name: 'P', data: font('Pretendard-Medium.otf'), weight: 500, style: 'normal' },
    { name: 'P', data: font('Pretendard-Bold.otf'), weight: 700, style: 'normal' },
    { name: 'P', data: font('Pretendard-ExtraBold.otf'), weight: 800, style: 'normal' },
  ]);

type N = { type: string; props: Record<string, any> };
const h = (type: string, style: Record<string, any>, ...children: any[]): N => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined) },
});
const img = (src: string, style: Record<string, any>): N => ({ type: 'img', props: { src, style } });

const PIN_SVG = (fill: string, hole: string) =>
  'data:image/svg+xml;base64,' +
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 128 168"><path d="M0-62c-35 0-63 27-63 62 0 46 63 102 63 102s63-56 63-102c0-35-28-62-63-62z" fill="${fill}"/><circle cx="0" cy="-2" r="25" fill="${hole}"/></svg>`).toString('base64');

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const md = (s: string) => `${+s.slice(5, 7)}.${+s.slice(8, 10)}`;
const dow = (s: string) => DOW[new Date(s + 'T00:00:00Z').getUTCDay()];

async function thumbData(p: Popup) {
  if (!p.thumb) return null;
  const f = new URL(`../../public${p.thumb}`, import.meta.url);
  if (!existsSync(f)) return null;
  const buf = await sharp(f.pathname).resize(220, 275, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
  return 'data:image/jpeg;base64,' + buf.toString('base64');
}

const footer = (light = false) =>
  h('div', { position: 'absolute', left: 72, right: 72, bottom: 56, justifyContent: 'space-between', alignItems: 'center', fontSize: 30, fontWeight: 700, color: light ? 'rgba(255,255,255,.9)' : INK2 },
    h('div', { alignItems: 'center', gap: 12 }, img(PIN_SVG(light ? '#fff' : PINK, light ? PINK : '#fff'), { width: 30, height: 40 }), 'K-Popup Map'),
    h('div', {}, 'kpopupmap.com'));

function cover(e: ReturnType<typeof editionData>) {
  return h('div', { width: W, height: H, flexDirection: 'column', padding: '110px 72px', backgroundImage: `linear-gradient(135deg, #ff6b8f, ${PINK_D})`, color: '#fff', fontFamily: 'P', position: 'relative' },
    h('div', { fontSize: 40, fontWeight: 700, opacity: 0.9 }, 'WEEKEND POP-UP'),
    h('div', { flexDirection: 'column', fontSize: 132, fontWeight: 800, lineHeight: 1.12, marginTop: 36, letterSpacing: -4 }, h('div', {}, '이번 주말'), h('div', {}, '성수 팝업')),
    h('div', { marginTop: 48, alignSelf: 'flex-start', background: '#fff', color: PINK_D, borderRadius: 999, padding: '18px 40px', fontSize: 46, fontWeight: 800 },
      `${md(e.sat)} ${dow(e.sat)} – ${md(e.sun)} ${dow(e.sun)}`),
    h('div', { marginTop: 70, alignItems: 'flex-end', gap: 16 },
      h('div', { fontSize: 220, fontWeight: 800, lineHeight: 1, letterSpacing: -6 }, String(e.on.length)),
      h('div', { fontSize: 80, fontWeight: 800, marginBottom: 22 }, '곳')),
    h('div', { marginTop: 40, gap: 20, fontSize: 38, fontWeight: 700 },
      e.last.length > 0 && h('div', { background: 'rgba(255,255,255,.18)', borderRadius: 18, padding: '14px 26px' }, `마감 임박 ${e.last.length}`),
      e.fresh.length > 0 && h('div', { background: 'rgba(255,255,255,.18)', borderRadius: 18, padding: '14px 26px' }, `신규 오픈 ${e.fresh.length}`),
      e.ongoing.length > 0 && h('div', { background: 'rgba(255,255,255,.18)', borderRadius: 18, padding: '14px 26px' }, `계속 운영 ${e.ongoing.length}`)),
    footer(true));
}

type Unit =
  | { kind: 'label'; title: string; sub: string; color: string; cont: boolean }
  | { kind: 'row'; p: Popup; note: string; color: string; n: number };
const ROW_H = 132, CAP = 7; // 한 장에 최대 7칸 (섹션 제목도 1칸)

async function packedCard(e: ReturnType<typeof editionData>, units: Unit[], page: string) {
  const rows = units.filter((u) => u.kind === 'row') as Extract<Unit, { kind: 'row' }>[];
  const thumbs = new Map(await Promise.all(rows.map(async (u) => [u.p.id, await thumbData(u.p)] as const)));
  const hasImg = [...thumbs.values()].some(Boolean);
  return h('div', { width: W, height: H, flexDirection: 'column', background: '#fff', fontFamily: 'P', position: 'relative', color: INK },
    h('div', { padding: '64px 72px 28px', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '3px solid #f1f2f5' },
      h('div', { fontSize: 50, fontWeight: 800, letterSpacing: -1.5 }, '이번 주말 성수 팝업'),
      h('div', { fontSize: 34, fontWeight: 700, color: PINK_D }, `${md(e.sat)}–${md(e.sun)}${page}`)),
    h('div', { flexDirection: 'column', padding: '12px 72px' },
      units.map((u) => {
        if (u.kind === 'label') {
          return h('div', { height: ROW_H, alignItems: 'center', gap: 20 },
            h('div', { background: u.color, color: '#fff', borderRadius: 16, padding: '12px 26px', fontSize: 40, fontWeight: 800 }, u.title + (u.cont ? ' (계속)' : '')),
            h('div', { fontSize: 30, fontWeight: 500, color: INK2 }, u.sub));
        }
        const c = CATEGORIES.find((x) => x.key === u.p.category)!;
        const t = thumbs.get(u.p.id);
        return h('div', { height: ROW_H, alignItems: 'center', gap: 24, paddingLeft: 8 },
          hasImg
            ? t ? img(t, { width: 92, height: 115, borderRadius: 12, objectFit: 'cover' })
                : h('div', { width: 92, height: 115, borderRadius: 12, background: c.color + '22', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: c.color }, c.ko.slice(0, 2))
            : h('div', { width: 56, height: 56, borderRadius: 999, background: u.color, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }, String(u.n)),
          h('div', { flexDirection: 'column', flex: 1, minWidth: 0 },
            h('div', { fontSize: 44, fontWeight: 800, letterSpacing: -1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }, u.p.name.ko),
            h('div', { marginTop: 8, gap: 14, alignItems: 'center', fontSize: 30, fontWeight: 700 },
              h('div', { color: u.color }, u.note),
              h('div', { color: INK2, fontWeight: 500 }, c.ko),
              u.p.reservation === 'required' && h('div', { color: PINK_D }, '예약 필수'),
              isSponsored(u.p, 'ko') && h('div', { color: '#fff', background: PINK, borderRadius: 10, padding: '2px 12px', fontSize: 24 }, '추천'))));
      })),
    footer());
}

function outro(sat: string) {
  return h('div', { width: W, height: H, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundImage: `linear-gradient(135deg, #ff6b8f, ${PINK_D})`, color: '#fff', fontFamily: 'P', position: 'relative', textAlign: 'center' },
    img(PIN_SVG('#fff', PINK), { width: 150, height: 197 }),
    h('div', { flexDirection: 'column', alignItems: 'center', marginTop: 56, fontSize: 76, fontWeight: 800, lineHeight: 1.25, letterSpacing: -2 },
      h('div', {}, '저장해두고'), h('div', {}, '주말에 꺼내보세요')),
    h('div', { marginTop: 40, fontSize: 40, fontWeight: 500, opacity: 0.95 }, '날짜별 성수 팝업 지도는 프로필 링크에서'),
    h('div', { marginTop: 56, background: '#fff', color: PINK_D, borderRadius: 999, padding: '20px 48px', fontSize: 44, fontWeight: 800 }, 'kpopupmap.com'),
    h('div', { marginTop: 36, fontSize: 32, fontWeight: 700, opacity: 0.85 }, `매주 목요일 업데이트 · ${md(addDays(sat, 7))} 주말판도 기대해 주세요`));
}

const mdS = (s: string) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;

/** 주말판 카드 목록 (이름 + 레이아웃 생성 함수) */
export function weekendCardPlan(sat: string) {
  const e = editionData(sat, getPopups());
  const sort = (l: Popup[]) => sortForList(l, 'ko', sat);
  const sections: [string, string, string, Popup[], (p: Popup) => string][] = [
    ['이번 주말이 마지막', '놓치면 끝!', '#f76707', sort(e.last), (p) => `${mdS(p.end)} 종료`],
    ['이번 주 새로 오픈', '따끈한 신상', PINK, sort(e.fresh), (p) => `${mdS(p.start)} 오픈`],
    ['계속 운영 중', '여유 있게 가기 좋은 곳', INK, sort(e.ongoing), (p) => `~${mdS(p.end)}`],
  ];
  // 섹션들을 한 장에 최대 7칸씩 이어 담기 (섹션 제목 1칸 + 팝업 1칸씩)
  const pages: Unit[][] = [[]];
  for (const [title, sub, color, list, note] of sections) {
    if (!list.length) continue;
    list.forEach((p, i) => {
      let cur = pages[pages.length - 1];
      const needLabel = i === 0 || cur.length === 0;
      if (cur.length + (needLabel ? 2 : 1) > CAP) { cur = []; pages.push(cur); }
      if (i === 0 || cur.length === 0) cur.push({ kind: 'label', title, sub, color, cont: i > 0 });
      cur.push({ kind: 'row', p, note: note(p), color, n: i + 1 });
    });
  }
  const listPages = pages.filter((pg) => pg.length).slice(0, 8); // 표지 + 목록 최대 8장 + 마무리 = 10장
  const plan: { name: string; make: () => Promise<N> | N }[] = [{ name: `${sat}-01`, make: () => cover(e) }];
  listPages.forEach((units, i) => {
    const pg = listPages.length > 1 ? ` · ${i + 1}/${listPages.length}` : '';
    plan.push({ name: `${sat}-${String(plan.length + 1).padStart(2, '0')}`, make: () => packedCard(e, units, pg) });
  });
  plan.push({ name: `${sat}-${String(plan.length + 1).padStart(2, '0')}`, make: () => outro(sat) });
  return { e, plan };
}

export async function renderCard(node: N) {
  const svg = await satori(node as any, { width: W, height: H, fonts: getFonts() });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

/** 인스타그램 캡션 */
export function weekendCaption(sat: string) {
  const e = editionData(sat, getPopups());
  const sort = (l: Popup[]) => sortForList(l, 'ko', sat);
  const lines = [`📍 이번 주말 성수 팝업 총정리 (${mdS(e.sat)}~${mdS(e.sun)})`, '', `이번 주말 성수에서 만날 수 있는 팝업은 모두 ${e.on.length}곳!`, ''];
  if (e.last.length) lines.push('🔥 이번 주말이 마지막', ...sort(e.last).slice(0, 6).map((p) => `· ${p.name.ko} (~${mdS(p.end)})`), '');
  if (e.fresh.length) lines.push('✨ 이번 주 새로 오픈', ...sort(e.fresh).slice(0, 6).map((p) => `· ${p.name.ko} (${mdS(p.start)}~)`), '');
  if (e.ongoing.length) lines.push(`📍 계속 운영 중 ${e.ongoing.length}곳은 카드에서 확인하세요`, '');
  lines.push('저장해두고 주말에 꺼내 보세요 📌', '날짜별 성수 팝업 지도 👉 프로필 링크', '', '🌏 English / 日本語 map → link in bio', '', '#성수팝업 #이번주말팝업 #성수동팝업 #팝업스토어 #성수핫플');
  // 인스타 캡션 2200자 제한
  return lines.join('\n').slice(0, 2200);
}
