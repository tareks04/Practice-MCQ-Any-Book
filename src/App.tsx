import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  ActiveView,
  MistakeEntry,
  ParsedStructure,
  Question,
  QuizPreset,
  RecentImportEntry,
  SavedEntry,
  UploadedSourceFile,
  WorkspaceSettings,
} from './types';
import { DEFAULT_SETTINGS, compareQuestionsOrder } from './utils/filters';
import { parseMultipleFiles, parseQuestionsText } from './utils/parser';
import { upsertMistake } from './utils/mistakes';
import { toggleSavedQuestion } from './utils/saved';
import {
  estimateWorkspaceBytes,
  loadAllWorkspaceValues,
  persistWorkspaceRaw,
  persistWorkspaceValue,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ImportView } from './components/ImportView';
import { OrganizeModal } from './components/OrganizeModal';
import { LibraryView } from './components/LibraryView';
import { QuizView } from './components/QuizView';
import { MistakesView } from './components/MistakesView';
import { SavedView } from './components/SavedView';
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
  saved: 'qurio.saved.v1',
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

  const [uploadedFiles, setUploadedFiles] = useState<UploadedSourceFile[]>([]);
  const [singleFileName, setSingleFileName] = useState<string | undefined>(
    undefined
  );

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

  const [saved, setSaved] = useState<SavedEntry[]>(() =>
    readStorage<SavedEntry[]>(STORAGE_KEYS.saved, [])
  );

  const [settings, setSettings] = useState<WorkspaceSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<WorkspaceSettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [storageReady, setStorageReady] = useState(false);

  const [showOrganizeModal, setShowOrganizeModal] = useState(false);
  const [modalParsedSnapshot, setModalParsedSnapshot] =
    useState<ParsedStructure | null>(null);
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

  const hydratedLibraryRef = React.useRef<Question[] | null>(null);
  const hydratedMistakesRef = React.useRef<MistakeEntry[] | null>(null);
  const hydratedSavedRef = React.useRef<SavedEntry[] | null>(null);
  const hydratedDraftRef = React.useRef<string | null>(null);

  // Hydrate up to 100 MB workspace data from IndexedDB on mount without blocking UI
  useEffect(() => {
    let active = true;
    (async () => {
      const idbValues = await loadAllWorkspaceValues(Object.values(STORAGE_KEYS));
      if (!active) return;

      const decodeValue = <T,>(val: unknown): T | null => {
        if (val === undefined || val === null) return null;
        if (typeof val === 'string') {
          try {
            return JSON.parse(val) as T;
          } catch {
            return null;
          }
        }
        return val as T;
      };

      const idbDraft = idbValues[STORAGE_KEYS.draft];
      if (typeof idbDraft === 'string') {
        hydratedDraftRef.current = idbDraft;
        setRawText(idbDraft);
      } else {
        const localDraft = window.localStorage.getItem(STORAGE_KEYS.draft);
        if (localDraft) void persistWorkspaceRaw(STORAGE_KEYS.draft, localDraft);
      }

      const idbLibrary = decodeValue<Question[]>(idbValues[STORAGE_KEYS.library]);
      if (Array.isArray(idbLibrary)) {
        hydratedLibraryRef.current = idbLibrary;
        setLibrary(idbLibrary);
      } else {
        const localLib = readStorage<Question[]>(STORAGE_KEYS.library, []);
        if (localLib.length > 0) {
          void persistWorkspaceValue(STORAGE_KEYS.library, localLib);
        }
      }

      const idbSubjects = decodeValue<string[]>(idbValues[STORAGE_KEYS.subjects]);
      if (Array.isArray(idbSubjects)) {
        setCustomSubjects(idbSubjects);
      } else {
        const localSubj = readStorage<string[]>(STORAGE_KEYS.subjects, []);
        if (localSubj.length > 0) {
          void persistWorkspaceValue(STORAGE_KEYS.subjects, localSubj);
        }
      }

      const idbRecents = decodeValue<RecentImportEntry[]>(
        idbValues[STORAGE_KEYS.recents]
      );
      if (Array.isArray(idbRecents)) {
        setRecentImports(idbRecents);
      } else {
        const localRec = readStorage<RecentImportEntry[]>(STORAGE_KEYS.recents, []);
        if (localRec.length > 0) {
          void persistWorkspaceValue(STORAGE_KEYS.recents, localRec);
        }
      }

      const idbMistakes = decodeValue<MistakeEntry[]>(
        idbValues[STORAGE_KEYS.mistakes]
      );
      if (Array.isArray(idbMistakes)) {
        hydratedMistakesRef.current = idbMistakes;
        setMistakes(idbMistakes);
      } else {
        const localMis = readStorage<MistakeEntry[]>(STORAGE_KEYS.mistakes, []);
        if (localMis.length > 0) {
          void persistWorkspaceValue(STORAGE_KEYS.mistakes, localMis);
        }
      }

      const idbSaved = decodeValue<SavedEntry[]>(idbValues[STORAGE_KEYS.saved]);
      if (Array.isArray(idbSaved)) {
        hydratedSavedRef.current = idbSaved;
        setSaved(idbSaved);
      } else {
        const localSav = readStorage<SavedEntry[]>(STORAGE_KEYS.saved, []);
        if (localSav.length > 0) {
          void persistWorkspaceValue(STORAGE_KEYS.saved, localSav);
        }
      }

      const idbSettings = decodeValue<Partial<WorkspaceSettings>>(
        idbValues[STORAGE_KEYS.settings]
      );
      if (idbSettings && typeof idbSettings === 'object') {
        setSettings((prev) => ({ ...prev, ...idbSettings }));
      } else {
        const localSet = readStorage<Partial<WorkspaceSettings>>(
          STORAGE_KEYS.settings,
          {}
        );
        void persistWorkspaceValue(STORAGE_KEYS.settings, {
          ...DEFAULT_SETTINGS,
          ...localSet,
        });
      }

      setStorageReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Debounced persistence to 100 MB IndexedDB + lightweight localStorage mirror
  useEffect(() => {
    if (!storageReady) return;
    if (hydratedDraftRef.current === rawText) {
      hydratedDraftRef.current = null;
      return;
    }
    hydratedDraftRef.current = null;
    const t = window.setTimeout(() => {
      void persistWorkspaceRaw(STORAGE_KEYS.draft, rawText);
    }, 350);
    return () => window.clearTimeout(t);
  }, [rawText, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    if (hydratedLibraryRef.current === library) {
      hydratedLibraryRef.current = null;
      return;
    }
    hydratedLibraryRef.current = null;
    const t = window.setTimeout(() => {
      void persistWorkspaceValue(STORAGE_KEYS.library, library);
    }, 120);
    return () => window.clearTimeout(t);
  }, [library, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    void persistWorkspaceValue(STORAGE_KEYS.settings, settings);
  }, [settings, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    void persistWorkspaceValue(STORAGE_KEYS.subjects, customSubjects);
  }, [customSubjects, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    void persistWorkspaceValue(STORAGE_KEYS.recents, recentImports);
  }, [recentImports, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    if (hydratedMistakesRef.current === mistakes) {
      hydratedMistakesRef.current = null;
      return;
    }
    hydratedMistakesRef.current = null;
    const t = window.setTimeout(() => {
      void persistWorkspaceValue(STORAGE_KEYS.mistakes, mistakes);
    }, 120);
    return () => window.clearTimeout(t);
  }, [mistakes, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    if (hydratedSavedRef.current === saved) {
      hydratedSavedRef.current = null;
      return;
    }
    hydratedSavedRef.current = null;
    const t = window.setTimeout(() => {
      void persistWorkspaceValue(STORAGE_KEYS.saved, saved);
    }, 120);
    return () => window.clearTimeout(t);
  }, [saved, storageReady]);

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

  // Defer parsing so typing, pasting, or batch-uploading large MCQ blocks stays responsive
  const deferredRawText = useDeferredValue(rawText);
  const deferredUploadedFiles = useDeferredValue(uploadedFiles);
  const deferredOverrides = useDeferredValue(overrides);

  const multiFileParseResult = useMemo(
    () =>
      deferredUploadedFiles.length > 0
        ? parseMultipleFiles(deferredUploadedFiles, deferredOverrides)
        : null,
    [deferredUploadedFiles, deferredOverrides]
  );

  const parsed = useMemo(
    () =>
      multiFileParseResult
        ? multiFileParseResult.structure
        : parseQuestionsText(deferredRawText, deferredOverrides, singleFileName),
    [multiFileParseResult, deferredRawText, deferredOverrides, singleFileName]
  );

  const sampleQuestionBytes = useMemo(() => {
    const sample = library[0] ?? mistakes[0]?.question ?? saved[0]?.question;
    if (!sample) return undefined;
    return JSON.stringify(sample).length + 2;
  }, [library, mistakes, saved]);

  const uploadedBatchLength = useMemo(
    () => uploadedFiles.reduce((sum, f) => sum + f.content.length, 0),
    [uploadedFiles]
  );

  const storageBytes = useMemo(
    () =>
      estimateWorkspaceBytes({
        rawTextLength: rawText.length + uploadedBatchLength,
        libraryCount: library.length,
        mistakesCount: mistakes.length,
        savedCount: saved.length,
        settingsObj: settings,
        sampleQuestionBytes,
      }),
    [
      rawText.length,
      uploadedBatchLength,
      library.length,
      mistakes.length,
      saved.length,
      settings,
      sampleQuestionBytes,
    ]
  );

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
    setUploadedFiles([]);
    setSingleFileName(undefined);
    setOverrides({
      subject: '',
      paper: '',
      chapterNumber: '',
      chapterTitle: '',
    });
    setModalParsedSnapshot(null);
    setShowOrganizeModal(false);
    setActiveView('library');
  };

  const handleOpenOrganize = useCallback(() => {
    if (uploadedFiles.length > 0) {
      if (
        deferredUploadedFiles !== uploadedFiles ||
        deferredOverrides !== overrides ||
        !multiFileParseResult
      ) {
        setModalParsedSnapshot(
          parseMultipleFiles(uploadedFiles, overrides).structure
        );
      } else {
        setModalParsedSnapshot(multiFileParseResult.structure);
      }
    } else if (deferredRawText !== rawText || deferredOverrides !== overrides) {
      setModalParsedSnapshot(
        parseQuestionsText(rawText, overrides, singleFileName)
      );
    } else {
      setModalParsedSnapshot(parsed);
    }
    setShowOrganizeModal(true);
  }, [
    uploadedFiles,
    deferredUploadedFiles,
    multiFileParseResult,
    deferredRawText,
    deferredOverrides,
    rawText,
    overrides,
    singleFileName,
    parsed,
  ]);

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

  const handleToggleSaveQuestion = useCallback((question: Question) => {
    setSaved((prev) => toggleSavedQuestion(prev, question));
  }, []);

  const handleRemoveSaved = useCallback((savedId: string) => {
    setSaved((prev) => prev.filter((s) => s.id !== savedId));
  }, []);

  const handleClearAllSaved = useCallback(() => {
    setSaved([]);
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
      saved,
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
        if (Array.isArray(data.saved)) {
          setSaved(data.saved);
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
    setSaved([]);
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
        savedCount={saved.length}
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
              singleFileName={singleFileName}
              onChangeSingleFileName={setSingleFileName}
              uploadedFiles={uploadedFiles}
              uploadedFileResults={multiFileParseResult?.files ?? []}
              onChangeUploadedFiles={setUploadedFiles}
              parsed={parsed}
              overrides={overrides}
              onChangeOverrides={setOverrides}
              onOpenOrganize={handleOpenOrganize}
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
              savedEntries={saved}
              onToggleSaveQuestion={handleToggleSaveQuestion}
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

          {activeView === 'saved' && (
            <SavedView
              saved={saved}
              showAnswersByDefault={settings.showAnswersByDefault}
              onStartSavedQuiz={(preset) => {
                setQuizPreset(preset);
                setActiveView('quiz');
              }}
              onRemoveSaved={handleRemoveSaved}
              onClearAllSaved={handleClearAllSaved}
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
          parsed={modalParsedSnapshot ?? parsed}
          onClose={() => {
            setShowOrganizeModal(false);
            setModalParsedSnapshot(null);
          }}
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
