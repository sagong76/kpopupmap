// 빌드 직전에 구글 시트 데이터를 받아 data/popups.remote.json 으로 저장합니다.
//  - SHEET_API_URL : Apps Script 웹앱 URL (권장, 실시간 반영)
//  - SHEET_CSV_URL : 시트 "웹에 게시" CSV URL (대안, 최대 5분 지연)
// 둘 다 없으면 로컬 data/popups.csv 를 사용합니다 (개발용).
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { parseCSV } from './csv.mjs';
import { toToiletJson } from './toilets-lib.mjs';

const OUT = new URL('../data/popups.remote.json', import.meta.url);
const { SHEET_API_URL, SHEET_CSV_URL } = process.env;

async function main() {
  rmSync(OUT, { force: true });
  rmSync(new URL('../public/data/toilets.json', import.meta.url), { force: true });
  let rows;
  if (SHEET_API_URL) {
    const res = await fetch(SHEET_API_URL, { redirect: 'follow' });
    if (!res.ok) throw new Error(`SHEET_API_URL ${res.status}`);
    const body = await res.json();
    rows = Array.isArray(body) ? body : body.popups;
  } else if (SHEET_CSV_URL) {
    const res = await fetch(SHEET_CSV_URL, { redirect: 'follow' });
    if (!res.ok) throw new Error(`SHEET_CSV_URL ${res.status}`);
    rows = parseCSV(await res.text());
  } else {
    console.log('[fetch-sheet] 시트 URL 없음 → data/popups.csv 사용');
    return;
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    // 빈 데이터로 배포되는 사고 방지: 빌드를 실패시켜 기존 사이트를 유지
    throw new Error('시트에서 받은 팝업이 0개입니다. 배포를 중단합니다.');
  }
  writeFileSync(OUT, JSON.stringify(rows));
  console.log(`[fetch-sheet] ${rows.length}개 행 저장`);

  // 🚻 화장실 탭 (선택). 실패해도 빌드는 계속 — 그 경우 지도에 화장실 버튼이 숨겨짐
  if (SHEET_API_URL) {
    try {
      const u = new URL(SHEET_API_URL); u.searchParams.set('sheet', 'toilets');
      const res = await fetch(u, { redirect: 'follow' });
      const body = res.ok ? await res.json() : null;
      const trows = body && Array.isArray(body.toilets) ? body.toilets : [];
      if (trows.length) {
        const json = toToiletJson(trows, { source: '공공데이터포털 공중화장실정보 + K-Popup Map 확인' });
        mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true });
        writeFileSync(new URL('../public/data/toilets.json', import.meta.url), JSON.stringify(json));
        console.log(`[fetch-sheet] 화장실 ${json.count}곳 (마커 ${json.toilets.length}개)`);
      } else console.log('[fetch-sheet] 화장실 탭 없음 또는 비어 있음 — 화장실 표시 꺼짐');
    } catch (e) { console.warn('[fetch-sheet] 화장실 불러오기 실패:', e.message); }
  }
}

main().catch((e) => { console.error('[fetch-sheet] 실패:', e.message); process.exit(1); });
