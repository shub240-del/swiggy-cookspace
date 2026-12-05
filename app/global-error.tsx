'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#FFF8F0', color: '#1C1A17', padding: '96px 24px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <h1 style={{ fontSize: 30 }}>Cookspace couldn&apos;t load</h1>
          <p style={{ lineHeight: 1.6 }}>Your plan is saved in this browser. Reload to try again.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, padding: '12px 20px', borderRadius: 999, border: 0, background: '#FC8019', color: '#fff', fontWeight: 600 }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
