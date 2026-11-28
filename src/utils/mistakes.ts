import type { MistakeEntry, Question } from '../types';
import {
  compareChapters,
  compareNumericStrings,
  compareQuestionsOrder,
} from './filters';

export interface MistakeFileGroup {
  fileKey: string;
  fileName: string;
  downloadStem: string;
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  topicNumber: string;
  topicTitle: string;
  items: MistakeEntry[];
}

export function buildMistakeFileKey(
  q: Pick<
    Question,
    | 'subject'
    | 'paper'
    | 'chapterNumber'
    | 'chapterTitle'
    | 'topicNumber'
    | 'topicTitle'
  >
): string {
  return [
    q.subject,
    q.paper,
    q.chapterNumber,
    q.chapterTitle,
    q.topicNumber,
    q.topicTitle,
  ]
    .map((part) => part.trim().toLowerCase())
    .join('__');
}

export function buildMistakeFileName(
  q: Pick<
    Question,
    | 'subject'
    | 'paper'
    | 'chapterNumber'
    | 'chapterTitle'
    | 'topicNumber'
    | 'topicTitle'
  >
): string {
  const subject = q.subject.trim() || 'General';
  const paper = q.paper.trim() || '1st Paper';
  const chNum = q.chapterNumber.trim() || '01';
  const chTitle = q.chapterTitle.trim() || 'Chapter';
  const topNum = q.topicNumber.trim() || '01';
  const topTitle = q.topicTitle.trim() || 'General';
  return `mistakes - ${subject} - ${paper} - Ch ${chNum} (${chTitle}) - Topic ${topNum} (${topTitle})`;
}

export function buildMistakeDownloadStem(group: {
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  topicNumber: string;
  topicTitle: string;
}): string {
  const clean = (s: string) =>
    s
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, '-');
  return [
    'mistakes',
    clean(group.subject),
    clean(group.paper),
    `Ch${clean(group.chapterNumber)}-${clean(group.chapterTitle)}`,
    `Topic${clean(group.topicNumber)}-${clean(group.topicTitle)}`,
  ]
    .filter(Boolean)
    .join('-');
}

function getQuestionSignature(q: Question): string {
  return `${q.chapterKey}::${q.text.trim().toLowerCase()}::${q.options
    .map((o) => o.text.trim().toLowerCase())
    .join('|')}`;
}

export function upsertMistake(
  prev: MistakeEntry[],
  question: Question,
  pickedKey: string,
  timestamp = Date.now()
): MistakeEntry[] {
  const fileKey = buildMistakeFileKey(question);
  const fileName = buildMistakeFileName(question);
  const sig = getQuestionSignature(question);

  const existingIndex = prev.findIndex(
    (entry) =>
      entry.mistakeFileKey === fileKey &&
      (entry.question.id === question.id ||
        getQuestionSignature(entry.question) === sig)
  );

  if (existingIndex !== -1) {
    return prev.map((entry, idx) =>
      idx === existingIndex
        ? {
            ...entry,
            question,
            lastPickedKey: pickedKey,
            wrongCount: entry.wrongCount + 1,
            lastWrongAt: timestamp,
            mistakeFileName: fileName,
          }
        : entry
    );
  }

  const nextEntry: MistakeEntry = {
    id: `mistake-${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    question,
    lastPickedKey: pickedKey,
    wrongCount: 1,
    lastWrongAt: timestamp,
    mistakeFileKey: fileKey,
    mistakeFileName: fileName,
  };

  return [nextEntry, ...prev];
}

export function groupMistakeFiles(mistakes: MistakeEntry[]): MistakeFileGroup[] {
  const map = new Map<string, MistakeFileGroup>();

  for (const entry of mistakes) {
    const q = entry.question;
    const fileKey = entry.mistakeFileKey || buildMistakeFileKey(q);
    const existing = map.get(fileKey);
    if (existing) {
      existing.items.push(entry);
    } else {
      map.set(fileKey, {
        fileKey,
        fileName: entry.mistakeFileName || buildMistakeFileName(q),
        downloadStem: buildMistakeDownloadStem(q),
        subject: q.subject,
        paper: q.paper,
        chapterNumber: q.chapterNumber,
        chapterTitle: q.chapterTitle,
        topicNumber: q.topicNumber,
        topicTitle: q.topicTitle,
        items: [entry],
      });
    }
  }

  const groups = Array.from(map.values()).map((g) => ({
    ...g,
    items: [...g.items].sort((a, b) =>
      compareQuestionsOrder(a.question, b.question)
    ),
  }));

  return groups.sort((a, b) => {
    const chCmp = compareChapters(a, b);
    if (chCmp !== 0) return chCmp;
    const topicNumCmp = compareNumericStrings(a.topicNumber, b.topicNumber);
    if (topicNumCmp !== 0) return topicNumCmp;
    return a.topicTitle.localeCompare(b.topicTitle);
  });
}
