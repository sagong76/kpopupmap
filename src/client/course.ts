// 나만의 코스 페이지
import { getFavs, setFavs } from './favs';

type P = { id: string; n: string; sn: string; a: string; b: string; x: number; y: number; c: string; im: string; st: string };
const C = JSON.parse(document.getElementById('cboot')!.textContent!);
const t = C.t; const lang = C.lang;
const byId = new Map<string, P>(C.popups.map((p: P) => [p.id, p]));
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
const TODAY = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

const qs = new URLSearchParams(location.search);
const sharedIds = qs.get('c')?.split(',').filter((id) => byId.has(id));
const shared = !!sharedIds?.length;
let ids: string[] = shared ? sharedIds! : getFavs().filter((id) => byId.has(id));
let day = /^\d{4}-\d{2}-\d{2}$/.test(qs.get('d') || '') ? qs.get('d')! : TODAY;
const save = () => { if (!shared) setFavs(ids); };

// 거리 계산 (km, 직선 × 1.25 ≈ 실제 걷는 길)
const R = 6371;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dLat = ((b.y - a.y) * Math.PI) / 180, dLng = ((b.x - a.x) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.y * Math.PI) / 180) * Math.cos((b.y * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s)) * 1.25;
};
const isOpen = (p: P) => p.a <= day && p.b >= day;
const openList = () => ids.map((id) => byId.get(id)!).filter(isOpen);
const closedList = () => ids.map((id) => byId.get(id)!).filter((p) => !isOpen(p));

function optimize() {
  // 성수역 3번 출구에서 가장 가까운 곳부터 차례로 (nearest neighbor)
  const rest = openList(); const out: P[] = []; let cur: { x: number; y: number } = C.start;
  while (rest.length) {
    let bi = 0, bd = Infinity;
    rest.forEach((p, i) => { const d = dist(cur, p); if (d < bd) { bd = d; bi = i; } });
    cur = rest.splice(bi, 1)[0]; out.push(cur as P);
  }
  ids = [...out.map((p) => p.id), ...closedList().map((p) => p.id)];
  save(); render(); fit();
}

const md = (s: string) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;
function item(p: P, i: number | null) {
  const c = C.cats[p.c];
  const th = p.im ? `<img src="${esc(p.im)}" alt="" loading="lazy" width="56" height="56">` : `<span style="background:${c.col}22">${c.ic}</span>`;
  return `<li data-id="${p.id}">
    ${i !== null ? `<b class="cnum" style="background:${c.col}">${i + 1}</b>` : ''}
    <a class="cth" href="/${lang}/popup/${p.id}/">${th}</a>
    <div class="cinfo"><a href="/${lang}/popup/${p.id}/"><b>${esc(p.n)}</b></a>
      <small>${md(p.a)} – ${md(p.b)} · ${esc(c.n)}${p.st ? ' · ' + esc(p.st) : ''}</small>
      ${i === null ? `<small class="warn">${esc(t.notOpen)}</small>` : ''}</div>
    <div class="cbtns">
      ${i !== null ? `<button data-mv="-1" aria-label="${esc(t.up)}">↑</button><button data-mv="1" aria-label="${esc(t.down)}">↓</button>` : ''}
      <button data-rm aria-label="${esc(t.remove)}">✕</button>
    </div></li>`;
}

function render() {
  const open = openList(), closed = closedList();
  $('#empty').hidden = ids.length > 0;
  $('#list').innerHTML = open.map((p, i) => item(p, i)).join('');
  $('#closed').innerHTML = closed.map((p) => item(p, null)).join('');
  $('#closedWrap').hidden = !closed.length;
  // 도보 거리·시간
  let km = 0, prev: { x: number; y: number } = C.start;
  open.forEach((p) => { km += dist(prev, p); prev = p; });
  const min = Math.round((km / 4.2) * 60);
  $('#walk').textContent = open.length ? t.walk.replace('{n}', open.length).replace('{m}', min).replace('{k}', km.toFixed(1)) : '';
  // 구글맵 전체 길찾기 (도보, 경유지 최대 9곳)
  const stops = open.slice(0, 10);
  const g = $<HTMLAnchorElement>('#gmap');
  if (stops.length) {
    const ll = (p: { x: number; y: number }) => `${p.y},${p.x}`;
    const u = new URL('https://www.google.com/maps/dir/');
    u.searchParams.set('api', '1');
    u.searchParams.set('origin', ll(C.start));
    u.searchParams.set('destination', ll(stops[stops.length - 1]));
    if (stops.length > 1) u.searchParams.set('waypoints', stops.slice(0, -1).map(ll).join('|'));
    u.searchParams.set('travelmode', 'walking');
    g.href = u.toString(); g.hidden = false;
  } else g.hidden = true;
  $<HTMLButtonElement>('#opt').disabled = open.length < 2;
  $<HTMLButtonElement>('#share').disabled = !ids.length;
  drawMap();
}

function onListClick(e: Event) {
  const el = e.target as HTMLElement;
  const li = el.closest<HTMLElement>('li[data-id]'); if (!li) return;
  const id = li.dataset.id!;
  if (el.closest('[data-rm]')) { ids = ids.filter((x) => x !== id); save(); render(); fit(); }
  const mv = el.closest<HTMLElement>('[data-mv]');
  if (mv) {
    const open = openList().map((p) => p.id);
    const i = open.indexOf(id), j = i + Number(mv.dataset.mv);
    if (j < 0 || j >= open.length) return;
    [open[i], open[j]] = [open[j], open[i]];
    ids = [...open, ...closedList().map((p) => p.id)];
    save(); render();
  }
}
$('#list').addEventListener('click', onListClick);
$('#closed').addEventListener('click', onListClick);
$('#opt').addEventListener('click', optimize);

const dayInput = $<HTMLInputElement>('#day');
dayInput.value = day;
dayInput.addEventListener('change', () => { if (dayInput.value) { day = dayInput.value; render(); fit(); } });

$('#share').addEventListener('click', async () => {
  const u = `${location.origin}/${lang}/course/?c=${ids.join(',')}&d=${day}`;
  if (navigator.share) { try { await navigator.share({ title: document.title, url: u }); return; } catch {} }
  try { await navigator.clipboard.writeText(u); } catch {}
  $('#share').textContent = '✓ ' + t.linkCopied;
});

if (shared) {
  $('#sharedBar').hidden = false;
  $('#sharedTxt').textContent = '💌 ' + t.courseShared;
  $('#addAll').addEventListener('click', () => {
    setFavs([...getFavs(), ...ids]);
    $('#addAll').textContent = '✓ ' + t.addedAll;
  });
} else {
  addEventListener('kpm:fav', () => { ids = getFavs().filter((id) => byId.has(id)); render(); });
}

// ── 지도 ──
let map: any = null, ml: any = null;
const mk: any[] = [];
function coords() { return [C.start, ...openList()].map((p) => [p.x, p.y]); }
function drawMap() {
  if (!map) return;
  mk.forEach((m) => m.remove()); mk.length = 0;
  const s = document.createElement('div'); s.className = 'cmk start'; s.textContent = 'S'; s.title = C.start.n;
  mk.push(new ml.Marker({ element: s }).setLngLat([C.start.x, C.start.y]).addTo(map));
  openList().forEach((p, i) => {
    const el = document.createElement('a'); el.className = 'cmk'; el.href = `/${lang}/popup/${p.id}/`;
    el.style.background = C.cats[p.c].col; el.textContent = String(i + 1); el.title = p.n;
    const lab = document.createElement('span'); lab.className = 'cmkl'; lab.textContent = p.sn || p.n; el.appendChild(lab);
    mk.push(new ml.Marker({ element: el }).setLngLat([p.x, p.y]).addTo(map));
  });
  const data = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords() } };
  const src = map.getSource && map.isStyleLoaded() && map.getSource('route');
  if (src) src.setData(data);
}
function fit() {
  if (!map) return;
  const cs = coords(); if (cs.length < 2) { map.easeTo({ center: cs[0], zoom: 15.5 }); return; }
  const b = new ml.LngLatBounds(); cs.forEach((c: any) => b.extend(c));
  map.fitBounds(b, { padding: 50, maxZoom: 16.5, duration: 400 });
}
async function initMap() {
  const [{ default: maplibregl }] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]);
  ml = maplibregl;
  map = new maplibregl.Map({ container: 'cmap', style: C.style, center: [C.start.x, C.start.y], zoom: 15, attributionControl: { compact: true }, dragRotate: false });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.on('load', () => {
    for (const l of map.getStyle().layers) {
      if (l.type === 'symbol' && l.layout?.['text-field']) map.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', `name:${lang}`], ['get', 'name:en'], ['get', 'name']]);
    }
    map.addSource('route', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords() } } });
    map.addLayer({ id: 'route', type: 'line', source: 'route', paint: { 'line-color': '#ff4f7b', 'line-width': 4, 'line-dasharray': [1.5, 1.2], 'line-opacity': 0.85 } });
    map.resize(); fit();
  });
  drawMap(); fit();
}
render();
('requestIdleCallback' in window ? (window as any).requestIdleCallback : setTimeout)(() => initMap(), { timeout: 300 });
