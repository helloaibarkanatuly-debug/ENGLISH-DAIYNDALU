export type Cue = { start: number; end: number; text: string };

const TIME_RE =
  /(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/;

function toSeconds(h: string | undefined, m: string, s: string, ms: string): number {
  return (h ? Number(h) * 3600 : 0) + Number(m) * 60 + Number(s) + Number(ms.padEnd(3, "0")) / 1000;
}

function cleanText(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/\{[^}]+\}/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Parses SRT or WebVTT. Returns [] if the text has no timecodes. */
export function parseTimedSubtitles(raw: string): Cue[] {
  const blocks = raw.replace(/\r/g, "").split(/\n{2,}/);
  const cues: Cue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    const idx = lines.findIndex((l) => TIME_RE.test(l));
    if (idx === -1) continue;
    const m = lines[idx].match(TIME_RE);
    if (!m) continue;
    const text = cleanText(lines.slice(idx + 1).join(" "));
    if (!text) continue;
    cues.push({
      start: toSeconds(m[1], m[2], m[3], m[4]),
      end: toSeconds(m[5], m[6], m[7], m[8]),
      text,
    });
  }
  return cues.sort((a, b) => a.start - b.start);
}

/** Splits plain text into sentences. */
export function splitSentences(raw: string): string[] {
  const text = cleanText(raw.replace(/\n+/g, " "));
  if (!text) return [];
  const parts = text.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) ?? [text];
  return parts.map((p) => p.trim()).filter((p) => /[\p{L}\p{N}]/u.test(p));
}

export function parseYouTubeId(url: string): string | null {
  const value = url.trim();
  if (/^[\w-]{11}$/.test(value)) return value;
  try {
    const u = new URL(value);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      return /^[\w-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "music.youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
      if (m) return m[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function formatTimestamp(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}
