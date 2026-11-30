import React from 'react';
import {
  AlertCircle,
  BookOpen,
  Bookmark,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Layers,
  Plus,
  PlusCircle,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ActiveView, RecentImportEntry } from '../types';
import {
  STORAGE_QUOTA_MB,
  calculateStoragePercent,
  formatBytes,
} from '../utils/storage';

interface SidebarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  workspaceName: string;
  libraryCount: number;
  mistakesCount: number;
  savedCount: number;
  subjects: Array<{ name: string; count: number }>;
  recentImports: RecentImportEntry[];
  storageBytes: number;
  onSelectSubject: (subjectName: string) => void;
  onSelectRecentChapter: (chapterKey: string) => void;
  onCreateSubject: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  workspaceName,
  libraryCount,
  mistakesCount,
  savedCount,
  subjects,
  recentImports,
  storageBytes,
  onSelectSubject,
  onSelectRecentChapter,
  onCreateSubject,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: Array<{
    id: ActiveView;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'import',
      label: 'Import questions',
      icon: <PlusCircle className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      label: 'Question library',
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
      badge: libraryCount,
    },
    {
      id: 'quiz',
      label: 'MCQ Quiz',
      icon: <CheckSquare className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'mistakes',
      label: 'Mistakes',
      icon: <AlertCircle className="w-4 h-4 shrink-0" />,
      badge: mistakesCount,
    },
    {
      id: 'saved',
      label: 'Saved',
      icon: <Bookmark className="w-4 h-4 shrink-0" />,
      badge: savedCount,
    },
    {
      id: 'subjects',
      label: 'Subjects',
      icon: <Layers className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'topics',
      label: 'Topics',
      icon: <FolderOpen className="w-4 h-4 shrink-0" />,
    },
  ];

  const storagePercent = calculateStoragePercent(storageBytes);

  const sidebarContent = (
    <aside
      aria-label="Workspace sidebar"
      className="flex flex-col h-full w-[252px] bg-[#FAF9F7] dark:bg-[#121118] border-r border-[#EAE6E1] dark:border-[#262332] px-3.5 pb-4 pt-[max(1rem,env(safe-area-inset-top,0px))] select-none"
    >
      {/* Brand header */}
      <div className="flex items-center justify-between px-2 mb-4">
        <button
          type="button"
          onClick={() => {
            onNavigate('import');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg"
          aria-label="Qurio home"
        >
          <span className="w-7 h-7 rounded-lg flex items-center justify-center">
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 text-[#7C3AED] dark:text-[#9D7BFF]"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="9" cy="9" r="5.2" />
              <circle cx="19" cy="9" r="5.2" />
              <circle cx="9" cy="19" r="5.2" />
              <circle cx="19" cy="19" r="5.2" opacity="0.65" />
            </svg>
          </span>
          <span className="text-[22px] font-bold tracking-tight text-[#1E1B24] dark:text-[#F4F2F7]">
            qurio<span className="text-[#7C3AED] dark:text-[#A78BFA]">.</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#6E6A78] hover:text-[#1E1B24] dark:text-[#9B95A8] dark:hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Workspace selector */}
      <button
        type="button"
        onClick={() => {
          onNavigate('settings');
          onCloseMobile();
        }}
        className="flex items-center justify-between w-full px-2.5 py-2 mb-5 rounded-xl bg-white dark:bg-[#1A1822] border border-[#EAE6E1] dark:border-[#2A2736] hover:border-violet-300 dark:hover:border-violet-700 transition-colors text-left"
        aria-label="Workspace preferences"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-6 h-6 rounded-md bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </span>
          <span className="text-[13px] font-medium text-[#1E1B24] dark:text-[#F4F2F7] truncate">
            {workspaceName}
          </span>
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#8B8696] shrink-0" />
      </button>

      {/* Main Nav */}
      <div className="px-2 mb-1.5 text-[10.5px] font-semibold tracking-wider uppercase text-[#8B8696] dark:text-[#7F798E]">
        Workspace
      </div>
      <nav aria-label="Main navigation" className="space-y-1 mb-6">
        {navItems.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#F2ECFE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-200 border border-violet-200/80 dark:border-violet-800/70'
                  : 'text-[#555061] dark:text-[#B4AEC2] hover:bg-[#F3F0EC] dark:hover:bg-[#1B1924] hover:text-[#1E1B24] dark:hover:text-white border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={
                    active
                      ? 'text-[#7C3AED] dark:text-violet-300'
                      : 'text-[#8B8696] dark:text-[#847E94]'
                  }
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && (
                <span
                  className={`text-[11px] font-mono-tabular px-1.5 py-0.5 rounded-md ${
                    active
                      ? 'bg-white/80 dark:bg-violet-900/80 text-[#5B21B6] dark:text-violet-200'
                      : 'bg-[#EFECE7] dark:bg-[#24212E] text-[#6E6A78] dark:text-[#A49EB4]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Your Subjects */}
      <div className="flex-1 overflow-y-auto pr-0.5 space-y-5">
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[10.5px] font-semibold tracking-wider uppercase text-[#8B8696] dark:text-[#7F798E]">
              Your subjects
            </span>
            <button
              type="button"
              onClick={onCreateSubject}
              className="p-1 rounded-md text-[#8B8696] hover:text-[#1E1B24] dark:hover:text-white hover:bg-[#EFECE7] dark:hover:bg-[#23202E] transition-colors"
              aria-label="Create a subject"
              title="Create a subject"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          {subjects.length === 0 ? (
            <p className="px-2 text-[12px] leading-relaxed text-[#8B8696] dark:text-[#7F798E]">
              A space for every subject. Yours will appear here.
            </p>
          ) : (
            <div className="space-y-0.5">
              {subjects.map((subj) => (
                <button
                  key={subj.name}
                  type="button"
                  onClick={() => {
                    onSelectSubject(subj.name);
                    onCloseMobile();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] text-[#3E3A47] dark:text-[#CBC6D6] hover:bg-[#F3F0EC] dark:hover:bg-[#1B1924] transition-colors"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] dark:bg-violet-400 shrink-0" />
                    <span className="truncate">{subj.name}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9C96A8] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recently Added */}
        {recentImports.length > 0 && (
          <div>
            <div className="px-2 mb-2 text-[10.5px] font-semibold tracking-wider uppercase text-[#8B8696] dark:text-[#7F798E]">
              Recently added
            </div>
            <div className="space-y-1">
              {recentImports.slice(0, 3).map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    onSelectRecentChapter(rec.chapterKey);
                    onCloseMobile();
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F3F0EC] dark:hover:bg-[#1B1924] transition-colors"
                >
                  <div className="text-[12.5px] font-medium text-[#2F2B38] dark:text-[#DBD7E5] truncate">
                    {rec.subject} – Chapter {rec.chapterNumber}
                  </div>
                  <div className="text-[11px] text-[#8B8696] dark:text-[#868096] tabular-nums">
                    {rec.count} questions
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom settings & storage card */}
      <div className="pt-3 mt-3 border-t border-[#EAE6E1] dark:border-[#262332] space-y-2.5">
        <button
          type="button"
          onClick={() => {
            onNavigate('settings');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-colors ${
            activeView === 'settings'
              ? 'bg-[#F2ECFE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-200 border border-violet-200/80 dark:border-violet-800/70'
              : 'text-[#555061] dark:text-[#B4AEC2] hover:bg-[#F3F0EC] dark:hover:bg-[#1B1924] border border-transparent'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>Settings</span>
        </button>

        <div className="p-3 rounded-xl bg-white dark:bg-[#1A1822] border border-[#EAE6E1] dark:border-[#2A2736]">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <div className="text-[12px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                A local kind of magic
              </div>
              <div className="text-[11px] text-[#8B8696] dark:text-[#8C869C]">
                Saved in your browser
              </div>
            </div>
            <ShieldCheck className="w-4 h-4 text-[#7C3AED] dark:text-violet-400 shrink-0 mt-0.5" />
          </div>
          <div className="w-full h-1 rounded-full bg-[#EFECE7] dark:bg-[#2A2736] overflow-hidden mb-2">
            <div
              className="h-full rounded-full bg-[#7C3AED] dark:bg-violet-400 transition-all"
              style={{ width: `${storagePercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span
              data-testid="sidebar-storage-usage"
              className="text-[#8B8696] dark:text-[#8C869C] tabular-nums"
            >
              {formatBytes(storageBytes)} / {STORAGE_QUOTA_MB} MB
            </span>
            <button
              type="button"
              onClick={() => {
                onNavigate('settings');
                onCloseMobile();
              }}
              className="font-medium text-[#6D28D9] dark:text-violet-300 hover:underline"
            >
              Manage
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#9C96A8] dark:text-[#787287]">
          Private by default. Yours, always.
        </p>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
