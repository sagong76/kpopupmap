// 공공데이터포털 「공중화장실정보」 CSV(CP949/UTF-8) 처리
//  1) 시트용 가져오기 파일 만들기 (좌표 없는 최신 파일용):
//       node scripts/build-toilets.mjs import <CSV> <출력.csv> [seongsu|hongdae|jongno ...]
//     → 시트 toilets 탭에 가져오면, 🚀 배포 때 구글 지오코더가 좌표를 채움
//  2) 좌표가 들어 있는 CSV면 바로 지도용 JSON:
//       node scripts/build-toilets.mjs json <CSV>   → public/data/toilets.json
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { parseCSV } from './csv.mjs';
import { fromPublicRow, toToiletJson } from './toilets-lib.mjs';

// 지역별로 고를 지번 주소 (동 이름)
const AREAS = {
  seongsu: /성수동[12]가/,
  hongdae: /마포구 (서교동|동교동|연남동|합정동|상수동)/,
  jongno: /종로구 (종로[1-6]가|관철동|인사동|관수동|낙원동|예지동|청진동|공평동|견지동)/,
};

const [mode, file, out, ...areas] = process.argv.slice(2);
if (!mode || !file) { console.error('사용법: build-toilets.mjs import <CSV> <출력.csv> [지역…] | json <CSV>'); process.exit(1); }
const buf = readFileSync(file);
let text = new TextDecoder('utf-8').decode(buf);
if (text.includes('�')) text = new TextDecoder('euc-kr').decode(buf);
const rows = parseCSV(text);
const cols = Object.keys(rows[0] || {});
const updated = rows.map((r) => r['데이터기준일자']).filter(Boolean).sort().at(-1) || '';

if (mode === 'import') {
  const want = (areas.length ? areas : ['seongsu']).map((a) => AREAS[a]).filter(Boolean);
  // 제외 목록 (data/toilets-exclude.txt): 화장실명이 같으면 뺌
  const exFile = new URL('../data/toilets-exclude.txt', import.meta.url);
  const exclude = new Set(existsSync(exFile) ? readFileSync(exFile, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : []);
  const inArea = rows.filter((r) => want.some((re) => re.test(r['소재지지번주소'] || '') || re.test(r['소재지도로명주소'] || '')));
  const picked = inArea.filter((r) => !exclude.has(String(r['화장실명'] || '').trim()));
  const skipped = inArea.filter((r) => exclude.has(String(r['화장실명'] || '').trim())).map((r) => r['화장실명']);
  if (skipped.length) console.log(`제외 목록으로 뺀 ${skipped.length}곳: ${skipped.join(', ')}`);
  const H = ['name', 'type', 'road_address', 'lot_address', 'hours', 'accessible', 'baby', 'bell', 'lat', 'lng', 'note'];
  const esc = (v) => (/[",\n]/.test(v ?? '') ? `"${String(v).replace(/"/g, '""')}"` : (v ?? ''));
  const lines = picked.map((r) => { const t = fromPublicRow(r, cols); return H.map((h) => esc(h === 'note' ? '' : t[h])).join(','); });
  writeFileSync(out, '﻿' + [H.join(','), ...lines].join('\n'));
  console.log(`전체 ${rows.length}행 → 가져오기 ${picked.length}행 (기준일 ${updated}) → ${out}`);
} else {
  const json = toToiletJson(rows.map((r) => fromPublicRow(r, cols)), { updated });
  mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../public/data/toilets.json', import.meta.url), JSON.stringify(json));
  console.log(`지도용 ${json.count}곳 (마커 ${json.toilets.length}개)`);
}
