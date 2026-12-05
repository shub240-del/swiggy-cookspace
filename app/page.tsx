import { MessBoardHero } from '@/components/landing/MessBoardHero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MismatchDemo } from '@/components/landing/MismatchDemo';
import { CostCompare } from '@/components/landing/CostCompare';
import { OwnersTeaser, ForSwiggy, Closing } from '@/components/landing/Sections';
import { Faq, FAQ } from '@/components/landing/Faq';

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

export default function LandingPage() {
  return (
    <>
      <MessBoardHero />
      <MismatchDemo />
      <HowItWorks />
      <CostCompare />
      <OwnersTeaser />
      <ForSwiggy />
      <Faq />
      <Closing />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </>
  );
}
