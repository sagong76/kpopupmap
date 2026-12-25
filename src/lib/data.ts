import { existsSync, readFileSync } from 'node:fs';
import { parseCSV } from '../../scripts/csv.mjs';
import { shortName } from '../../scripts/short-name.mjs';
import { CATEGORIES, REGIONS, LANGS, type Lang, type CategoryKey } from '../config';

export type L3 = Record<Lang, string>;
export interface Popup {
  id: string;
  region: string;
  category: CategoryKey;
  sponsorLangs: Lang[]; // 추천(스폰서)으로 노출할 언어
  name: L3;
  short: L3; // 지도 마커 이름표 (시트 short_ko/ja/en, 비면 자동)
  start: string; // YYYY-MM-DD
  end: string;
  hours: string;
  address: L3;
  lat: number;
  lng: number;
  station: L3;
  instagram: string; // handle without @
  homepage: string;
  reservation: 'required' | 'optional' | 'walkin' | 'none' | 'unknown';
  foreigner: 'yes' | 'no' | 'onsite' | 'unknown';
  method: 'naver' | 'catchtable' | 'tabling' | 'instagram' | 'website' | 'onsite' | 'none';
  reservationUrl: string;
  desc: L3;
  tags: string[]; // 시트 tags 칸 (쉼표 구분, 소문자)
  image: string; // 800px WebP (없으면 '')
  thumb: string; // 400px WebP
  imageCredit: string; // 이미지 출처 (시트 image_credit, 선택)
  ogImage: string; // 1200x630 JPG (공유 미리보기)
}

const lc = (s: string) => (s || '').toLowerCase().replace(/\s+/g, '');

function toCategory(v: string): CategoryKey {
  // "애니/캐릭터", "뷰티·패션" 처럼 합친 값은 전체 → 앞부분부터 차례로 맞춰 봄
  const parts = [v, ...String(v || '').split(/[\/·,&+|]+/)].map(lc).filter(Boolean);
  for (const s of parts) {
    for (const c of CATEGORIES) {
      if (s === c.key || s === lc(c.ko) || s === lc(c.en) || c.alias.some((a) => lc(a) === s)) return c.key;
    }
  }
  return 'etc';
}

export function toDate(v: string): string {
  if (!v) return '';
  v = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(v)) {
    // ISO 시각 → 서울 날짜
    return new Date(v).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  }
  const m = v.match(/^(\d{2,4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!m) return '';
  const y = m[1].length === 2 ? '20' + m[1] : m[1];
  return `${y}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
}

function pick<T extends string>(v: string, map: [RegExp, T][], dflt: T): T {
  const s = lc(v);
  if (!s) return dflt;
  for (const [re, val] of map) if (re.test(s)) return val;
  return dflt;
}

const handle = (v: string) =>
  (v || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');

const url = (v: string) => {
  v = (v || '').trim();
  if (!v) return '';
  return /^https?:\/\//i.test(v) ? v : 'https://' + v;
};

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function l3(r: Record<string, string>, base: string): L3 {
  const ko = r[`${base}_ko`] || '';
  const en = r[`${base}_en`] || ko;
  const ja = r[`${base}_ja`] || en || ko;
  return { ko, ja, en };
}

function normalize(r: Record<string, string>): Popup | null {
  r = Object.fromEntries(Object.entries(r).map(([k, v]) => [k.trim(), v == null ? '' : String(v).trim()]));
  if (/^(hide|숨김|n|no|x)$/i.test(r.status || '')) return null;
  const name = l3(r, 'name');
  const start = toDate(r.start_date);
  const end = toDate(r.end_date) || start;
  const lat = parseFloat(r.lat), lng = parseFloat(r.lng);
  if (!name.ko || !start || !isFinite(lat) || !isFinite(lng)) {
    console.warn(`[data] 건너뜀 (이름·시작일·좌표 확인): ${name.ko || JSON.stringify(r).slice(0, 80)}`);
    return null;
  }
  const region = lc(r.region) || 'seongsu';
  const regionKey = REGIONS.find((x) => x.key === region || lc(x.ko) === region || lc(x.en) === region)?.key || region;
  return {
    id: slugify(r.id || '') || slugify(name.en) || 'p-' + Math.abs(hash(name.ko + start)).toString(36),
    region: regionKey,
    category: toCategory(r.category),
    sponsorLangs: parseSponsor(r.sponsored),
    name,
    short: {
      ko: r.short_ko || shortName(name.ko, 'ko'),
      ja: r.short_ja || shortName(name.ja, 'ja'),
      en: r.short_en || shortName(name.en, 'en'),
    },
    start,
    end: end < start ? start : end,
    hours: r.hours || '',
    address: l3(r, 'address'),
    lat,
    lng,
    station: l3(r, 'station'),
    instagram: handle(r.instagram),
    homepage: url(r.homepage),
    reservation: pick(r.reservation, [[/required|필수/, 'required'], [/optional|권장|선택/, 'optional'], [/walk|현장|웨이팅|대기/, 'walkin'], [/none|없음|자유|불필요/, 'none']], 'unknown'),
    foreigner: pick(r.foreigner, [[/onsite|현장/, 'onsite'], [/^(yes|y|o|가능|true)$/, 'yes'], [/^(no|n|x|불가|false)/, 'no']], 'unknown'),
    method: pick(r.reservation_method, [[/naver|네이버/, 'naver'], [/catch|캐치/, 'catchtable'], [/tabling|테이블링/, 'tabling'], [/insta|인스타/, 'instagram'], [/web|site|홈페이지|사이트/, 'website'], [/onsite|현장/, 'onsite']], 'none'),
    reservationUrl: url(r.reservation_url),
    desc: l3(r, 'desc'),
    tags: (r.tags || '').toLowerCase().split(/[\s,、#]+/).filter(Boolean),
    imageCredit: r.image_credit || '',
    ...imageFor(r.image_url),
  };
}

/** sponsored 칸: y/추천 → 전체 언어, 'ja' 'ko,en' '일본' 등 → 해당 언어만 */
function parseSponsor(v: string): Lang[] {
  v = (v || '').trim().toLowerCase();
  if (!v || /^(n|no|x|false|0)$/.test(v)) return [];
  if (/^(y|yes|o|true|1|all|전체|추천|스폰서)$/.test(v)) return [...LANGS];
  const out: Lang[] = [];
  if (/ko|한국|한글/.test(v)) out.push('ko');
  if (/ja|jp|일본|日本/.test(v)) out.push('ja');
  if (/en|영어|english/.test(v)) out.push('en');
  return out.length ? out : [...LANGS];
}
export const isSponsored = (p: Popup, lang: Lang) => p.sponsorLangs.includes(lang);

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h;
}

// scripts/fetch-images.mjs 가 만든 이미지 목록 (원본 주소 → 변환된 파일)
let imgMap: Record<string, { s: string; m: string; og: string }> | null = null;
function imageFor(raw: string) {
  if (!imgMap) {
    const f = new URL('../../data/images.json', import.meta.url);
    imgMap = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  }
  const hit = imgMap![(raw || '').trim()];
  return { image: hit?.m ?? '', thumb: hit?.s ?? '', ogImage: hit?.og ?? '' };
}

let cache: Popup[] | null = null;
export function getPopups(): Popup[] {
  if (cache) return cache;
  const remote = new URL('../../data/popups.remote.json', import.meta.url);
  const local = new URL('../../data/popups.csv', import.meta.url);
  const rows: Record<string, string>[] = existsSync(remote)
    ? JSON.parse(readFileSync(remote, 'utf8'))
    : parseCSV(readFileSync(local, 'utf8'));
  const seen = new Set<string>();
  cache = rows
    .map(normalize)
    .filter((p): p is Popup => !!p)
    .map((p) => {
      let id = p.id, n = 2;
      while (seen.has(id)) id = `${p.id}-${n++}`;
      seen.add(id);
      return { ...p, id };
    })
    .sort((a, b) => a.start.localeCompare(b.start));
  return cache;
}

/** 검색용 키: 3개 언어 이름 + 짧은 이름 + 한글 초성 (공백·기호 제거, 소문자) */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const choseong = (s: string) =>
  [...s].map((c) => { const k = c.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : ''; }).join('');
export const normKey = (s: string) => s.toLowerCase().replace(/[\s\-_·.,:'"!?()[\]（）【】|/&×]+/g, '');
function searchKey(p: Popup) {
  const names = [p.name.ko, p.name.ja, p.name.en, p.short.ko, p.short.ja, p.short.en];
  return [...new Set(names.map(normKey))].join('|') + '|' + choseong(p.name.ko.replace(/\s+/g, ''));
}

/** 브라우저로 보내는 가벼운 데이터 (언어 하나만) */
export function clientPopups(lang: Lang) {
  return getPopups().map((p) => ({
    id: p.id, r: p.region, c: p.category, s: isSponsored(p, lang) ? 1 : 0,
    n: p.name[lang], sn: p.short[lang], k: searchKey(p), a: p.start, b: p.end, y: +p.lat.toFixed(6), x: +p.lng.toFixed(6),
    rv: p.reservation, f: p.foreigner, ig: p.instagram, im: p.thumb,
  }));
}

export const langs = LANGS;
