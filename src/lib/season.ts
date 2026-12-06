import { SEASONS, type Lang } from '../config';
import type { Popup } from './data';
import { today } from './listing';

export type Season = (typeof SEASONS)[number];
export const seasonOf = (key: string) => SEASONS.find((s) => s.key === key)!;

/** 시즌 팝업인가: tags 에 key 가 있거나, 이름·소개에 시즌 단어가 있음 ("no-xmas" 태그로 제외 가능) */
export function inSeason(p: Popup, s: Season) {
  if (p.tags.includes(`no-${s.key}`)) return false;
  if (p.tags.includes(s.key)) return true;
  const text = [p.name.ko, p.name.ja, p.name.en, p.desc.ko, p.short.ko].join(' ');
  return s.keywords.test(text);
}

/** 배너 표시 기간인가 (연말처럼 해를 넘기는 기간도 처리) */
export function bannerOn(s: Season, d = today()) {
  const md = d.slice(5);
  const { from, to } = s.banner;
  return from <= to ? md >= from && md <= to : md >= from || md <= to;
}

/** 시즌 표시용 연도: 1~6월이면 전년도 시즌 (예: 2027-01 → 2026) */
export const seasonYear = (d = today()) => (+d.slice(5, 7) <= 6 ? +d.slice(0, 4) - 1 : +d.slice(0, 4));

export const activeBanners = (lang: Lang, d = today()) =>
  SEASONS.filter((s) => bannerOn(s, d)).map((s) => ({ href: `/${lang}${s.path}`, label: s.label[lang] }));
