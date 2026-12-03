import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  Download,
  Eye,
  EyeOff,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { Question, QuizPreset } from '../types';
import {
  filterLibraryQuestions,
  getAvailableChapters,
  getAvailablePapers,
  getAvailableSources,
  getAvailableSubjects,
  getAvailableTopicsForFilter,
} from '../utils/filters';
import { formatQuestionsAsText } from '../utils/parser';
import { prewarmSearchIndexChunk } from '../utils/search';
import { useIncrementalWindow } from '../utils/useIncrementalWindow';
import { QuestionCard } from './QuestionCard';

interface LibraryViewProps {
  questions: Question[];
  showAnswersByDefault: boolean;
  initialSubject?: string;
  initialChapterKey?: string;
  initialTopicTitle?: string;
  onResetInitialFilters: () => void;
  onUpdateQuestion: (updated: Question) => void;
  onDeleteQuestion: (id: string) => void;
  onGoToImport: () => void;
  onStartQuizFromFilter: (preset: QuizPreset) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  questions,
  showAnswersByDefault,
  initialSubject,
  initialChapterKey,
  initialTopicTitle,
  onResetInitialFilters,
  onUpdateQuestion,
  onDeleteQuestion,
  onGoToImport,
  onStartQuizFromFilter,
}) => {
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>(
    initialSubject || 'all'
  );
  const [selectedPaper, setSelectedPaper] = useState<string>('all');
  const [selectedChapterKey, setSelectedChapterKey] = useState<string>(
    initialChapterKey || 'all'
  );
  const [selectedTopic, setSelectedTopic] = useState<string>(
    initialTopicTitle || 'all'
  );
  const [selectedSource, setSelectedSource] = useState<string>('all');

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  // By default, all answers are hidden until user clicks
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() =>
    showAnswersByDefault ? new Set(questions.map((q) => q.id)) : new Set()
  );
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Sync external navigation presets (from Subjects / Topics / Recent Imports / Search)
  useEffect(() => {
    if (initialSubject || initialChapterKey || initialTopicTitle) {
      if (initialSubject) setSelectedSubject(initialSubject);
      else setSelectedSubject('all');

      setSelectedPaper('all');
      setSelectedChapterKey(initialChapterKey || 'all');
      setSelectedTopic(initialTopicTitle || 'all');
      setSelectedSource('all');
      onResetInitialFilters();
    }
  }, [
    initialSubject,
    initialChapterKey,
    initialTopicTitle,
    onResetInitialFilters,
  ]);

  const subjects = useMemo(() => getAvailableSubjects(questions), [questions]);

  const papers = useMemo(
    () => getAvailablePapers(questions, selectedSubject),
    [questions, selectedSubject]
  );

  const chapters = useMemo(
    () => getAvailableChapters(questions, selectedSubject, selectedPaper),
    [questions, selectedSubject, selectedPaper]
  );

  // Requirement #4: Topics dropdown strictly reflects the selected book chapter (and subject/paper)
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

  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    if (questions.length <= 250) return;
    let cancelled = false;
    let idx = 0;
    let timeoutHandle = 0;
    let idleHandle = 0;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const runSlice = () => {
      if (cancelled || idx >= questions.length) return;
      idx = prewarmSearchIndexChunk(questions, idx, 250);
      if (idx < questions.length) scheduleNext();
    };

    const scheduleNext = () => {
      if (cancelled || idx >= questions.length) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(runSlice, { timeout: 200 });
      } else {
        timeoutHandle = window.setTimeout(runSlice, 32);
      }
    };

    scheduleNext();
    return () => {
      cancelled = true;
      if (idleHandle && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle) window.clearTimeout(timeoutHandle);
    };
  }, [questions]);

  useEffect(() => {
    if (!query || questions.length <= 250) {
      setDebouncedQuery(query);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 75);
    return () => window.clearTimeout(timer);
  }, [query, questions.length]);

  const deferredQuery = useDeferredValue(debouncedQuery);

  const filteredQuestions = useMemo(
    () =>
      filterLibraryQuestions(questions, {
        query: deferredQuery,
        subject: selectedSubject,
        paper: selectedPaper,
        chapterKey: selectedChapterKey,
        topicTitle: selectedTopic,
        source: selectedSource,
      }),
    [
      questions,
      deferredQuery,
      selectedSubject,
      selectedPaper,
      selectedChapterKey,
      selectedTopic,
      selectedSource,
    ]
  );

  const filterResetKey = `${deferredQuery}|${selectedSubject}|${selectedPaper}|${selectedChapterKey}|${selectedTopic}|${selectedSource}`;
  const { visibleCount, hasMore, remainingCount, loadMore, sentinelRef } =
    useIncrementalWindow(filteredQuestions.length, filterResetKey, 40);

  const visibleQuestions = useMemo(
    () => filteredQuestions.slice(0, visibleCount),
    [filteredQuestions, visibleCount]
  );

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleToggleAnswer = useCallback((id: string) => {
    setExpandedIds((prev) => {
      if (prev.has(id)) return prev;
      return new Set(prev).add(id);
    });
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSubjectChange = (val: string) => {
    setSelectedSubject(val);
    setSelectedPaper('all');
    setSelectedChapterKey('all');
    setSelectedTopic('all');
    setSelectedSource('all');
  };

  const handlePaperChange = (val: string) => {
    setSelectedPaper(val);
    setSelectedChapterKey('all');
    setSelectedTopic('all');
    setSelectedSource('all');
  };

  const handleChapterChange = (val: string) => {
    setSelectedChapterKey(val);
    // Reset topic so user never gets stuck on a topic from a different book chapter
    setSelectedTopic('all');
    setSelectedSource('all');
  };

  const allVisibleRevealed =
    filteredQuestions.length > 0 &&
    filteredQuestions.every((q) => revealedIds.has(q.id));

  const toggleRevealAllVisible = () => {
    if (allVisibleRevealed) {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        for (const q of filteredQuestions) next.delete(q.id);
        return next;
      });
    } else {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        for (const q of filteredQuestions) next.add(q.id);
        return next;
      });
      setRevealedIds((prev) => {
        const next = new Set(prev);
        for (const q of filteredQuestions) next.add(q.id);
        return next;
      });
    }
  };

  const downloadExport = (format: 'json' | 'txt') => {
    const data = filteredQuestions.length > 0 ? filteredQuestions : questions;
    const content =
      format === 'json'
        ? JSON.stringify(data, null, 2)
        : formatQuestionsAsText(data);
    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qurio-library.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const sourceTotalInScope = useMemo(
    () => availableSources.reduce((acc, s) => acc + s.count, 0),
    [availableSources]
  );

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            Your knowledge, collected
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            A library of{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              possibilities.
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2] tabular-nums">
            {questions.length} {questions.length === 1 ? 'question' : 'questions'},{' '}
            {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}. A little more prepared, every day.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {questions.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onStartQuizFromFilter({
                  subject: selectedSubject !== 'all' ? selectedSubject : undefined,
                  paper: selectedPaper !== 'all' ? selectedPaper : undefined,
                  chapterKey:
                    selectedChapterKey !== 'all'
                      ? selectedChapterKey
                      : chapters[0]?.chapterKey,
                  source: selectedSource !== 'all' ? selectedSource : 'all',
                  topicTitle: selectedTopic !== 'all' ? selectedTopic : 'all',
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4EFFD] dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800/80 text-[#5B21B6] dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/60 text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Attend MCQ Quiz</span>
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu((v) => !v)}
              disabled={questions.length === 0}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 disabled:opacity-45 text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white dark:bg-[#1A1822] border border-[#EAE6E1] dark:border-[#2B2738] shadow-lg py-1 z-20">
                <button
                  type="button"
                  onClick={() => downloadExport('txt')}
                  className="w-full text-left px-3.5 py-2 text-[13px] text-[#2F2B38] dark:text-[#E2DFF0] hover:bg-[#F4EFFD] dark:hover:bg-violet-950/50"
                >
                  Export as Text (.txt)
                </button>
                <button
                  type="button"
                  onClick={() => downloadExport('json')}
                  className="w-full text-left px-3.5 py-2 text-[13px] text-[#2F2B38] dark:text-[#E2DFF0] hover:bg-[#F4EFFD] dark:hover:bg-violet-950/50"
                >
                  Export as JSON (.json)
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onGoToImport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Import questions</span>
          </button>
        </div>
      </div>

      {/* Empty Library State */}
      {questions.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-12 text-center space-y-3">
          <h2 className="text-[19px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
            Your question library is waiting
          </h2>
          <p className="text-[14px] text-[#6E6A78] dark:text-[#9892A8] max-w-md mx-auto">
            Paste or upload your first chapter from Import questions to organize topics, sources, and practice quizzes.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToImport}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13.5px] font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Import your first questions</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Search & Cascading Filter Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-[#8B8696] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a question, keyword, or topic..."
                aria-label="Find a question, keyword, or topic"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[13.5px] text-[#1E1B24] dark:text-[#F4F2F7] placeholder:text-[#9C96A8] focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  title="Clear search"
                  data-testid="library-search-clear-btn"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8B8696] hover:text-[#1E1B24] dark:hover:text-white hover:bg-[#F5F2EC] dark:hover:bg-[#23202E] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <select
                aria-label="Filter by subject"
                value={selectedSubject}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[13px] text-[#2F2B38] dark:text-[#E2DFF0]"
              >
                <option value="all">All subjects</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by paper"
                value={selectedPaper}
                onChange={(e) => handlePaperChange(e.target.value)}
                className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[13px] text-[#2F2B38] dark:text-[#E2DFF0]"
              >
                <option value="all">All papers</option>
                {papers.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by chapter"
                data-testid="library-chapter-select"
                value={selectedChapterKey}
                onChange={(e) => handleChapterChange(e.target.value)}
                className="sm:col-span-6 px-3 py-2.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[13px] text-[#2F2B38] dark:text-[#E2DFF0]"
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

          {/* Source Tabs + Chapter-Scoped Topic Filter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#EAE6E1] dark:border-[#262332] pb-2">
            <div className="flex items-center gap-4 overflow-x-auto">
              <button
                type="button"
                onClick={() => setSelectedSource('all')}
                className={`pb-2 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap ${
                  selectedSource === 'all'
                    ? 'border-[#7C3AED] text-[#1E1B24] dark:text-white'
                    : 'border-transparent text-[#7D7789] dark:text-[#9892A8] hover:text-[#1E1B24] dark:hover:text-white'
                }`}
              >
                All questions{' '}
                <span className="ml-1 font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[#F4EFFD] dark:bg-violet-950/60 text-[#6D28D9] dark:text-violet-300">
                  {sourceTotalInScope}
                </span>
              </button>

              {availableSources.map((src) => (
                <button
                  key={src.source}
                  type="button"
                  onClick={() => setSelectedSource(src.source)}
                  className={`pb-2 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap ${
                    selectedSource === src.source
                      ? 'border-[#7C3AED] text-[#1E1B24] dark:text-white'
                      : 'border-transparent text-[#7D7789] dark:text-[#9892A8] hover:text-[#1E1B24] dark:hover:text-white'
                  }`}
                >
                  {src.source}{' '}
                  <span className="ml-1 font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[#F3F0EC] dark:bg-[#23202E] text-[#6E6A78] dark:text-[#A49EB4]">
                    {src.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto">
              <button
                type="button"
                onClick={toggleRevealAllVisible}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 text-[12.5px] font-medium text-[#555061] dark:text-[#B4AEC2] whitespace-nowrap"
              >
                {allVisibleRevealed ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide all answers</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show all answers</span>
                  </>
                )}
              </button>

              {/* Requirement #4: Topic select scoped strictly to selected chapter */}
              <select
                aria-label="Filter by topic"
                data-testid="library-topic-select"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[12.5px] text-[#2F2B38] dark:text-[#E2DFF0] max-w-[260px]"
              >
                <option value="all">
                  {selectedChapterKey !== 'all'
                    ? `All chapter topics (${availableTopics.length})`
                    : `All topics (${availableTopics.length})`}
                </option>
                {availableTopics.map((t) => (
                  <option key={t.topicTitle} value={t.topicTitle}>
                    {t.topicNumber}. {t.topicTitle} ({t.count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-[12.5px] text-[#7D7789] dark:text-[#9690A6] tabular-nums">
            <span>
              {filteredQuestions.length}{' '}
              {filteredQuestions.length === 1 ? 'question' : 'questions'} in view
              {deferredQuery.trim().length > 0 && filteredQuestions.length > 0
                ? ' · Most matched first'
                : ''}
            </span>
            <span>Answers hidden by default · Click Show answer to reveal</span>
          </div>

          {/* Question Cards */}
          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-10 text-center space-y-2">
              <p className="text-[15px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
                No matching questions found
              </p>
              <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8]">
                Try clearing your search or switching chapter and source filters.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  expanded={expandedIds.has(q.id)}
                  onToggleExpand={handleToggleExpand}
                  answerVisible={revealedIds.has(q.id)}
                  onToggleAnswer={handleToggleAnswer}
                  onSaveEdit={onUpdateQuestion}
                  onDelete={onDeleteQuestion}
                />
              ))}

              {hasMore && (
                <div
                  ref={sentinelRef}
                  className="pt-2 flex flex-col items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={loadMore}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-400 text-[13px] font-medium text-[#555061] dark:text-[#C5C0D2] transition-colors cursor-pointer"
                  >
                    Show more ({remainingCount.toLocaleString()} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
