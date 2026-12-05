export function LegalPage({
  kicker,
  title,
  updated,
  children,
}: {
  kicker: string;
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="label">{kicker}</p>
      <h1 className="mt-2 text-4xl font-semibold leading-tight">{title}</h1>
      <p className="mt-2 text-sm text-charcoal-500">Last updated {updated}</p>
      <div className="mt-4 rounded-2xl border border-saffron/30 bg-saffron-50 p-4 text-sm leading-relaxed text-charcoal-700">
        Cookspace is a competition prototype, not a live service. This page describes what the prototype actually does
        today and is written so it can grow into a real policy. It is not legal advice and has not been reviewed by a
        lawyer.
      </div>
      <div className="legal mt-10 grid gap-8 text-[15px] leading-relaxed text-charcoal-700 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-charcoal [&_li]:ml-5 [&_li]:list-disc [&_ul]:mt-2 [&_ul]:grid [&_ul]:gap-1.5">
        {children}
      </div>
    </article>
  );
}
