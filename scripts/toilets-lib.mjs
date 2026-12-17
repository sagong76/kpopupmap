// 화장실 공통 변환: (시트 toilets 탭 또는 공공데이터 CSV에서 뽑은) 행 → 지도용 JSON
// 행 형식: { name, type, road_address, lot_address, hours, accessible, baby, bell, lat, lng }
export const TOILET_REGIONS = [
  { key: 'seongsu', lat: 37.5445, lng: 127.0500, r: 1.8 },
  { key: 'hongdae', lat: 37.5563, lng: 126.9236, r: 1.5 },
  { key: 'jongno', lat: 37.5720, lng: 126.9910, r: 1.5 },
];

const dist = (a, b, c, d) => {
  const R = 6371, dLat = ((c - a) * Math.PI) / 180, dLng = ((d - b) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};
const yes = (v) => /^(y|yes|o|true|1|있음|설치|유)$/i.test(String(v ?? '').trim());
const typeOf = (v) => (/개방|open/i.test(v || '') ? 'open' : /공중|공공|public/i.test(v || '') ? 'public' : 'other');

/** 같은 좌표(약 10m 이내)의 화장실은 하나로 합침 (예: 서울숲 안 화장실들이 같은 주소) */
export function toToiletJson(rows, meta = {}) {
  const list = [];
  for (const r of rows) {
    const y = parseFloat(r.lat), x = parseFloat(r.lng);
    if (!isFinite(y) || !isFinite(x) || !String(r.name || '').trim()) continue;
    const region = TOILET_REGIONS.find((g) => dist(g.lat, g.lng, y, x) <= g.r);
    if (!region) continue;
    list.push({
      n: String(r.name).trim(), t: typeOf(r.type), r: region.key, y: +y.toFixed(6), x: +x.toFixed(6),
      a: String(r.road_address || r.lot_address || '').trim(), h: String(r.hours || '').trim(),
      d: yes(r.accessible) ? 1 : 0, b: yes(r.baby) ? 1 : 0, e: yes(r.bell) ? 1 : 0,
    });
  }
  const groups = new Map();
  for (const t of list) {
    const k = `${t.y.toFixed(4)},${t.x.toFixed(4)}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  const toilets = [...groups.values()].map((g) => {
    if (g.length === 1) return g[0];
    const first = g[0];
    return {
      ...first,
      n: first.n, // 「외 N곳」은 화면에서 언어별로 붙임
      m: g.map((t) => t.n), // 같은 위치의 화장실 이름 목록
      h: [...new Set(g.map((t) => t.h).filter(Boolean))].slice(0, 2).join(' / '),
      d: g.some((t) => t.d) ? 1 : 0, b: g.some((t) => t.b) ? 1 : 0, e: g.some((t) => t.e) ? 1 : 0,
    };
  });
  return { updated: meta.updated || '', source: meta.source || '공공데이터포털 공중화장실정보', count: list.length, toilets };
}

/** 공공데이터 CSV 행(한글 열 이름) → 위 행 형식 */
export function fromPublicRow(r, cols) {
  const dis = cols.filter((c) => c.includes('장애인')).reduce((s, c) => s + (parseInt(r[c], 10) || 0), 0);
  const col = (...keys) => cols.find((c) => keys.some((k) => c.replace(/\s/g, '').includes(k)));
  return {
    name: r[col('화장실명')], type: r[col('구분명')],
    road_address: r[col('소재지도로명주소')], lot_address: r[col('소재지지번주소')],
    hours: (r[col('개방시간상세')] || '').trim() || (r[col('개방시간')] || '').trim(),
    accessible: dis > 0 ? 'Y' : 'N', baby: r[col('기저귀교환대유무')], bell: r[col('비상벨설치여부')],
    lat: r[col('WGS84위도', '위도')] || '', lng: r[col('WGS84경도', '경도')] || '',
  };
}
