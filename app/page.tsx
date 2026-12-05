import { CinematicHero } from '@/components/landing/CinematicHero';
import { RolesStrip } from '@/components/landing/RolesStrip';
import { ScrollStory } from '@/components/landing/ScrollStory';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MismatchDemo } from '@/components/landing/MismatchDemo';
import { CostCompare } from '@/components/landing/CostCompare';
import { RecipeShelf } from '@/components/landing/RecipeShelf';
import { IdleHours } from '@/components/landing/IdleHours';
import { Faq, FAQ } from '@/components/landing/Faq';
import { FinalCta, ProblemSection, WhySwiggy } from '@/components/landing/Story';

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

export default function LandingPage() {
  return (
    <>
      <CinematicHero />
      <RolesStrip />
      <ProblemSection />
      <ScrollStory />
      <HowItWorks />
      <MismatchDemo />
      <CostCompare />
      <IdleHours />
      <RecipeShelf />
      <WhySwiggy />
      <Faq />
      <FinalCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </>
  );
}
