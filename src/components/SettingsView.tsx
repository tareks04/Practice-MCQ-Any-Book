import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Question, WorkspaceSettings } from '../types';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  questions: Question[];
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onClearAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  questions,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onClearAllData,
}) => {
  const [nameInput, setNameInput] = useState(settings.workspaceName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim() || 'My workspace';
    onUpdateSettings({ workspaceName: clean });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-8">
      <div>
        <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
          Just the way you like it
        </p>
        <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
          Make yourself{' '}
          <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
            at home.
          </span>
        </h1>
        <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
          A few thoughtful defaults. A workspace that&apos;s yours.
        </p>
      </div>

      {/* Workspace Name */}
      <section className="pt-6 border-t border-[#EAE6E1] dark:border-[#262332] space-y-4">
        <div>
          <h2 className="text-[16px] font-semibold text-[#6D28D9] dark:text-violet-300">
            Your workspace
          </h2>
          <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8]">
            A little name for a growing collection.
          </p>
        </div>

        <form
          onSubmit={handleSaveName}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            aria-label="Workspace name"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="flex-1 max-w-md px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] text-[14px] text-[#1E1B24] dark:text-[#F4F2F7] focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-400 text-[13px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]"
          >
            <span>{savedNotice ? 'Saved' : 'Save name'}</span>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          </button>
        </form>
      </section>

      {/* Theme Appearance */}
      <section className="pt-6 border-t border-[#EAE6E1] dark:border-[#262332] space-y-4">
        <div>
          <h2 className="text-[16px] font-semibold text-[#6D28D9] dark:text-violet-300">
            Appearance
          </h2>
          <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8]">
            Switch comfortably between day and night study sessions.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#EFECE7] dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738]">
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
              settings.theme === 'light'
                ? 'bg-white text-[#1E1B24] shadow-xs'
                : 'text-[#6E6A78] dark:text-[#9892A8]'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-500" />
            <span>Light theme</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
              settings.theme === 'dark'
                ? 'bg-[#262332] text-white shadow-xs'
                : 'text-[#6E6A78] dark:text-[#9892A8]'
            }`}
          >
            <Moon className="w-4 h-4 text-violet-400" />
            <span>Dark theme</span>
          </button>
        </div>
      </section>

      {/* Preferences */}
      <section className="pt-6 border-t border-[#EAE6E1] dark:border-[#262332] space-y-5">
        <div>
          <h2 className="text-[16px] font-semibold text-[#6D28D9] dark:text-violet-300">
            The little preferences
          </h2>
          <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8]">
            Less repetition, more useful revision.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
              Skip duplicate questions
            </div>
            <div className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8]">
              Questions with the same text and options in a chapter won&apos;t be imported twice.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.skipDuplicates}
            aria-label="Skip duplicate questions"
            onClick={() =>
              onUpdateSettings({ skipDuplicates: !settings.skipDuplicates })
            }
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
              settings.skipDuplicates
                ? 'bg-[#7C3AED]'
                : 'bg-[#D6D1C8] dark:bg-[#322E40]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                settings.skipDuplicates ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
              Show answers by default
            </div>
            <div className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8]">
              Keep off to hide all answers by default until you click Show answer.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showAnswersByDefault}
            aria-label="Show answers by default"
            onClick={() =>
              onUpdateSettings({
                showAnswersByDefault: !settings.showAnswersByDefault,
              })
            }
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
              settings.showAnswersByDefault
                ? 'bg-[#7C3AED]'
                : 'bg-[#D6D1C8] dark:bg-[#322E40]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                settings.showAnswersByDefault ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Data backup */}
      <section className="pt-6 border-t border-[#EAE6E1] dark:border-[#262332] space-y-4">
        <div>
          <h2 className="text-[16px] font-semibold text-[#6D28D9] dark:text-violet-300">
            Your data. Your call.
          </h2>
          <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8]">
            Qurio stores up to 100 MB offline in this browser. Keep a backup before clearing browser data.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433]">
            <div>
              <div className="text-[14px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
                Take your library with you
              </div>
              <div className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8] tabular-nums">
                Export all {questions.length} questions, mistakes, saved MCQs, subjects, and preferences as JSON.
              </div>
            </div>
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] hover:border-violet-400 text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Export backup</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433]">
            <div>
              <div className="text-[14px] font-medium text-[#1E1B24] dark:text-[#F4F2F7]">
                Restore a workspace backup
              </div>
              <div className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8]">
                Load a previously exported `.json` workspace file.
              </div>
            </div>
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
              }}
            />
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] hover:border-violet-400 text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>Restore JSON</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#17151E] border border-rose-200 dark:border-rose-900/60">
            <div>
              <div className="text-[14px] font-medium text-rose-700 dark:text-rose-300">
                Clear local library
              </div>
              <div className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8]">
                Remove all saved questions from this browser.
              </div>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-[13px] font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear data</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-semibold"
                >
                  Confirm clear
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
