import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Atom,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type { Question, QuizPreset } from '../types';
import { compareChapters } from '../utils/filters';

interface SubjectsViewProps {
  questions: Question[];
  customSubjects: string[];
  onCreateSubject: (name: string) => void;
  onOpenChapterInLibrary: (subject: string, chapterKey: string) => void;
  onStartQuizForChapter: (preset: QuizPreset) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  questions,
  customSubjects,
  onCreateSubject,
  onOpenChapterInLibrary,
  onStartQuizForChapter,
}) => {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');

  const subjectSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        papers: Set<string>;
        chapters: Map<
          string,
          {
            subject: string;
            chapterKey: string;
            chapterNumber: string;
            chapterTitle: string;
            paper: string;
            count: number;
          }
        >;
        count: number;
      }
    >();

    for (const s of customSubjects) {
      if (!map.has(s)) {
        map.set(s, {
          name: s,
          papers: new Set(),
          chapters: new Map(),
          count: 0,
        });
      }
    }

    for (const q of questions) {
      let entry = map.get(q.subject);
      if (!entry) {
        entry = {
          name: q.subject,
          papers: new Set(),
          chapters: new Map(),
          count: 0,
        };
        map.set(q.subject, entry);
      }
      entry.count += 1;
      entry.papers.add(q.paper);
      const ch = entry.chapters.get(q.chapterKey);
      if (ch) {
        ch.count += 1;
      } else {
        entry.chapters.set(q.chapterKey, {
          subject: q.subject,
          chapterKey: q.chapterKey,
          chapterNumber: q.chapterNumber,
          chapterTitle: q.chapterTitle,
          paper: q.paper,
          count: 1,
        });
      }
    }

    return Array.from(map.values())
      .map((e) => ({
        name: e.name,
        papers: Array.from(e.papers).sort((a, b) => a.localeCompare(b)),
        chapters: Array.from(e.chapters.values()).sort(compareChapters),
        count: e.count,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [questions, customSubjects]);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSubjectName.trim();
    if (!trimmed) return;
    onCreateSubject(trimmed);
    setNewSubjectName('');
    setShowNewModal(false);
  };

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            The big picture
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            A space for every{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              subject.
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
            Your books and papers, neatly connected to the questions inside.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New subject</span>
        </button>
      </div>

      {subjectSummaries.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-10 text-center space-y-2">
          <p className="text-[15px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
            No subjects yet
          </p>
          <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8]">
            Import questions or create a subject to organize your chapters.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#EAE6E1] dark:divide-[#262332] rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] overflow-hidden">
          {subjectSummaries.map((subj) => {
            const isOpen = expandedSubject === subj.name;
            return (
              <div key={subj.name}>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedSubject(isOpen ? null : subj.name)
                  }
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF9F7] dark:hover:bg-[#1D1B26] transition-colors text-left"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#7C3AED] dark:text-violet-300 flex items-center justify-center shrink-0">
                      <Atom className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[15.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                        {subj.name}
                      </div>
                      <div className="text-[12px] text-[#7D7789] dark:text-[#9892A8] flex items-center gap-2">
                        <span>
                          {subj.papers.length > 0
                            ? subj.papers.join(', ')
                            : 'Custom subject'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {subj.chapters.length}{' '}
                          {subj.chapters.length === 1 ? 'chapter' : 'chapters'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[14px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] tabular-nums">
                      {subj.count}{' '}
                      <span className="text-[12px] text-[#8B8696] font-normal">
                        questions
                      </span>
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#8B8696]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#8B8696]" />
                    )}
                  </div>
                </button>

                {isOpen && subj.chapters.length > 0 && (
                  <div className="px-5 pb-4 pt-1 bg-[#FAF9F7] dark:bg-[#131119] border-t border-[#F0ECE6] dark:border-[#242030] space-y-2">
                    {subj.chapters.map((ch) => (
                      <div
                        key={ch.chapterKey}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1A1822] border border-[#EAE6E1] dark:border-[#282433]"
                      >
                        <div>
                          <div className="text-[13.5px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
                            Chapter {ch.chapterNumber}: {ch.chapterTitle}
                          </div>
                          <div className="text-[12px] text-[#7D7789] dark:text-[#9892A8] tabular-nums">
                            {ch.paper} · {ch.count} questions
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onStartQuizForChapter({
                                subject: subj.name,
                                paper: ch.paper,
                                chapterKey: ch.chapterKey,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4EFFD] dark:bg-violet-950/60 text-[#5B21B6] dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/60 text-[12px] font-semibold"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>Quiz</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onOpenChapterInLibrary(subj.name, ch.chapterKey)
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] hover:border-violet-400"
                          >
                            <span>Browse</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="text-center text-[12px] text-[#8B8696] dark:text-[#868096] flex items-center justify-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-400" />
        <span>
          No need to build your library by hand. Subject, paper, and chapter headings are picked up automatically when you import.
        </span>
      </p>

      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create a subject"
        >
          <form
            onSubmit={handleAddSubject}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                Create a subject
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#8B8696]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#6E6A78] dark:text-[#9892A8] mb-1.5">
                Subject name
              </label>
              <input
                type="text"
                required
                autoFocus
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="e.g. Chemistry, Biology, Physics"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#E5E0D8] dark:border-[#2E2A3B] text-[14px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[13px] font-medium text-[#555061] dark:text-[#B4AEC2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-semibold"
              >
                Create subject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
