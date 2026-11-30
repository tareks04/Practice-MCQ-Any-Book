import React, { useDeferredValue, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { Question } from '../types';

interface SearchModalProps {
  questions: Question[];
  onClose: () => void;
  onSelectResult: (q: Question) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  questions,
  onClose,
  onSelectResult,
}) => {
  const [term, setTerm] = useState('');
  const deferredTerm = useDeferredValue(term);

  const matches = useMemo(() => {
    const q = deferredTerm.trim().toLowerCase();
    if (!q) return questions.slice(0, 8);
    const out: Question[] = [];
    for (let i = 0; i < questions.length; i++) {
      const item = questions[i];
      if (
        item.text.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.options.some((o) => o.text.toLowerCase().includes(q))
      ) {
        out.push(item);
        if (out.length >= 12) break;
      }
    }
    return out;
  }, [questions, deferredTerm]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-start justify-center pt-[10vh] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search your library"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#EFECE7] dark:border-[#252130] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#8B8696] shrink-0" />
          <input
            type="text"
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search questions, topics, or chapters..."
            className="flex-1 bg-transparent text-[14.5px] text-[#1E1B24] dark:text-[#F4F2F7] placeholder:text-[#9C96A8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-[#8B8696] hover:bg-[#F5F2EC] dark:hover:bg-[#23202E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#F3F0EB] dark:divide-[#242030]">
          {questions.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[#7D7789] dark:text-[#9892A8]">
              Your library is empty. Import questions first to search them here.
            </div>
          ) : matches.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[#7D7789] dark:text-[#9892A8]">
              No matching questions for &ldquo;{term}&rdquo;.
            </div>
          ) : (
            matches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectResult(item)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF9F7] dark:hover:bg-[#1E1C28] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[11.5px] text-[#7D7789] dark:text-[#9892A8] mb-0.5">
                    Q{item.numberLabel} · {item.subject} Ch {item.chapterNumber} ·{' '}
                    <span className="text-[#6D28D9] dark:text-violet-300 font-medium">
                      {item.source}
                    </span>
                  </div>
                  <div className="text-[13.5px] font-medium text-[#1E1B24] dark:text-[#F4F2F7] truncate">
                    {item.text}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8B8696] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
