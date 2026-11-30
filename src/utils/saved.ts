import type { Question, SavedEntry } from '../types';
import { compareQuestionsOrder } from './filters';

export function getSavedQuestionSignature(q: Question): string {
  return `${q.chapterKey}::${q.text.trim().toLowerCase()}::${q.options
    .map((o) => o.text.trim().toLowerCase())
    .join('|')}`;
}

export function findSavedEntryIndex(
  saved: SavedEntry[],
  question: Question
): number {
  const sig = getSavedQuestionSignature(question);
  return saved.findIndex(
    (entry) =>
      entry.question.id === question.id ||
      getSavedQuestionSignature(entry.question) === sig
  );
}

export function isQuestionSaved(
  saved: SavedEntry[],
  question: Question
): boolean {
  return findSavedEntryIndex(saved, question) !== -1;
}

export function toggleSavedQuestion(
  prev: SavedEntry[],
  question: Question,
  timestamp = Date.now()
): SavedEntry[] {
  const existingIndex = findSavedEntryIndex(prev, question);
  if (existingIndex !== -1) {
    return prev.filter((_, idx) => idx !== existingIndex);
  }

  const nextEntry: SavedEntry = {
    id: `saved-${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    question,
    savedAt: timestamp,
  };
  return [nextEntry, ...prev];
}

export function sortSavedEntries(entries: SavedEntry[]): SavedEntry[] {
  return [...entries].sort((a, b) =>
    compareQuestionsOrder(a.question, b.question)
  );
}
