import type { Question } from '../types';
import { toAsciiDigits } from './parser';

const PUNCTUATION_REGEX = /[\u200B-\u200D\uFEFF]/g;
const SEPARATOR_REGEX = /[^\p{L}\p{M}\p{N}]+/gu;

const SEARCH_FILLER_TOKENS = new Set([
  // English fillers
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'how',
  'in',
  'is',
  'it',
  'not',
  'of',
  'on',
  'or',
  'that',
  'the',
  'this',
  'to',
  'what',
  'which',
  'who',
  'why',
  // Bangla common MCQ fillers
  'এর',
  'ও',
  'এবং',
  'একটি',
  'কত',
  'কি',
  'কী',
  'কে',
  'কোন',
  'কোনটি',
  'কোনটিতে',
  'থাকে',
  'থেকে',
  'নয়',
  'নয়',
  'না',
  'নিচের',
  'বা',
  'বলা',
  'বলে',
  'হয়',
  'হয়',
  'হলো',
  'হল',
]);

export function normalizeSearchText(text: string): string {
  return toAsciiDigits(text.normalize('NFC'))
    .replace(PUNCTUATION_REGEX, '')
    .toLowerCase()
    .replace(SEPARATOR_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Orthographic folding for Bangla & common diacritic variations so minor spelling
 * differences (e.g., জগত vs জগৎ, প্রমানিত vs প্রমাণিত, ভৌতিক/ী->ি) still match.
 */
export function foldSearchText(normalized: string): string {
  return normalized
    .replace(/ৎ/g, 'ত')
    .replace(/ী/g, 'ি')
    .replace(/ূ/g, 'ু')
    .replace(/ণ/g, 'ন')
    .replace(/ং/g, 'ঙ')
    .replace(/য়/g, 'য')
    .replace(/ড়/g, 'র')
    .replace(/ঢ়/g, 'র')
    .replace(/[শষ]/g, 'স');
}

function tokenizeNormalized(normalized: string): string[] {
  if (!normalized) return [];
  const raw = normalized.split(' ').filter(Boolean);
  return Array.from(new Set(raw));
}

function levenshteinBounded(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(lenB + 1);
  let curr = new Array<number>(lenB + 1);
  for (let j = 0; j <= lenB; j++) prev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lenB; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[lenB];
}

function diceBigramSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigramsA = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) ?? 0) + 1);
  }

  let intersection = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) ?? 0;
    if (count > 0) {
      intersection += 1;
      bigramsA.set(bg, count - 1);
    }
  }

  return (2 * intersection) / (a.length - 1 + (b.length - 1));
}

function computeFuzzyWordSimilarity(queryTok: string, targetWord: string): number {
  const maxLen = Math.max(queryTok.length, targetWord.length);
  if (maxLen < 3) return 0;
  const maxDist = maxLen >= 7 ? 2 : 1;

  const dist = levenshteinBounded(queryTok, targetWord, maxDist);
  if (dist <= maxDist) {
    return 1 - dist / maxLen;
  }

  if (queryTok.length >= 4 && targetWord.length >= 4) {
    const dice = diceBigramSimilarity(queryTok, targetWord);
    if (dice >= 0.72) return dice * 0.9;
  }
  return 0;
}

interface IndexedField {
  norm: string;
  folded: string;
  compact: string;
  words: string[];
  foldedWords: string[];
  weight: number;
}

interface IndexedQuestion {
  fields: IndexedField[];
  questionNorm: string;
  correctNorm: string;
  otherNorm: string;
  topicNorm: string;
  chapterNorm: string;
  metaNorm: string;
}

const questionIndexCache = new WeakMap<Question, IndexedQuestion>();

function makeField(raw: string, weight: number): IndexedField {
  const norm = normalizeSearchText(raw);
  const folded = foldSearchText(norm);
  const words = tokenizeNormalized(norm);
  return {
    norm,
    folded,
    compact: norm.replace(/\s+/g, ''),
    words,
    foldedWords: words.map(foldSearchText),
    weight,
  };
}

function getIndexedQuestion(q: Question): IndexedQuestion {
  const cached = questionIndexCache.get(q);
  if (cached) return cached;

  const correctKeyLower = q.correctKey.toLowerCase();
  const correctOpt = q.options.find(
    (o) => o.key.toLowerCase() === correctKeyLower
  );
  const otherOptsText = q.options
    .filter((o) => o.key.toLowerCase() !== correctKeyLower)
    .map((o) => o.text)
    .join(' ');

  const questionField = makeField(q.text, 44);
  const correctField = makeField(correctOpt?.text ?? '', 36);
  const otherField = makeField(otherOptsText, 28);
  const topicField = makeField(q.topicTitle, 24);
  const chapterField = makeField(q.chapterTitle, 20);
  const metaField = makeField(
    [q.subject, q.paper, q.source, q.examTag ?? '', `Q${q.numberLabel}`, q.numberLabel]
      .filter(Boolean)
      .join(' '),
    16
  );

  const indexed: IndexedQuestion = {
    fields: [
      questionField,
      correctField,
      otherField,
      topicField,
      chapterField,
      metaField,
    ].filter((f) => f.norm.length > 0),
    questionNorm: questionField.norm,
    correctNorm: correctField.norm,
    otherNorm: otherField.norm,
    topicNorm: topicField.norm,
    chapterNorm: chapterField.norm,
    metaNorm: metaField.norm,
  };

  questionIndexCache.set(q, indexed);
  return indexed;
}

export interface PreparedSearchQuery {
  rawLower: string;
  phrase: string;
  foldedPhrase: string;
  compactPhrase: string;
  tokens: Array<{
    norm: string;
    folded: string;
    isFiller: boolean;
  }>;
  hasCoreTokens: boolean;
}

export function prepareSearchQuery(rawQuery: string): PreparedSearchQuery | null {
  const rawLower = toAsciiDigits(rawQuery.normalize('NFC')).trim().toLowerCase();
  if (!rawLower) return null;

  const phrase = normalizeSearchText(rawQuery);
  const tokensRaw = tokenizeNormalized(phrase);
  if (tokensRaw.length === 0 && !rawLower) return null;

  const effectiveTokens = tokensRaw.length > 0 ? tokensRaw : [rawLower];
  const hasCoreTokens = effectiveTokens.some(
    (tok) => !SEARCH_FILLER_TOKENS.has(tok) && tok.length >= 2
  );

  return {
    rawLower,
    phrase: phrase || rawLower,
    foldedPhrase: foldSearchText(phrase || rawLower),
    compactPhrase: (phrase || rawLower).replace(/\s+/g, ''),
    tokens: effectiveTokens.map((tok) => ({
      norm: tok,
      folded: foldSearchText(tok),
      isFiller: hasCoreTokens && SEARCH_FILLER_TOKENS.has(tok),
    })),
    hasCoreTokens,
  };
}

function scoreTokenInField(
  tok: string,
  foldedTok: string,
  field: IndexedField,
  allowFuzzy: boolean
): number {
  // 1. Exact whole-word match
  for (let i = 0; i < field.words.length; i++) {
    if (field.words[i] === tok) {
      return 1.0 * field.weight;
    }
  }

  // 2. Prefix match on a word
  if (tok.length >= 2) {
    for (let i = 0; i < field.words.length; i++) {
      if (field.words[i].startsWith(tok)) {
        return 0.9 * field.weight;
      }
    }
  }

  // 3. Direct substring match inside normalized field text
  if (field.norm.includes(tok)) {
    return (tok.length === 1 ? 0.85 : 0.82) * field.weight;
  }

  // 4. Compact spaceless/hyphenless match (e.g., "অ্যাটোমিটার" vs "অ্যাটো-মিটার")
  if (tok.length >= 4 && field.compact.includes(tok)) {
    return 0.8 * field.weight;
  }

  // 5. Orthographic Bangla folded match (for >= 2 chars)
  if (foldedTok.length >= 2) {
    for (let i = 0; i < field.foldedWords.length; i++) {
      if (field.foldedWords[i] === foldedTok) {
        return 0.78 * field.weight;
      }
    }
    if (field.folded.includes(foldedTok)) {
      return 0.7 * field.weight;
    }
  }

  // 6. Fuzzy edit/bigram similarity for typos (for >= 3 chars)
  if (allowFuzzy && tok.length >= 3) {
    let bestSim = 0;
    for (let i = 0; i < field.words.length; i++) {
      const sim = Math.max(
        computeFuzzyWordSimilarity(tok, field.words[i]),
        computeFuzzyWordSimilarity(foldedTok, field.foldedWords[i]) * 0.96
      );
      if (sim > bestSim) bestSim = sim;
    }
    if (bestSim >= 0.68) {
      return 0.62 * bestSim * field.weight;
    }
  }

  return 0;
}

/**
 * Returns a relevance score (> 0 when matched, 0 when unrelated).
 * Higher score = closer / more matched result.
 */
export function scoreQuestionMatch(
  question: Question,
  prepared: PreparedSearchQuery
): number {
  const indexed = getIndexedQuestion(question);
  const { phrase, foldedPhrase, compactPhrase, tokens, hasCoreTokens } = prepared;

  let phraseScore = 0;

  // Phrase-level bonuses (exact / contiguous phrase matches get top priority)
  if (phrase.length > 0) {
    if (indexed.questionNorm === phrase) phraseScore += 280;
    else if (indexed.questionNorm.includes(phrase)) phraseScore += 200;

    if (indexed.correctNorm === phrase) phraseScore += 240;
    else if (indexed.correctNorm.includes(phrase)) phraseScore += 165;

    if (indexed.otherNorm.includes(phrase)) phraseScore += 120;
    if (indexed.topicNorm.includes(phrase)) phraseScore += 105;
    if (indexed.chapterNorm.includes(phrase)) phraseScore += 95;
    if (indexed.metaNorm.includes(phrase)) phraseScore += 75;

    // Fallback folded phrase check when raw phrase didn't hit
    if (phraseScore === 0 && foldedPhrase.length >= 2) {
      for (const field of indexed.fields) {
        if (field.folded.includes(foldedPhrase)) {
          phraseScore += field.weight * 3.0;
          break;
        }
        if (compactPhrase.length >= 4 && field.compact.includes(compactPhrase)) {
          phraseScore += field.weight * 2.8;
          break;
        }
      }
    }
  }

  // Single-character searches stay strict to substring matching to avoid noise
  if (tokens.length === 1 && tokens[0].norm.length === 1) {
    return phraseScore;
  }

  // Token-level scoring across all fields
  let tokenTotalScore = 0;
  let matchedCount = 0;
  let coreMatchedCount = 0;
  let coreTokenCount = 0;
  let maxSingleTokenRatio = 0;

  for (const tok of tokens) {
    if (!tok.isFiller) coreTokenCount += 1;

    let bestFieldScore = 0;
    let extraFieldBonus = 0;

    for (const field of indexed.fields) {
      const s = scoreTokenInField(tok.norm, tok.folded, field, true);
      if (s > bestFieldScore) {
        if (bestFieldScore > 0) {
          extraFieldBonus += bestFieldScore * 0.12;
        }
        bestFieldScore = s;
      } else if (s > 0) {
        extraFieldBonus += s * 0.12;
      }
    }

    if (bestFieldScore > 0) {
      const multiplier = tok.isFiller ? 0.3 : 1.0;
      const weighted = (bestFieldScore + Math.min(extraFieldBonus, 10)) * multiplier;
      tokenTotalScore += weighted;
      matchedCount += 1;
      if (!tok.isFiller) {
        coreMatchedCount += 1;
        const ratio = bestFieldScore / 44;
        if (ratio > maxSingleTokenRatio) maxSingleTokenRatio = ratio;
      }
    }
  }

  if (matchedCount === 0 && phraseScore === 0) {
    return 0;
  }

  // If the query contains meaningful keywords alongside common fillers (e.g. "নিচের কোনটি"),
  // ignore items that only accidentally share a filler word and zero meaningful keywords.
  if (hasCoreTokens && coreMatchedCount === 0 && phraseScore === 0) {
    return 0;
  }

  // Coverage bonus rewards questions matching MORE distinct words from the query
  let coverageBonus = 0;
  if (tokens.length > 1) {
    const coverageDenominator = coreTokenCount > 0 ? coreTokenCount : tokens.length;
    const coverageNumerator = coreTokenCount > 0 ? coreMatchedCount : matchedCount;
    const coverageRatio = coverageNumerator / coverageDenominator;
    coverageBonus = coverageNumerator * 45 + Math.round(coverageRatio * 120);
  } else if (maxSingleTokenRatio > 0) {
    coverageBonus = Math.round(maxSingleTokenRatio * 20);
  }

  return Math.round(phraseScore + tokenTotalScore + coverageBonus);
}

export function rankQuestionsByQuery(
  questions: Question[],
  rawQuery: string,
  tieBreaker: (a: Question, b: Question) => number
): Question[] {
  const prepared = prepareSearchQuery(rawQuery);
  if (!prepared) {
    return [...questions].sort(tieBreaker);
  }

  const scored: Array<{ question: Question; score: number }> = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const score = scoreQuestionMatch(q, prepared);
    if (score > 0) {
      scored.push({ question: q, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return tieBreaker(a.question, b.question);
  });

  return scored.map((entry) => entry.question);
}
