import { notFound } from 'next/navigation';
import { getKitchen, KITCHENS } from '@/data/kitchens';
import { KitchenDetail } from '@/components/kitchens/KitchenDetail';

export function generateStaticParams() {
  return KITCHENS.map((k) => ({ id: k.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kitchen = getKitchen(id);
  return { title: kitchen ? `${kitchen.name}` : 'Kitchen', description: kitchen?.blurb };
}

export default async function KitchenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kitchen = getKitchen(id);
  if (!kitchen) notFound();
  return <KitchenDetail kitchenId={id} />;
}
