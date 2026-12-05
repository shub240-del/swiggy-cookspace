import { LegalPage } from '@/components/legal/LegalPage';

export const metadata = {
  title: 'Privacy and your data',
  description: 'What the Cookspace prototype stores, where, and your rights under India’s Digital Personal Data Protection Act, 2023.',
};

export default function PrivacyPage() {
  return (
    <LegalPage kicker="Privacy" title="Privacy and your data" updated="6 December 2026">
      <section>
        <h2>The short version</h2>
        <p className="mt-2">
          There are no accounts. Your plan, group names and simulated bookings are saved only in your own browser, using
          its local storage. Nobody at Cookspace can see them, and clearing your browser data deletes them.
        </p>
      </section>

      <section>
        <h2>What is stored, and where</h2>
        <ul>
          <li>
            <strong>In your browser:</strong> the current meal plan, the names you type for group members, ingredient
            choices, simulated bookings and your motion on/off preference.
          </li>
          <li>
            <strong>On the hosting provider:</strong> the site is hosted on Vercel, which keeps standard request logs
            (such as IP address, browser type and the page requested) to run and protect the service.
          </li>
          <li>
            <strong>Sent to an AI model, only if you use the planner assistant and it is switched on:</strong> the text
            you type into the assistant and the current recipe, headcount and budget are sent to Google&apos;s Gemini API
            to suggest a plan. If no key is configured, a built-in planner runs instead and nothing leaves the server.
          </li>
        </ul>
        <p className="mt-3">
          The kitchen-owner interest form does not submit anything to a server. It copies your details or opens an email
          you send yourself.
        </p>
      </section>

      <section>
        <h2>What we don&apos;t do</h2>
        <ul>
          <li>No payments are taken. Every payment screen is a simulation.</li>
          <li>No advertising or tracking cookies.</li>
          <li>No selling or sharing of personal data.</li>
        </ul>
      </section>

      <section>
        <h2>Your rights under the DPDP Act, 2023</h2>
        <p className="mt-2">
          If Cookspace becomes a live service, it will process personal data under India&apos;s Digital Personal Data
          Protection Act, 2023. Under that law you would have the right to:
        </p>
        <ul>
          <li>get a summary of the personal data held about you and how it is used;</li>
          <li>have inaccurate data corrected or completed, and data you no longer want held erased;</li>
          <li>withdraw consent as easily as you gave it;</li>
          <li>have a grievance answered, and escalate to the Data Protection Board of India if it is not;</li>
          <li>nominate someone to exercise these rights on your behalf.</li>
        </ul>
        <p className="mt-3">
          In this prototype, everything personal is already under your control: clear this site&apos;s data in your
          browser settings and it is gone.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p className="mt-2">
          Cookspace is designed for college students aged 18 and over. A live version would not knowingly collect data
          from anyone under 18 without verifiable parental consent, as the DPDP Act requires.
        </p>
      </section>
    </LegalPage>
  );
}
