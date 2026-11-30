// 지도 마커용 짧은 이름: "가치서울 팝업" → "가치서울", "신라면 분식 더 팩토리" → "신라면"
// (Apps Script 의 shortName_ 과 같은 규칙)
const STOP = /^(팝업스토어|팝업|스토어|성수|성수점|성수동|성수역|in|인|오픈|open|pop-?up|popups?|store|ポップアップストア|ポップアップ|聖水|ソンス|聖水店|the|seongsu|seoul)$/i;
const JOIN = /^(x|×|&|and|with|feat\.?)$/i;

export function shortName(name, lang = 'ko') {
  let s = String(name || '').trim();
  if (!s) return '';
  s = s.replace(/\[[^\]]*\]|\([^)]*\)|（[^）]*）|【[^】]*】/g, ' '); // [예시] (설명) 제거
  s = s.split(/\s+[-–—|:]\s+|\s*[:|：]\s*/)[0]; // "이름 - 부제" → "이름"
  s = s.replace(/(팝업스토어|팝업|ポップアップストア|ポップアップ)$/i, ' '); // 붙여 쓴 "OO팝업"
  let t = s.split(/\s+/).filter((w) => w && !STOP.test(w));
  while (t.length > 1 && /^(19|20)\d{2}$/.test(t[0])) t.shift(); // 맨 앞 연도(2026 등) 제거
  if (!t.length) return String(name).trim().slice(0, 10);
  let out = t[0];
  if (lang === 'en' || /^[A-Za-z]/.test(out) && lang !== 'ko' && lang !== 'ja') {
    if (t[1] && !JOIN.test(t[1]) && out.length <= 6 && (out + ' ' + t[1]).length <= 14) out += ' ' + t[1];
  } else if (out.length <= 2 && t[1] && !JOIN.test(t[1]) && (out + ' ' + t[1]).length <= 8) {
    out += ' ' + t[1];
  }
  return out;
}
