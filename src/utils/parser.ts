import type {
  DraftQuestion,
  OptionItem,
  ParsedSourceSummary,
  ParsedStructure,
  ParsedTopicSummary,
  Question,
} from '../types';

export const SAMPLE_PHYSICS_TEXT = `Physics 1st Paper - Chapter 01: ভৌত জগৎ ও পরিমাপ
Source: Physics_1st_Paper_Chapter_1.pdf (মেডিকেল মাস্টার প্রশ্নব্যাংক, প্রশ্নসংখ্যা: ২৪২)
Filter: Only [MAT:...] or [DAT:...] or [ইসহাক স্যার] - MCQ with options + correct answer
Source labels: MAT&DAT = বিগত মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষার প্রশ্ন | অনুশীলনী = বিভিন্ন লেখকের মূল বইয়ের অনুশীলনীর প্রশ্ন | EXTRA = বিভিন্ন মূল বইয়ের তথ্যভিত্তিক সম্ভাব্য প্রশ্ন
CORRECTED TOTAL: 162 (MAT&DAT: 22, অনুশীলনী: 68, EXTRA: 72) - Q140 removed (তপন স্যার)

TOPIC 1: ভৌত জগতের প্রকৃতি, পদার্থবিজ্ঞানের পরিসর ও বিস্ময়কর অবদান, পদার্থবিজ্ঞানের কতিপয় বিষয় (15)
================================================================

০১। পদার্থবিদ্যার আওতায় আসে না কোনটি? [MAT: 19-20] [Source: MAT&DAT]
(a) Astronomy (b) Anthropometry (c) Electromagnetism (d) Thermodynamics
উত্তর: (b) Anthropometry

০২। নিচের কোনটিতে পদার্থবিদ্যা লব্ধ জ্ঞান চিকিৎসা বিদ্যায় প্রয়োগ করা হয় না? [MAT: 19-20] [Source: MAT&DAT]
(a) Biometric attendance (b) X-ray (c) Magnetic Resonance Imaging (d) Ultrasound
উত্তর: (a) Biometric attendance

০৩। বিনা প্রমাণে কোন কিছু মেনে নেওয়াকে বলে- [DAT: 19-20] [Source: MAT&DAT]
(a) ধারণা (b) স্বীকার্য (c) নীতি (d) তত্ত্ব
উত্তর: (b) স্বীকার্য

০৪। কোন দুটি ভৌত জগতের উপাদান? [ইসহাক স্যার] [Source: অনুশীলনী]
(a) সময় ও ত্বরণ (b) ভর ও স্থান (c) স্থান ও বেগ (d) ভর ও তাপমাত্রা
উত্তর: (b) ভর ও স্থান

০৫। স্বতঃসিদ্ধ বা স্বীকার্য কী? [ইসহাক স্যার] [Source: অনুশীলনী]
(a) গাণিতিক যুক্তি (b) কোনো ধারণা বা তত্ত্ব (c) বৈজ্ঞানিক পরীক্ষায় প্রমাণিত (d) পরীক্ষণের সার-সংক্ষেপ
উত্তর: (b) কোনো ধারণা বা তত্ত্ব

০৬। তত্ত্ব কী বিষয়ের উপর ভিত্তি করে গড়ে উঠে? [ইসহাক স্যার] [Source: অনুশীলনী]
(a) নীতি (b) অনুকল্প (c) অনুমিতি (d) পদ্ধতি
উত্তর: (b) অনুকল্প

০৭। একটি আদর্শ বা যুক্তিপূর্ণ আচরণ ভিত্তি যার সাপেক্ষে অন্যান্য বিষয় তুলনা, বিচার বিশ্লেষণ ও পরিমাপ করা হয় তাকে কী বলে? [ইসহাক স্যার] [Source: অনুশীলনী]
(a) সূত্র (b) নীতি (c) অনুকল্প (d) স্বীকার্য
উত্তর: (b) নীতি

০৮। পরীক্ষা দ্বারা প্রমাণিত অনুকল্পকে বলে- [ইসহাক স্যার] [Source: অনুশীলনী]
(a) নীতি (b) স্বীকার্য (c) সূত্র (d) তত্ত্ব
উত্তর: (d) তত্ত্ব

০৯। পদার্থবিজ্ঞানের ভিত্তির সাধারণ সূত্রগুলোকে কী বলা হয়? [ইসহাক স্যার] [Source: অনুশীলনী]
(a) নীতি (b) ধারণা (c) অনুমিতি (d) স্বীকার্য
উত্তর: (a) নীতি

১৬। ভৌত জগৎ কতটি উপাদানের সমন্বয়ে তৈরি? [ইসহাক স্যার] [Source: EXTRA]
(a) 1 (b) 2 (c) 3 (d) 4
উত্তর: (d) 4

১৭। পদার্থের সাধারণ ধর্ম নয় কোনটি? [ইসহাক স্যার] [Source: EXTRA]
(a) ওজন (b) বিস্তৃতি (c) দৃঢ়তা (d) রোধ
উত্তর: (c) দৃঢ়তা

১৮। তরল পদার্থের বিশেষ ধর্ম কোনটি? [ইসহাক স্যার] [Source: EXTRA]
(a) ওজন (b) বিস্তৃতি (c) সান্দ্রতা (d) ভস্কুতা
উত্তর: (c) সান্দ্রতা

১৯। কোনটি সঠিক নয়? [ইসহাক স্যার] [Source: EXTRA]
(a) বায়ুর চাপ মাপার যন্ত্র-বারোমিটার (b) উষ্ণতা মাপার যন্ত্র-থার্মোমিটার (c) জলীয় বাষ্প মাপার যন্ত্র-হাইগ্রোমিটার (d) পরমাণুর নিউক্লিয়াস ভাঙার পরিমাপ জানা আমরা হাইগ্রোমিটার নামক যন্ত্র ব্যবহার করি।
উত্তর: (c) [বইয়ে বৃত্ত দিয়ে (c) দেওয়া আছে]

২০। "তাপ এক প্রকার শক্তি" -এটি একটি- [ইসহাক স্যার] [Source: EXTRA]
(a) নীতি (b) অনুকল্প (c) ধারণা (d) তত্ত্ব
উত্তর: (c) ধারণা

২১। কোনটি সত্য? [ইসহাক স্যার] [Source: EXTRA]
(a) সকল অনুকল্প তত্ত্ব নয় (b) সকল অনুকল্প সূত্র (c) সকল সূত্র অনুকল্প নয় (d) সকল তত্ত্ব অনুকল্প নয়
উত্তর: (a) সকল অনুকল্প তত্ত্ব নয়

================================================================
TOPIC 2: ভৌত রাশির একক ও মাত্রা (72)
================================================================

৩১। এক আলোকবর্ষ সমান- [MAT: 24-25; DAT: 20-21] [Source: MAT&DAT]
(a) ৯.৪ × ১০১৬ কিমি (b) ৯.৪ × ১০১৪ কিমি (c) ৯.৪ × ১০১২ কিমি (d) ৯.৪ × ১০১০ কিমি
উত্তর: (c) ৯.৪ × ১০১২ কিমি

৩২। নিচের কোনটি দৈর্ঘ্যের সর্বাপেক্ষা ছোট একক? [DAT: 23-24] [Source: MAT&DAT]
(a) অ্যাংস্ট্রম (b) মিলি মাইক্রোন (c) অ্যাটো-মিটার (d) ন্যানোমিটার
উত্তর: (c) অ্যাটো-মিটার

৩৩। নিচের কোনটি নিউটনীয় বা চিরায়ত বলবিদ্যায় অপরিবর্তনীয় নয়? [MAT: 22-23] [Source: MAT&DAT]
(a) বেগ (b) কাল (c) ভর (d) স্থান
উত্তর: (a) বেগ`;

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const BENGALI_OPTION_MAP: Record<string, string> = {
  'ক': 'a',
  'খ': 'b',
  'গ': 'c',
  'ঘ': 'd',
};

export function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => BENGALI_DIGITS[d] ?? d);
}

export function normalizeOptionKey(rawKey: string): string {
  const trimmed = rawKey.trim().toLowerCase();
  return BENGALI_OPTION_MAP[trimmed] ?? trimmed;
}

export function buildChapterKey(
  subject: string,
  paper: string,
  chapterNumber: string,
  chapterTitle: string
): string {
  return [subject, paper, chapterNumber, chapterTitle]
    .map((s) => s.trim().toLowerCase())
    .join('__');
}

export function validateQuestion(q: Pick<Question, 'text' | 'options' | 'correctKey'>): {
  issues: string[];
  needsAttention: boolean;
} {
  const issues: string[] = [];
  if (!q.text || !q.text.trim()) {
    issues.push('Missing question text');
  }
  const nonEmptyOptions = q.options.filter((opt) => opt.text.trim().length > 0);
  if (nonEmptyOptions.length < 2) {
    issues.push('Missing options (at least 2 required)');
  } else if (nonEmptyOptions.length !== q.options.length) {
    issues.push('One or more option labels are empty');
  }
  const hasValidAnswer =
    Boolean(q.correctKey) &&
    nonEmptyOptions.some(
      (opt) => opt.key.toLowerCase() === q.correctKey.toLowerCase()
    );
  if (!hasValidAnswer) {
    issues.push('Missing correct answer');
  }
  return {
    issues,
    needsAttention: issues.length > 0,
  };
}

export function formatNumberLabel(rawNum: string, fallbackIndex: number): string {
  const ascii = toAsciiDigits(rawNum).trim();
  const parsed = Number.parseInt(ascii, 10);
  if (Number.isFinite(parsed)) {
    return String(parsed).padStart(2, '0');
  }
  return String(fallbackIndex).padStart(2, '0');
}

function parseHeaderMetadata(lines: string[]): {
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  declaredTotal: number | null;
} {
  let subject = 'General';
  let paper = '1st Paper';
  let chapterNumber = '01';
  let chapterTitle = 'Imported Chapter';
  let declaredTotal: number | null = null;

  const topLines = lines.slice(0, 15);
  for (const rawLine of topLines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match: Physics 1st Paper - Chapter 01: ভৌত জগৎ ও পরিমাপ
    const fullHeaderMatch = line.match(
      /^([A-Za-z\u0980-\u09FF\s]+?)(?:\s+(1st\s*Paper|2nd\s*Paper|১ম\s*পত্র|২য়\s*পত্র))?\s*[-–—:|]\s*(?:Chapter|অধ্যায়)\s*([0-9০-৯]+)\s*[:\-–—]\s*(.+)$/i
    );
    if (fullHeaderMatch) {
      subject = fullHeaderMatch[1].trim() || subject;
      if (fullHeaderMatch[2]) {
        const p = fullHeaderMatch[2].trim();
        paper = p.includes('2') || p.includes('২') ? '2nd Paper' : '1st Paper';
      }
      chapterNumber = formatNumberLabel(fullHeaderMatch[3], 1);
      chapterTitle = fullHeaderMatch[4].trim();
      continue;
    }

    // Match: Chapter 01: Title
    const chapterOnlyMatch = line.match(
      /^(?:Chapter|অধ্যায়)\s*([0-9০-৯]+)\s*[:\-–—]\s*(.+)$/i
    );
    if (chapterOnlyMatch) {
      chapterNumber = formatNumberLabel(chapterOnlyMatch[1], 1);
      chapterTitle = chapterOnlyMatch[2].trim();
      continue;
    }

    // Match: Subject: Physics / Paper: 1st Paper
    const subjectLine = line.match(/^Subject\s*[:\-]\s*(.+)$/i);
    if (subjectLine) {
      subject = subjectLine[1].trim();
      continue;
    }

    // Match: CORRECTED TOTAL: 162 ... or Total: 50
    const totalMatch = line.match(
      /(?:CORRECTED\s+TOTAL|TOTAL\s+QUESTIONS?)\s*[:\-]\s*([0-9০-৯]+)/i
    );
    if (totalMatch) {
      const n = Number.parseInt(toAsciiDigits(totalMatch[1]), 10);
      if (Number.isFinite(n)) {
        declaredTotal = n;
      }
    }
  }

  // Fallback subject inference from line 1 if still General
  if (subject === 'General' && topLines.length > 0) {
    const first = topLines.find((l) => l.trim().length > 0)?.trim() ?? '';
    const subjHint = first.match(
      /\b(Physics|Chemistry|Biology|Math|Mathematics|English|Bangla|ICT|পদার্থবিজ্ঞান|রসায়ন|জীববিজ্ঞান)\b/i
    );
    if (subjHint) {
      subject = subjHint[1];
    }
    if (/\b2nd\s*paper\b|২য়\s*পত্র/i.test(first)) {
      paper = '2nd Paper';
    }
  }

  return { subject, paper, chapterNumber, chapterTitle, declaredTotal };
}

function extractOptionsFromBlock(blockText: string): {
  promptPart: string;
  options: OptionItem[];
} {
  const optionRegex = /\(([a-dA-Dকখগঘ])\)\s*/g;
  const matches = [...blockText.matchAll(optionRegex)];
  if (matches.length === 0) {
    // Also check "a) ... b) ..." without opening paren
    const altRegex = /(?:^|\s)([a-dA-Dকখগঘ])\)\s+/g;
    const altMatches = [...blockText.matchAll(altRegex)];
    if (altMatches.length === 0) {
      return { promptPart: blockText.trim(), options: [] };
    }
    const promptPart = blockText.slice(0, altMatches[0].index ?? 0).trim();
    const options: OptionItem[] = [];
    for (let i = 0; i < altMatches.length; i++) {
      const start = (altMatches[i].index ?? 0) + altMatches[i][0].length;
      const end =
        i + 1 < altMatches.length
          ? (altMatches[i + 1].index ?? blockText.length)
          : blockText.length;
      options.push({
        key: normalizeOptionKey(altMatches[i][1]),
        text: blockText.slice(start, end).trim(),
      });
    }
    return { promptPart, options };
  }

  const promptPart = blockText.slice(0, matches[0].index ?? 0).trim();
  const options: OptionItem[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = (matches[i].index ?? 0) + matches[i][0].length;
    const end =
      i + 1 < matches.length
        ? (matches[i + 1].index ?? blockText.length)
        : blockText.length;
    options.push({
      key: normalizeOptionKey(matches[i][1]),
      text: blockText.slice(start, end).replace(/\s+/g, ' ').trim(),
    });
  }
  return { promptPart, options };
}

function extractAnswerFromLines(lines: string[]): {
  bodyWithoutAnswer: string;
  correctKey: string;
  answerNote?: string;
} {
  const remaining: string[] = [];
  let correctKey = '';
  let answerNote: string | undefined;

  for (const line of lines) {
    const ansMatch = line.match(
      /^\s*(?:উত্তর|Answer|Ans)\s*[:ঃ\-–—]\s*(.+)$/i
    );
    if (ansMatch) {
      const ansBody = ansMatch[1].trim();
      const keyMatch = ansBody.match(/^\(?([a-dA-Dকখগঘ])\)?/);
      if (keyMatch) {
        correctKey = normalizeOptionKey(keyMatch[1]);
      }
      const bracketNote = ansBody.match(/\[([^\]]+)\]/);
      if (bracketNote) {
        answerNote = bracketNote[1].trim();
      }
    } else {
      remaining.push(line);
    }
  }

  return {
    bodyWithoutAnswer: remaining.join('\n').trim(),
    correctKey,
    answerNote,
  };
}

function extractTagsAndSource(prompt: string): {
  cleanText: string;
  source: string;
  examTag?: string;
} {
  let text = prompt.trim();
  let source = 'General';
  const examTags: string[] = [];

  // Extract [Source: ...]
  text = text.replace(/\[Source\s*:\s*([^\]]+)\]/gi, (_, rawSrc: string) => {
    const normalized = rawSrc.trim();
    if (normalized) {
      source = normalized;
    }
    return '';
  });

  // Extract remaining bracketed tags like [MAT: 19-20], [DAT: 23-24], [ইসহাক স্যার]
  text = text.replace(/\[([^\]]+)\]/g, (_, tagContent: string) => {
    const trimmed = tagContent.trim();
    if (trimmed) {
      examTags.push(trimmed);
    }
    return '';
  });

  return {
    cleanText: text.replace(/\s+/g, ' ').trim(),
    source,
    examTag: examTags.length > 0 ? examTags.join(' · ') : undefined,
  };
}

export interface JsonParseResult {
  ok: boolean;
  error?: string;
  structure: ParsedStructure;
}

function emptyStructure(
  overrides?: Partial<{
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }>
): ParsedStructure {
  return {
    subject: overrides?.subject?.trim() || 'General',
    paper: overrides?.paper?.trim() || '1st Paper',
    chapterNumber: overrides?.chapterNumber?.trim() || '01',
    chapterTitle: overrides?.chapterTitle?.trim() || 'Imported Chapter',
    declaredTotal: null,
    topics: [],
    sources: [],
    questions: [],
  };
}

function normalizeJsonOptions(rawOptions: unknown): OptionItem[] {
  if (Array.isArray(rawOptions)) {
    return rawOptions
      .map((item, idx): OptionItem | null => {
        const fallbackKey = String.fromCharCode(97 + idx);
        if (typeof item === 'string') {
          return { key: fallbackKey, text: item.trim() };
        }
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          const rawKey = String(obj.key ?? obj.label ?? fallbackKey);
          const text = String(obj.text ?? obj.value ?? obj.option ?? '').trim();
          return {
            key: normalizeOptionKey(rawKey) || fallbackKey,
            text,
          };
        }
        return null;
      })
      .filter((x): x is OptionItem => x !== null);
  }

  if (rawOptions && typeof rawOptions === 'object') {
    return Object.entries(rawOptions as Record<string, unknown>).map(
      ([rawKey, val]) => ({
        key: normalizeOptionKey(rawKey),
        text: String(val ?? '').trim(),
      })
    );
  }

  return [];
}

function resolveJsonCorrectKey(rawAnswer: unknown, options: OptionItem[]): string {
  if (rawAnswer === null || rawAnswer === undefined) return '';
  const rawStr = String(rawAnswer).trim();
  if (!rawStr) return '';

  const keyMatch = rawStr.match(/^\(?([a-dA-Dকখগঘ])\)?(?:\s|$|[.)])/);
  if (keyMatch) {
    return normalizeOptionKey(keyMatch[1]);
  }

  const normalized = normalizeOptionKey(rawStr);
  if (options.some((o) => o.key.toLowerCase() === normalized)) {
    return normalized;
  }

  const byText = options.find(
    (o) => o.text.trim().toLowerCase() === rawStr.toLowerCase()
  );
  if (byText) {
    return byText.key;
  }

  return normalized;
}

export function parseQuestionsJson(
  jsonText: string,
  overrides?: Partial<{
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }>
): JsonParseResult {
  let parsedData: unknown;
  try {
    parsedData = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON file. Please check the syntax or export a fresh .json file from Qurio.',
      structure: emptyStructure(overrides),
    };
  }

  let rawItems: unknown[] = [];
  let rootMeta: Record<string, unknown> = {};

  if (Array.isArray(parsedData)) {
    rawItems = parsedData;
  } else if (parsedData && typeof parsedData === 'object') {
    const obj = parsedData as Record<string, unknown>;
    rootMeta = obj;
    if (Array.isArray(obj.library)) {
      rawItems = obj.library;
    } else if (Array.isArray(obj.questions)) {
      rawItems = obj.questions;
    } else if (typeof obj.text === 'string' || typeof obj.question === 'string') {
      rawItems = [obj];
    }
  }

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return {
      ok: false,
      error: 'No questions found in this JSON file. Expected a list of MCQ objects or a Qurio JSON export.',
      structure: emptyStructure(overrides),
    };
  }

  const topicCounts = new Map<string, ParsedTopicSummary>();
  const sourceCounts = new Map<string, number>();
  const questions: DraftQuestion[] = [];
  const baseTimestamp = Date.now();

  for (let index = 0; index < rawItems.length; index++) {
    const entry = rawItems[index];
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;

    const text = String(
      item.text ?? item.question ?? item.prompt ?? item.title ?? ''
    ).trim();
    const options = normalizeJsonOptions(item.options ?? item.choices);
    const correctKey = resolveJsonCorrectKey(
      item.correctKey ?? item.answer ?? item.correctAnswer ?? item.correct ?? item.ans,
      options
    );

    const subject =
      overrides?.subject?.trim() ||
      String(item.subject ?? rootMeta.subject ?? 'General').trim() ||
      'General';
    const paper =
      overrides?.paper?.trim() ||
      String(item.paper ?? rootMeta.paper ?? '1st Paper').trim() ||
      '1st Paper';
    const rawChapterNum =
      overrides?.chapterNumber?.trim() ||
      String(item.chapterNumber ?? rootMeta.chapterNumber ?? '01');
    const chapterNumber = formatNumberLabel(rawChapterNum, 1);
    const chapterTitle =
      overrides?.chapterTitle?.trim() ||
      String(item.chapterTitle ?? rootMeta.chapterTitle ?? 'Imported Chapter').trim() ||
      'Imported Chapter';
    const chapterKey = buildChapterKey(subject, paper, chapterNumber, chapterTitle);

    const topicNumber = formatNumberLabel(
      String(item.topicNumber ?? item.topicNo ?? '01'),
      1
    );
    const topicTitle =
      String(item.topicTitle ?? item.topic ?? 'General').trim() || 'General';
    const source = String(item.source ?? 'General').trim() || 'General';
    const numberLabel = formatNumberLabel(
      String(item.numberLabel ?? item.number ?? item.no ?? index + 1),
      index + 1
    );

    const examTag = item.examTag ? String(item.examTag).trim() : undefined;
    const answerNote = item.answerNote
      ? String(item.answerNote).trim()
      : undefined;

    const validation = validateQuestion({ text, options, correctKey });

    sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + 1);
    const tKey = `${topicNumber}::${topicTitle}`;
    const existingTopic = topicCounts.get(tKey);
    if (existingTopic) {
      existingTopic.count += 1;
    } else {
      topicCounts.set(tKey, {
        number: topicNumber,
        title: topicTitle,
        count: 1,
      });
    }

    questions.push({
      id: `draft-json-${index}-${numberLabel}`,
      numberLabel,
      text,
      options,
      correctKey,
      answerNote,
      examTag,
      source,
      subject,
      paper,
      chapterNumber,
      chapterTitle,
      chapterKey,
      topicNumber,
      topicTitle,
      createdAt:
        typeof item.createdAt === 'number' ? item.createdAt : baseTimestamp + index,
      issues: validation.issues,
      needsAttention: validation.needsAttention,
      selected: !validation.needsAttention,
    });
  }

  if (questions.length === 0) {
    return {
      ok: false,
      error: 'No valid question objects found in this JSON file.',
      structure: emptyStructure(overrides),
    };
  }

  const first = questions[0];
  return {
    ok: true,
    structure: {
      subject: overrides?.subject?.trim() || first.subject,
      paper: overrides?.paper?.trim() || first.paper,
      chapterNumber: overrides?.chapterNumber?.trim() || first.chapterNumber,
      chapterTitle: overrides?.chapterTitle?.trim() || first.chapterTitle,
      declaredTotal: null,
      topics: Array.from(topicCounts.values()),
      sources: Array.from(sourceCounts.entries()).map(([name, count]) => ({
        name,
        count,
      })),
      questions,
    },
  };
}

export function parseQuestionsText(
  rawText: string,
  overrides?: Partial<{
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }>
): ParsedStructure {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const jsonResult = parseQuestionsJson(trimmed, overrides);
    if (jsonResult.ok) {
      return jsonResult.structure;
    }
    return emptyStructure(overrides);
  }

  const normalizedText = rawText.replace(/\r\n/g, '\n');
  const lines = normalizedText.split('\n');
  const meta = parseHeaderMetadata(lines);

  const subject = overrides?.subject?.trim() || meta.subject;
  const paper = overrides?.paper?.trim() || meta.paper;
  const chapterNumber = overrides?.chapterNumber?.trim() || meta.chapterNumber;
  const chapterTitle = overrides?.chapterTitle?.trim() || meta.chapterTitle;
  const chapterKey = buildChapterKey(subject, paper, chapterNumber, chapterTitle);

  const topicRegex =
    /^\s*(?:TOPIC|টপিক)\s*([0-9০-৯]+)?\s*[:\-–—]\s*(.+?)(?:\s*\(([0-9০-৯]+)\))?\s*$/i;
  const questionStartRegex = /^\s*([0-9০-৯]+)\s*[।.)]\s*(.*)$/;
  const dividerRegex = /^[=\-_]{4,}$/;

  let currentTopicNumber = '01';
  let currentTopicTitle = 'General';

  interface RawBlock {
    numberLabel: string;
    topicNumber: string;
    topicTitle: string;
    lines: string[];
  }

  const blocks: RawBlock[] = [];
  let activeBlock: RawBlock | null = null;
  const seenTopics = new Map<string, ParsedTopicSummary>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || dividerRegex.test(line)) {
      continue;
    }

    const topicMatch = line.match(topicRegex);
    if (topicMatch) {
      if (activeBlock) {
        blocks.push(activeBlock);
        activeBlock = null;
      }
      currentTopicNumber = topicMatch[1]
        ? formatNumberLabel(topicMatch[1], seenTopics.size + 1)
        : String(seenTopics.size + 1).padStart(2, '0');
      currentTopicTitle = topicMatch[2].trim();
      const topicMapKey = `${currentTopicNumber}::${currentTopicTitle}`;
      if (!seenTopics.has(topicMapKey)) {
        seenTopics.set(topicMapKey, {
          number: currentTopicNumber,
          title: currentTopicTitle,
          count: 0,
        });
      }
      continue;
    }

    const qStart = line.match(questionStartRegex);
    if (qStart) {
      if (activeBlock) {
        blocks.push(activeBlock);
      }
      activeBlock = {
        numberLabel: formatNumberLabel(qStart[1], blocks.length + 1),
        topicNumber: currentTopicNumber,
        topicTitle: currentTopicTitle,
        lines: [qStart[2]],
      };
      continue;
    }

    if (activeBlock) {
      activeBlock.lines.push(line);
    }
  }

  if (activeBlock) {
    blocks.push(activeBlock);
  }

  const sourceCounts = new Map<string, number>();
  const topicCounts = new Map<string, ParsedTopicSummary>();

  for (const [k, v] of seenTopics.entries()) {
    topicCounts.set(k, { ...v, count: 0 });
  }

  const baseTimestamp = Date.now();
  const questions: DraftQuestion[] = blocks.map((block, index) => {
    const { bodyWithoutAnswer, correctKey, answerNote } = extractAnswerFromLines(
      block.lines
    );
    const { promptPart, options } = extractOptionsFromBlock(bodyWithoutAnswer);
    const { cleanText, source, examTag } = extractTagsAndSource(promptPart);

    const validation = validateQuestion({
      text: cleanText,
      options,
      correctKey,
    });

    sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + 1);

    const tKey = `${block.topicNumber}::${block.topicTitle}`;
    const existingTopic = topicCounts.get(tKey);
    if (existingTopic) {
      existingTopic.count += 1;
    } else {
      topicCounts.set(tKey, {
        number: block.topicNumber,
        title: block.topicTitle,
        count: 1,
      });
    }

    return {
      id: `draft-${index}-${block.numberLabel}`,
      numberLabel: block.numberLabel,
      text: cleanText,
      options,
      correctKey,
      answerNote,
      examTag,
      source,
      subject,
      paper,
      chapterNumber,
      chapterTitle,
      chapterKey,
      topicNumber: block.topicNumber,
      topicTitle: block.topicTitle,
      createdAt: baseTimestamp + index,
      issues: validation.issues,
      needsAttention: validation.needsAttention,
      selected: !validation.needsAttention,
    };
  });

  const topics: ParsedTopicSummary[] = Array.from(topicCounts.values()).filter(
    (t) => t.count > 0 || seenTopics.size > 0
  );

  const sources: ParsedSourceSummary[] = Array.from(sourceCounts.entries()).map(
    ([name, count]) => ({ name, count })
  );

  return {
    subject,
    paper,
    chapterNumber,
    chapterTitle,
    declaredTotal: meta.declaredTotal,
    topics,
    sources,
    questions,
  };
}

export function formatQuestionsAsText(questions: Question[]): string {
  if (questions.length === 0) return '';
  const first = questions[0];
  const header = `${first.subject} ${first.paper} - Chapter ${first.chapterNumber}: ${first.chapterTitle}\n`;
  const byTopic = new Map<string, Question[]>();
  for (const q of questions) {
    const key = `TOPIC ${q.topicNumber}: ${q.topicTitle}`;
    const list = byTopic.get(key) ?? [];
    list.push(q);
    byTopic.set(key, list);
  }

  const sections: string[] = [header];
  for (const [topicHeader, qs] of byTopic.entries()) {
    sections.push(`\n${topicHeader} (${qs.length})`);
    sections.push('================================================================');
    for (const q of qs) {
      const tagStr = q.examTag ? ` [${q.examTag}]` : '';
      const srcStr = q.source ? ` [Source: ${q.source}]` : '';
      const optStr = q.options.map((o) => `(${o.key}) ${o.text}`).join(' ');
      const correctOpt = q.options.find((o) => o.key === q.correctKey);
      const ansStr = correctOpt
        ? `উত্তর: (${correctOpt.key}) ${correctOpt.text}`
        : `উত্তর: (${q.correctKey})`;
      sections.push(`\n${q.numberLabel}. ${q.text}${tagStr}${srcStr}\n${optStr}\n${ansStr}`);
    }
  }
  return sections.join('\n');
}
