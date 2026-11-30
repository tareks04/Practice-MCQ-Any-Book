import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Play,
  Trash2,
} from 'lucide-react';
import type { Question, QuizPreset, SavedEntry } from '../types';
import {
  compareChapters,
  getAvailableChapters,
  getAvailableSubjects,
} from '../utils/filters';
import { formatQuestionsAsText } from '../utils/parser';
import { sortSavedEntries } from '../utils/saved';
import { useIncrementalWindow } from '../utils/useIncrementalWindow';

interface SavedViewProps {
  saved: SavedEntry[];
  showAnswersByDefault: boolean;
  onStartSavedQuiz: (preset: QuizPreset) => void;
  onRemoveSaved: (savedId: string) => void;
  onClearAllSaved: () => void;
  onGoToQuiz: () => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  saved,
  showAnswersByDefault,
  onStartSavedQuiz,
  onRemoveSaved,
  onClearAllSaved,
  onGoToQuiz,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedChapterKey, setSelectedChapterKey] = useState<string>('all');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() =>
    showAnswersByDefault ? new Set(saved.map((s) => s.id)) : new Set()
  );

  const orderedEntries = useMemo(() => sortSavedEntries(saved), [saved]);
  const allSavedQuestions = useMemo(
    () => orderedEntries.map((s) => s.question),
    [orderedEntries]
  );

  const subjects = useMemo(
    () => getAvailableSubjects(allSavedQuestions),
    [allSavedQuestions]
  );

  const chapters = useMemo(
    () =>
      getAvailableChapters(allSavedQuestions, selectedSubject, 'all').sort(
        compareChapters
      ),
    [allSavedQuestions, selectedSubject]
  );

  const visibleEntries = useMemo(() => {
    return orderedEntries.filter((entry) => {
      if (
        selectedSubject !== 'all' &&
        entry.question.subject !== selectedSubject
      ) {
        return false;
      }
      if (
        selectedChapterKey !== 'all' &&
        entry.question.chapterKey !== selectedChapterKey
      ) {
        return false;
      }
      return true;
    });
  }, [orderedEntries, selectedSubject, selectedChapterKey]);

  const visibleQuestions: Question[] = useMemo(
    () => visibleEntries.map((entry) => entry.question),
    [visibleEntries]
  );

  const { visibleCount, hasMore, remainingCount, loadMore, sentinelRef } =
    useIncrementalWindow(
      visibleEntries.length,
      `${selectedSubject}|${selectedChapterKey}`,
      40
    );

  const renderedEntries = useMemo(
    () => visibleEntries.slice(0, visibleCount),
    [visibleEntries, visibleCount]
  );

  const allVisibleRevealed =
    visibleEntries.length > 0 &&
    visibleEntries.every((entry) => revealedIds.has(entry.id));

  const toggleRevealAll = () => {
    const allIds = visibleEntries.map((e) => e.id);
    if (allVisibleRevealed) {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        for (const id of allIds) next.delete(id);
        return next;
      });
    } else {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        for (const id of allIds) next.add(id);
        return next;
      });
    }
  };

  const toggleRevealOne = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const downloadSaved = (format: 'json' | 'txt') => {
    const content =
      format === 'json'
        ? JSON.stringify(visibleQuestions, null, 2)
        : formatQuestionsAsText(visibleQuestions);
    const blob = new Blob([content], {
      type:
        format === 'json' ? 'application/json' : 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saved-questions.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            Bookmarked during Practice &amp; Exam
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            Your{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              saved
            </span>{' '}
            questions.
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
            Questions you bookmarked while taking a Practice or Exam quiz appear here for quick review and re-testing.
          </p>
        </div>

        {visibleQuestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleRevealAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors whitespace-nowrap"
            >
              {allVisibleRevealed ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>Hide all answers</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  <span>Show all answers</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadSaved('json')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 text-[12.5px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.json</span>
            </button>

            <button
              type="button"
              onClick={() => downloadSaved('txt')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 text-[12.5px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.txt</span>
            </button>

            <button
              type="button"
              data-testid="attend-saved-exam-btn"
              onClick={() =>
                onStartSavedQuiz({
                  customQuestions: visibleQuestions,
                  customTitle: `Saved Questions (${visibleQuestions.length})`,
                  mode: 'exam',
                  autoStart: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span className="tabular-nums">
                Attend Exam on Saved ({visibleQuestions.length})
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {saved.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#7C3AED] dark:text-violet-300 flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-[19px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
            No saved questions yet
          </h2>
          <p className="text-[14px] text-[#6E6A78] dark:text-[#9892A8] max-w-md mx-auto">
            While attending any Practice or Exam quiz, click the{' '}
            <strong className="font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
              Save
            </strong>{' '}
            button between Previous and Next question to keep important MCQs here.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToQuiz}
              className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Go to MCQ Quiz
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Filter Row */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter saved by subject"
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedChapterKey('all');
              }}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[13px] text-[#2F2B38] dark:text-[#E2DFF0]"
            >
              <option value="all">All subjects ({subjects.length})</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter saved by chapter"
              value={selectedChapterKey}
              onChange={(e) => setSelectedChapterKey(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[13px] text-[#2F2B38] dark:text-[#E2DFF0]"
            >
              <option value="all">All chapters ({chapters.length})</option>
              {chapters.map((ch) => (
                <option key={ch.chapterKey} value={ch.chapterKey}>
                  Ch {ch.chapterNumber}: {ch.chapterTitle}
                </option>
              ))}
            </select>

            <div className="ml-auto flex items-center gap-3">
              <span className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8] tabular-nums">
                {visibleEntries.length}{' '}
                {visibleEntries.length === 1 ? 'saved question' : 'saved questions'}
              </span>
              <button
                type="button"
                onClick={onClearAllSaved}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2B2738] hover:border-rose-300 dark:hover:border-rose-800 text-[12px] font-medium text-[#6E6A78] hover:text-rose-600 dark:text-[#9892A8] dark:hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear all</span>
              </button>
            </div>
          </div>

          {/* Saved Cards */}
          <div className="space-y-3">
            {renderedEntries.map((entry) => {
              const q = entry.question;
              const isRevealed = revealedIds.has(entry.id);

              return (
                <div
                  key={entry.id}
                  data-testid="saved-question-card"
                  className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7D7789] dark:text-[#9892A8]">
                      <span className="font-mono-tabular font-semibold text-[#5E586B] dark:text-[#C5C0D2]">
                        Q{q.numberLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#6D28D9] dark:text-violet-300">
                        {q.source}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {q.subject} · Ch {q.chapterNumber} ({q.chapterTitle})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.topicTitle}</span>
                      {q.examTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{q.examTag}</span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleRevealOne(entry.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-400 text-[12px] font-medium text-[#4B4657] dark:text-[#C5C0D2]"
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hide answer</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Show answer</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveSaved(entry.id)}
                        aria-label={`Remove Q${q.numberLabel} from saved`}
                        title="Remove from saved"
                        className="p-1.5 rounded-lg text-[#8B8696] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[#FAF9F7] dark:hover:bg-[#121017] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[14.5px] font-medium text-[#1E1B24] dark:text-[#F4F2F7] leading-relaxed">
                    {q.text}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
                    {q.options.map((opt) => {
                      const isCorrect =
                        opt.key.toLowerCase() === q.correctKey.toLowerCase();

                      return (
                        <div
                          key={opt.key}
                          className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                            isRevealed && isCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                              : 'bg-[#FAF9F7] dark:bg-[#121017] border-[#EAE6E1] dark:border-[#282433] text-[#4B4657] dark:text-[#C5C0D2]'
                          }`}
                        >
                          <span>
                            ({opt.key}) {opt.text}
                          </span>
                          {isRevealed && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {hasMore && (
              <div ref={sentinelRef} className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-400 text-[13px] font-medium text-[#555061] dark:text-[#C5C0D2] cursor-pointer"
                >
                  Show more ({remainingCount.toLocaleString()} remaining)
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
