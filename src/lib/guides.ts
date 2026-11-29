import type { Lang } from '../config';

type Mod = { frontmatter: { title: string; desc: string; icon: string; order: number; faq?: boolean }; Content: any; rawContent: () => string };
const mods = import.meta.glob<Mod>('../guides/*/*.md', { eager: true });

export function getGuides(lang: Lang) {
  return Object.entries(mods)
    .map(([path, m]) => {
      const [, l, slug] = path.match(/guides\/(\w+)\/([\w-]+)\.md$/)!;
      return { lang: l, slug, ...m.frontmatter, Content: m.Content, raw: m.rawContent() };
    })
    .filter((g) => g.lang === lang)
    .sort((a, b) => a.order - b.order);
}

/** "### Q1. 질문" 다음 문단을 답으로 묶어 FAQ 구조화 데이터용으로 추출 */
export function faqItems(raw: string) {
  const out: { q: string; a: string }[] = [];
  const parts = raw.split(/^###\s+/m).slice(1);
  for (const p of parts) {
    const [head, ...rest] = p.split('\n');
    const q = head.replace(/^Q\d+\.\s*/, '').trim();
    const a = rest.join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`→]/g, '').replace(/\s+/g, ' ').trim();
    if (q && a) out.push({ q, a });
  }
  return out;
}
