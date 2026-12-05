import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import './globals.css';
import { PlanProvider } from '@/lib/planner/store';
import { MotionProvider } from '@/lib/motion';
import { SiteHeader } from '@/components/chrome/SiteHeader';
import { SiteFooter } from '@/components/chrome/SiteFooter';
import { SITE } from '@/lib/site';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

// Every page is prerendered and served from the CDN. "Today" for slot labels
// is worked out in the browser when the plan store hydrates (lib/planner/store).

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'Cookspace: book a mess kitchen after it closes',
    template: '%s',
  },
  description: SITE.description,
  applicationName: 'Cookspace',
  icons: { icon: [{ url: '/images/mark.svg', type: 'image/svg+xml' }] },
  openGraph: {
    type: 'website',
    siteName: 'Cookspace',
    title: 'Cookspace: book a mess kitchen after it closes',
    description: SITE.description,
    locale: 'en_IN',
  },
  twitter: { card: 'summary_large_image' },
  // Competition entry: kept out of search engines until Swiggy approves sharing.
  robots: SITE.indexable ? undefined : { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  themeColor: '#123A2C',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-motion="on">
      <body>
        <MotionProvider>
          <PlanProvider>
            <a
              href="#main"
              className="sr-live focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
            >
              Skip to content
            </a>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
          </PlanProvider>
        </MotionProvider>
        {SITE.analytics ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
