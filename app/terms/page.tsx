import { LegalPage } from '@/components/legal/LegalPage';

export const metadata = {
  title: 'Terms of use',
  description: 'Terms for using the Cookspace competition prototype.',
};

export default function TermsPage() {
  return (
    <LegalPage kicker="Terms" title="Terms of use" updated="6 December 2026">
      <section>
        <h2>What this site is</h2>
        <p className="mt-2">
          Cookspace is an independent student concept built for the Swiggy Food for Thought 2.0 challenge. It is not
          affiliated with, endorsed by or operated by Swiggy. It shows how a kitchen-booking feature could work. It is
          not a live marketplace.
        </p>
      </section>

      <section>
        <h2>Demo data</h2>
        <ul>
          <li>Campuses, kitchens, operators, addresses and slots are fictional. No agreement exists with any venue.</li>
          <li>
            Staple grocery prices are taken from the Department of Consumer Affairs all-India average retail prices on
            the date shown. Other grocery prices and all kitchen rates are estimates for illustration.
          </li>
          <li>Bookings and payments are simulated. No money changes hands and no kitchen is reserved.</li>
          <li>Earnings shown to kitchen owners are estimates from stated assumptions, not offers or forecasts.</li>
        </ul>
      </section>

      <section>
        <h2>Cooking safely</h2>
        <p className="mt-2">
          Recipes and timings are guidance. If you cook any of them for real, follow the kitchen&apos;s gas and fire
          safety rules, check ingredients for allergies, and cook meat through.
        </p>
      </section>

      <section>
        <h2>Using the prototype</h2>
        <ul>
          <li>Don&apos;t try to break, overload or misuse the site or its assistant.</li>
          <li>Don&apos;t enter other people&apos;s personal details beyond a first name for a group member.</li>
          <li>The site is provided as-is, without warranties, for evaluation.</li>
        </ul>
      </section>

      <section>
        <h2>Content</h2>
        <p className="mt-2">
          Illustrations and text are original to Cookspace unless stated. Swiggy and Instamart are trademarks of their
          owner and are named only to describe the concept.
        </p>
      </section>
    </LegalPage>
  );
}
