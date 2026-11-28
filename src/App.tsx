import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ActiveView,
  MistakeEntry,
  Question,
  QuizPreset,
  RecentImportEntry,
  WorkspaceSettings,
} from './types';
import { DEFAULT_SETTINGS, compareQuestionsOrder } from './utils/filters';
import { parseQuestionsText } from './utils/parser';
import { upsertMistake } from './utils/mistakes';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ImportView } from './components/ImportView';
import { OrganizeModal } from './components/OrganizeModal';
import { LibraryView } from './components/LibraryView';
import { QuizView } from './components/QuizView';
import { MistakesView } from './components/MistakesView';
import { SubjectsView } from './components/SubjectsView';
import { TopicsView } from './components/TopicsView';
import { SettingsView } from './components/SettingsView';
import { SearchModal } from './components/SearchModal';

const STORAGE_KEYS = {
  library: 'qurio.library.v1',
  draft: 'qurio.draft.v1',
  settings: 'qurio.settings.v1',
  subjects: 'qurio.subjects.v1',
  recents: 'qurio.recents.v1',
  mistakes: 'qurio.mistakes.v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('import');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [rawText, setRawText] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.draft);
      return saved !== null ? saved : '';
    } catch {
      return '';
    }
  });

  const [overrides, setOverrides] = useState({
    subject: '',
    paper: '',
    chapterNumber: '',
    chapterTitle: '',
  });

  const [library, setLibrary] = useState<Question[]>(() =>
    readStorage<Question[]>(STORAGE_KEYS.library, [])
  );

  const [customSubjects, setCustomSubjects] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.subjects, [])
  );

  const [recentImports, setRecentImports] = useState<RecentImportEntry[]>(() =>
    readStorage<RecentImportEntry[]>(STORAGE_KEYS.recents, [])
  );

  const [mistakes, setMistakes] = useState<MistakeEntry[]>(() =>
    readStorage<MistakeEntry[]>(STORAGE_KEYS.mistakes, [])
  );

  const [settings, setSettings] = useState<WorkspaceSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<WorkspaceSettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [showOrganizeModal, setShowOrganizeModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  const [libraryPreset, setLibraryPreset] = useState<{
    subject?: string;
    chapterKey?: string;
    topicTitle?: string;
  }>({});

  const [quizPreset, setQuizPreset] = useState<QuizPreset | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.draft, rawText);
    } catch {
      // ignore storage quota errors
    }
  }, [rawText]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.library, JSON.stringify(library));
    } catch {
      // ignore
    }
  }, [library]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.settings,
        JSON.stringify(settings)
      );
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.subjects,
        JSON.stringify(customSubjects)
      );
    } catch {
      // ignore
    }
  }, [customSubjects]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.recents,
        JSON.stringify(recentImports)
      );
    } catch {
      // ignore
    }
  }, [recentImports]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.mistakes,
        JSON.stringify(mistakes)
      );
    } catch {
      // ignore
    }
  }, [mistakes]);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearchModal((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const parsed = useMemo(
    () => parseQuestionsText(rawText, overrides),
    [rawText, overrides]
  );

  const storageBytes = useMemo(() => {
    const combined =
      rawText.length +
      JSON.stringify(library).length +
      JSON.stringify(mistakes).length +
      JSON.stringify(settings).length;
    return combined;
  }, [rawText, library, mistakes, settings]);

  const subjectBadges = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of customSubjects) counts.set(s, 0);
    for (const q of library) {
      counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [library, customSubjects]);

  const handleSaveToLibrary = (incoming: Question[]) => {
    setLibrary((prev) => {
      const existingSignatures = new Set(
        prev.map(
          (q) =>
            `${q.chapterKey}::${q.text.trim().toLowerCase()}::${q.options
              .map((o) => o.text.trim().toLowerCase())
              .join('|')}`
        )
      );

      const toAdd: Question[] = [];
      for (const q of incoming) {
        const sig = `${q.chapterKey}::${q.text
          .trim()
          .toLowerCase()}::${q.options
          .map((o) => o.text.trim().toLowerCase())
          .join('|')}`;
        if (settings.skipDuplicates && existingSignatures.has(sig)) {
          continue;
        }
        existingSignatures.add(sig);
        toAdd.push({
          ...q,
          id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: Date.now(),
        });
      }
      return [...prev, ...toAdd].sort(compareQuestionsOrder);
    });

    if (incoming.length > 0) {
      const byChapter = new Map<
        string,
        { first: Question; count: number }
      >();
      for (const q of incoming) {
        const existing = byChapter.get(q.chapterKey);
        if (existing) {
          existing.count += 1;
        } else {
          byChapter.set(q.chapterKey, { first: q, count: 1 });
        }
      }
      const now = Date.now();
      const newEntries: RecentImportEntry[] = Array.from(
        byChapter.entries()
      ).map(([chapterKey, { first, count }], idx) => ({
        id: `rec-${now}-${idx}`,
        subject: first.subject,
        paper: first.paper,
        chapterNumber: first.chapterNumber,
        chapterTitle: first.chapterTitle,
        chapterKey,
        count,
        importedAt: now,
      }));
      const importedKeys = new Set(byChapter.keys());
      setRecentImports((prev) => [
        ...newEntries,
        ...prev.filter((r) => !importedKeys.has(r.chapterKey)),
      ]);
    }

    setRawText('');
    setOverrides({
      subject: '',
      paper: '',
      chapterNumber: '',
      chapterTitle: '',
    });
    setShowOrganizeModal(false);
    setActiveView('library');
  };

  const handleUpdateQuestion = (updated: Question) => {
    setLibrary((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
  };

  const handleDeleteQuestion = (id: string) => {
    setLibrary((prev) => prev.filter((q) => q.id !== id));
  };

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleRecordMistake = useCallback(
    (question: Question, pickedKey: string) => {
      setMistakes((prev) => upsertMistake(prev, question, pickedKey));
    },
    []
  );

  const handleRemoveMistake = useCallback((mistakeId: string) => {
    setMistakes((prev) => prev.filter((m) => m.id !== mistakeId));
  }, []);

  const handleClearMistakeFile = useCallback((fileKey: string) => {
    setMistakes((prev) => prev.filter((m) => m.mistakeFileKey !== fileKey));
  }, []);

  const handleExportBackup = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      library,
      customSubjects,
      recentImports,
      mistakes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qurio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File) => {
    try {
      const txt = await file.text();
      const data = JSON.parse(txt);
      if (Array.isArray(data)) {
        setLibrary([...data].sort(compareQuestionsOrder));
      } else if (data && typeof data === 'object') {
        if (Array.isArray(data.library)) {
          setLibrary([...data.library].sort(compareQuestionsOrder));
        }
        if (Array.isArray(data.customSubjects)) {
          setCustomSubjects(data.customSubjects);
        }
        if (Array.isArray(data.recentImports)) {
          setRecentImports(data.recentImports);
        }
        if (Array.isArray(data.mistakes)) {
          setMistakes(data.mistakes);
        }
        if (data.settings && typeof data.settings === 'object') {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
      }
      setActiveView('library');
    } catch {
      // ignore invalid JSON
    }
  };

  const handleClearAllData = () => {
    setLibrary([]);
    setCustomSubjects([]);
    setRecentImports([]);
    setMistakes([]);
  };

  const resetLibraryPreset = useCallback(() => {
    setLibraryPreset({});
  }, []);

  const clearQuizPreset = useCallback(() => {
    setQuizPreset(null);
  }, []);

  return (
    <div className="min-h-screen flex bg-[#FAF9F7] dark:bg-[#0E0D12] text-[#1E1B24] dark:text-[#F4F2F7] transition-colors">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        workspaceName={settings.workspaceName}
        libraryCount={library.length}
        mistakesCount={mistakes.length}
        subjects={subjectBadges}
        recentImports={recentImports}
        storageBytes={storageBytes}
        onSelectSubject={(subjectName) => {
          setLibraryPreset({ subject: subjectName });
          setActiveView('library');
        }}
        onSelectRecentChapter={(chapterKey) => {
          setLibraryPreset({ chapterKey });
          setActiveView('library');
        }}
        onCreateSubject={() => setActiveView('subjects')}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeView={activeView}
          workspaceName={settings.workspaceName}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setShowSearchModal(true)}
          onOpenSettings={() => setActiveView('settings')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1">
          {activeView === 'import' && (
            <ImportView
              rawText={rawText}
              onChangeText={setRawText}
              parsed={parsed}
              overrides={overrides}
              onChangeOverrides={setOverrides}
              onOpenOrganize={() => setShowOrganizeModal(true)}
            />
          )}

          {activeView === 'library' && (
            <LibraryView
              questions={library}
              showAnswersByDefault={settings.showAnswersByDefault}
              initialSubject={libraryPreset.subject}
              initialChapterKey={libraryPreset.chapterKey}
              initialTopicTitle={libraryPreset.topicTitle}
              onResetInitialFilters={resetLibraryPreset}
              onUpdateQuestion={handleUpdateQuestion}
              onDeleteQuestion={handleDeleteQuestion}
              onGoToImport={() => setActiveView('import')}
              onStartQuizFromFilter={(preset) => {
                setQuizPreset(preset);
                setActiveView('quiz');
              }}
            />
          )}

          {activeView === 'quiz' && (
            <QuizView
              questions={library}
              preset={quizPreset}
              onClearPreset={clearQuizPreset}
              onGoToImport={() => setActiveView('import')}
              onRecordMistake={handleRecordMistake}
            />
          )}

          {activeView === 'mistakes' && (
            <MistakesView
              mistakes={mistakes}
              showAnswersByDefault={settings.showAnswersByDefault}
              onStartMistakesExam={(preset) => {
                setQuizPreset(preset);
                setActiveView('quiz');
              }}
              onRemoveMistake={handleRemoveMistake}
              onClearMistakeFile={handleClearMistakeFile}
              onGoToQuiz={() => setActiveView('quiz')}
            />
          )}

          {activeView === 'subjects' && (
            <SubjectsView
              questions={library}
              customSubjects={customSubjects}
              onCreateSubject={(name) =>
                setCustomSubjects((prev) =>
                  prev.includes(name) ? prev : [...prev, name]
                )
              }
              onOpenChapterInLibrary={(subject, chapterKey) => {
                setLibraryPreset({ subject, chapterKey });
                setActiveView('library');
              }}
              onStartQuizForChapter={(preset) => {
                setQuizPreset(preset);
                setActiveView('quiz');
              }}
            />
          )}

          {activeView === 'topics' && (
            <TopicsView
              questions={library}
              onOpenTopicInLibrary={(subject, chapterKey, topicTitle) => {
                setLibraryPreset({ subject, chapterKey, topicTitle });
                setActiveView('library');
              }}
              onStartQuizForTopic={(preset) => {
                setQuizPreset(preset);
                setActiveView('quiz');
              }}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={settings}
              questions={library}
              onUpdateSettings={(patch) =>
                setSettings((prev) => ({ ...prev, ...patch }))
              }
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>

        <footer className="py-5 px-6 text-center text-[12px] text-[#9C96A8] dark:text-[#6E687E]">
          A little less sorting. A little more learning.
        </footer>
      </div>

      {showOrganizeModal && (
        <OrganizeModal
          parsed={parsed}
          onClose={() => setShowOrganizeModal(false)}
          onSaveToLibrary={handleSaveToLibrary}
        />
      )}

      {showSearchModal && (
        <SearchModal
          questions={library}
          onClose={() => setShowSearchModal(false)}
          onSelectResult={(q) => {
            setShowSearchModal(false);
            setLibraryPreset({
              subject: q.subject,
              chapterKey: q.chapterKey,
              topicTitle: q.topicTitle,
            });
            setActiveView('library');
          }}
        />
      )}
    </div>
  );
}
