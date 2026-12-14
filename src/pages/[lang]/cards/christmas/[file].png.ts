// 크리스마스 카드뉴스 이미지 (/ko/cards/christmas/01.png, /ja/cards/christmas/01.png …)
import type { APIRoute } from 'astro';
import { xmasCardPlan, renderXmasCard } from '../../../../lib/xmas-cards';

export function getStaticPaths() {
  return (['ko', 'ja'] as const).flatMap((lang) => xmasCardPlan(lang).plan.map((c) => ({ params: { lang, file: c.name } })));
}

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as 'ko' | 'ja';
  const card = xmasCardPlan(lang).plan.find((c) => c.name === params.file)!;
  const png = await renderXmasCard(lang, await card.make());
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
