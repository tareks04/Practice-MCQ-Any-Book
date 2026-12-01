import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Lock,
  X,
} from 'lucide-react';
import type { DraftQuestion, ParsedStructure, Question } from '../types';
import { validateQuestion } from '../utils/parser';
import { useIncrementalWindow } from '../utils/useIncrementalWindow';
import { QuestionCard } from './QuestionCard';

interface OrganizeModalProps {
  parsed: ParsedStructure;
  onClose: () => void;
  onSaveToLibrary: (questions: Question[]) => void;
}

export const OrganizeModal: React.FC<OrganizeModalProps> = ({
  parsed,
  onClose,
  onSaveToLibrary,
}) => {
  const [drafts, setDrafts] = useState<DraftQuestion[]>(parsed.questions);
  const [activeSource, setActiveSource] = useState<string>('all');
  const [activeChapter, setActiveChapter] = useState<string>('all');
  const [activeTopic, setActiveTopic] = useState<string>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  // By default, ALL answers are hidden until user clicks Show answer
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [forceEditId, setForceEditId] = useState<string | null>(null);
  const [attentionIndex, setAttentionIndex] = useState(0);
  const listContainerRef = useRef<HTMLDivElement>(null);

  const attentionQuestions = useMemo(
    () => drafts.filter((q) => q.needsAttention),
    [drafts]
  );

  const sources = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of drafts) {
      map.set(q.source, (map.get(q.source) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [drafts]);

  const chapters = useMemo(() => {
    const map = new Map<
      string,
      { key: string; subject: string; paper: string; chapterNumber: string; chapterTitle: string; count: number }
    >();
    for (const q of drafts) {
      const existing = map.get(q.chapterKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(q.chapterKey, {
          key: q.chapterKey,
          subject: q.subject,
          paper: q.paper,
          chapterNumber: q.chapterNumber,
          chapterTitle: q.chapterTitle,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [drafts]);

  const topics = useMemo(() => {
    const map = new Map<string, { number: string; title: string }>();
    for (const q of drafts) {
      if (activeChapter !== 'all' && q.chapterKey !== activeChapter) continue;
      if (!map.has(q.topicTitle)) {
        map.set(q.topicTitle, { number: q.topicNumber, title: q.topicTitle });
      }
    }
    return Array.from(map.values());
  }, [drafts, activeChapter]);

  const visibleDrafts = useMemo(() => {
    return drafts.filter((q) => {
      if (activeSource !== 'all' && q.source !== activeSource) return false;
      if (activeChapter !== 'all' && q.chapterKey !== activeChapter) return false;
      if (activeTopic !== 'all' && q.topicTitle !== activeTopic) return false;
      return true;
    });
  }, [drafts, activeSource, activeChapter, activeTopic]);

  const {
    visibleCount,
    hasMore,
    remainingCount,
    loadMore,
    ensureVisible,
    sentinelRef,
  } = useIncrementalWindow(
    visibleDrafts.length,
    `${activeSource}|${activeChapter}|${activeTopic}`,
    40,
    listContainerRef
  );

  const renderedDrafts = useMemo(
    () => visibleDrafts.slice(0, visibleCount),
    [visibleDrafts, visibleCount]
  );

  const selectedCount = useMemo(
    () => drafts.filter((q) => q.selected && !q.needsAttention).length,
    [drafts]
  );

  const allVisibleValidSelected =
    visibleDrafts.some((q) => !q.needsAttention) &&
    visibleDrafts
      .filter((q) => !q.needsAttention)
      .every((q) => q.selected);

  const toggleSelectAllVisible = () => {
    const visibleIds = new Set(
      visibleDrafts.filter((q) => !q.needsAttention).map((q) => q.id)
    );
    const nextValue = !allVisibleValidSelected;
    setDrafts((prev) =>
      prev.map((q) =>
        visibleIds.has(q.id) ? { ...q, selected: nextValue } : q
      )
    );
  };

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

  const handleToggleSelect = useCallback((id: string) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  }, []);

  const jumpToMisformattedQuestion = (targetIdx: number) => {
    if (attentionQuestions.length === 0) return;
    const safeIdx =
      ((targetIdx % attentionQuestions.length) + attentionQuestions.length) %
      attentionQuestions.length;
    const target = attentionQuestions[safeIdx];
    setAttentionIndex(safeIdx);

    // Ensure filters don't hide the misformatted question
    setActiveSource('all');
    setActiveChapter('all');
    setActiveTopic('all');

    const fullIdx = drafts.findIndex((q) => q.id === target.id);
    if (fullIdx !== -1) {
      ensureVisible(fullIdx);
    }

    // Expand and highlight the target question card
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.add(target.id);
      return next;
    });
    setHighlightedId(target.id);
    setForceEditId(null);

    // Scroll into view after state updates flush
    requestAnimationFrame(() => {
      setTimeout(() => {
        const container = listContainerRef.current;
        const el = container?.querySelector(
          `[data-question-id="${target.id}"]`
        ) as HTMLElement | null;
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    });
  };

  const handleUpdateDraft = (updated: Question) => {
    const validation = validateQuestion(updated);
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === updated.id
          ? {
              ...updated,
              issues: validation.issues,
              needsAttention: validation.needsAttention,
              selected: validation.needsAttention ? false : true,
            }
          : item
      )
    );
    if (!validation.needsAttention && highlightedId === updated.id) {
      setHighlightedId(null);
    }
    setForceEditId(null);
  };

  const handleSave = () => {
    const readyToSave = drafts
      .filter((q) => q.selected && !q.needsAttention)
      .map(
        ({ issues: _issues, needsAttention: _na, selected: _sel, ...rest }) =>
          rest
      );
    if (readyToSave.length === 0) return;
    onSaveToLibrary(readyToSave);
  };

  const currentAttentionQ =
    attentionQuestions[
      attentionIndex % Math.max(1, attentionQuestions.length)
    ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Organize and review questions"
    >
      <div className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#EFECE7] dark:border-[#252130]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#1E1B24] dark:text-[#F4F2F7]">
                A place for every question.
              </h2>
              <p className="text-[13.5px] text-[#6E6A78] dark:text-[#9892A8] mt-0.5 tabular-nums">
                {drafts.length} questions
                {chapters.length > 1
                  ? ` across ${chapters.length} chapters`
                  : ''}
                , all sorted. One last look before they find their home.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close review modal"
              className="p-2 rounded-xl text-[#8B8696] hover:text-[#1E1B24] dark:hover:text-white hover:bg-[#F5F2EC] dark:hover:bg-[#23202E] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mismatch count notice */}
          {parsed.declaredTotal !== null &&
            parsed.declaredTotal !== drafts.length && (
              <div className="mt-3.5 px-4 py-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-center gap-2.5 text-[12.5px] text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  The header mentions {parsed.declaredTotal} questions, but your text contains {drafts.length}. Only the questions actually pasted will be imported.
                </span>
              </div>
            )}

          {/* Requirement #1: Attention warning banner WITH direct Arrow jump button */}
          {attentionQuestions.length > 0 && (
            <div
              data-testid="attention-banner"
              className="mt-3 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-300 dark:border-amber-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-2.5 text-[13px] text-amber-950 dark:text-amber-100">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  <strong className="font-semibold tabular-nums">
                    {attentionQuestions.length}{' '}
                    {attentionQuestions.length === 1
                      ? 'question needs'
                      : 'questions need'}{' '}
                    attention.
                  </strong>{' '}
                  Add the missing text, options, or correct answer before saving.
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {attentionQuestions.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        jumpToMisformattedQuestion(attentionIndex - 1)
                      }
                      aria-label="Previous misformatted question"
                      title="Previous misformatted question"
                      className="p-1.5 rounded-lg bg-white/80 dark:bg-[#1E1A14] border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        jumpToMisformattedQuestion(attentionIndex + 1)
                      }
                      aria-label="Next misformatted question"
                      title="Next misformatted question"
                      className="p-1.5 rounded-lg bg-white/80 dark:bg-[#1E1A14] border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  data-testid="jump-to-misformatted-btn"
                  onClick={() => {
                    // If already highlighting the current one, advance to next on click
                    const nextIdx =
                      highlightedId === currentAttentionQ?.id &&
                      attentionQuestions.length > 1
                        ? attentionIndex + 1
                        : attentionIndex;
                    jumpToMisformattedQuestion(nextIdx);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>
                    Go to Q{currentAttentionQ?.numberLabel} (
                    {(attentionIndex % attentionQuestions.length) + 1}/
                    {attentionQuestions.length})
                  </span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Filter tabs & Topic select */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-4 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveSource('all')}
                className={`pb-2 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeSource === 'all'
                    ? 'border-[#7C3AED] text-[#1E1B24] dark:text-white'
                    : 'border-transparent text-[#7D7789] dark:text-[#9892A8] hover:text-[#1E1B24] dark:hover:text-white'
                }`}
              >
                All questions{' '}
                <span className="ml-1 font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[#F4EFFD] dark:bg-violet-950/60 text-[#6D28D9] dark:text-violet-300">
                  {drafts.length}
                </span>
              </button>

              {sources.map(([srcName, count]) => (
                <button
                  key={srcName}
                  type="button"
                  onClick={() => setActiveSource(srcName)}
                  className={`pb-2 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeSource === srcName
                      ? 'border-[#7C3AED] text-[#1E1B24] dark:text-white'
                      : 'border-transparent text-[#7D7789] dark:text-[#9892A8] hover:text-[#1E1B24] dark:hover:text-white'
                  }`}
                >
                  {srcName}{' '}
                  <span className="ml-1 font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[#F3F0EC] dark:bg-[#23202E] text-[#6E6A78] dark:text-[#A49EB4]">
                    {count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {chapters.length > 1 && (
                <select
                  aria-label="Filter by chapter"
                  value={activeChapter}
                  onChange={(e) => {
                    setActiveChapter(e.target.value);
                    setActiveTopic('all');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] text-[#3E3A47] dark:text-[#E2DFF0] max-w-[230px]"
                >
                  <option value="all">
                    All chapters ({chapters.length})
                  </option>
                  {chapters.map((ch) => (
                    <option key={ch.key} value={ch.key}>
                      {ch.subject} · Ch {ch.chapterNumber}: {ch.chapterTitle} ({ch.count})
                    </option>
                  ))}
                </select>
              )}

              <select
                aria-label="Filter by topic"
                value={activeTopic}
                onChange={(e) => setActiveTopic(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] text-[#3E3A47] dark:text-[#E2DFF0] max-w-[230px]"
              >
                <option value="all">All topics</option>
                {topics.map((t) => (
                  <option key={t.title} value={t.title}>
                    {t.number}. {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[12.5px] text-[#6E6A78] dark:text-[#9892A8]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allVisibleValidSelected}
                onChange={toggleSelectAllVisible}
                className="w-4 h-4 rounded border-[#D4CFC7] text-[#7C3AED] focus:ring-violet-500"
              />
              <span>Select all valid in this view</span>
            </label>
            <span className="tabular-nums">{selectedCount} selected</span>
          </div>
        </div>

        {/* Scrollable Question List */}
        <div
          ref={listContainerRef}
          className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-[#FAF9F7] dark:bg-[#111016]"
        >
          {renderedDrafts.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              expanded={expandedIds.has(q.id)}
              onToggleExpand={handleToggleExpand}
              answerVisible={revealedIds.has(q.id)}
              onToggleAnswer={handleToggleAnswer}
              selectable={!q.needsAttention}
              selected={q.selected}
              onToggleSelect={handleToggleSelect}
              needsAttention={q.needsAttention}
              issues={q.issues}
              highlighted={highlightedId === q.id}
              forceEditing={forceEditId === q.id}
              onSaveEdit={handleUpdateDraft}
              showChapterContext={chapters.length > 1}
            />
          ))}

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

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#EFECE7] dark:border-[#252130] bg-white dark:bg-[#17151E] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[12px] text-[#8B8696] dark:text-[#8C869C]">
            <Lock className="w-3.5 h-3.5" />
            <span>Saved only in your browser</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] hover:bg-[#F5F2EC] dark:hover:bg-[#221F2B] transition-colors"
            >
              Back to text
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span className="tabular-nums">
                Save {selectedCount} {selectedCount === 1 ? 'question' : 'questions'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
