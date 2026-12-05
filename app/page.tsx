import { HeroCarousel } from '@/components/landing/HeroCarousel';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MismatchDemo } from '@/components/landing/MismatchDemo';
import { RecipeShelf } from '@/components/landing/RecipeShelf';
import { FinalCta, ProblemSection, SolutionSection, WhySwiggy } from '@/components/landing/Story';

export default function LandingPage() {
  return (
    <>
      <HeroCarousel />
      <ProblemSection />
      <SolutionSection />
      <HowItWorks />
      <RecipeShelf />
      <MismatchDemo />
      <WhySwiggy />
      <FinalCta />
    </>
  );
}
