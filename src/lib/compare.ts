/* Word-by-word comparison of a target sentence with typed or recognized text. */

export type WordStatus = "correct" | "wrong" | "missing" | "extra";

export type WordResult = {
  /** Word as displayed (original target word, or typed word for "extra"). */
  word: string;
  status: WordStatus;
  /** For "wrong": what the user typed/said instead. */
  given?: string;
};

const NUMBERS: Record<string, string> = {
  "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five",
  "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten",
  "11": "eleven", "12": "twelve", "13": "thirteen", "14": "fourteen",
  "15": "fifteen", "16": "sixteen", "17": "seventeen", "18": "eighteen",
  "19": "nineteen", "20": "twenty", "30": "thirty", "40": "forty",
  "50": "fifty", "100": "hundred",
};

const SPELLING: Record<string, string> = {
  ok: "okay",
  colour: "color",
  favourite: "favorite",
  centre: "center",
  theatre: "theater",
  grey: "gray",
};

export function tokenize(text: string): string[] {
  return text
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[–—]/g, " ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
}

export function normalizeWord(word: string): string {
  const w = word
    .toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .replace(/[.,!?;:"()]/g, "");
  return NUMBERS[w] ?? SPELLING[w] ?? w;
}

export function compareWords(target: string, given: string): WordResult[] {
  const t = tokenize(target);
  const g = tokenize(given);
  const tn = t.map(normalizeWord);
  const gn = g.map(normalizeWord);
  const n = t.length;
  const m = g.length;

  // LCS table
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = tn[i] === gn[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out: WordResult[] = [];
  let i = 0;
  let j = 0;
  let pendingT: number[] = [];
  let pendingG: number[] = [];

  const flush = () => {
    const pairs = Math.min(pendingT.length, pendingG.length);
    for (let k = 0; k < pairs; k++) {
      out.push({ word: t[pendingT[k]], status: "wrong", given: g[pendingG[k]] });
    }
    for (let k = pairs; k < pendingT.length; k++) {
      out.push({ word: t[pendingT[k]], status: "missing" });
    }
    for (let k = pairs; k < pendingG.length; k++) {
      out.push({ word: g[pendingG[k]], status: "extra" });
    }
    pendingT = [];
    pendingG = [];
  };

  while (i < n && j < m) {
    if (tn[i] === gn[j]) {
      flush();
      out.push({ word: t[i], status: "correct" });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      pendingT.push(i++);
    } else {
      pendingG.push(j++);
    }
  }
  while (i < n) pendingT.push(i++);
  while (j < m) pendingG.push(j++);
  flush();
  return out;
}

/** Percentage of target words reproduced correctly (extra words lower the score a bit). */
export function scoreOf(results: WordResult[]): number {
  const targetCount = results.filter((r) => r.status !== "extra").length;
  if (targetCount === 0) return 0;
  const correct = results.filter((r) => r.status === "correct").length;
  const extra = results.filter((r) => r.status === "extra").length;
  return Math.max(0, Math.round(((correct - extra * 0.5) / targetCount) * 100));
}
