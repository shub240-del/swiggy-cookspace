import { notFound } from 'next/navigation';
import { getKitchen } from '@/data/kitchens';
import { KitchenDetail } from '@/components/kitchens/KitchenDetail';

export default async function KitchenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kitchen = getKitchen(id);
  if (!kitchen) notFound();
  return <KitchenDetail kitchenId={id} />;
}
