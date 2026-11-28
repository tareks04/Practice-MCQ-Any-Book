import React, { useMemo } from 'react';
import { ArrowRight, CheckSquare, Folder } from 'lucide-react';
import type { Question, QuizPreset } from '../types';
import { compareChapters, compareNumericStrings } from '../utils/filters';

interface TopicsViewProps {
  questions: Question[];
  onOpenTopicInLibrary: (
    subject: string,
    chapterKey: string,
    topicTitle: string
  ) => void;
  onStartQuizForTopic: (preset: QuizPreset) => void;
}

export const TopicsView: React.FC<TopicsViewProps> = ({
  questions,
  onOpenTopicInLibrary,
  onStartQuizForTopic,
}) => {
  const groupedByChapter = useMemo(() => {
    const map = new Map<
      string,
      {
        chapterKey: string;
        subject: string;
        paper: string;
        chapterNumber: string;
        chapterTitle: string;
        topics: Map<
          string,
          { topicNumber: string; topicTitle: string; count: number }
        >;
      }
    >();

    for (const q of questions) {
      let group = map.get(q.chapterKey);
      if (!group) {
        group = {
          chapterKey: q.chapterKey,
          subject: q.subject,
          paper: q.paper,
          chapterNumber: q.chapterNumber,
          chapterTitle: q.chapterTitle,
          topics: new Map(),
        };
        map.set(q.chapterKey, group);
      }
      const existing = group.topics.get(q.topicTitle);
      if (existing) {
        existing.count += 1;
      } else {
        group.topics.set(q.topicTitle, {
          topicNumber: q.topicNumber,
          topicTitle: q.topicTitle,
          count: 1,
        });
      }
    }

    return Array.from(map.values())
      .map((g) => ({
        ...g,
        topicsList: Array.from(g.topics.values()).sort((a, b) => {
          const numCmp = compareNumericStrings(a.topicNumber, b.topicNumber);
          return numCmp !== 0
            ? numCmp
            : a.topicTitle.localeCompare(b.topicTitle);
        }),
      }))
      .sort(compareChapters);
  }, [questions]);

  const totalTopics = groupedByChapter.reduce(
    (sum, g) => sum + g.topicsList.length,
    0
  );

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            One thing at a time
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            Find your{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              focus.
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
            Big chapters become smaller steps. Pick a topic and get into it.
          </p>
        </div>

        <span className="text-[13px] text-[#7D7789] dark:text-[#9892A8] tabular-nums">
          {totalTopics} {totalTopics === 1 ? 'topic' : 'topics'} in your library
        </span>
      </div>

      {groupedByChapter.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-10 text-center text-[14px] text-[#7D7789] dark:text-[#9892A8]">
          Topics from your imported chapters will appear here automatically.
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByChapter.map((group) => (
            <div
              key={group.chapterKey}
              className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#EFECE7] dark:border-[#252130] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#7C3AED] dark:text-violet-300 flex items-center justify-center shrink-0">
                    <Folder className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#8B8696] dark:text-[#8C869C]">
                      {group.subject} / {group.paper} / Chapter{' '}
                      {group.chapterNumber}
                    </div>
                    <h2 className="text-[15.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                      {group.chapterTitle}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onStartQuizForTopic({
                      subject: group.subject,
                      paper: group.paper,
                      chapterKey: group.chapterKey,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#5B21B6] dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/60 text-[12px] font-semibold"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Chapter Quiz</span>
                </button>
              </div>

              <div className="divide-y divide-[#F3F0EB] dark:divide-[#242030]">
                {group.topicsList.map((t) => (
                  <div
                    key={t.topicTitle}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAF9F7] dark:hover:bg-[#1C1A24] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTopicInLibrary(
                          group.subject,
                          group.chapterKey,
                          t.topicTitle
                        )
                      }
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      <span className="text-[12px] font-mono-tabular text-[#8B8696] dark:text-[#8C869C] shrink-0">
                        {t.topicNumber}
                      </span>
                      <span className="text-[14px] font-medium text-[#4C1D95] dark:text-violet-300 hover:underline truncate">
                        {t.topicTitle}
                      </span>
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8] tabular-nums">
                        {t.count} questions
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onStartQuizForTopic({
                            subject: group.subject,
                            paper: group.paper,
                            chapterKey: group.chapterKey,
                            topicTitle: t.topicTitle,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-[#E5E0D8] dark:border-[#2E2A3B] text-[11.5px] font-medium text-[#555061] dark:text-[#B4AEC2] hover:border-violet-400"
                      >
                        Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenTopicInLibrary(
                            group.subject,
                            group.chapterKey,
                            t.topicTitle
                          )
                        }
                        aria-label={`Open topic ${t.topicTitle}`}
                        className="p-1.5 rounded-lg text-[#7C3AED] dark:text-violet-300 hover:bg-[#F4EFFD] dark:hover:bg-violet-950/60"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
