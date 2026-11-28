import React from 'react';
import { ChevronRight, Menu, Moon, Search, Sun } from 'lucide-react';
import type { ActiveView, ThemeMode } from '../types';

interface TopBarProps {
  activeView: ActiveView;
  workspaceName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenMobileMenu: () => void;
}

const VIEW_LABELS: Record<ActiveView, string> = {
  import: 'Import questions',
  library: 'Question library',
  quiz: 'MCQ Quiz',
  mistakes: 'Mistakes',
  subjects: 'Subjects',
  topics: 'Topics',
  settings: 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  workspaceName,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenSettings,
  onOpenMobileMenu,
}) => {
  const initial = workspaceName.trim().charAt(0).toUpperCase() || 'M';

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F7]/90 dark:bg-[#0E0D12]/90 backdrop-blur-md border-b border-[#EAE6E1] dark:border-[#242130]">
      <div
        data-testid="mobile-header-banner"
        className="md:hidden px-4 py-1.5 bg-[#F4EFFD]/90 dark:bg-[#161224]/95 border-b border-violet-200/70 dark:border-violet-900/50 flex items-center justify-center"
      >
        <span className="text-[13px] font-bold tracking-wide text-[#6D28D9] dark:text-violet-300">
          To DMC
        </span>
      </div>

      <div className="h-14 px-4 sm:px-7 flex items-center justify-between gap-4">
        {/* Left breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#555061] dark:text-[#B4AEC2] hover:bg-[#EFECE7] dark:hover:bg-[#1E1C28]"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-[13px] min-w-0">
          <span className="hidden sm:inline text-[#8B8696] dark:text-[#868096] shrink-0">
            Workspace
          </span>
          <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#B5B0BE] dark:text-[#5B556B] shrink-0" />
          <span className="font-medium text-[#1E1B24] dark:text-[#F4F2F7] truncate">
            {VIEW_LABELS[activeView]}
          </span>
        </div>
      </div>

      {/* Right utility actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 text-[12.5px] text-[#8B8696] dark:text-[#9690A6] transition-colors whitespace-nowrap shrink-0"
          aria-label="Search your library"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Search your library</span>
          <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono-tabular rounded bg-[#F5F3EF] dark:bg-[#23202E] text-[#6E6A78] dark:text-[#ABA5BB] border border-[#E6E1D9] dark:border-[#322E40]">
            Ctrl K
          </kbd>
        </button>

        {/* Dark / Light Theme Toggle Button */}
        <button
          type="button"
          onClick={onToggleTheme}
          data-testid="theme-toggle-btn"
          aria-label={
            theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          title={
            theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-400 dark:hover:border-violet-600 text-[12.5px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              <span>Dark</span>
            </>
          )}
        </button>

        <span className="hidden xl:inline-flex items-center gap-1.5 text-[12px] text-[#8B8696] dark:text-[#868096] px-1.5 whitespace-nowrap">
          Local workspace
        </span>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Workspace settings"
          className="w-8 h-8 rounded-full bg-[#F3EDE6] dark:bg-[#23202E] border border-[#E5DFD6] dark:border-[#322E40] flex items-center justify-center text-[12.5px] font-semibold text-[#5E4E3D] dark:text-violet-200 hover:border-violet-400 transition-colors shrink-0"
        >
          {initial}
        </button>
      </div>
      </div>
    </header>
  );
};
