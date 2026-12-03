import type { Question } from '../types';
import { toAsciiDigits } from './parser';

const ZERO_WIDTH_CHECK = /[\u200B-\u200D\uFEFF]/;
const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF]/g;
const BENGALI_DIGIT_CHECK = /[০-৯]/;
const FAST_SEP_REGEX = /[.,?!:;'"()[\]{}/\\—–\-\u0964|]+/g;
const MULTI_SPACE_REGEX = /\s+/g;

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

// Reusable zero-allocation DP buffers for bounded Levenshtein
const MAX_FUZZY_WORD_LEN = 96;
const dpPrev = new Int32Array(MAX_FUZZY_WORD_LEN + 1);
const dpCurr = new Int32Array(MAX_FUZZY_WORD_LEN + 1);

const normFieldCache = new Map<string, string>();

export function normalizeSearchText(text: string): string {
  if (!text) return '';
  let out = text.normalize('NFC').toLowerCase();
  if (BENGALI_DIGIT_CHECK.test(out)) {
    out = toAsciiDigits(out);
  }
  if (ZERO_WIDTH_CHECK.test(out)) {
    out = out.replace(ZERO_WIDTH_REGEX, '');
  }
  return out
    .replace(FAST_SEP_REGEX, ' ')
    .replace(MULTI_SPACE_REGEX, ' ')
    .trim();
}

function normalizeCachedMeta(text: string): string {
  if (!text) return '';
  const hit = normFieldCache.get(text);
  if (hit !== undefined) return hit;
  const val = normalizeSearchText(text);
  if (normFieldCache.size > 4000) normFieldCache.clear();
  normFieldCache.set(text, val);
  return val;
}

/**
 * Orthographic folding for Bangla & common diacritic variations so minor spelling
 * differences (e.g., জগত vs জগৎ, প্রমানিত vs প্রমাণিত) still match.
 */
export function foldSearchText(normalized: string): string {
  if (!normalized) return '';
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

function tokenizeUnique(normalized: string): string[] {
  if (!normalized) return [];
  const parts = normalized.split(' ');
  if (parts.length <= 1) return parts[0] ? [parts[0]] : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p && !seen.has(p)) {
      seen.add(p);
      out.push(p);
    }
  }
  return out;
}

function levenshteinZeroAlloc(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA > MAX_FUZZY_WORD_LEN || lenB > MAX_FUZZY_WORD_LEN) {
    return maxDist + 1;
  }
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  for (let j = 0; j <= lenB; j++) dpPrev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    dpCurr[0] = i;
    let rowMin = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lenB; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const del = dpPrev[j] + 1;
      const ins = dpCurr[j - 1] + 1;
      const sub = dpPrev[j - 1] + cost;
      const val = del < ins ? (del < sub ? del : sub) : ins < sub ? ins : sub;
      dpCurr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= lenB; j++) dpPrev[j] = dpCurr[j];
  }
  return dpPrev[lenB];
}

function hasAnchoredLeadChar(tok: string, word: string, maxDist: number): boolean {
  const c0 = tok.charCodeAt(0);
  const c1 = tok.charCodeAt(1);
  const c2 = maxDist >= 2 && tok.length > 2 ? tok.charCodeAt(2) : -1;
  for (let i = 0; i < word.length; i++) {
    const ch = word.charCodeAt(i);
    if (ch === c0 || ch === c1 || (c2 !== -1 && ch === c2)) return true;
  }
  return false;
}

/**
 * Zero-array-allocation scanner over space-delimited words in `normText`.
 * Only slices a candidate word when length & leading-character prefilters pass.
 */
function findBestFuzzyMatchInText(
  tok: string,
  normText: string
): number {
  const tokLen = tok.length;
  if (tokLen < 3 || !normText) return 0;
  const maxDist = tokLen >= 7 ? 2 : 1;
  let bestSim = 0;

  const totalLen = normText.length;
  let start = 0;
  while (start < totalLen) {
    let end = normText.indexOf(' ', start);
    if (end === -1) end = totalLen;
    const wordLen = end - start;
    if (wordLen >= 3 && Math.abs(wordLen - tokLen) <= maxDist) {
      const word = normText.slice(start, end);
      if (hasAnchoredLeadChar(tok, word, maxDist)) {
        const dist = levenshteinZeroAlloc(tok, word, maxDist);
        if (dist <= maxDist) {
          const sim = 1 - dist / Math.max(tokLen, wordLen);
          if (sim > bestSim) {
            bestSim = sim;
            if (dist === 1 && tokLen >= 5) return bestSim;
          }
        }
      }
    }
    start = end + 1;
  }
  return bestSim;
}

interface FastQuestionFields {
  qNorm: string;
  ansNorm: string;
  optNorm: string;
  topicNorm: string;
  chapterNorm: string;
  metaNorm: string;
}

interface FastQuestionIndex {
  q: Question;
  allNorm: string;
  fields: FastQuestionFields | null;
  allFolded: string | null;
  allCompact: string | null;
}

const questionIndexCache = new WeakMap<Question, FastQuestionIndex>();

function getIndexedQuestion(q: Question): FastQuestionIndex {
  let cached = questionIndexCache.get(q);
  if (cached) return cached;

  // Build one flat combined string first; split fields lazily only for matching hits
  let optParts = '';
  for (let i = 0; i < q.options.length; i++) {
    optParts += ` ${q.options[i].text}`;
  }
  const bodyNorm = normalizeSearchText(`${q.text}${optParts}`);
  const tailNorm = normalizeCachedMeta(
    `${q.topicTitle} ${q.chapterTitle} ${q.subject} ${q.paper} ${q.source} ${q.examTag ?? ''} Q${q.numberLabel} ${q.numberLabel}`
  );

  cached = {
    q,
    allNorm: tailNorm ? `${bodyNorm} ${tailNorm}` : bodyNorm,
    fields: null,
    allFolded: null,
    allCompact: null,
  };
  questionIndexCache.set(q, cached);
  return cached;
}

function getFields(indexed: FastQuestionIndex): FastQuestionFields {
  if (indexed.fields) return indexed.fields;

  const { q } = indexed;
  const correctKeyLower = q.correctKey.toLowerCase();
  let ansRaw = '';
  let optRaw = '';
  for (let i = 0; i < q.options.length; i++) {
    const o = q.options[i];
    if (o.key.toLowerCase() === correctKeyLower) {
      ansRaw = ansRaw ? `${ansRaw} ${o.text}` : o.text;
    } else {
      optRaw = optRaw ? `${optRaw} ${o.text}` : o.text;
    }
  }

  indexed.fields = {
    qNorm: normalizeSearchText(q.text),
    ansNorm: normalizeSearchText(ansRaw),
    optNorm: normalizeSearchText(optRaw),
    topicNorm: normalizeCachedMeta(q.topicTitle),
    chapterNorm: normalizeCachedMeta(q.chapterTitle),
    metaNorm: normalizeCachedMeta(
      `${q.subject} ${q.paper} ${q.source} ${q.examTag ?? ''} Q${q.numberLabel} ${q.numberLabel}`
    ),
  };
  return indexed.fields;
}

function getAllFolded(indexed: FastQuestionIndex): string {
  if (indexed.allFolded === null) {
    indexed.allFolded = foldSearchText(indexed.allNorm);
  }
  return indexed.allFolded;
}

function getAllCompact(indexed: FastQuestionIndex): string {
  if (indexed.allCompact === null) {
    indexed.allCompact = indexed.allNorm.replace(/ /g, '');
  }
  return indexed.allCompact;
}

/**
 * Scores a token inside a normalized field string using zero-allocation `indexOf`
 * + character boundary checks (space = 32 or start/end of string).
 */
function scoreTokenInNormField(
  tok: string,
  fieldNorm: string,
  weight: number
): number {
  if (!fieldNorm) return 0;
  const idx = fieldNorm.indexOf(tok);
  if (idx === -1) return 0;

  const atStart = idx === 0 || fieldNorm.charCodeAt(idx - 1) === 32;
  const end = idx + tok.length;
  const atEnd = end === fieldNorm.length || fieldNorm.charCodeAt(end) === 32;

  if (atStart && atEnd) return weight;
  if (atStart) return 0.9 * weight;
  return (tok.length === 1 ? 0.85 : 0.82) * weight;
}

export interface PreparedSearchQuery {
  phrase: string;
  foldedPhrase: string;
  compactPhrase: string;
  tokens: Array<{
    norm: string;
    folded: string;
    differsWhenFolded: boolean;
    isFiller: boolean;
  }>;
  hasCoreTokens: boolean;
  coreTokenCount: number;
}

export function prepareSearchQuery(rawQuery: string): PreparedSearchQuery | null {
  const phrase = normalizeSearchText(rawQuery);
  if (!phrase) return null;

  const tokensRaw = tokenizeUnique(phrase);
  const effectiveTokens = tokensRaw.length > 0 ? tokensRaw : [phrase];
  let coreTokenCount = 0;
  for (let i = 0; i < effectiveTokens.length; i++) {
    const t = effectiveTokens[i];
    if (!SEARCH_FILLER_TOKENS.has(t) && t.length >= 2) {
      coreTokenCount += 1;
    }
  }
  const hasCoreTokens = coreTokenCount > 0;

  return {
    phrase,
    foldedPhrase: foldSearchText(phrase),
    compactPhrase: phrase.replace(/ /g, ''),
    tokens: effectiveTokens.map((tok) => {
      const folded = foldSearchText(tok);
      return {
        norm: tok,
        folded,
        differsWhenFolded: folded !== tok,
        isFiller: hasCoreTokens && SEARCH_FILLER_TOKENS.has(tok),
      };
    }),
    hasCoreTokens,
    coreTokenCount: hasCoreTokens ? coreTokenCount : effectiveTokens.length,
  };
}

function scoreDirectMatch(
  indexed: FastQuestionIndex,
  prepared: PreparedSearchQuery
): {
  score: number;
  matchedCount: number;
  coreMatchedCount: number;
  unmatchedTokens: number[];
} {
  const { phrase, foldedPhrase, compactPhrase, tokens, hasCoreTokens, coreTokenCount } =
    prepared;

  // Quick pre-check on `allNorm` + lazy `allFolded` + lazy `allCompact`
  let anyFastHit = false;
  let allFoldedStr: string | null = null;
  let allCompactStr: string | null = null;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (indexed.allNorm.includes(t.norm)) {
      anyFastHit = true;
      break;
    }
    if (t.norm.length >= 2 && t.differsWhenFolded) {
      allFoldedStr ??= getAllFolded(indexed);
      if (allFoldedStr.includes(t.folded)) {
        anyFastHit = true;
        break;
      }
    }
    if (t.norm.length >= 4) {
      allCompactStr ??= getAllCompact(indexed);
      if (allCompactStr.includes(t.norm)) {
        anyFastHit = true;
        break;
      }
    }
  }

  if (!anyFastHit && compactPhrase.length >= 4) {
    allCompactStr ??= getAllCompact(indexed);
    if (allCompactStr.includes(compactPhrase)) {
      anyFastHit = true;
    }
  }

  if (!anyFastHit) {
    return { score: 0, matchedCount: 0, coreMatchedCount: 0, unmatchedTokens: [] };
  }

  const fields = getFields(indexed);

  let phraseScore = 0;
  if (fields.qNorm === phrase) phraseScore += 280;
  else if (fields.qNorm.includes(phrase)) phraseScore += 200;

  if (fields.ansNorm === phrase) phraseScore += 240;
  else if (fields.ansNorm.includes(phrase)) phraseScore += 165;

  if (fields.optNorm.includes(phrase)) phraseScore += 120;
  if (fields.topicNorm.includes(phrase)) phraseScore += 105;
  if (fields.chapterNorm.includes(phrase)) phraseScore += 95;
  if (fields.metaNorm.includes(phrase)) phraseScore += 75;

  if (phraseScore === 0 && foldedPhrase.length >= 2) {
    allFoldedStr ??= getAllFolded(indexed);
    if (allFoldedStr.includes(foldedPhrase)) {
      phraseScore += 110;
    } else if (compactPhrase.length >= 4) {
      allCompactStr ??= getAllCompact(indexed);
      if (allCompactStr.includes(compactPhrase)) {
        phraseScore += 105;
      }
    }
  }

  // Single-character searches stay strict to substring matching
  if (tokens.length === 1 && tokens[0].norm.length === 1) {
    return {
      score: Math.round(phraseScore),
      matchedCount: phraseScore > 0 ? 1 : 0,
      coreMatchedCount: phraseScore > 0 ? 1 : 0,
      unmatchedTokens: [],
    };
  }

  let tokenTotalScore = 0;
  let matchedCount = 0;
  let coreMatchedCount = 0;
  let maxSingleTokenRatio = 0;
  const unmatchedTokens: number[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    let bestFieldScore = 0;

    if (indexed.allNorm.includes(t.norm)) {
      const sQ = scoreTokenInNormField(t.norm, fields.qNorm, 44);
      const sA = scoreTokenInNormField(t.norm, fields.ansNorm, 36);
      const sO = scoreTokenInNormField(t.norm, fields.optNorm, 28);
      const sT = scoreTokenInNormField(t.norm, fields.topicNorm, 24);
      const sC = scoreTokenInNormField(t.norm, fields.chapterNorm, 20);
      const sM = scoreTokenInNormField(t.norm, fields.metaNorm, 16);

      bestFieldScore = Math.max(sQ, sA, sO, sT, sC, sM);
      if (bestFieldScore > 0) {
        const sumOthers = sQ + sA + sO + sT + sC + sM - bestFieldScore;
        bestFieldScore += Math.min(sumOthers * 0.12, 10);
      }
    } else if (t.norm.length >= 2 && t.differsWhenFolded) {
      allFoldedStr ??= getAllFolded(indexed);
      if (allFoldedStr.includes(t.folded)) {
        bestFieldScore = 24;
      }
    }

    if (bestFieldScore === 0 && t.norm.length >= 4) {
      allCompactStr ??= getAllCompact(indexed);
      if (allCompactStr.includes(t.norm)) {
        bestFieldScore = 26;
      }
    }

    if (bestFieldScore > 0) {
      const mult = t.isFiller ? 0.3 : 1.0;
      tokenTotalScore += bestFieldScore * mult;
      matchedCount += 1;
      if (!t.isFiller) {
        coreMatchedCount += 1;
        const ratio = bestFieldScore / 44;
        if (ratio > maxSingleTokenRatio) maxSingleTokenRatio = ratio;
      }
    } else if (!t.isFiller && t.norm.length >= 3) {
      unmatchedTokens.push(i);
    }
  }

  if (hasCoreTokens && coreMatchedCount === 0 && phraseScore === 0) {
    return { score: 0, matchedCount: 0, coreMatchedCount: 0, unmatchedTokens };
  }

  let coverageBonus = 0;
  if (tokens.length > 1) {
    const coverageNumerator = hasCoreTokens ? coreMatchedCount : matchedCount;
    const coverageRatio = coverageNumerator / coreTokenCount;
    coverageBonus = coverageNumerator * 45 + Math.round(coverageRatio * 120);
  } else if (maxSingleTokenRatio > 0) {
    coverageBonus = Math.round(maxSingleTokenRatio * 20);
  }

  return {
    score: Math.round(phraseScore + tokenTotalScore + coverageBonus),
    matchedCount,
    coreMatchedCount,
    unmatchedTokens,
  };
}

function scoreFuzzyOnly(
  indexed: FastQuestionIndex,
  prepared: PreparedSearchQuery
): number {
  const { tokens, hasCoreTokens, coreTokenCount } = prepared;
  if (tokens.length === 1 && tokens[0].norm.length < 3) return 0;

  let fuzzyTotal = 0;
  let coreMatched = 0;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.isFiller || t.norm.length < 3) continue;

    // Fast direct hit check in case this question matched a secondary token
    if (indexed.allNorm.includes(t.norm)) {
      fuzzyTotal += 32;
      coreMatched += 1;
      continue;
    }

    let sim = findBestFuzzyMatchInText(t.norm, indexed.allNorm);
    if (sim < 0.68 && t.differsWhenFolded) {
      const foldedAll = getAllFolded(indexed);
      const foldedSim = findBestFuzzyMatchInText(t.folded, foldedAll);
      if (foldedSim * 0.96 > sim) sim = foldedSim * 0.96;
    }

    if (sim >= 0.68) {
      fuzzyTotal += 24 * sim;
      coreMatched += 1;
    }
  }

  if (coreMatched === 0) return 0;
  if (hasCoreTokens && coreMatched === 0) return 0;

  let coverageBonus = 0;
  if (tokens.length > 1) {
    const coverageRatio = coreMatched / coreTokenCount;
    coverageBonus = coreMatched * 45 + Math.round(coverageRatio * 120);
  }
  return Math.round(fuzzyTotal + coverageBonus);
}

export function scoreQuestionMatch(
  question: Question,
  prepared: PreparedSearchQuery
): number {
  const indexed = getIndexedQuestion(question);
  const direct = scoreDirectMatch(indexed, prepared);
  if (direct.score > 0) {
    return direct.score;
  }
  return scoreFuzzyOnly(indexed, prepared);
}

export function rankQuestionsByQuery(
  questions: Question[],
  rawQuery: string,
  tieBreaker: (a: Question, b: Question) => number,
  limit?: number
): Question[] {
  const prepared = prepareSearchQuery(rawQuery);
  if (!prepared) {
    const sorted = [...questions].sort(tieBreaker);
    return limit && limit > 0 ? sorted.slice(0, limit) : sorted;
  }

  // Pass 1: Fast native indexOf/includes pass across all questions
  const scored: Array<{ question: Question; score: number }> = [];
  const unmatchedQuestions: Question[] = [];
  const hasTypoEligibleToken = prepared.tokens.some(
    (t) => !t.isFiller && t.norm.length >= 3
  );

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const indexed = getIndexedQuestion(q);
    const direct = scoreDirectMatch(indexed, prepared);
    if (direct.score > 0) {
      // If multi-word query had some unmatched words, boost via zero-alloc fuzzy on this small matched set
      let finalScore = direct.score;
      if (
        direct.unmatchedTokens.length > 0 &&
        scored.length < 120
      ) {
        for (let u = 0; u < direct.unmatchedTokens.length; u++) {
          const tok = prepared.tokens[direct.unmatchedTokens[u]];
          const sim = findBestFuzzyMatchInText(tok.norm, indexed.allNorm);
          if (sim >= 0.68) {
            finalScore += Math.round(24 * sim + 45);
          }
        }
      }
      scored.push({ question: q, score: finalScore });
    } else if (hasTypoEligibleToken) {
      unmatchedQuestions.push(q);
    }
  }

  // Pass 2: Fuzzy typo fallback ONLY if Pass 1 yielded few matches (< 8)
  if (scored.length < 8 && hasTypoEligibleToken && unmatchedQuestions.length > 0) {
    for (let i = 0; i < unmatchedQuestions.length; i++) {
      const q = unmatchedQuestions[i];
      const fuzzyScore = scoreFuzzyOnly(getIndexedQuestion(q), prepared);
      if (fuzzyScore > 0) {
        scored.push({ question: q, score: fuzzyScore });
      }
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return tieBreaker(a.question, b.question);
  });

  if (limit && limit > 0 && scored.length > limit) {
    const out = new Array<Question>(limit);
    for (let i = 0; i < limit; i++) out[i] = scored[i].question;
    return out;
  }

  const out = new Array<Question>(scored.length);
  for (let i = 0; i < scored.length; i++) out[i] = scored[i].question;
  return out;
}

/**
 * Progressively warms the search WeakMap cache for a chunk of questions
 * starting at `startIndex`, returning the next index to process.
 */
export function prewarmSearchIndexChunk(
  questions: Question[],
  startIndex: number,
  chunkSize = 400
): number {
  const end = Math.min(questions.length, startIndex + chunkSize);
  for (let i = startIndex; i < end; i++) {
    getIndexedQuestion(questions[i]);
  }
  return end;
}

