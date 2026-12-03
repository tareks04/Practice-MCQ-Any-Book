import type { Question, QuizMode, WorkspaceSettings } from '../types';
import { toAsciiDigits } from './parser';
import { rankQuestionsByQuery } from './search';

export const EXAM_NEGATIVE_MARK = 0.25;

export interface QuizScoreStats {
  correct: number;
  answered: number;
  wrong: number;
  skipped: number;
  total: number;
  penalty: number;
  netScore: number;
  percent: number;
}

export function formatScoreValue(value: number): string {
  const rounded = Number(value.toFixed(2));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
}

export function calculateQuizScore(
  quizQuestions: Question[],
  answers: Record<string, string>,
  mode: QuizMode
): QuizScoreStats {
  let correct = 0;
  let answered = 0;
  for (const q of quizQuestions) {
    const picked = answers[q.id];
    if (picked) {
      answered += 1;
      if (picked.toLowerCase() === q.correctKey.toLowerCase()) {
        correct += 1;
      }
    }
  }
  const total = quizQuestions.length;
  const wrong = answered - correct;
  const skipped = total - answered;
  const penalty =
    mode === 'exam' ? Number((wrong * EXAM_NEGATIVE_MARK).toFixed(2)) : 0;
  const netScore =
    mode === 'exam' ? Number((correct - penalty).toFixed(2)) : correct;
  const percent =
    total > 0 ? Math.max(0, Math.round((netScore / total) * 100)) : 0;

  return {
    correct,
    answered,
    wrong,
    skipped,
    total,
    penalty,
    netScore,
    percent,
  };
}

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  workspaceName: 'My workspace',
  theme: 'dark',
  skipDuplicates: true,
  showAnswersByDefault: false, // By default, all answers are hidden until clicked
};

const FAST_COLLATOR = new Intl.Collator(undefined, { sensitivity: 'variant' });

function fastLocaleCompare(a: string, b: string): number {
  if (a === b) return 0;
  return FAST_COLLATOR.compare(a, b);
}

const BENGALI_DIGITS_CHECK = /[০-৯]/;
const parsedNumberCache = new Map<string, number>();

function parseSortableNumber(raw: string): number {
  const cached = parsedNumberCache.get(raw);
  if (cached !== undefined) return cached;

  const ascii = BENGALI_DIGITS_CHECK.test(raw) ? toAsciiDigits(raw) : raw;
  const num = Number.parseInt(ascii.replace(/[^\d]/g, ''), 10);
  const resolved = Number.isFinite(num) ? num : Number.NaN;
  if (parsedNumberCache.size > 4000) parsedNumberCache.clear();
  parsedNumberCache.set(raw, resolved);
  return resolved;
}

export function compareNumericStrings(a: string, b: string): number {
  if (a === b) return 0;
  const numA = parseSortableNumber(a);
  const numB = parseSortableNumber(b);
  const validA = !Number.isNaN(numA);
  const validB = !Number.isNaN(numB);
  if (validA && validB && numA !== numB) {
    return numA - numB;
  }
  if (validA !== validB) {
    return validA ? -1 : 1;
  }
  return fastLocaleCompare(a, b);
}

export function compareChapters(
  a: {
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  },
  b: {
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }
): number {
  const subjCmp = fastLocaleCompare(a.subject, b.subject);
  if (subjCmp !== 0) return subjCmp;
  const paperCmp = fastLocaleCompare(a.paper, b.paper);
  if (paperCmp !== 0) return paperCmp;
  const chNumCmp = compareNumericStrings(a.chapterNumber, b.chapterNumber);
  if (chNumCmp !== 0) return chNumCmp;
  return fastLocaleCompare(a.chapterTitle, b.chapterTitle);
}

export function compareQuestionsOrder(a: Question, b: Question): number {
  const chCmp = compareChapters(a, b);
  if (chCmp !== 0) return chCmp;
  const topicCmp = compareNumericStrings(a.topicNumber, b.topicNumber);
  if (topicCmp !== 0) return topicCmp;
  const topicTitleCmp = fastLocaleCompare(a.topicTitle, b.topicTitle);
  if (topicTitleCmp !== 0) return topicTitleCmp;
  return compareNumericStrings(a.numberLabel, b.numberLabel);
}

const libraryOrderRankCache = new WeakMap<Question[], WeakMap<Question, number>>();

export function getQuestionTieBreaker(
  questions: Question[]
): (a: Question, b: Question) => number {
  if (questions.length <= 64) return compareQuestionsOrder;

  let rankMap = libraryOrderRankCache.get(questions);
  if (!rankMap) {
    const sorted = [...questions].sort(compareQuestionsOrder);
    rankMap = new WeakMap<Question, number>();
    for (let i = 0; i < sorted.length; i++) {
      rankMap.set(sorted[i], i);
    }
    libraryOrderRankCache.set(questions, rankMap);
  }

  return (a: Question, b: Question) => {
    const ra = rankMap!.get(a);
    const rb = rankMap!.get(b);
    if (ra !== undefined && rb !== undefined) return ra - rb;
    return compareQuestionsOrder(a, b);
  };
}

export interface ChapterOption {
  chapterKey: string;
  chapterNumber: string;
  chapterTitle: string;
  subject: string;
  paper: string;
  count: number;
}

export interface TopicOption {
  topicTitle: string;
  topicNumber: string;
  count: number;
}

export interface SourceOption {
  source: string;
  count: number;
}

export function getAvailableSubjects(questions: Question[]): string[] {
  return Array.from(new Set(questions.map((q) => q.subject))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getAvailablePapers(
  questions: Question[],
  selectedSubject: string
): string[] {
  const scoped =
    selectedSubject === 'all'
      ? questions
      : questions.filter((q) => q.subject === selectedSubject);
  return Array.from(new Set(scoped.map((q) => q.paper))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getAvailableChapters(
  questions: Question[],
  selectedSubject: string,
  selectedPaper: string
): ChapterOption[] {
  const scoped = questions.filter((q) => {
    if (selectedSubject !== 'all' && q.subject !== selectedSubject) return false;
    if (selectedPaper !== 'all' && q.paper !== selectedPaper) return false;
    return true;
  });

  const map = new Map<string, ChapterOption>();
  for (const q of scoped) {
    const existing = map.get(q.chapterKey);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(q.chapterKey, {
        chapterKey: q.chapterKey,
        chapterNumber: q.chapterNumber,
        chapterTitle: q.chapterTitle,
        subject: q.subject,
        paper: q.paper,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort(compareChapters);
}

/**
 * Requirement #4:
 * When the user filters by a specific subject/paper/book chapter,
 * the Topics dropdown must show ONLY the topics belonging to that specific book chapter
 * (or the currently active subject/paper scope when chapter is 'all').
 */
export function getAvailableTopicsForFilter(
  questions: Question[],
  selectedSubject: string,
  selectedPaper: string,
  selectedChapterKey: string
): TopicOption[] {
  const scoped = questions.filter((q) => {
    if (selectedSubject !== 'all' && q.subject !== selectedSubject) return false;
    if (selectedPaper !== 'all' && q.paper !== selectedPaper) return false;
    if (selectedChapterKey !== 'all' && q.chapterKey !== selectedChapterKey)
      return false;
    return true;
  });

  const map = new Map<string, TopicOption>();
  for (const q of scoped) {
    const existing = map.get(q.topicTitle);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(q.topicTitle, {
        topicTitle: q.topicTitle,
        topicNumber: q.topicNumber,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const numCmp = compareNumericStrings(a.topicNumber, b.topicNumber);
    return numCmp !== 0 ? numCmp : a.topicTitle.localeCompare(b.topicTitle);
  });
}

export function getAvailableSources(
  questions: Question[],
  selectedSubject: string,
  selectedPaper: string,
  selectedChapterKey: string,
  selectedTopic = 'all'
): SourceOption[] {
  const scoped = questions.filter((q) => {
    if (selectedSubject !== 'all' && q.subject !== selectedSubject) return false;
    if (selectedPaper !== 'all' && q.paper !== selectedPaper) return false;
    if (selectedChapterKey !== 'all' && q.chapterKey !== selectedChapterKey)
      return false;
    if (selectedTopic !== 'all' && q.topicTitle !== selectedTopic) return false;
    return true;
  });

  const preferredOrder = ['MAT&DAT', 'অনুশীলনী', 'EXTRA'];
  const counts = new Map<string, number>();
  for (const q of scoped) {
    counts.set(q.source, (counts.get(q.source) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => {
      const idxA = preferredOrder.indexOf(a.source);
      const idxB = preferredOrder.indexOf(b.source);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.source.localeCompare(b.source);
    });
}

export function filterLibraryQuestions(
  questions: Question[],
  filters: {
    query: string;
    subject: string;
    paper: string;
    chapterKey: string;
    topicTitle: string;
    source: string;
  }
): Question[] {
  const scoped = questions.filter((q) => {
    if (filters.subject !== 'all' && q.subject !== filters.subject) return false;
    if (filters.paper !== 'all' && q.paper !== filters.paper) return false;
    if (filters.chapterKey !== 'all' && q.chapterKey !== filters.chapterKey)
      return false;
    if (filters.topicTitle !== 'all' && q.topicTitle !== filters.topicTitle)
      return false;
    if (filters.source !== 'all' && q.source !== filters.source) return false;
    return true;
  });

  if (filters.query.trim().length > 0) {
    const existingRankMap = libraryOrderRankCache.get(questions);
    const searchTieBreaker = existingRankMap
      ? (a: Question, b: Question) => {
          const ra = existingRankMap.get(a);
          const rb = existingRankMap.get(b);
          if (ra !== undefined && rb !== undefined) return ra - rb;
          return compareQuestionsOrder(a, b);
        }
      : compareQuestionsOrder;
    return rankQuestionsByQuery(scoped, filters.query, searchTieBreaker);
  }

  return scoped.sort(getQuestionTieBreaker(questions));
}

export function buildQuizQuestions(
  questions: Question[],
  options: {
    chapterKey: string;
    source: string;
    topicTitle?: string;
    limit?: number;
    shuffle?: boolean;
  }
): Question[] {
  const filtered = questions
    .filter((q) => {
      if (options.chapterKey !== 'all' && q.chapterKey !== options.chapterKey)
        return false;
      if (options.source !== 'all' && q.source !== options.source) return false;
      if (
        options.topicTitle &&
        options.topicTitle !== 'all' &&
        q.topicTitle !== options.topicTitle
      ) {
        return false;
      }
      return q.options.length >= 2 && Boolean(q.correctKey);
    })
    .sort(compareQuestionsOrder);

  const copy = [...filtered];
  if (options.shuffle) {
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
  }

  if (options.limit && options.limit > 0 && options.limit < copy.length) {
    return copy.slice(0, options.limit);
  }
  return copy;
}
