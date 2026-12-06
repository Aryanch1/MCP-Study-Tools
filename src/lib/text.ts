/**
 * Shared, deterministic text parsing helpers for study notes.
 * No randomness and no network calls: the same input always
 * produces the same output, which makes the tools easy to test.
 */

export interface TermDefinition {
  term: string;
  definition: string;
  /** The original line the pair was extracted from. */
  source: string;
}

export interface QuestionAnswer {
  question: string;
  answer: string;
  source: string;
}

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "if", "then", "else", "of", "at",
  "by", "for", "with", "about", "into", "through", "after", "over", "between",
  "out", "against", "during", "without", "before", "under", "around", "among",
  "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "will", "would", "shall", "should", "can", "could",
  "may", "might", "must", "it", "its", "this", "that", "these", "those",
  "i", "you", "he", "she", "we", "they", "them", "his", "her", "their",
  "our", "your", "my", "me", "him", "us", "as", "to", "in", "on", "so",
  "such", "than", "too", "very", "just", "also", "which", "who", "whom",
  "what", "when", "where", "why", "how", "all", "any", "both", "each",
  "few", "more", "most", "other", "some", "no", "nor", "not", "only",
  "own", "same", "from",
]);

/** Strip common markdown decoration from a fragment of text. */
export function cleanText(raw: string): string {
  return raw
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Lowercase word tokens with stopwords removed. */
export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) ?? []).filter(
    (w) => w.length > 2 && !STOPWORDS.has(w),
  );
}

/** Split a block of prose into sentences, keeping the punctuation. */
export function splitSentences(text: string): string[] {
  const flat = text
    .split(/\r?\n/)
    .filter((line) => !/^\s*#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^[-*+]\s+/, ""))
    .join(" ");
  const matches = flat.match(/[^.!?]+[.!?]+["')\]]*|\S[^.!?]*$/g) ?? [];
  return matches
    .map((s) => cleanText(s))
    .filter((s) => s.length >= 20 && /[a-zA-Z]/.test(s));
}

function stripListMarker(line: string): string {
  return line.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").trim();
}

/**
 * Extract "Term: definition" style pairs. Recognised shapes:
 *   Term: definition
 *   **Term**: definition
 *   Term — definition
 *   - Term: definition        (bulleted form of any of the above)
 */
export function extractTerms(notes: string): TermDefinition[] {
  const results: TermDefinition[] = [];
  const seen = new Set<string>();

  const push = (term: string, definition: string, source: string) => {
    const t = cleanText(term);
    const d = cleanText(definition);
    const key = t.toLowerCase();
    if (t.length < 2 || t.length > 60 || d.length < 8 || seen.has(key)) return;
    if (/^(q|question|a|answer|note|example)$/i.test(t)) return;
    seen.add(key);
    results.push({ term: t, definition: d, source: source.trim() });
  };

  for (const rawLine of notes.split(/\r?\n/)) {
    if (/^\s*#{1,6}\s+/.test(rawLine)) continue; // headings handled below
    const line = stripListMarker(rawLine);
    if (!line) continue;

    const colon = line.match(/^(.{2,60}?)\s*:\s+(.{8,})$/);
    if (colon) {
      push(colon[1], colon[2], rawLine);
      continue;
    }
    const dash = line.match(/^(.{2,60}?)\s+(?:—|--)\s+(.{8,})$/);
    if (dash) push(dash[1], dash[2], rawLine);
  }

  // Heading sections: "## Photosynthesis" followed by prose becomes a pair
  // whose definition is the first prose sentence under the heading. The
  // first heading in the document is treated as the title and skipped, and
  // term/Q-A lines inside a section do not count as prose.
  const lines = notes.split(/\r?\n/);
  let titleSkipped = false;
  for (let i = 0; i < lines.length; i++) {
    const heading = lines[i].match(/^#{1,6}\s+(.+)$/);
    if (!heading) continue;
    if (!titleSkipped) {
      titleSkipped = true;
      continue;
    }
    const body: string[] = [];
    for (let j = i + 1; j < lines.length && !/^#{1,6}\s+/.test(lines[j]); j++) {
      const candidate = stripListMarker(lines[j]);
      if (!candidate) continue;
      if (/^(.{2,60}?)\s*:\s+/.test(candidate)) continue; // term or Q/A line
      if (/^(?:Q|Question|A|Answer)\s*[:.]\s*/i.test(candidate)) continue;
      body.push(candidate);
    }
    const sentences = splitSentences(body.join(" "));
    if (sentences.length > 0) push(heading[1], sentences[0], lines[i]);
  }

  return results;
}

/**
 * Extract explicit Q/A pairs. Recognised shapes:
 *   Q: ...  A: ...            (on one line or consecutive lines)
 *   Question: ... Answer: ...
 *   Q. ... / A. ...
 */
export function extractQuestionAnswers(notes: string): QuestionAnswer[] {
  const results: QuestionAnswer[] = [];
  const lines = notes.split(/\r?\n/).map(stripListMarker).filter(Boolean);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const inline = line.match(
      /^(?:Q|Question)\s*[:.]\s*(.+?)\s+(?:A|Answer)\s*[:.]\s*(.+)$/i,
    );
    if (inline) {
      results.push({
        question: cleanText(inline[1]),
        answer: cleanText(inline[2]),
        source: line,
      });
      continue;
    }

    const qOnly = line.match(/^(?:Q|Question)\s*[:.]\s*(.+)$/i);
    if (qOnly && i + 1 < lines.length) {
      const aOnly = lines[i + 1].match(/^(?:A|Answer)\s*[:.]\s*(.+)$/i);
      if (aOnly) {
        results.push({
          question: cleanText(qOnly[1]),
          answer: cleanText(aOnly[1]),
          source: `${line} ${lines[i + 1]}`,
        });
        i++;
      }
    }
  }
  return results;
}

/** Deterministic 32-bit string hash (FNV-1a), used as a stable shuffle seed. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Deterministic Fisher-Yates shuffle driven by a seeded PRNG (mulberry32). */
export function seededShuffle<T>(items: readonly T[], seedText: string): T[] {
  const out = [...items];
  let state = hashString(seedText) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
