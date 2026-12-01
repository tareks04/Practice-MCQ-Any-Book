import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { OptionItem, Question } from '../types';
import { validateQuestion } from '../utils/parser';

interface QuestionCardProps {
  question: Question;
  expanded: boolean;
  onToggleExpand: (id: string) => void;
  answerVisible: boolean;
  onToggleAnswer: (id: string) => void;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  needsAttention?: boolean;
  issues?: string[];
  highlighted?: boolean;
  forceEditing?: boolean;
  onSaveEdit: (updated: Question) => void;
  onDelete?: (id: string) => void;
  showChapterContext?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = React.memo(({
  question,
  expanded,
  onToggleExpand,
  answerVisible,
  onToggleAnswer,
  selectable = false,
  selected = false,
  onToggleSelect,
  needsAttention = false,
  issues = [],
  highlighted = false,
  forceEditing = false,
  onSaveEdit,
  onDelete,
  showChapterContext = false,
}) => {
  const [editing, setEditing] = useState(forceEditing);
  const [draftText, setDraftText] = useState(question.text);
  const [draftSource, setDraftSource] = useState(question.source);
  const [draftTopic, setDraftTopic] = useState(question.topicTitle);
  const [draftExamTag, setDraftExamTag] = useState(question.examTag ?? '');
  const [draftCorrectKey, setDraftCorrectKey] = useState(question.correctKey);
  const [draftOptions, setDraftOptions] = useState<OptionItem[]>(() => {
    const keys = ['a', 'b', 'c', 'd'];
    return keys.map((k) => {
      const found = question.options.find((o) => o.key.toLowerCase() === k);
      return found ?? { key: k, text: '' };
    });
  });

  // Sync edit mode if parent forces editing (e.g. when jumping to a misformatted question)
  React.useEffect(() => {
    if (forceEditing) {
      setDraftText(question.text);
      setDraftSource(question.source);
      setDraftTopic(question.topicTitle);
      setDraftExamTag(question.examTag ?? '');
      setDraftCorrectKey(question.correctKey);
      const keys = ['a', 'b', 'c', 'd'];
      setDraftOptions(
        keys.map((k) => {
          const found = question.options.find((o) => o.key.toLowerCase() === k);
          return found ?? { key: k, text: '' };
        })
      );
      setEditing(true);
    }
  }, [forceEditing, question]);

  const startEditing = () => {
    setDraftText(question.text);
    setDraftSource(question.source);
    setDraftTopic(question.topicTitle);
    setDraftExamTag(question.examTag ?? '');
    setDraftCorrectKey(question.correctKey);
    const keys = ['a', 'b', 'c', 'd'];
    setDraftOptions(
      keys.map((k) => {
        const found = question.options.find((o) => o.key.toLowerCase() === k);
        return found ?? { key: k, text: '' };
      })
    );
    setEditing(true);
  };

  const handleSave = () => {
    const nonEmpty = draftOptions.filter((o) => o.text.trim().length > 0);
    const finalOptions =
      nonEmpty.length >= 2
        ? draftOptions.filter((o) => o.text.trim().length > 0)
        : draftOptions;
    const updated: Question = {
      ...question,
      text: draftText.trim(),
      source: draftSource.trim() || 'General',
      topicTitle: draftTopic.trim() || question.topicTitle,
      examTag: draftExamTag.trim() || undefined,
      options: finalOptions,
      correctKey: draftCorrectKey,
    };
    onSaveEdit(updated);
    setEditing(false);
  };

  const liveDraftValidation = editing
    ? validateQuestion({
        text: draftText,
        options: draftOptions.filter((o) => o.text.trim().length > 0),
        correctKey: draftCorrectKey,
      })
    : null;

  return (
    <div
      data-question-id={question.id}
      data-needs-attention={needsAttention ? 'true' : 'false'}
      className={`rounded-2xl bg-white dark:bg-[#17151E] border transition-all ${
        highlighted
          ? 'border-amber-500 dark:border-amber-400 ring-2 ring-amber-400/50 animate-attention-ring'
          : needsAttention
          ? 'border-amber-300 dark:border-amber-700/80'
          : 'border-[#EAE6E1] dark:border-[#282433]'
      }`}
    >
      {/* Card Header */}
      <div className="px-4 sm:px-5 py-4 flex items-start gap-3">
        {selectable && (
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect?.(question.id)}
            aria-label={`Select question ${question.numberLabel}`}
            className="mt-1 w-4 h-4 rounded border-[#D4CFC7] dark:border-[#3A3548] text-[#7C3AED] focus:ring-violet-500 cursor-pointer shrink-0"
          />
        )}

        <div className="flex-1 min-w-0">
          {/* Unboxed typographic metadata line */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7D7789] dark:text-[#9892A8]">
              <span className="font-mono-tabular font-semibold text-[#5E586B] dark:text-[#B9B3C7]">
                Q{question.numberLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#6D28D9] dark:text-violet-300">
                {question.source}
              </span>
              {showChapterContext && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#4B4657] dark:text-[#C5C0D2] font-medium">
                    {question.subject} ({question.paper}) · Ch {question.chapterNumber}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[260px]">
                Topic {question.topicNumber}: {question.topicTitle}
              </span>
              {question.examTag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{question.examTag}</span>
                </>
              )}
            </div>

            {needsAttention && (
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-amber-700 dark:text-amber-300 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Needs review</span>
                {issues.length > 0 && (
                  <span className="text-amber-600/85 dark:text-amber-400/90 font-normal">
                    ({issues.join(', ')})
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Question prompt */}
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleExpand(question.id)}
              className="text-left flex-1 text-[15px] leading-relaxed font-medium text-[#1E1B24] dark:text-[#F4F2F7] hover:text-[#5B21B6] dark:hover:text-violet-300 transition-colors"
              aria-expanded={expanded}
            >
              {question.text || (
                <span className="italic text-amber-700 dark:text-amber-300">
                  (Missing question text — click Edit to add)
                </span>
              )}
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              {!editing && (
                <button
                  type="button"
                  onClick={() => onToggleAnswer(question.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-medium text-[#6E6A78] dark:text-[#A49EB4] hover:text-[#5B21B6] dark:hover:text-violet-300 hover:bg-[#F5F2EC] dark:hover:bg-[#23202E] transition-colors whitespace-nowrap"
                  aria-label={
                    answerVisible
                      ? `Hide answer for question ${question.numberLabel}`
                      : `Show answer for question ${question.numberLabel}`
                  }
                >
                  {answerVisible ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Hide answer</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Show answer</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleExpand(question.id)}
                aria-label={
                  expanded
                    ? `Collapse question ${question.numberLabel}`
                    : `Expand question ${question.numberLabel}`
                }
                className="p-1.5 rounded-lg text-[#8B8696] dark:text-[#8F89A0] hover:bg-[#F5F2EC] dark:hover:bg-[#23202E] transition-colors"
              >
                {expanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Body or Inline Editor */}
      {(expanded || editing) && (
        <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-[#F3F0EB] dark:border-[#242030]">
          {editing ? (
            <div className="pt-3 space-y-3.5">
              {liveDraftValidation?.needsAttention && (
                <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-[12.5px] text-amber-800 dark:text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Still needed: {liveDraftValidation.issues.join(' · ')}</span>
                </div>
              )}

              <div>
                <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9D97AD] mb-1">
                  Question text
                </label>
                <textarea
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  rows={2}
                  placeholder="Enter question text..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[14px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9D97AD] mb-1">
                    Source label
                  </label>
                  <input
                    type="text"
                    value={draftSource}
                    onChange={(e) => setDraftSource(e.target.value)}
                    placeholder="MAT&DAT, অনুশীলনী, EXTRA"
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9D97AD] mb-1">
                    Topic
                  </label>
                  <input
                    type="text"
                    value={draftTopic}
                    onChange={(e) => setDraftTopic(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9D97AD] mb-1">
                    Exam / Book tag (optional)
                  </label>
                  <input
                    type="text"
                    value={draftExamTag}
                    onChange={(e) => setDraftExamTag(e.target.value)}
                    placeholder="e.g. MAT: 19-20"
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11.5px] font-medium text-[#6E6A78] dark:text-[#9D97AD]">
                    Options (click radio circle to mark correct answer)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {draftOptions.map((opt, idx) => {
                    const isCorrect = draftCorrectKey === opt.key;
                    return (
                      <div
                        key={opt.key}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border ${
                          isCorrect
                            ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30'
                            : 'border-[#E5E0D8] dark:border-[#2E2A3B] bg-[#FAF9F7] dark:bg-[#121017]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={isCorrect}
                          onChange={() => setDraftCorrectKey(opt.key)}
                          aria-label={`Mark option ${opt.key} as correct`}
                          className="accent-emerald-600 cursor-pointer"
                        />
                        <span className="text-[12px] font-mono-tabular uppercase text-[#7D7789] dark:text-[#9D97AD]">
                          ({opt.key})
                        </span>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftOptions((prev) =>
                              prev.map((p, pIdx) =>
                                pIdx === idx ? { ...p, text: val } : p
                              )
                            );
                          }}
                          placeholder={`Option ${opt.key}`}
                          className="flex-1 bg-transparent text-[13px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] font-medium text-[#555061] dark:text-[#B4AEC2] hover:bg-[#F5F2EC] dark:hover:bg-[#221F2B]"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[12.5px] font-medium transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save changes</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-3 space-y-3">
              {question.options.length === 0 ? (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-[13px] text-amber-800 dark:text-amber-200">
                  No options detected for this question. Click Edit to add options (a)–(d).
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {question.options.map((opt) => {
                    const isCorrect =
                      question.correctKey.toLowerCase() === opt.key.toLowerCase();
                    const showCorrectStyle = answerVisible && isCorrect;

                    return (
                      <div
                        key={opt.key}
                        className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-[13.5px] transition-colors ${
                          showCorrectStyle
                            ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
                            : 'bg-[#FAF9F7] dark:bg-[#131119] border-[#EAE6E1] dark:border-[#282433] text-[#353140] dark:text-[#DBD7E5]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-medium shrink-0 ${
                              showCorrectStyle
                                ? 'bg-emerald-200/80 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100'
                                : 'bg-[#EFECE7] dark:bg-[#23202E] text-[#6E6A78] dark:text-[#A49EB4]'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span className="leading-snug break-words">
                            {opt.text || (
                              <span className="italic text-amber-600">
                                (empty option)
                              </span>
                            )}
                          </span>
                        </div>
                        {showCorrectStyle && (
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {answerVisible && question.answerNote && (
                <p className="text-[12px] text-[#6E6A78] dark:text-[#9D97AD]">
                  Note: {question.answerNote}
                </p>
              )}

              {answerVisible && !question.correctKey && (
                <p className="text-[12px] text-amber-700 dark:text-amber-300">
                  No correct answer is set yet. Click Edit to select the correct option.
                </p>
              )}

              {/* Card footer actions */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12.5px] font-medium text-[#6D28D9] dark:text-violet-300 hover:bg-[#F2ECFE] dark:hover:bg-violet-950/60 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(question.id)}
                    aria-label={`Delete question ${question.numberLabel}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[12.5px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

