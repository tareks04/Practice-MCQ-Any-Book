export type ThemeMode = 'light' | 'dark';

export type ActiveView =
  | 'import'
  | 'library'
  | 'subjects'
  | 'topics'
  | 'quiz'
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

export interface ParsedStructure {
  subject: string;
  paper: string;
  chapterNumber: string;
  chapterTitle: string;
  declaredTotal: number | null;
  topics: ParsedTopicSummary[];
  sources: ParsedSourceSummary[];
  questions: DraftQuestion[];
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
}
