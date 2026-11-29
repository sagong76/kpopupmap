// 인스타 카드뉴스 이미지 (/ko/cards/2026-12-05-01.png …)
import type { APIRoute } from 'astro';
import { weekendCardPlan, renderCard } from '../../../lib/cards';
import { cardsEdition } from '../../../lib/weekend';

export function getStaticPaths() {
  const { sat } = cardsEdition();
  return weekendCardPlan(sat).plan.map((c) => ({ params: { file: c.name }, props: { name: c.name } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { sat } = cardsEdition();
  const card = weekendCardPlan(sat).plan.find((c) => c.name === props.name)!;
  const png = await renderCard(await card.make());
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
