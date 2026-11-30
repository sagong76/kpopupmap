// 찜하기: 로그인 없이 이 브라우저(localStorage)에 저장. 배열 순서 = 내 코스 순서.
const KEY = 'kpm:fav:v1';

export function getFavs(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}
export function setFavs(ids: string[]) {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set(ids)])); } catch {}
  dispatchEvent(new CustomEvent('kpm:fav'));
}
export const isFav = (id: string) => getFavs().includes(id);
export function toggleFav(id: string) {
  const f = getFavs(); const i = f.indexOf(id);
  if (i >= 0) f.splice(i, 1); else f.push(id);
  setFavs(f);
  return i < 0;
}

type Txt = { fav: string; faved: string; favAdded: string; favRemoved: string; viewCourse: string; courseUrl: string };
const txt = (): Txt => JSON.parse(document.getElementById('kpm-fav-i18n')?.textContent || '{}');

/** 화면의 모든 [data-fav] 버튼과 [data-fav-count] 숫자를 현재 상태로 */
export function syncFavs(root: ParentNode = document) {
  const f = new Set(getFavs()); const t = txt();
  root.querySelectorAll<HTMLElement>('[data-fav]').forEach((b) => {
    const on = f.has(b.dataset.fav!);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? t.faved : t.fav);
    const lab = b.querySelector('[data-fav-label]');
    if (lab) lab.textContent = on ? t.faved : t.fav;
    const ic = b.querySelector('[data-fav-ic]');
    if (ic) ic.textContent = on ? '♥' : '♡';
  });
  document.querySelectorAll<HTMLElement>('[data-fav-count]').forEach((el) => {
    el.textContent = f.size ? String(f.size) : '';
    el.hidden = !f.size;
  });
}

let toastTimer: any;
function toast(added: boolean) {
  const t = txt();
  let el = document.getElementById('kpm-toast');
  if (!el) { el = document.createElement('div'); el.id = 'kpm-toast'; el.className = 'toast'; document.body.appendChild(el); }
  el.innerHTML = `<span>${added ? '♥ ' + t.favAdded : t.favRemoved}</span>${added ? `<a href="${t.courseUrl}">${t.viewCourse} →</a>` : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el!.classList.remove('show'), 2600);
}

let bound = false;
export function bindFavs() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toast(toggleFav(b.dataset.fav!));
  }, true);
  addEventListener('kpm:fav', () => syncFavs());
  addEventListener('storage', (e) => { if (e.key === KEY) syncFavs(); });
  syncFavs();
}
