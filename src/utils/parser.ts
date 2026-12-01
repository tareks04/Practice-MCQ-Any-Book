import type {
  DraftQuestion,
  OptionItem,
  ParsedSectionSummary,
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

const SUBJECT_PATTERNS: Array<{ regex: RegExp; canonical?: string }> = [
  { regex: /\b(Higher\s+Math(?:ematics)?)\b/i, canonical: 'Higher Math' },
  { regex: /\b(General\s+Knowledge)\b/i, canonical: 'General Knowledge' },
  { regex: /উচ্চতর\s*গণিত/, canonical: 'Higher Math' },
  { regex: /সাধারণ\s*জ্ঞান/, canonical: 'সাধারণ জ্ঞান' },
  { regex: /তথ্য\s*ও\s*যোগাযোগ\s*প্রযুক্তি/, canonical: 'ICT' },
  { regex: /\b(Physics|Chemistry|Biology|Botany|Zoology|Mathematics|Math|English|Bangla|ICT|Statistics|Economics|Accounting|Finance)\b/i },
  { regex: /(পদার্থবিজ্ঞান|পদার্থ|রসায়ন|রসায়ন|জীববিজ্ঞান|উদ্ভিদবিজ্ঞান|প্রাণিবিজ্ঞান|গণিত|বাংলা|ইংরেজি|আইসিটি|অর্থনীতি|পরিসংখ্যান)/ },
];

const BENGALI_ORDINAL_CHAPTERS: Array<[RegExp, string]> = [
  [/প্রথম\s*অধ্যায়/, '01'],
  [/দ্বিতীয়\s*অধ্যায়/, '02'],
  [/তৃতীয়\s*অধ্যায়/, '03'],
  [/চতুর্থ\s*অধ্যায়/, '04'],
  [/পঞ্চম\s*অধ্যায়/, '05'],
  [/ষষ্ঠ\s*অধ্যায়/, '06'],
  [/সপ্তম\s*অধ্যায়/, '07'],
  [/অষ্টম\s*অধ্যায়/, '08'],
  [/নবম\s*অধ্যায়/, '09'],
  [/দশম\s*অধ্যায়/, '10'],
  [/একাদশ\s*অধ্যায়/, '11'],
  [/দ্বাদশ\s*অধ্যায়/, '12'],
];

function normalizePaperLabel(rawPaper: string): '1st Paper' | '2nd Paper' {
  const nfc = rawPaper.normalize('NFC').toLowerCase();
  if (
    nfc.includes('2') ||
    nfc.includes('২') ||
    nfc.includes('ii') ||
    nfc.includes('দ্বিতীয়') ||
    nfc.includes('2nd')
  ) {
    return '2nd Paper';
  }
  return '1st Paper';
}

function cleanMetadataTitle(raw: string): string {
  return raw
    .replace(/^[\s:\-–—|,()]+/, '')
    .replace(/[\s\-–—|,]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface InferredMetadataHint {
  subject?: string;
  paper?: string;
  chapterNumber?: string;
  chapterTitle?: string;
}

export function inferMetadataFromHint(rawHint?: string): InferredMetadataHint {
  if (!rawHint || !rawHint.trim()) return {};
  const cleaned = rawHint
    .normalize('NFC')
    .replace(/\.(?:txt|json|md|csv|pdf)$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const result: InferredMetadataHint = {};

  for (const entry of SUBJECT_PATTERNS) {
    const m = cleaned.match(entry.regex);
    if (m) {
      if (entry.canonical) {
        result.subject = entry.canonical;
      } else {
        const rawSubj = m[1].trim();
        result.subject = /^[a-z]+$/i.test(rawSubj)
          ? rawSubj.toUpperCase() === 'ICT'
            ? 'ICT'
            : rawSubj.charAt(0).toUpperCase() + rawSubj.slice(1).toLowerCase()
          : rawSubj;
      }
      break;
    }
  }

  const paperMatch = cleaned.match(
    /(?:\b(?:1st|2nd)\s*(?:Paper)?\b|\bPaper\s*[-–—]?\s*(?:1|2|I|II)\b|\bPart\s*[-–—]?\s*(?:1|2)\b|(?:১ম|২য়|প্রথম|দ্বিতীয়)\s*(?:পত্র)?)/i
  );
  if (paperMatch) {
    result.paper = normalizePaperLabel(paperMatch[0]);
  }

  const chMatch = cleaned.match(
    /(?:Chapter|Ch\.?|অধ্যায়)\s*[-–—:#]?\s*([0-9০-৯]+)(?:\s*[:\-–—]?\s*([^([\]\n]+))?/i
  );
  if (chMatch) {
    result.chapterNumber = formatNumberLabel(chMatch[1], 1);
    const maybeTitle = chMatch[2] ? cleanMetadataTitle(chMatch[2]) : '';
    if (maybeTitle && maybeTitle.length >= 2 && !/^(?:pdf|txt|json|md)$/i.test(maybeTitle)) {
      result.chapterTitle = maybeTitle;
    }
  } else {
    for (const [ordRegex, chNum] of BENGALI_ORDINAL_CHAPTERS) {
      if (ordRegex.test(cleaned)) {
        result.chapterNumber = chNum;
        break;
      }
    }
  }

  return result;
}

const QUESTION_LINE_GUARD = /^\s*[0-9০-৯]+\s*[।.)]\s*/;
const OPTION_LINE_GUARD = /^\s*\(?[a-dA-Dকখগঘ]\)\s*/;
const ANSWER_LINE_GUARD = /^\s*(?:উত্তর|Answer|Ans)\s*[:ঃ\-–—]/i;

export function parseTopicHeaderLine(rawLine: string): {
  number: string | null;
  title: string;
} | null {
  const nfc = rawLine
    .normalize('NFC')
    .replace(/^\s{0,3}#{1,6}\s*/, '')
    .replace(/^\s*\*\*(.+?)\*\*\s*$/, '$1')
    .replace(/^\s*\[(.+?)\]\s*$/, '$1')
    .trim();

  if (
    !nfc ||
    QUESTION_LINE_GUARD.test(nfc) ||
    OPTION_LINE_GUARD.test(nfc) ||
    ANSWER_LINE_GUARD.test(nfc)
  ) {
    return null;
  }

  const topicMatch = nfc.match(
    /^\s*(?:TOPIC|Sub[\s-]?topic|Type|Section|টপিক|উপ[\s-]?টপিক|টাইপ|অনুচ্ছেদ)\s*[-–—]?\s*([0-9০-৯]+)?\s*(?:[:ঃ\-–—.|]\s*(.+)|(.+))$/i
  );
  if (!topicMatch) return null;

  const rawTitle = (topicMatch[2] ?? topicMatch[3] ?? '').trim();
  if (!rawTitle) return null;

  // Strip trailing question count indicators like "(15)", "(৭২)", "[15]", "(15 টি)"
  const strippedTitle = rawTitle
    .replace(/\s*(?:\([0-9০-৯]+\s*(?:টি|টা|q|qs|questions?)?\)|\[[0-9০-৯]+\])\s*$/i, '')
    .trim();

  if (!strippedTitle) return null;

  return {
    number: topicMatch[1] ? toAsciiDigits(topicMatch[1]) : null,
    title: strippedTitle,
  };
}

interface ParsedSectionLineUpdate {
  subject?: string;
  paper?: string;
  chapterNumber?: string;
  chapterTitle?: string;
  declaredTotal?: number;
  isChapterTransition: boolean;
}

function parseSectionHeaderLine(rawLine: string): ParsedSectionLineUpdate | null {
  const line = rawLine
    .normalize('NFC')
    .replace(/^\s{0,3}#{1,6}\s*/, '')
    .replace(/^\s*\*\*(.+?)\*\*\s*$/, '$1')
    .trim();

  if (
    !line ||
    QUESTION_LINE_GUARD.test(line) ||
    OPTION_LINE_GUARD.test(line) ||
    ANSWER_LINE_GUARD.test(line) ||
    parseTopicHeaderLine(line) !== null
  ) {
    return null;
  }

  const totalMatch = line.match(
    /(?:CORRECTED\s+TOTAL|TOTAL\s+QUESTIONS?)\s*[:ঃ\-]\s*([0-9০-৯]+)/i
  );
  if (totalMatch) {
    const n = Number.parseInt(toAsciiDigits(totalMatch[1]), 10);
    if (Number.isFinite(n)) {
      return { declaredTotal: n, isChapterTransition: false };
    }
  }

  // Full header: Physics 1st Paper - Chapter 01: Title / Chemistry (2nd Paper) Ch-02: Title
  const fullHeaderMatch = line.match(
    /^([A-Za-z\u0980-\u09FF\s]+?)(?:\s*[\(\[]?\s*(1st\s*Paper|2nd\s*Paper|Paper\s*[-–—]?\s*[12]|Part\s*[-–—]?\s*[12]|১ম\s*পত্র|২য়\s*পত্র|প্রথম\s*পত্র|দ্বিতীয়\s*পত্র)\s*[\)\]]?)?\s*(?:[-–—:|,]|\s+)\s*(?:Chapter|Ch\.?|অধ্যায়)\s*[-–—:#]?\s*([0-9০-৯]+)\s*(?:[:ঃ\-–—.|]\s*(.+)|\(([^)]+)\))?$/i
  );
  if (fullHeaderMatch) {
    const candidateSubject = cleanMetadataTitle(fullHeaderMatch[1]);
    // Guard against accidentally matching prose sentences
    if (
      candidateSubject &&
      candidateSubject.split(/\s+/).length <= 4 &&
      !/[?।]/.test(candidateSubject)
    ) {
      const titleRaw = (fullHeaderMatch[4] ?? fullHeaderMatch[5] ?? '').trim();
      return {
        subject: candidateSubject,
        paper: fullHeaderMatch[2]
          ? normalizePaperLabel(fullHeaderMatch[2])
          : undefined,
        chapterNumber: formatNumberLabel(fullHeaderMatch[3], 1),
        chapterTitle: titleRaw ? cleanMetadataTitle(titleRaw) : undefined,
        isChapterTransition: true,
      };
    }
  }

  // Chapter-only line: Chapter 01: Title / Ch-02: Title / অধ্যায় ০৩ - Title
  const chapterOnlyMatch = line.match(
    /^(?:Chapter|Ch\.?|অধ্যায়)\s*[-–—:#]?\s*([0-9০-৯]+)\s*(?:[:ঃ\-–—.|]\s*(.+)|\(([^)]+)\))?$/i
  );
  if (chapterOnlyMatch) {
    const titleRaw = (chapterOnlyMatch[2] ?? chapterOnlyMatch[3] ?? '').trim();
    return {
      chapterNumber: formatNumberLabel(chapterOnlyMatch[1], 1),
      chapterTitle: titleRaw ? cleanMetadataTitle(titleRaw) : undefined,
      isChapterTransition: true,
    };
  }

  // Bengali ordinal chapter line: দ্বিতীয় অধ্যায়: ভেক্টর
  for (const [ordRegex, chNum] of BENGALI_ORDINAL_CHAPTERS) {
    const m = line.match(
      new RegExp(`^${ordRegex.source}(?:\\s*[:ঃ\\-–—.|]\\s*(.+))?$`, 'i')
    );
    if (m) {
      return {
        chapterNumber: chNum,
        chapterTitle: m[1] ? cleanMetadataTitle(m[1]) : undefined,
        isChapterTransition: true,
      };
    }
  }

  // Explicit key-value metadata lines: Subject: ... / বিষয়: ...
  const subjectLine = line.match(/^(?:Subject|বিষয়)\s*[:ঃ\-–—]\s*(.+)$/i);
  if (subjectLine) {
    return {
      subject: cleanMetadataTitle(subjectLine[1]),
      isChapterTransition: true,
    };
  }

  const paperLine = line.match(/^(?:Paper|পত্র)\s*[:ঃ\-–—]\s*(.+)$/i);
  if (paperLine) {
    return {
      paper: normalizePaperLabel(paperLine[1]),
      isChapterTransition: false,
    };
  }

  // Source line containing filename hint: Source: Physics_1st_Paper_Chapter_1.pdf (...)
  const sourceLine = line.match(/^Source\s*[:ঃ\-]\s*(.+)$/i);
  if (sourceLine) {
    const hint = inferMetadataFromHint(sourceLine[1]);
    if (hint.subject || hint.paper || hint.chapterNumber || hint.chapterTitle) {
      return {
        subject: hint.subject,
        paper: hint.paper,
        chapterNumber: hint.chapterNumber,
        chapterTitle: hint.chapterTitle,
        isChapterTransition: false,
      };
    }
  }

  // Concise standalone Subject + Paper line: e.g. "Physics 2nd Paper" / "রসায়ন ২য় পত্র"
  if (line.length <= 65 && !/[?।[\]()]/.test(line)) {
    const subjPaperMatch = line.match(
      /^([A-Za-z\u0980-\u09FF\s]+?)\s+(1st\s*Paper|2nd\s*Paper|Paper\s*[12]|১ম\s*পত্র|২য়\s*পত্র|প্রথম\s*পত্র|দ্বিতীয়\s*পত্র)$/i
    );
    if (subjPaperMatch && subjPaperMatch[1].trim().split(/\s+/).length <= 4) {
      return {
        subject: cleanMetadataTitle(subjPaperMatch[1]),
        paper: normalizePaperLabel(subjPaperMatch[2]),
        isChapterTransition: false,
      };
    }
  }

  return null;
}

function parseHeaderMetadata(
  lines: string[],
  sourceHint?: string
): {
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  declaredTotal: number | null;
} {
  const hintMeta = inferMetadataFromHint(sourceHint);
  let subject = hintMeta.subject ?? 'General';
  let paper = hintMeta.paper ?? '1st Paper';
  let chapterNumber = hintMeta.chapterNumber ?? '01';
  let chapterTitle = hintMeta.chapterTitle ?? 'Imported Chapter';
  let declaredTotal: number | null = null;

  let explicitSubject = false;
  let explicitPaper = false;
  let explicitChapterNum = false;
  let explicitChapterTitle = false;

  const topLines = lines.slice(0, 20);
  for (const rawLine of topLines) {
    const line = rawLine.trim();
    if (!line) continue;
    // Stop scanning top header once actual questions or topics begin
    if (
      QUESTION_LINE_GUARD.test(line) ||
      parseTopicHeaderLine(line) !== null
    ) {
      break;
    }

    const parsedLine = parseSectionHeaderLine(line);
    if (!parsedLine) continue;

    if (parsedLine.declaredTotal !== undefined) {
      declaredTotal = parsedLine.declaredTotal;
    }
    if (parsedLine.subject && (!explicitSubject || parsedLine.isChapterTransition)) {
      subject = parsedLine.subject;
      if (parsedLine.isChapterTransition) explicitSubject = true;
    }
    if (parsedLine.paper && (!explicitPaper || parsedLine.isChapterTransition)) {
      paper = parsedLine.paper;
      if (parsedLine.isChapterTransition) explicitPaper = true;
    }
    if (
      parsedLine.chapterNumber &&
      (!explicitChapterNum || parsedLine.isChapterTransition)
    ) {
      chapterNumber = parsedLine.chapterNumber;
      if (parsedLine.isChapterTransition) explicitChapterNum = true;
    }
    if (
      parsedLine.chapterTitle &&
      (!explicitChapterTitle || parsedLine.isChapterTransition)
    ) {
      chapterTitle = parsedLine.chapterTitle;
      if (parsedLine.isChapterTransition) explicitChapterTitle = true;
    }
  }

  // Fallback subject/paper inference from the first non-empty non-question line if still General
  if (subject === 'General' && topLines.length > 0) {
    const first = topLines.find((l) => l.trim().length > 0)?.trim() ?? '';
    if (!QUESTION_LINE_GUARD.test(first)) {
      const lineHint = inferMetadataFromHint(first);
      if (lineHint.subject) subject = lineHint.subject;
      if (lineHint.paper && !explicitPaper) paper = lineHint.paper;
      if (lineHint.chapterNumber && !explicitChapterNum) {
        chapterNumber = lineHint.chapterNumber;
      }
      if (lineHint.chapterTitle && !explicitChapterTitle) {
        chapterTitle = lineHint.chapterTitle;
      }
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

function buildSectionSummaries(
  questions: DraftQuestion[],
  fileName?: string
): ParsedSectionSummary[] {
  const map = new Map<
    string,
    {
      summary: ParsedSectionSummary;
      topics: Set<string>;
    }
  >();

  for (const q of questions) {
    const existing = map.get(q.chapterKey);
    if (existing) {
      existing.summary.questionCount += 1;
      existing.topics.add(`${q.topicNumber}::${q.topicTitle}`);
    } else {
      map.set(q.chapterKey, {
        summary: {
          subject: q.subject,
          paper: q.paper,
          chapterNumber: q.chapterNumber,
          chapterTitle: q.chapterTitle,
          chapterKey: q.chapterKey,
          questionCount: 1,
          topicCount: 1,
          fileName,
        },
        topics: new Set([`${q.topicNumber}::${q.topicTitle}`]),
      });
    }
  }

  return Array.from(map.values()).map(({ summary, topics }) => ({
    ...summary,
    topicCount: topics.size,
  }));
}

export function parseQuestionsJson(
  jsonText: string,
  overrides?: Partial<{
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }>,
  sourceHint?: string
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

  const hintMeta = inferMetadataFromHint(sourceHint);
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
      String(item.subject ?? rootMeta.subject ?? hintMeta.subject ?? 'General').trim() ||
      'General';
    const paper =
      overrides?.paper?.trim() ||
      String(item.paper ?? rootMeta.paper ?? hintMeta.paper ?? '1st Paper').trim() ||
      '1st Paper';
    const rawChapterNum =
      overrides?.chapterNumber?.trim() ||
      String(item.chapterNumber ?? rootMeta.chapterNumber ?? hintMeta.chapterNumber ?? '01');
    const chapterNumber = formatNumberLabel(rawChapterNum, 1);
    const chapterTitle =
      overrides?.chapterTitle?.trim() ||
      String(
        item.chapterTitle ??
          rootMeta.chapterTitle ??
          hintMeta.chapterTitle ??
          'Imported Chapter'
      ).trim() ||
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
      sections: buildSectionSummaries(questions, sourceHint),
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
  }>,
  sourceHint?: string
): ParsedStructure {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const jsonResult = parseQuestionsJson(trimmed, overrides, sourceHint);
    if (jsonResult.ok) {
      return jsonResult.structure;
    }
    return emptyStructure(overrides);
  }

  const normalizedText = rawText.replace(/\r\n/g, '\n');
  const lines = normalizedText.split('\n');
  const meta = parseHeaderMetadata(lines, sourceHint);

  let activeSubject = overrides?.subject?.trim() || meta.subject;
  let activePaper = overrides?.paper?.trim() || meta.paper;
  let activeChapterNumber =
    overrides?.chapterNumber?.trim() || meta.chapterNumber;
  let activeChapterTitle = overrides?.chapterTitle?.trim() || meta.chapterTitle;
  let activeChapterKey = buildChapterKey(
    activeSubject,
    activePaper,
    activeChapterNumber,
    activeChapterTitle
  );

  const dividerRegex = /^[=\-_]{4,}$/;

  let currentTopicNumber = '01';
  let currentTopicTitle = 'General';
  let topicCounterForSection = 0;

  interface RawBlock {
    numberLabel: string;
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
    chapterKey: string;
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

    const topicMatch = parseTopicHeaderLine(line);
    if (topicMatch) {
      if (activeBlock) {
        blocks.push(activeBlock);
        activeBlock = null;
      }
      topicCounterForSection += 1;
      currentTopicNumber = topicMatch.number
        ? formatNumberLabel(topicMatch.number, topicCounterForSection)
        : String(topicCounterForSection).padStart(2, '0');
      currentTopicTitle = topicMatch.title;
      const topicMapKey = `${activeChapterKey}::${currentTopicNumber}::${currentTopicTitle}`;
      if (!seenTopics.has(topicMapKey)) {
        seenTopics.set(topicMapKey, {
          number: currentTopicNumber,
          title: currentTopicTitle,
          count: 0,
        });
      }
      continue;
    }

    // Detect mid-document Subject / Paper / Chapter transitions once questions have begun
    if (blocks.length > 0 || activeBlock !== null) {
      const sectionUpdate = parseSectionHeaderLine(line);
      if (sectionUpdate && (sectionUpdate.isChapterTransition || (sectionUpdate.subject && sectionUpdate.paper))) {
        if (activeBlock) {
          blocks.push(activeBlock);
          activeBlock = null;
        }
        if (sectionUpdate.subject && !overrides?.subject?.trim()) {
          activeSubject = sectionUpdate.subject;
        }
        if (sectionUpdate.paper && !overrides?.paper?.trim()) {
          activePaper = sectionUpdate.paper;
        }
        if (sectionUpdate.chapterNumber && !overrides?.chapterNumber?.trim()) {
          activeChapterNumber = sectionUpdate.chapterNumber;
        }
        if (sectionUpdate.chapterTitle && !overrides?.chapterTitle?.trim()) {
          activeChapterTitle = sectionUpdate.chapterTitle;
        } else if (
          sectionUpdate.chapterNumber &&
          !sectionUpdate.chapterTitle &&
          !overrides?.chapterTitle?.trim()
        ) {
          activeChapterTitle = `Chapter ${activeChapterNumber}`;
        }
        activeChapterKey = buildChapterKey(
          activeSubject,
          activePaper,
          activeChapterNumber,
          activeChapterTitle
        );
        currentTopicNumber = '01';
        currentTopicTitle = 'General';
        topicCounterForSection = 0;
        continue;
      }
    }

    const qStart = line.match(QUESTION_LINE_GUARD);
    if (qStart) {
      if (activeBlock) {
        blocks.push(activeBlock);
      }
      const numDigitsMatch = line.match(/^\s*([0-9০-৯]+)/);
      activeBlock = {
        numberLabel: formatNumberLabel(
          numDigitsMatch?.[1] ?? String(blocks.length + 1),
          blocks.length + 1
        ),
        subject: activeSubject,
        paper: activePaper,
        chapterNumber: activeChapterNumber,
        chapterTitle: activeChapterTitle,
        chapterKey: activeChapterKey,
        topicNumber: currentTopicNumber,
        topicTitle: currentTopicTitle,
        lines: [line.slice(qStart[0].length)],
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

    const tKey = `${block.chapterKey}::${block.topicNumber}::${block.topicTitle}`;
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
      subject: block.subject,
      paper: block.paper,
      chapterNumber: block.chapterNumber,
      chapterTitle: block.chapterTitle,
      chapterKey: block.chapterKey,
      topicNumber: block.topicNumber,
      topicTitle: block.topicTitle,
      createdAt: baseTimestamp + index,
      issues: validation.issues,
      needsAttention: validation.needsAttention,
      selected: !validation.needsAttention,
    };
  });

  // Aggregate topics by number + title for summary UI
  const mergedTopics = new Map<string, ParsedTopicSummary>();
  for (const t of topicCounts.values()) {
    if (t.count <= 0 && seenTopics.size === 0) continue;
    const key = `${t.number}::${t.title}`;
    const prev = mergedTopics.get(key);
    if (prev) {
      prev.count += t.count;
    } else {
      mergedTopics.set(key, { ...t });
    }
  }

  const topics: ParsedTopicSummary[] = Array.from(mergedTopics.values()).filter(
    (t) => t.count > 0 || seenTopics.size > 0
  );

  const sources: ParsedSourceSummary[] = Array.from(sourceCounts.entries()).map(
    ([name, count]) => ({ name, count })
  );

  const sections = buildSectionSummaries(questions, sourceHint);
  const firstSection = sections[0];

  return {
    subject: overrides?.subject?.trim() || firstSection?.subject || meta.subject,
    paper: overrides?.paper?.trim() || firstSection?.paper || meta.paper,
    chapterNumber:
      overrides?.chapterNumber?.trim() ||
      firstSection?.chapterNumber ||
      meta.chapterNumber,
    chapterTitle:
      overrides?.chapterTitle?.trim() ||
      firstSection?.chapterTitle ||
      meta.chapterTitle,
    declaredTotal: meta.declaredTotal,
    topics,
    sources,
    questions,
    sections,
  };
}

export interface MultiFileParseItem {
  name: string;
  ok: boolean;
  error?: string;
  structure: ParsedStructure;
}

export interface MultiFileParseResult {
  structure: ParsedStructure;
  files: MultiFileParseItem[];
  errors: string[];
}

export function parseMultipleFiles(
  files: Array<{ name: string; content: string }>,
  overrides?: Partial<{
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }>
): MultiFileParseResult {
  if (files.length === 0) {
    return {
      structure: emptyStructure(overrides),
      files: [],
      errors: [],
    };
  }

  const fileItems: MultiFileParseItem[] = [];
  const errors: string[] = [];
  const allQuestions: DraftQuestion[] = [];
  const topicMap = new Map<string, ParsedTopicSummary>();
  const sourceMap = new Map<string, number>();

  files.forEach((file, fileIdx) => {
    const trimmed = file.content.trim();
    const looksLikeJson =
      file.name.toLowerCase().endsWith('.json') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('[');

    let fileStructure: ParsedStructure;
    let ok = true;
    let error: string | undefined;

    if (!trimmed) {
      ok = false;
      error = `${file.name}: File is empty.`;
      fileStructure = emptyStructure(overrides);
    } else if (looksLikeJson) {
      const jsonRes = parseQuestionsJson(trimmed, overrides, file.name);
      ok = jsonRes.ok;
      error = jsonRes.ok ? undefined : `${file.name}: ${jsonRes.error}`;
      fileStructure = jsonRes.structure;
    } else {
      fileStructure = parseQuestionsText(file.content, overrides, file.name);
      if (fileStructure.questions.length === 0) {
        ok = false;
        error = `${file.name}: No MCQ questions detected.`;
      }
    }

    if (error) {
      errors.push(error);
    }

    const prefixedQuestions = fileStructure.questions.map((q, qIdx) => ({
      ...q,
      id: `draft-f${fileIdx}-${qIdx}-${q.numberLabel}`,
    }));

    fileStructure = {
      ...fileStructure,
      questions: prefixedQuestions,
    };

    fileItems.push({
      name: file.name,
      ok,
      error,
      structure: fileStructure,
    });

    allQuestions.push(...prefixedQuestions);

    for (const t of fileStructure.topics) {
      if (t.count <= 0) continue;
      const key = `${t.number}::${t.title}`;
      const existing = topicMap.get(key);
      if (existing) {
        existing.count += t.count;
      } else {
        topicMap.set(key, { ...t });
      }
    }

    for (const s of fileStructure.sources) {
      sourceMap.set(s.name, (sourceMap.get(s.name) ?? 0) + s.count);
    }
  });

  const allSections = buildSectionSummaries(allQuestions);
  const first = allQuestions[0];
  const firstFile = fileItems.find((f) => f.ok)?.structure;

  return {
    structure: {
      subject:
        overrides?.subject?.trim() ||
        first?.subject ||
        firstFile?.subject ||
        'General',
      paper:
        overrides?.paper?.trim() ||
        first?.paper ||
        firstFile?.paper ||
        '1st Paper',
      chapterNumber:
        overrides?.chapterNumber?.trim() ||
        first?.chapterNumber ||
        firstFile?.chapterNumber ||
        '01',
      chapterTitle:
        overrides?.chapterTitle?.trim() ||
        first?.chapterTitle ||
        firstFile?.chapterTitle ||
        'Imported Chapter',
      declaredTotal: null,
      topics: Array.from(topicMap.values()),
      sources: Array.from(sourceMap.entries()).map(([name, count]) => ({
        name,
        count,
      })),
      questions: allQuestions,
      sections: allSections,
    },
    files: fileItems,
    errors,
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
