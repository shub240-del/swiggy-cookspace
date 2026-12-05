import { instamartStatus } from '@/lib/integrations/instamart';
import { readGeminiConfig, GEMINI_TIMEOUT_MS } from '@/lib/integrations/gemini';
import { EvaluatorScreen } from '@/components/evaluator/EvaluatorScreen';

export const metadata = { title: 'Evaluator View' };
// Static: integration status is read at build time. Vercel rebuilds when env vars change.

export default function EvaluatorPage() {
  const gemini = readGeminiConfig();
  const instamart = instamartStatus();

  // Only presence is passed to the client — never the key itself.
  return (
    <EvaluatorScreen
      integration={{
        geminiConfigured: Boolean(gemini),
        geminiModel: gemini?.model ?? null,
        geminiTimeoutMs: GEMINI_TIMEOUT_MS,
        instamart,
      }}
    />
  );
}
