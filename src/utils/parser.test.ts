import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_PHYSICS_TEXT,
  buildChapterKey,
  inferMetadataFromHint,
  parseMultipleFiles,
  parseQuestionsJson,
  parseQuestionsText,
  validateQuestion,
} from './parser';
import {
  DEFAULT_SETTINGS,
  buildQuizQuestions,
  calculateQuizScore,
  filterLibraryQuestions,
  formatScoreValue,
  getAvailableChapters,
  getAvailableSources,
  getAvailableTopicsForFilter,
} from './filters';
import {
  buildMistakeDownloadStem,
  buildMistakeFileName,
  groupMistakeFiles,
  upsertMistake,
} from './mistakes';
import {
  isQuestionSaved,
  sortSavedEntries,
  toggleSavedQuestion,
} from './saved';
import {
  STORAGE_QUOTA_BYTES,
  STORAGE_QUOTA_MB,
  calculateStoragePercent,
  estimateWorkspaceBytes,
  formatBytes,
} from './storage';
import type { MistakeEntry, Question, SavedEntry } from '../types';

test('parses sample bilingual Physics text with 18 questions, 2 topics, and 3 sources', () => {
  const parsed = parseQuestionsText(SAMPLE_PHYSICS_TEXT);
  assert.equal(parsed.subject, 'Physics');
  assert.equal(parsed.paper, '1st Paper');
  assert.equal(parsed.chapterNumber, '01');
  assert.equal(parsed.chapterTitle, 'ভৌত জগৎ ও পরিমাপ');
  assert.equal(parsed.declaredTotal, 162);
  assert.equal(parsed.topics.length, 2);
  assert.equal(parsed.questions.length, 18);
  assert.equal(
    parsed.questions.filter((q) => q.needsAttention).length,
    0
  );

  const sourceMap = new Map(parsed.sources.map((s) => [s.name, s.count]));
  assert.equal(sourceMap.get('MAT&DAT'), 6);
  assert.equal(sourceMap.get('অনুশীলনী'), 6);
  assert.equal(sourceMap.get('EXTRA'), 6);
});

test('flags malformed questions with missing options or correct answer', () => {
  const brokenText = `Physics 1st Paper - Chapter 01: ভৌত জগৎ ও পরিমাপ
TOPIC 1: Intro

01. Valid question? [Source: MAT&DAT]
(a) One (b) Two (c) Three (d) Four
উত্তর: (a) One

02. Missing answer question? [Source: অনুশীলনী]
(a) Alpha (b) Beta (c) Gamma (d) Delta

03. Missing options question? [Source: EXTRA]
উত্তর: (b)`;

  const parsed = parseQuestionsText(brokenText);
  assert.equal(parsed.questions.length, 3);
  const flagged = parsed.questions.filter((q) => q.needsAttention);
  assert.equal(flagged.length, 2);
  assert.equal(flagged[0].numberLabel, '02');
  assert.ok(flagged[0].issues.some((i) => i.toLowerCase().includes('answer')));
  assert.equal(flagged[1].numberLabel, '03');
  assert.ok(flagged[1].issues.some((i) => i.toLowerCase().includes('options')));

  const validCheck = validateQuestion(parsed.questions[0]);
  assert.equal(validCheck.needsAttention, false);
});

test('scopes topic dropdown strictly to the selected book chapter', () => {
  const ch1Key = buildChapterKey('Physics', '1st Paper', '01', 'ভৌত জগৎ ও পরিমাপ');
  const ch2Key = buildChapterKey('Physics', '1st Paper', '02', 'ভেক্টর');

  const library: Question[] = [
    {
      id: 'q1',
      numberLabel: '01',
      text: 'Ch1 Q1',
      options: [
        { key: 'a', text: 'A' },
        { key: 'b', text: 'B' },
      ],
      correctKey: 'a',
      source: 'MAT&DAT',
      subject: 'Physics',
      paper: '1st Paper',
      chapterNumber: '01',
      chapterTitle: 'ভৌত জগৎ ও পরিমাপ',
      chapterKey: ch1Key,
      topicNumber: '01',
      topicTitle: 'Chapter 1 Topic A',
      createdAt: 1,
    },
    {
      id: 'q2',
      numberLabel: '02',
      text: 'Ch2 Q1',
      options: [
        { key: 'a', text: 'A' },
        { key: 'b', text: 'B' },
      ],
      correctKey: 'b',
      source: 'অনুশীলনী',
      subject: 'Physics',
      paper: '1st Paper',
      chapterNumber: '02',
      chapterTitle: 'ভেক্টর',
      chapterKey: ch2Key,
      topicNumber: '01',
      topicTitle: 'Chapter 2 Vector Topic',
      createdAt: 2,
    },
  ];

  const allTopics = getAvailableTopicsForFilter(library, 'all', 'all', 'all');
  assert.equal(allTopics.length, 2);

  const ch1Topics = getAvailableTopicsForFilter(library, 'Physics', '1st Paper', ch1Key);
  assert.equal(ch1Topics.length, 1);
  assert.equal(ch1Topics[0].topicTitle, 'Chapter 1 Topic A');

  const ch2Topics = getAvailableTopicsForFilter(library, 'all', 'all', ch2Key);
  assert.equal(ch2Topics.length, 1);
  assert.equal(ch2Topics[0].topicTitle, 'Chapter 2 Vector Topic');
});

test('filters quiz questions by specific chapter and source (MAT&DAT / অনুশীলনী / EXTRA)', () => {
  const parsed = parseQuestionsText(SAMPLE_PHYSICS_TEXT);
  const ch1Key = parsed.questions[0].chapterKey;

  const sources = getAvailableSources(parsed.questions, 'all', 'all', ch1Key);
  assert.deepEqual(
    sources.map((s) => s.source),
    ['MAT&DAT', 'অনুশীলনী', 'EXTRA']
  );

  const matDatQuiz = buildQuizQuestions(parsed.questions, {
    chapterKey: ch1Key,
    source: 'MAT&DAT',
  });
  assert.equal(matDatQuiz.length, 6);
  assert.ok(matDatQuiz.every((q) => q.source === 'MAT&DAT'));

  const extraQuiz = buildQuizQuestions(parsed.questions, {
    chapterKey: ch1Key,
    source: 'EXTRA',
    limit: 4,
  });
  assert.equal(extraQuiz.length, 4);
  assert.ok(extraQuiz.every((q) => q.source === 'EXTRA'));
});

test('default workspace settings use dark mode and hide answers by default', () => {
  assert.equal(DEFAULT_SETTINGS.theme, 'dark');
  assert.equal(DEFAULT_SETTINGS.showAnswersByDefault, false);
});

test('orders chapters numerically regardless of import sequence (Ch 1, Ch 2, Ch 10)', () => {
  const makeQ = (chNum: string, title: string): Question => ({
    id: `id-${chNum}`,
    numberLabel: '01',
    text: `Q for ${chNum}`,
    options: [
      { key: 'a', text: 'A' },
      { key: 'b', text: 'B' },
    ],
    correctKey: 'a',
    source: 'MAT&DAT',
    subject: 'Physics',
    paper: '1st Paper',
    chapterNumber: chNum,
    chapterTitle: title,
    chapterKey: buildChapterKey('Physics', '1st Paper', chNum, title),
    topicNumber: '01',
    topicTitle: 'Topic 1',
    createdAt: 1,
  });

  // Imported out of order: 10, then 2, then 1
  const outOfOrder = [
    makeQ('10', 'আদর্শ গ্যাস'),
    makeQ('02', 'ভেক্টর'),
    makeQ('01', 'ভৌত জগৎ ও পরিমাপ'),
  ];

  const chapters = getAvailableChapters(outOfOrder, 'all', 'all');
  assert.deepEqual(
    chapters.map((c) => c.chapterNumber),
    ['01', '02', '10']
  );

  const filtered = filterLibraryQuestions(outOfOrder, {
    query: '',
    subject: 'all',
    paper: 'all',
    chapterKey: 'all',
    topicTitle: 'all',
    source: 'all',
  });
  assert.deepEqual(
    filtered.map((q) => q.chapterNumber),
    ['01', '02', '10']
  );
});

test('calculates -0.25 negative marking in exam mode and no penalty in practice mode', () => {
  const makeQ = (id: string, correctKey: string): Question => ({
    id,
    numberLabel: id,
    text: `Question ${id}`,
    options: [
      { key: 'a', text: 'A' },
      { key: 'b', text: 'B' },
    ],
    correctKey,
    source: 'MAT&DAT',
    subject: 'Physics',
    paper: '1st Paper',
    chapterNumber: '01',
    chapterTitle: 'ভৌত জগৎ ও পরিমাপ',
    chapterKey: 'Physics||1st Paper||01||ভৌত জগৎ ও পরিমাপ',
    topicNumber: '01',
    topicTitle: 'Topic 1',
    createdAt: 1,
  });

  const qs = [makeQ('q1', 'a'), makeQ('q2', 'b'), makeQ('q3', 'a'), makeQ('q4', 'b')];
  // 2 correct (q1, q2), 1 wrong (q3), 1 skipped (q4)
  const answers = { q1: 'a', q2: 'b', q3: 'b' };

  const examStats = calculateQuizScore(qs, answers, 'exam');
  assert.equal(examStats.correct, 2);
  assert.equal(examStats.wrong, 1);
  assert.equal(examStats.skipped, 1);
  assert.equal(examStats.penalty, 0.25);
  assert.equal(examStats.netScore, 1.75);
  assert.equal(examStats.percent, 44);
  assert.equal(formatScoreValue(examStats.netScore), '1.75');

  const practiceStats = calculateQuizScore(qs, answers, 'practice');
  assert.equal(practiceStats.penalty, 0);
  assert.equal(practiceStats.netScore, 2);
  assert.equal(practiceStats.percent, 50);

  // All wrong in exam mode produces negative netScore and 0% floor
  const allWrong = calculateQuizScore(qs, { q1: 'b', q2: 'a' }, 'exam');
  assert.equal(allWrong.netScore, -0.5);
  assert.equal(allWrong.percent, 0);
  assert.equal(formatScoreValue(allWrong.netScore), '-0.5');
});

test('parses exported JSON arrays, backup objects, and generic MCQ JSON files', () => {
  const exportedLibraryJson = JSON.stringify([
    {
      numberLabel: '01',
      text: 'ভেক্টর রাশি কোনটি?',
      options: [
        { key: 'a', text: 'দ্রুতি' },
        { key: 'b', text: 'বেগ' },
      ],
      correctKey: 'b',
      source: 'MAT&DAT',
      subject: 'Physics',
      paper: '1st Paper',
      chapterNumber: '02',
      chapterTitle: 'ভেক্টর',
      topicNumber: '01',
      topicTitle: 'ভেক্টর পরিচিতি',
    },
  ]);

  const parsedArr = parseQuestionsJson(exportedLibraryJson);
  assert.equal(parsedArr.ok, true);
  assert.equal(parsedArr.structure.questions.length, 1);
  assert.equal(parsedArr.structure.questions[0].chapterNumber, '02');
  assert.equal(parsedArr.structure.questions[0].correctKey, 'b');
  assert.equal(parsedArr.structure.questions[0].needsAttention, false);

  // Also works through parseQuestionsText auto-detection
  const autoDetected = parseQuestionsText(exportedLibraryJson);
  assert.equal(autoDetected.questions.length, 1);
  assert.equal(autoDetected.chapterTitle, 'ভেক্টর');

  // Backup format { library: [...] } and generic MCQ fields
  const genericAndBackup = JSON.stringify({
    subject: 'Chemistry',
    paper: '1st Paper',
    chapterNumber: '3',
    chapterTitle: 'মৌলের পর্যায়বৃত্ত ধর্ম',
    questions: [
      {
        question: 'Which orbital has spherical shape?',
        options: ['s', 'p', 'd', 'f'],
        answer: 's',
        source: 'EXTRA',
      },
      {
        question: 'Incomplete question without answer',
        options: { a: 'One', b: 'Two' },
      },
    ],
  });

  const parsedGeneric = parseQuestionsJson(genericAndBackup);
  assert.equal(parsedGeneric.ok, true);
  assert.equal(parsedGeneric.structure.questions.length, 2);
  assert.equal(parsedGeneric.structure.questions[0].correctKey, 'a');
  assert.equal(parsedGeneric.structure.questions[0].needsAttention, false);
  assert.equal(parsedGeneric.structure.questions[1].needsAttention, true);

  // Invalid JSON returns ok: false with error message
  const invalidRes = parseQuestionsJson('{bad json');
  assert.equal(invalidRes.ok, false);
  assert.ok(invalidRes.error);
});

test('saves wrong answers into mistakes files named by subject-paper-chapter-topic and deduplicates repeats', () => {
  const makeQ = (
    id: string,
    chNum: string,
    chTitle: string,
    topNum: string,
    topTitle: string
  ): Question => ({
    id,
    numberLabel: '01',
    text: `Question ${id}`,
    options: [
      { key: 'a', text: 'A' },
      { key: 'b', text: 'B' },
    ],
    correctKey: 'b',
    source: 'MAT&DAT',
    subject: 'Physics',
    paper: '1st Paper',
    chapterNumber: chNum,
    chapterTitle: chTitle,
    chapterKey: buildChapterKey('Physics', '1st Paper', chNum, chTitle),
    topicNumber: topNum,
    topicTitle: topTitle,
    createdAt: 1,
  });

  const qCh10 = makeQ('q10', '10', 'আদর্শ গ্যাস', '01', 'গ্যাস সূত্র');
  const qCh02 = makeQ('q02', '02', 'ভেক্টর', '02', 'ডট গুণন');

  assert.equal(
    buildMistakeFileName(qCh02),
    'mistakes - Physics - 1st Paper - Ch 02 (ভেক্টর) - Topic 02 (ডট গুণন)'
  );
  assert.equal(
    buildMistakeDownloadStem(qCh02),
    'mistakes-Physics-1st-Paper-Ch02-ভেক্টর-Topic02-ডট-গুণন'
  );

  let list: MistakeEntry[] = [];
  list = upsertMistake(list, qCh10, 'a', 100);
  list = upsertMistake(list, qCh02, 'a', 200);
  // Missing qCh02 a second time increments wrongCount instead of duplicating
  list = upsertMistake(list, qCh02, 'a', 300);

  assert.equal(list.length, 2);
  const ch02Entry = list.find((m) => m.question.id === 'q02');
  assert.equal(ch02Entry?.wrongCount, 2);
  assert.equal(ch02Entry?.lastWrongAt, 300);

  const grouped = groupMistakeFiles(list);
  assert.equal(grouped.length, 2);
  // Naturally ordered: Chapter 02 before Chapter 10
  assert.deepEqual(
    grouped.map((g) => g.chapterNumber),
    ['02', '10']
  );
});

test('toggles, deduplicates, and sorts saved questions across quiz modes', () => {
  const makeQ = (id: string, chNum: string, qNum: string): Question => ({
    id,
    numberLabel: qNum,
    text: `Saved Q ${id}`,
    options: [
      { key: 'a', text: 'One' },
      { key: 'b', text: 'Two' },
    ],
    correctKey: 'a',
    source: 'MAT&DAT',
    subject: 'Physics',
    paper: '1st Paper',
    chapterNumber: chNum,
    chapterTitle: `Chapter ${chNum}`,
    chapterKey: buildChapterKey('Physics', '1st Paper', chNum, `Chapter ${chNum}`),
    topicNumber: '01',
    topicTitle: 'Topic 1',
    createdAt: 1,
  });

  const q10 = makeQ('q10', '10', '01');
  const q02 = makeQ('q02', '02', '05');

  let saved: SavedEntry[] = [];
  assert.equal(isQuestionSaved(saved, q10), false);

  // Save q10 and q02
  saved = toggleSavedQuestion(saved, q10, 100);
  saved = toggleSavedQuestion(saved, q02, 200);
  assert.equal(saved.length, 2);
  assert.equal(isQuestionSaved(saved, q10), true);
  assert.equal(isQuestionSaved(saved, q02), true);

  // Sorting orders Chapter 02 before Chapter 10
  const sorted = sortSavedEntries(saved);
  assert.deepEqual(
    sorted.map((s) => s.question.chapterNumber),
    ['02', '10']
  );

  // Toggling q10 again removes it
  saved = toggleSavedQuestion(saved, q10, 300);
  assert.equal(saved.length, 1);
  assert.equal(isQuestionSaved(saved, q10), false);
  assert.equal(isQuestionSaved(saved, q02), true);
});

test('calculates storage quota percentage against 100 MB capacity', () => {
  assert.equal(STORAGE_QUOTA_MB, 100);
  assert.equal(STORAGE_QUOTA_BYTES, 100 * 1024 * 1024);
  assert.equal(calculateStoragePercent(0), 2);
  assert.equal(calculateStoragePercent(5 * 1024 * 1024), 5);
  assert.equal(calculateStoragePercent(50 * 1024 * 1024), 50);
  assert.equal(calculateStoragePercent(100 * 1024 * 1024), 100);
  assert.equal(calculateStoragePercent(150 * 1024 * 1024), 100);
  assert.equal(formatBytes(5 * 1024 * 1024), '5.00 MB');

  const est = estimateWorkspaceBytes({
    rawTextLength: 1000,
    libraryCount: 10000,
    mistakesCount: 50,
    savedCount: 25,
    settingsObj: DEFAULT_SETTINGS,
    sampleQuestionBytes: 400,
  });
  assert.ok(est > 4_000_000);
});

test('infers subject, paper, chapter, and topic accurately from filenames and varied English/Bangla headers', () => {
  const hint1 = inferMetadataFromHint('Physics_2nd_Paper_Ch_03_Current_Electricity.txt');
  assert.equal(hint1.subject, 'Physics');
  assert.equal(hint1.paper, '2nd Paper');
  assert.equal(hint1.chapterNumber, '03');
  assert.equal(hint1.chapterTitle, 'Current Electricity');

  const hint2 = inferMetadataFromHint('উচ্চতর_গণিত_২য়_পত্র_অধ্যায়_৪.txt');
  assert.equal(hint2.subject, 'Higher Math');
  assert.equal(hint2.paper, '2nd Paper');
  assert.equal(hint2.chapterNumber, '04');

  const variedText = `## Chemistry (2nd Paper), Ch-02: জৈব রসায়ন
### Type 1: হাইড্রোকার্বন (15)
01. অ্যালকেনের সাধারণ সংকেত কী? [Source: MAT&DAT]
(a) CnH2n+2 (b) CnH2n (c) CnH2n-2 (d) CnHn
উত্তর: (a) CnH2n+2

টপিক ২ঃ অ্যালকোহল ও ইথার [২০]
০২। ইথানলের সংকেত কোনটি? [Source: অনুশীলনী]
(a) CH3OH (b) C2H5OH (c) C3H7OH (d) HCHO
উত্তর: (b) C2H5OH`;

  const parsed = parseQuestionsText(variedText);
  assert.equal(parsed.subject, 'Chemistry');
  assert.equal(parsed.paper, '2nd Paper');
  assert.equal(parsed.chapterNumber, '02');
  assert.equal(parsed.chapterTitle, 'জৈব রসায়ন');
  assert.equal(parsed.topics.length, 2);
  assert.equal(parsed.topics[0].number, '01');
  assert.equal(parsed.topics[0].title, 'হাইড্রোকার্বন');
  assert.equal(parsed.topics[1].number, '02');
  assert.equal(parsed.topics[1].title, 'অ্যালকোহল ও ইথার');
});

test('parses multiple uploaded files and mid-document chapter transitions into separate subjects/chapters/topics', () => {
  const txtFileNoHeader = `TOPIC 1: Newton Laws
01. SI unit of force? [Source: MAT&DAT]
(a) Newton (b) Joule (c) Watt (d) Ohm
Answer: (a) Newton`;

  const banglaTxtMultiSection = `Biology 1st Paper - Chapter 01: কোষ ও এর গঠন
টপিক ১: কোষ প্রাচীর
০১। কোষ প্রাচীরের প্রধান উপাদান কী? [Source: অনুশীলনী]
(a) সেলুলোজ (b) কাইটিন (c) লিগনিন (d) পেকটিন
উত্তর: (a) সেলুলোজ

Biology 2nd Paper - Chapter 04: রক্ত ও সংবহন
Topic 1: লোহিত রক্তকণিকা
01. লোহিত রক্তকণিকার আয়ুষ্কাল কত দিন? [Source: EXTRA]
(a) ৬০ (b) ৯০ (c) ১২০ (d) ১৫০
উত্তর: (c) ১২০`;

  const jsonFile = JSON.stringify({
    questions: [
      {
        numberLabel: '01',
        text: 'What is the value of i^2?',
        options: [
          { key: 'a', text: '1' },
          { key: 'b', text: '-1' },
        ],
        correctKey: 'b',
        topicNumber: '01',
        topicTitle: 'Complex Numbers',
        source: 'EXTRA',
      },
    ],
  });

  const multi = parseMultipleFiles([
    { name: 'Physics_1st_Paper_Chapter_04_Newtonian_Mechanics.txt', content: txtFileNoHeader },
    { name: 'biology_notes.txt', content: banglaTxtMultiSection },
    { name: 'Higher_Math_2nd_Paper_Ch_03_Complex_Numbers.json', content: jsonFile },
  ]);

  assert.equal(multi.errors.length, 0);
  assert.equal(multi.structure.questions.length, 4);
  assert.equal(multi.structure.sections?.length, 4);

  const [qPhys, qBio1, qBio2, qMath] = multi.structure.questions;
  assert.equal(qPhys.subject, 'Physics');
  assert.equal(qPhys.paper, '1st Paper');
  assert.equal(qPhys.chapterNumber, '04');
  assert.equal(qPhys.chapterTitle, 'Newtonian Mechanics');
  assert.equal(qPhys.topicTitle, 'Newton Laws');

  assert.equal(qBio1.subject, 'Biology');
  assert.equal(qBio1.paper, '1st Paper');
  assert.equal(qBio1.chapterNumber, '01');
  assert.equal(qBio1.topicTitle, 'কোষ প্রাচীর');

  assert.equal(qBio2.subject, 'Biology');
  assert.equal(qBio2.paper, '2nd Paper');
  assert.equal(qBio2.chapterNumber, '04');
  assert.equal(qBio2.topicTitle, 'লোহিত রক্তকণিকা');

  assert.equal(qMath.subject, 'Higher Math');
  assert.equal(qMath.paper, '2nd Paper');
  assert.equal(qMath.chapterNumber, '03');
  assert.equal(qMath.topicTitle, 'Complex Numbers');
});

test('ranks most-matched questions first for non-contiguous, reordered, answer-based, and fuzzy queries', () => {
  const sample = parseQuestionsText(SAMPLE_PHYSICS_TEXT).questions;

  // 1. Non-contiguous multi-word query ("দৈর্ঘ্যের ছোট একক" skips "সর্বাপেক্ষা")
  const nonContiguous = filterLibraryQuestions(sample, {
    query: 'দৈর্ঘ্যের ছোট একক',
    subject: 'all',
    paper: 'all',
    chapterKey: 'all',
    topicTitle: 'all',
    source: 'all',
  });
  assert.ok(nonContiguous.length >= 1);
  assert.equal(nonContiguous[0].numberLabel, '32');

  // 2. Partial match with extra unmatched keyword ("পরীক্ষা প্রমাণিত অনুকল্প কেলভিন")
  // Q08 matches 3 words ("পরীক্ষা", "প্রমাণিত", "অনুকল্প"), ranking above single-word matches (e.g. Q06/Q07/Q21)
  const partialRanked = filterLibraryQuestions(sample, {
    query: 'পরীক্ষা প্রমাণিত অনুকল্প কেলভিন',
    subject: 'all',
    paper: 'all',
    chapterKey: 'all',
    topicTitle: 'all',
    source: 'all',
  });
  assert.ok(partialRanked.length >= 2);
  assert.equal(partialRanked[0].numberLabel, '08');

  // 3. Bangla spelling variation & hyphenless answer match ("প্রমানিত অনুকল্প", "অ্যাটোমিটার")
  const banglaFolded = filterLibraryQuestions(sample, {
    query: 'প্রমানিত অনুকল্প',
    subject: 'all',
    paper: 'all',
    chapterKey: 'all',
    topicTitle: 'all',
    source: 'all',
  });
  assert.ok(banglaFolded.length >= 1);
  assert.equal(banglaFolded[0].numberLabel, '08');

  const compactAnswer = filterLibraryQuestions(sample, {
    query: 'অ্যাটোমিটার',
    subject: 'all',
    paper: 'all',
    chapterKey: 'all',
    topicTitle: 'all',
    source: 'all',
  });
  assert.ok(compactAnswer.length >= 1);
  assert.equal(compactAnswer[0].numberLabel, '32');

  // 4. English typo & reordered terms on bilingual/English MCQs
  const englishSample: Question[] = [
    {
      id: 'en-1',
      numberLabel: '01',
      text: 'Which instrument measures electric current?',
      options: [
        { key: 'a', text: 'Ammeter' },
        { key: 'b', text: 'Voltmeter' },
      ],
      correctKey: 'a',
      source: 'MAT&DAT',
      subject: 'Physics',
      paper: '2nd Paper',
      chapterNumber: '03',
      chapterTitle: 'Current Electricity',
      chapterKey: buildChapterKey('Physics', '2nd Paper', '03', 'Current Electricity'),
      topicNumber: '01',
      topicTitle: 'Electrical Measurement',
      createdAt: 1,
    },
    {
      id: 'en-2',
      numberLabel: '02',
      text: 'SI unit of resistance is?',
      options: [
        { key: 'a', text: 'Ohm' },
        { key: 'b', text: 'Watt' },
      ],
      correctKey: 'a',
      source: 'MAT&DAT',
      subject: 'Physics',
      paper: '2nd Paper',
      chapterNumber: '03',
      chapterTitle: 'Current Electricity',
      chapterKey: buildChapterKey('Physics', '2nd Paper', '03', 'Current Electricity'),
      topicNumber: '02',
      topicTitle: 'Resistance',
      createdAt: 2,
    },
    {
      id: 'en-3',
      numberLabel: '03',
      text: 'Focal length of a plane mirror is?',
      options: [
        { key: 'a', text: 'Infinity' },
        { key: 'b', text: 'Zero' },
      ],
      correctKey: 'a',
      source: 'EXTRA',
      subject: 'Physics',
      paper: '2nd Paper',
      chapterNumber: '06',
      chapterTitle: 'Geometrical Optics',
      chapterKey: buildChapterKey('Physics', '2nd Paper', '06', 'Geometrical Optics'),
      topicNumber: '01',
      topicTitle: 'Mirrors',
      createdAt: 3,
    },
  ];

  const typoMatched = filterLibraryQuestions(englishSample, {
    query: 'electrc curent ametter',
    subject: 'all',
    paper: 'all',
    chapterKey: 'all',
    topicTitle: 'all',
    source: 'all',
  });
  assert.equal(typoMatched.length, 2);
  assert.equal(typoMatched[0].id, 'en-1');
  assert.equal(typoMatched[1].id, 'en-2');
});
