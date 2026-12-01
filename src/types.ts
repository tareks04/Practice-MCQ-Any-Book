export type ThemeMode = 'light' | 'dark';

export type ActiveView =
  | 'import'
  | 'library'
  | 'quiz'
  | 'mistakes'
  | 'saved'
  | 'subjects'
  | 'topics'
  | 'settings';

export interface OptionItem {
  key: string;
  text: string;
}

export interface Question {
  id: string;
  numberLabel: string;
  text: string;
  options: OptionItem[];
  correctKey: string;
  answerNote?: string;
  examTag?: string;
  source: string;
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  chapterKey: string;
  topicNumber: string;
  topicTitle: string;
  createdAt: number;
}

export interface DraftQuestion extends Question {
  issues: string[];
  needsAttention: boolean;
  selected: boolean;
}

export interface ParsedTopicSummary {
  number: string;
  title: string;
  count: number;
}

export interface ParsedSourceSummary {
  name: string;
  count: number;
}

export interface ParsedSectionSummary {
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  chapterKey: string;
  questionCount: number;
  topicCount: number;
  fileName?: string;
}

export interface UploadedSourceFile {
  id: string;
  name: string;
  content: string;
  size: number;
}

export interface ParsedStructure {
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  declaredTotal: number | null;
  topics: ParsedTopicSummary[];
  sources: ParsedSourceSummary[];
  questions: DraftQuestion[];
  sections?: ParsedSectionSummary[];
}

export interface SubjectEntry {
  name: string;
  papers: string[];
  createdAt: number;
}

export interface RecentImportEntry {
  id: string;
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  chapterKey: string;
  count: number;
  importedAt: number;
}

export interface MistakeEntry {
  id: string;
  question: Question;
  lastPickedKey: string;
  wrongCount: number;
  lastWrongAt: number;
  mistakeFileKey: string;
  mistakeFileName: string;
}

export interface SavedEntry {
  id: string;
  question: Question;
  savedAt: number;
}

export interface WorkspaceSettings {
  workspaceName: string;
  theme: ThemeMode;
  skipDuplicates: boolean;
  showAnswersByDefault: boolean;
}

export type QuizMode = 'practice' | 'exam';

export interface QuizPreset {
  subject?: string;
  paper?: string;
  chapterKey?: string;
  source?: string;
  topicTitle?: string;
  customQuestions?: Question[];
  customTitle?: string;
  mode?: QuizMode;
  autoStart?: boolean;
}
