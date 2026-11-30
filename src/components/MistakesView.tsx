import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileWarning,
  Play,
  Trash2,
} from 'lucide-react';
import type { MistakeEntry, Question, QuizPreset } from '../types';
import { formatQuestionsAsText } from '../utils/parser';
import { groupMistakeFiles } from '../utils/mistakes';
import { compareChapters } from '../utils/filters';
import { useIncrementalWindow } from '../utils/useIncrementalWindow';

interface MistakesViewProps {
  mistakes: MistakeEntry[];
  showAnswersByDefault: boolean;
  onStartMistakesExam: (preset: QuizPreset) => void;
  onRemoveMistake: (mistakeId: string) => void;
  onClearMistakeFile: (fileKey: string) => void;
  onGoToQuiz: () => void;
}

export const MistakesView: React.FC<MistakesViewProps> = ({
  mistakes,
  showAnswersByDefault,
  onStartMistakesExam,
  onRemoveMistake,
  onClearMistakeFile,
  onGoToQuiz,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedChapterKey, setSelectedChapterKey] = useState<string>('all');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() =>
    showAnswersByDefault ? new Set(mistakes.map((m) => m.id)) : new Set()
  );

  const groupedFiles = useMemo(() => groupMistakeFiles(mistakes), [mistakes]);

  const subjects = useMemo(() => {
    return Array.from(new Set(groupedFiles.map((g) => g.subject))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [groupedFiles]);

  const chapters = useMemo(() => {
    const map = new Map<
      string,
      {
        chapterKey: string;
        subject: string;
        paper: string;
        chapterNumber: string;
        chapterTitle: string;
      }
    >();
    for (const g of groupedFiles) {
      if (selectedSubject !== 'all' && g.subject !== selectedSubject) continue;
      const chKey = g.items[0]?.question.chapterKey;
      if (chKey && !map.has(chKey)) {
        map.set(chKey, {
          chapterKey: chKey,
          subject: g.subject,
          paper: g.paper,
          chapterNumber: g.chapterNumber,
          chapterTitle: g.chapterTitle,
        });
      }
    }
    return Array.from(map.values()).sort(compareChapters);
  }, [groupedFiles, selectedSubject]);

  const visibleFiles = useMemo(() => {
    return groupedFiles.filter((g) => {
      if (selectedSubject !== 'all' && g.subject !== selectedSubject) return false;
      if (
        selectedChapterKey !== 'all' &&
        g.items[0]?.question.chapterKey !== selectedChapterKey
      ) {
        return false;
      }
      return true;
    });
  }, [groupedFiles, selectedSubject, selectedChapterKey]);

  const visibleQuestions: Question[] = useMemo(
    () => visibleFiles.flatMap((g) => g.items.map((item) => item.question)),
    [visibleFiles]
  );

  const { visibleCount, hasMore, remainingCount, loadMore, sentinelRef } =
    useIncrementalWindow(
      visibleFiles.length,
      `${selectedSubject}|${selectedChapterKey}`,
      25
    );

  const renderedFiles = useMemo(
    () => visibleFiles.slice(0, visibleCount),
    [visibleFiles, visibleCount]
  );

  const allVisibleRevealed =
    visibleFiles.length > 0 &&
    visibleFiles.every((g) => g.items.every((item) => revealedIds.has(item.id)));

  const toggleRevealAll = () => {
    const allIds = visibleFiles.flatMap((g) => g.items.map((i) => i.id));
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

  const downloadMistakeFile = (
    fileStem: string,
    qs: Question[],
    format: 'json' | 'txt'
  ) => {
    const content =
      format === 'json'
        ? JSON.stringify(qs, null, 2)
        : formatQuestionsAsText(qs);
    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileStem}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            Auto-saved mistake files
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            Review your{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              mistakes.
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
            Every wrong answer is saved into a structured{' '}
            <code className="font-mono text-[13px]">mistakes</code> file by Subject, Paper, Chapter, and Topic.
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
              data-testid="attend-all-mistakes-exam-btn"
              onClick={() =>
                onStartMistakesExam({
                  customQuestions: visibleQuestions,
                  customTitle: `Mistakes Exam (${visibleQuestions.length} questions)`,
                  mode: 'exam',
                  autoStart: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span className="tabular-nums">
                Attend Exam on Mistakes ({visibleQuestions.length})
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {mistakes.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#7C3AED] dark:text-violet-300 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-[19px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
            No mistakes recorded yet
          </h2>
          <p className="text-[14px] text-[#6E6A78] dark:text-[#9892A8] max-w-md mx-auto">
            Whenever you pick a wrong option in an MCQ Quiz or Exam, it will be saved here under{' '}
            <code className="font-mono text-[12.5px]">mistakes - subject - paper - chapter - topic</code>.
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
              aria-label="Filter mistakes by subject"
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
              aria-label="Filter mistakes by chapter"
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

            <span className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8] ml-auto tabular-nums">
              {visibleFiles.length}{' '}
              {visibleFiles.length === 1 ? 'mistake file' : 'mistake files'} ·{' '}
              {visibleQuestions.length}{' '}
              {visibleQuestions.length === 1 ? 'question' : 'questions'}
            </span>
          </div>

          {/* Mistake Files */}
          <div className="space-y-5">
            {renderedFiles.map((group) => {
              const groupQuestions = group.items.map((item) => item.question);
              return (
                <section
                  key={group.fileKey}
                  data-testid="mistake-file-card"
                  className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] overflow-hidden"
                >
                  {/* File Header */}
                  <div className="px-5 py-4 bg-[#FAF9F7] dark:bg-[#14121B] border-b border-[#EFECE7] dark:border-[#252130] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0 mt-0.5">
                        <FileWarning className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-[14.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7] break-words">
                          {group.fileName}
                        </h2>
                        <p className="text-[12px] text-[#7D7789] dark:text-[#9892A8] mt-0.5 tabular-nums">
                          {group.items.length}{' '}
                          {group.items.length === 1 ? 'mistake' : 'mistakes'} ·{' '}
                          {group.subject} · {group.paper}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onStartMistakesExam({
                            customQuestions: groupQuestions,
                            customTitle: group.fileName,
                            mode: 'exam',
                            autoStart: true,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Attend Exam</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          downloadMistakeFile(
                            group.downloadStem,
                            groupQuestions,
                            'json'
                          )
                        }
                        title="Download this mistake file as JSON"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1B1824] border border-[#E5E0D8] dark:border-[#2E2A3B] hover:border-violet-400 text-[12px] font-medium text-[#3E3A47] dark:text-[#E2DFF0]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.json</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          downloadMistakeFile(
                            group.downloadStem,
                            groupQuestions,
                            'txt'
                          )
                        }
                        title="Download this mistake file as TXT"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1B1824] border border-[#E5E0D8] dark:border-[#2E2A3B] hover:border-violet-400 text-[12px] font-medium text-[#3E3A47] dark:text-[#E2DFF0]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.txt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onClearMistakeFile(group.fileKey)}
                        aria-label={`Clear ${group.fileName}`}
                        title="Clear all mistakes in this file"
                        className="p-1.5 rounded-xl border border-transparent hover:border-rose-300 dark:hover:border-rose-800 text-[#8B8696] hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Mistake Items */}
                  <div className="divide-y divide-[#EFECE7] dark:divide-[#252130]">
                    {group.items.map((entry) => {
                      const q = entry.question;
                      const isRevealed = revealedIds.has(entry.id);

                      return (
                        <div key={entry.id} className="p-5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7D7789] dark:text-[#9892A8]">
                              <span className="font-mono-tabular font-semibold text-[#5E586B] dark:text-[#C5C0D2]">
                                Q{q.numberLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#6D28D9] dark:text-violet-300">
                                {q.source}
                              </span>
                              {q.examTag && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{q.examTag}</span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="text-rose-600 dark:text-rose-400 font-medium">
                                Your pick: ({entry.lastPickedKey})
                              </span>
                              {entry.wrongCount > 1 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    Missed {entry.wrongCount}x
                                  </span>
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
                                onClick={() => onRemoveMistake(entry.id)}
                                aria-label={`Remove Q${q.numberLabel} from mistakes`}
                                title="Remove from mistakes"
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
                                opt.key.toLowerCase() ===
                                q.correctKey.toLowerCase();
                              const isLastPicked =
                                opt.key.toLowerCase() ===
                                entry.lastPickedKey.toLowerCase();

                              let style =
                                'bg-[#FAF9F7] dark:bg-[#121017] border-[#EAE6E1] dark:border-[#282433] text-[#4B4657] dark:text-[#C5C0D2]';
                              if (isRevealed && isCorrect) {
                                style =
                                  'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100';
                              } else if (isLastPicked && !isCorrect) {
                                style =
                                  'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200';
                              }

                              return (
                                <div
                                  key={opt.key}
                                  className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${style}`}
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
                  </div>
                </section>
              );
            })}

            {hasMore && (
              <div ref={sentinelRef} className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-400 text-[13px] font-medium text-[#555061] dark:text-[#C5C0D2] cursor-pointer"
                >
                  Show more ({remainingCount.toLocaleString()} mistake files remaining)
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
