import { BookingConfirmation } from '@/components/checkout/BookingConfirmation';

export const metadata = { title: 'Your booking — Cookspace' };

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingConfirmation bookingId={id} />;
}
