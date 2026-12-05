import type { Metadata } from 'next';
import './globals.css';
import { PlanProvider } from '@/lib/planner/store';
import { demoBaseDay } from '@/lib/clock';
import { SiteHeader } from '@/components/chrome/SiteHeader';
import { SiteFooter } from '@/components/chrome/SiteFooter';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Cookspace — book the kitchen, plan the meal, split the cost',
  description:
    'A competition prototype for Swiggy Food for Thought 2.0: students find an equipped kitchen near campus, plan a real meal against a budget, and split the bill.',
  icons: { icon: [{ url: '/images/mark.svg', type: 'image/svg+xml' }] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const baseDayMs = demoBaseDay(Date.now());
  return (
    <html lang="en">
      <body>
        <PlanProvider baseDayMs={baseDayMs}>
          <a
            href="#main"
            className="sr-live focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </PlanProvider>
      </body>
    </html>
  );
}
