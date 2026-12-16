// 공중화장실 데이터 → 지도용 JSON
// 입력: 공공데이터포털 「전국공중화장실표준데이터」 CSV (CP949/UTF-8 모두 가능)
// 실행: node scripts/build-toilets.mjs <다운로드한 CSV 경로>
// 출력: public/data/toilets.json (지역 중심 반경 1.5km 안의 화장실만, 작게)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parseCSV } from './csv.mjs';

const REGIONS = [ // src/config.ts 의 REGIONS 와 같은 중심 (성수는 서울숲·뚝섬까지 포함하도록 약간 넓게)
  { key: 'seongsu', lat: 37.5445, lng: 127.0500, r: 1.8 },
  { key: 'hongdae', lat: 37.5563, lng: 126.9236, r: 1.5 },
  { key: 'jongno', lat: 37.5720, lng: 126.9910, r: 1.5 },
];

const file = process.argv[2];
if (!file) { console.error('사용법: node scripts/build-toilets.mjs <CSV 경로>'); process.exit(1); }
const buf = readFileSync(file);
// UTF-8 로 읽어 깨지면 CP949(EUC-KR)로 다시 읽기
let text = new TextDecoder('utf-8').decode(buf);
if (text.includes('�')) text = new TextDecoder('euc-kr').decode(buf);
const rows = parseCSV(text);
if (!rows.length) throw new Error('CSV 에 행이 없습니다');

// 열 이름이 조금 달라도 찾도록 키워드로 매칭
const cols = Object.keys(rows[0]);
const col = (...keys) => cols.find((c) => keys.some((k) => c.replace(/\s/g, '').includes(k)));
const C = {
  name: col('화장실명'), type: col('구분명', '구분'), road: col('소재지도로명주소', '도로명주소'), lot: col('소재지지번주소', '지번주소'),
  lat: col('WGS84위도', '위도'), lng: col('WGS84경도', '경도'), hours: col('개방시간상세') ? null : col('개방시간'),
  hours1: col('개방시간'), hours2: col('개방시간상세'), bell: col('비상벨설치여부'), baby: col('기저귀교환대유무'),
  dis: cols.filter((c) => c.includes('장애인')), cctv: col('입구CCTV', 'CCTV설치'), date: col('데이터기준일자'),
};
if (!C.name || !C.lat || !C.lng) throw new Error(`필수 열을 찾지 못했습니다. 열 목록: ${cols.join(', ')}`);

const dist = (a, b, c, d) => {
  const R = 6371, dLat = ((c - a) * Math.PI) / 180, dLng = ((d - b) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};
const yes = (v) => /^(y|yes|o|있음|설치|유)$/i.test(String(v || '').trim());
const typeOf = (v) => (/개방/.test(v || '') ? 'open' : /공중|공공/.test(v || '') ? 'public' : 'other');

const out = [];
for (const r of rows) {
  const y = parseFloat(r[C.lat]), x = parseFloat(r[C.lng]);
  if (!isFinite(y) || !isFinite(x)) continue;
  const region = REGIONS.find((g) => dist(g.lat, g.lng, y, x) <= g.r);
  if (!region) continue;
  const disCount = C.dis.reduce((s, c) => s + (parseInt(r[c], 10) || 0), 0);
  // 「개방시간」은 '정시/24시간/상시' 같은 구분, 「개방시간상세」에 실제 시간 → 상세가 있으면 상세 우선
  const hours = ((r[C.hours2] || '').trim() || (r[C.hours1] || '').trim());
  out.push({
    n: (r[C.name] || '').trim(), t: typeOf(r[C.type]), r: region.key,
    y: +y.toFixed(6), x: +x.toFixed(6),
    a: (r[C.road] || r[C.lot] || '').trim(),
    h: hours,
    d: disCount > 0 ? 1 : 0, b: yes(r[C.baby]) ? 1 : 0, e: yes(r[C.bell]) ? 1 : 0,
  });
}
// 같은 위치·이름 중복 제거
const seen = new Set();
const list = out.filter((t) => { const k = `${t.n}|${t.y.toFixed(4)}|${t.x.toFixed(4)}`; if (seen.has(k)) return false; seen.add(k); return true; });
const updated = (rows.map((r) => r[C.date]).filter(Boolean).sort().at(-1)) || '';
mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/data/toilets.json', import.meta.url), JSON.stringify({ updated, source: '공공데이터포털 전국공중화장실표준데이터', toilets: list }));
const by = list.reduce((m, t) => ((m[t.r] = (m[t.r] || 0) + 1), m), {});
console.log(`전체 ${rows.length}행 → 지도용 ${list.length}곳`, by, `기준일 ${updated}`);
