// Client-side validation mirrors the backend (backend remains the source of truth).
export const MIN_CHARS_WARNING = 10;
export const MAX_CHARS = 16_000;

// Rough token estimate for the token-awareness indicator (~4 chars/token). The
// real MiniLM tokenizer truncates at this many subword tokens server-side.
export const MODEL_MAX_TOKENS = 256;
export const CHARS_PER_TOKEN = 4;

export function estimateTokens(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return Math.ceil(t.length / CHARS_PER_TOKEN);
}
