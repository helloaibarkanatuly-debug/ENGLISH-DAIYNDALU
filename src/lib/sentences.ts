import type { Locale } from "@/i18n/routing";
import { SAMPLE_TEXTS } from "@/data/samples";

export type PoolSentence = { id: string; textId: string; en: string } & Record<Locale, string>;

export const SENTENCE_POOL: PoolSentence[] = SAMPLE_TEXTS.flatMap((text) =>
  text.sentences.map((s, i) => ({ id: `${text.id}-${i}`, textId: text.id, ...s })),
);

export function poolFor(textId: string): PoolSentence[] {
  return textId === "all" ? SENTENCE_POOL : SENTENCE_POOL.filter((s) => s.textId === textId);
}
