import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type { Question, QuizMode, QuizPreset, SavedEntry } from '../types';
import {
  buildQuizQuestions,
  calculateQuizScore,
  formatScoreValue,
  getAvailableChapters,
  getAvailablePapers,
  getAvailableSources,
  getAvailableSubjects,
  getAvailableTopicsForFilter,
} from '../utils/filters';
import { isQuestionSaved } from '../utils/saved';

interface QuizViewProps {
  questions: Question[];
  preset: QuizPreset | null;
  onClearPreset: () => void;
  onGoToImport: () => void;
  onRecordMistake?: (question: Question, pickedKey: string) => void;
  savedEntries?: SavedEntry[];
  onToggleSaveQuestion?: (question: Question) => void;
}

type QuizStage = 'setup' | 'running' | 'results';

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  preset,
  onClearPreset,
  onGoToImport,
  onRecordMistake,
  savedEntries = [],
  onToggleSaveQuestion,
}) => {
  const subjects = useMemo(() => getAvailableSubjects(questions), [questions]);

  const [selectedSubject, setSelectedSubject] = useState<string>(
    preset?.subject || 'all'
  );
  const [selectedPaper, setSelectedPaper] = useState<string>(
    preset?.paper || 'all'
  );
  const [selectedChapterKey, setSelectedChapterKey] = useState<string>(
    preset?.chapterKey || 'all'
  );
  const [selectedSource, setSelectedSource] = useState<string>(
    preset?.source || 'all'
  );
  const [selectedTopic, setSelectedTopic] = useState<string>(
    preset?.topicTitle || 'all'
  );
  const [questionLimit, setQuestionLimit] = useState<number>(0); // 0 = all available
  const [shuffle, setShuffle] = useState<boolean>(false);
  const [mode, setMode] = useState<QuizMode>('exam');

  const [stage, setStage] = useState<QuizStage>('setup');
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>(
    'all'
  );

  const [customTitle, setCustomTitle] = useState<string | null>(null);

  // Apply external preset when user clicks Quiz on a chapter/topic/library/mistakes
  useEffect(() => {
    if (preset) {
      if (preset.customQuestions && preset.customQuestions.length > 0) {
        setMode(preset.mode || 'exam');
        setCustomTitle(preset.customTitle || 'Mistakes Exam');
        if (preset.autoStart) {
          setQuizQuestions(preset.customQuestions);
          setCurrentIndex(0);
          setAnswers({});
          setElapsedSeconds(0);
          setReviewFilter('all');
          setStage('running');
        } else {
          setStage('setup');
        }
        onClearPreset();
        return;
      }

      setCustomTitle(null);
      setSelectedSubject(preset.subject || 'all');
      setSelectedPaper(preset.paper || 'all');
      setSelectedChapterKey(preset.chapterKey || 'all');
      setSelectedSource(preset.source || 'all');
      setSelectedTopic(preset.topicTitle || 'all');
      setMode(preset.mode || 'exam');
      setStage('setup');
      onClearPreset();
    }
  }, [preset, onClearPreset]);

  // Default to the first available chapter if there is only one or none selected
  const papers = useMemo(
    () => getAvailablePapers(questions, selectedSubject),
    [questions, selectedSubject]
  );

  const chapters = useMemo(
    () => getAvailableChapters(questions, selectedSubject, selectedPaper),
    [questions, selectedSubject, selectedPaper]
  );

  useEffect(() => {
    if (
      selectedChapterKey === 'all' &&
      chapters.length === 1 &&
      stage === 'setup'
    ) {
      setSelectedChapterKey(chapters[0].chapterKey);
    }
  }, [chapters, selectedChapterKey, stage]);

  const availableTopics = useMemo(
    () =>
      getAvailableTopicsForFilter(
        questions,
        selectedSubject,
        selectedPaper,
        selectedChapterKey
      ),
    [questions, selectedSubject, selectedPaper, selectedChapterKey]
  );

  const availableSources = useMemo(
    () =>
      getAvailableSources(
        questions,
        selectedSubject,
        selectedPaper,
        selectedChapterKey,
        selectedTopic
      ),
    [
      questions,
      selectedSubject,
      selectedPaper,
      selectedChapterKey,
      selectedTopic,
    ]
  );

  const matchingCount = useMemo(() => {
    return buildQuizQuestions(questions, {
      chapterKey: selectedChapterKey,
      source: selectedSource,
      topicTitle: selectedTopic,
    }).length;
  }, [questions, selectedChapterKey, selectedSource, selectedTopic]);

  // Timer during running stage
  useEffect(() => {
    if (stage !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  const startQuiz = (customList?: Question[]) => {
    const built =
      customList ??
      buildQuizQuestions(questions, {
        chapterKey: selectedChapterKey,
        source: selectedSource,
        topicTitle: selectedTopic,
        limit: questionLimit,
        shuffle,
      });
    if (built.length === 0) return;
    if (!customList) setCustomTitle(null);
    setQuizQuestions(built);
    setCurrentIndex(0);
    setAnswers({});
    setElapsedSeconds(0);
    setReviewFilter('all');
    setStage('running');
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeQuestion = quizQuestions[currentIndex];
  const selectedAnswerForActive = activeQuestion
    ? answers[activeQuestion.id]
    : undefined;

  const scoreStats = useMemo(
    () => calculateQuizScore(quizQuestions, answers, mode),
    [quizQuestions, answers, mode]
  );

  const handleSelectOption = (questionId: string, optionKey: string) => {
    if (answers[questionId]) return;
    if (
      activeQuestion &&
      activeQuestion.id === questionId &&
      optionKey.toLowerCase() !== activeQuestion.correctKey.toLowerCase()
    ) {
      onRecordMistake?.(activeQuestion, optionKey);
    }
    setAnswers((prev) => {
      if (prev[questionId]) return prev;
      return {
        ...prev,
        [questionId]: optionKey,
      };
    });
    if (mode === 'exam' && currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((i) => Math.min(quizQuestions.length - 1, i + 1));
    }
  };

  const selectedChapterMeta = chapters.find(
    (c) => c.chapterKey === selectedChapterKey
  );

  // Empty library state
  if (questions.length === 0 && stage === 'setup') {
    return (
      <div className="max-w-[960px] mx-auto px-4 sm:px-8 py-9">
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-12 text-center space-y-3">
          <h1 className="text-[24px] font-bold text-[#1E1B24] dark:text-[#F4F2F7]">
            No questions ready for a quiz yet
          </h1>
          <p className="text-[14px] text-[#6E6A78] dark:text-[#9892A8]">
            Import a chapter first, then attend chapter-wise MCQ quizzes filtered by MAT&amp;DAT, অনুশীলনী, or EXTRA.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToImport}
              className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13.5px] font-semibold"
            >
              Go to Import questions
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SETUP STAGE
  if (stage === 'setup') {
    const totalChapterQuestions = availableSources.reduce(
      (sum, s) => sum + s.count,
      0
    );

    return (
      <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-7">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            Chapter &amp; source practice
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            Attend an MCQ{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              quiz.
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
            Pick a specific book chapter and source category (MAT&amp;DAT, অনুশীলনী, EXTRA) to test yourself.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-5 sm:p-7 space-y-6">
          {/* Step 1: Subject / Paper / Chapter */}
          <div className="space-y-3">
            <h2 className="text-[14px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
              1. Choose book &amp; chapter
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1">
                  Subject
                </label>
                <select
                  aria-label="Quiz subject"
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    setSelectedPaper('all');
                    setSelectedChapterKey('all');
                    setSelectedTopic('all');
                    setSelectedSource('all');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7]"
                >
                  <option value="all">All subjects</option>
                  {subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1">
                  Paper
                </label>
                <select
                  aria-label="Quiz paper"
                  value={selectedPaper}
                  onChange={(e) => {
                    setSelectedPaper(e.target.value);
                    setSelectedChapterKey('all');
                    setSelectedTopic('all');
                    setSelectedSource('all');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7]"
                >
                  <option value="all">All papers</option>
                  {papers.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1">
                  Chapter
                </label>
                <select
                  aria-label="Quiz chapter"
                  data-testid="quiz-chapter-select"
                  value={selectedChapterKey}
                  onChange={(e) => {
                    setSelectedChapterKey(e.target.value);
                    setSelectedTopic('all');
                    setSelectedSource('all');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7]"
                >
                  <option value="all">All chapters</option>
                  {chapters.map((ch) => (
                    <option key={ch.chapterKey} value={ch.chapterKey}>
                      Ch {ch.chapterNumber}: {ch.chapterTitle} ({ch.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step 2: Source selector (MAT&DAT / অনুশীলনী / EXTRA / All) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                2. Filter by source category
              </h2>
              <span className="text-[12px] text-[#7D7789] dark:text-[#9892A8]">
                MAT&amp;DAT / অনুশীলনী / EXTRA
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedSource('all')}
                className={`px-3.5 py-3 rounded-xl border text-left transition-colors ${
                  selectedSource === 'all'
                    ? 'bg-[#F4EFFD] dark:bg-violet-950/60 border-[#7C3AED] dark:border-violet-500 text-[#5B21B6] dark:text-violet-200'
                    : 'bg-[#FAF9F7] dark:bg-[#121017] border-[#EAE6E1] dark:border-[#282433] text-[#3E3A47] dark:text-[#D5D0E2] hover:border-violet-300 dark:hover:border-violet-700'
                }`}
              >
                <div className="text-[13.5px] font-semibold">All sources</div>
                <div className="text-[12px] opacity-80 tabular-nums mt-0.5">
                  {totalChapterQuestions} questions
                </div>
              </button>

              {availableSources.map((src) => (
                <button
                  key={src.source}
                  type="button"
                  onClick={() => setSelectedSource(src.source)}
                  className={`px-3.5 py-3 rounded-xl border text-left transition-colors ${
                    selectedSource === src.source
                      ? 'bg-[#F4EFFD] dark:bg-violet-950/60 border-[#7C3AED] dark:border-violet-500 text-[#5B21B6] dark:text-violet-200'
                      : 'bg-[#FAF9F7] dark:bg-[#121017] border-[#EAE6E1] dark:border-[#282433] text-[#3E3A47] dark:text-[#D5D0E2] hover:border-violet-300 dark:hover:border-violet-700'
                  }`}
                >
                  <div className="text-[13.5px] font-semibold truncate">
                    {src.source}
                  </div>
                  <div className="text-[12px] opacity-80 tabular-nums mt-0.5">
                    {src.count} {src.count === 1 ? 'question' : 'questions'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Topic, Count, Mode, Shuffle */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1">
                Topic (optional)
              </label>
              <select
                aria-label="Quiz topic"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7]"
              >
                <option value="all">
                  All topics ({availableTopics.length})
                </option>
                {availableTopics.map((t) => (
                  <option key={t.topicTitle} value={t.topicTitle}>
                    {t.topicNumber}. {t.topicTitle} ({t.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1">
                Questions count
              </label>
              <select
                aria-label="Number of questions"
                value={questionLimit}
                onChange={(e) => setQuestionLimit(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7]"
              >
                <option value={0}>All available ({matchingCount})</option>
                {[5, 10, 20, 30, 50].map((n) => (
                  <option key={n} value={n} disabled={matchingCount < n}>
                    {n} questions
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1">
                Quiz mode
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B]">
                <button
                  type="button"
                  onClick={() => setMode('exam')}
                  className={`py-1.5 px-2 rounded-lg text-[12.5px] font-medium transition-colors ${
                    mode === 'exam'
                      ? 'bg-white dark:bg-[#23202E] text-[#6D28D9] dark:text-violet-300 shadow-xs'
                      : 'text-[#6E6A78] dark:text-[#9892A8]'
                  }`}
                >
                  Exam
                </button>
                <button
                  type="button"
                  onClick={() => setMode('practice')}
                  className={`py-1.5 px-2 rounded-lg text-[12.5px] font-medium transition-colors ${
                    mode === 'practice'
                      ? 'bg-white dark:bg-[#23202E] text-[#6D28D9] dark:text-violet-300 shadow-xs'
                      : 'text-[#6E6A78] dark:text-[#9892A8]'
                  }`}
                >
                  Practice
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-[#7D7789] dark:text-[#9892A8]">
                {mode === 'exam'
                  ? 'One click only, auto-next question, -0.25 per wrong answer.'
                  : 'Instant answer feedback, manual next, no negative marking.'}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#EFECE7] dark:border-[#262332] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2.5 text-[13px] text-[#4B4657] dark:text-[#C5C0D2] cursor-pointer">
              <input
                type="checkbox"
                checked={shuffle}
                onChange={(e) => setShuffle(e.target.checked)}
                className="w-4 h-4 rounded border-[#D4CFC7] text-[#7C3AED] focus:ring-violet-500"
              />
              <Shuffle className="w-3.5 h-3.5 text-[#8B8696]" />
              <span>Shuffle question order</span>
            </label>

            <button
              type="button"
              data-testid="start-quiz-btn"
              onClick={() => startQuiz()}
              disabled={matchingCount === 0}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span className="tabular-nums">
                Start MCQ Quiz (
                {questionLimit > 0
                  ? Math.min(questionLimit, matchingCount)
                  : matchingCount}{' '}
                questions)
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RUNNING STAGE
  if (stage === 'running' && activeQuestion) {
    const progressPercent = Math.round(
      ((currentIndex + 1) / quizQuestions.length) * 100
    );
    const hasAnsweredCurrent = Boolean(selectedAnswerForActive);

    return (
      <div className="max-w-[860px] mx-auto px-4 sm:px-8 py-7 space-y-5">
        {/* Quiz Top Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStage('setup')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[12.5px] font-medium text-[#555061] dark:text-[#B4AEC2] hover:text-[#1E1B24] dark:hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit quiz</span>
            </button>
            <div className="text-[12.5px] text-[#6E6A78] dark:text-[#9892A8]">
              {customTitle ? (
                <span className="font-medium text-[#6D28D9] dark:text-violet-300">
                  {customTitle}
                </span>
              ) : (
                <>
                  {selectedChapterMeta
                    ? `Ch ${selectedChapterMeta.chapterNumber}: ${selectedChapterMeta.chapterTitle}`
                    : 'All chapters'}{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-medium text-[#6D28D9] dark:text-violet-300">
                    {selectedSource === 'all' ? 'All sources' : selectedSource}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-[13px] font-mono-tabular text-[#555061] dark:text-[#CBC6D6]">
            <span className="text-[11.5px] font-sans font-medium text-[#7D7789] dark:text-[#9892A8]">
              {mode === 'exam' ? 'Exam (-0.25/wrong)' : 'Practice'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#8B8696]" />
              {formatDuration(elapsedSeconds)}
            </span>
            <span>
              {currentIndex + 1} / {quizQuestions.length}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-[#EFECE7] dark:bg-[#23202E] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#7C3AED] dark:bg-violet-400 transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Question Stage Card */}
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#7D7789] dark:text-[#9892A8]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular font-semibold text-[#5E586B] dark:text-[#C5C0D2]">
                Q{activeQuestion.numberLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#6D28D9] dark:text-violet-300">
                {activeQuestion.source}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeQuestion.topicTitle}</span>
              {activeQuestion.examTag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeQuestion.examTag}</span>
                </>
              )}
            </div>
            {mode === 'exam' && hasAnsweredCurrent && (
              <span className="text-[11.5px] font-medium text-[#6D28D9] dark:text-violet-300">
                Answer locked
              </span>
            )}
          </div>

          <h2 className="text-[18px] sm:text-[20px] font-semibold leading-relaxed text-[#1E1B24] dark:text-[#F4F2F7]">
            {activeQuestion.text}
          </h2>

          <div className="space-y-2.5">
            {activeQuestion.options.map((opt) => {
              const isSelected = selectedAnswerForActive === opt.key;
              const isCorrect =
                activeQuestion.correctKey.toLowerCase() ===
                opt.key.toLowerCase();

              let optionClass =
                'bg-[#FAF9F7] dark:bg-[#121017] border-[#E5E0D8] dark:border-[#2B2738] text-[#2F2B38] dark:text-[#E2DFF0] hover:border-violet-400 dark:hover:border-violet-600';

              if (mode === 'practice' && hasAnsweredCurrent) {
                if (isCorrect) {
                  optionClass =
                    'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 text-emerald-950 dark:text-emerald-100';
                } else if (isSelected && !isCorrect) {
                  optionClass =
                    'bg-rose-50 dark:bg-rose-950/40 border-rose-400 dark:border-rose-700 text-rose-950 dark:text-rose-100';
                }
              } else if (isSelected) {
                optionClass =
                  'bg-[#F4EFFD] dark:bg-violet-950/60 border-[#7C3AED] dark:border-violet-500 text-[#4C1D95] dark:text-violet-100';
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={hasAnsweredCurrent}
                  onClick={() => handleSelectOption(activeQuestion.id, opt.key)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default ${optionClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-white/80 dark:bg-[#1E1C28] border border-[#E2DDD5] dark:border-[#322E40] flex items-center justify-center text-[12.5px] font-semibold shrink-0">
                      {opt.key}
                    </span>
                    <span className="text-[14.5px] leading-snug">
                      {opt.text}
                    </span>
                  </div>

                  {mode === 'practice' && hasAnsweredCurrent && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {mode === 'practice' &&
                    hasAnsweredCurrent &&
                    isSelected &&
                    !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                </button>
              );
            })}
          </div>

          {/* Navigation footer */}
          <div className="pt-3 flex items-center justify-between gap-2 sm:gap-3 border-t border-[#EFECE7] dark:border-[#252130]">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] sm:text-[13px] font-medium text-[#555061] dark:text-[#B4AEC2] disabled:opacity-40 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {(() => {
              const activeSaved = isQuestionSaved(savedEntries, activeQuestion);
              return (
                <button
                  type="button"
                  data-testid="quiz-save-question-btn"
                  aria-pressed={activeSaved}
                  onClick={() => onToggleSaveQuestion?.(activeQuestion)}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl border text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer shrink-0 ${
                    activeSaved
                      ? 'bg-[#F4EFFD] dark:bg-violet-950/60 border-[#7C3AED] dark:border-violet-500 text-[#5B21B6] dark:text-violet-200'
                      : 'border-[#E5E0D8] dark:border-[#2E2A3B] text-[#555061] dark:text-[#B4AEC2] hover:border-violet-400 dark:hover:border-violet-600'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${activeSaved ? 'fill-current' : ''}`}
                  />
                  <span>{activeSaved ? 'Saved' : 'Save'}</span>
                </button>
              );
            })()}

            {currentIndex < quizQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) =>
                    Math.min(quizQuestions.length - 1, i + 1)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[12.5px] sm:text-[13px] font-semibold shrink-0"
              >
                <span className="sm:hidden">Next</span>
                <span className="hidden sm:inline">Next question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStage('results')}
                className="inline-flex items-center gap-1.5 px-3 sm:px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] sm:text-[13px] font-semibold shrink-0"
              >
                <span className="sm:hidden">Finish</span>
                <span className="hidden sm:inline">Finish &amp; view results</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Question Jump Strip */}
        <div className="flex flex-wrap gap-1.5">
          {quizQuestions.map((q, idx) => {
            const answered = Boolean(answers[q.id]);
            const isActive = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-[12px] font-mono-tabular font-medium border transition-colors ${
                  isActive
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : answered
                    ? 'bg-[#F4EFFD] dark:bg-violet-950/60 border-violet-300 dark:border-violet-700 text-[#5B21B6] dark:text-violet-200'
                    : 'bg-white dark:bg-[#17151E] border-[#E5E0D8] dark:border-[#2B2738] text-[#6E6A78] dark:text-[#9892A8]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // RESULTS STAGE
  const reviewList = quizQuestions.filter((q) => {
    const picked = answers[q.id];
    const isCorrect = picked?.toLowerCase() === q.correctKey.toLowerCase();
    if (reviewFilter === 'correct') return isCorrect;
    if (reviewFilter === 'wrong') return !isCorrect;
    return true;
  });

  const wrongQuestions = quizQuestions.filter(
    (q) => answers[q.id]?.toLowerCase() !== q.correctKey.toLowerCase()
  );

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
      <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#7C3AED] dark:text-violet-300 mb-1">
            {mode === 'exam' ? 'Exam summary (-0.25/wrong)' : 'Quiz summary'}
          </p>
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1E1B24] dark:text-[#F4F2F7] tabular-nums">
            {mode === 'exam'
              ? `Score: ${formatScoreValue(scoreStats.netScore)} / ${scoreStats.total} (${scoreStats.percent}%)`
              : `${scoreStats.correct} / ${scoreStats.total} correct (${scoreStats.percent}%)`}
          </h1>
          <p className="text-[13.5px] text-[#6E6A78] dark:text-[#9892A8] mt-1 tabular-nums">
            {mode === 'exam' ? (
              <>
                Correct {scoreStats.correct} (+{scoreStats.correct}) · Wrong{' '}
                {scoreStats.wrong} (-{scoreStats.penalty.toFixed(2)}) · Skipped{' '}
                {scoreStats.skipped} · Time {formatDuration(elapsedSeconds)}
              </>
            ) : (
              <>
                Answered {scoreStats.answered} · Wrong/Skipped{' '}
                {scoreStats.total - scoreStats.correct} · Time{' '}
                {formatDuration(elapsedSeconds)}
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => startQuiz(wrongQuestions)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[13px] font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry mistakes ({wrongQuestions.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => startQuiz(quizQuestions)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake</span>
          </button>
          <button
            type="button"
            onClick={() => setStage('setup')}
            className="px-4 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0]"
          >
            Change chapter / source
          </button>
        </div>
      </div>

      {/* Review Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['all', 'wrong', 'correct'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setReviewFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-[12.5px] font-medium capitalize border transition-colors ${
              reviewFilter === tab
                ? 'bg-[#F4EFFD] dark:bg-violet-950/60 border-[#7C3AED] text-[#5B21B6] dark:text-violet-200'
                : 'bg-white dark:bg-[#17151E] border-[#EAE6E1] dark:border-[#282433] text-[#6E6A78] dark:text-[#9892A8]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Detailed Answer Review */}
      <div className="space-y-3">
        {reviewList.map((q) => {
          const picked = answers[q.id];
          const isCorrect =
            picked?.toLowerCase() === q.correctKey.toLowerCase();
          return (
            <div
              key={q.id}
              className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-[#7D7789] dark:text-[#9892A8]">
                  Q{q.numberLabel} · {q.source} · {q.topicTitle}
                </span>
                <span
                  className={`font-semibold ${
                    isCorrect
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {mode === 'exam'
                    ? isCorrect
                      ? 'Correct (+1)'
                      : picked
                      ? 'Incorrect (-0.25)'
                      : 'Skipped (0)'
                    : isCorrect
                    ? 'Correct'
                    : picked
                    ? 'Incorrect'
                    : 'Skipped'}
                </span>
              </div>
              <p className="text-[14.5px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
                {q.text}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
                {q.options.map((opt) => {
                  const optIsCorrect =
                    opt.key.toLowerCase() === q.correctKey.toLowerCase();
                  const optPicked = picked === opt.key;
                  return (
                    <div
                      key={opt.key}
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                        optIsCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                          : optPicked
                          ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100'
                          : 'bg-[#FAF9F7] dark:bg-[#121017] border-[#EAE6E1] dark:border-[#282433] text-[#4B4657] dark:text-[#C5C0D2]'
                      }`}
                    >
                      <span>
                        ({opt.key}) {opt.text}
                      </span>
                      {optIsCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {optPicked && !optIsCorrect && (
                        <XCircle className="w-4 h-4 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
