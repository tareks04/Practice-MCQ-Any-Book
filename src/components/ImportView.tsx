import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardPaste,
  FileText,
  HelpCircle,
  Lock,
  Maximize2,
  Minimize2,
  Pencil,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ParsedStructure, UploadedSourceFile } from '../types';
import {
  type MultiFileParseItem,
  parseQuestionsJson,
  SAMPLE_PHYSICS_TEXT,
} from '../utils/parser';

interface ImportViewProps {
  rawText: string;
  onChangeText: (text: string) => void;
  singleFileName?: string;
  onChangeSingleFileName: (name: string | undefined) => void;
  uploadedFiles: UploadedSourceFile[];
  uploadedFileResults: MultiFileParseItem[];
  onChangeUploadedFiles: (files: UploadedSourceFile[]) => void;
  parsed: ParsedStructure;
  overrides: {
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  };
  onChangeOverrides: (next: {
    subject: string;
    paper: string;
    chapterNumber: string;
    chapterTitle: string;
  }) => void;
  onOpenOrganize: () => void;
}

export const ImportView: React.FC<ImportViewProps> = ({
  rawText,
  onChangeText,
  singleFileName,
  onChangeSingleFileName,
  uploadedFiles,
  uploadedFileResults,
  onChangeUploadedFiles,
  parsed,
  overrides,
  onChangeOverrides,
  onOpenOrganize,
}) => {
  const [inputMode, setInputMode] = useState<'paste' | 'upload'>('paste');
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showFormatGuide, setShowFormatGuide] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [forceShowLargeRaw, setForceShowLargeRaw] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const LARGE_TEXT_THRESHOLD = 120_000;
  const isLargePayload = rawText.length > LARGE_TEXT_THRESHOLD && !forceShowLargeRaw;
  const isBatchMode = uploadedFiles.length > 0;
  const uploadedTotalChars = uploadedFiles.reduce(
    (sum, f) => sum + f.content.length,
    0
  );

  const handleFilesUpload = async (
    fileList: FileList | File[] | null | undefined,
    appendToBatch = false
  ) => {
    if (!fileList) return;
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploadError(null);

    try {
      // Single-file fast path when no batch is active and not explicitly appending
      if (files.length === 1 && !appendToBatch && uploadedFiles.length === 0) {
        const file = files[0];
        const content = await file.text();
        const trimmed = content.trim();
        const looksLikeJson =
          file.name.toLowerCase().endsWith('.json') ||
          file.type === 'application/json' ||
          trimmed.startsWith('{') ||
          trimmed.startsWith('[');

        if (looksLikeJson) {
          const result = parseQuestionsJson(trimmed, undefined, file.name);
          if (!result.ok) {
            setUploadError(
              result.error ||
                'Could not read MCQs from that JSON file. Please check the format.'
            );
            return;
          }
        } else if (!trimmed) {
          setUploadError('The selected file is empty.');
          return;
        }

        setForceShowLargeRaw(false);
        onChangeUploadedFiles([]);
        onChangeSingleFileName(file.name);
        onChangeOverrides({
          subject: '',
          paper: '',
          chapterNumber: '',
          chapterTitle: '',
        });
        onChangeText(content);
        setInputMode('paste');
        return;
      }

      // Multi-file batch path (2+ files, or adding onto existing single/batch files)
      const seedExisting: UploadedSourceFile[] =
        appendToBatch && uploadedFiles.length === 0 && rawText.trim()
          ? [
              {
                id: `file-existing-${Date.now()}`,
                name: singleFileName || 'Pasted_questions.txt',
                content: rawText,
                size: rawText.length,
              },
            ]
          : uploadedFiles;

      const loaded: UploadedSourceFile[] = [];
      const failedNames: string[] = [];

      const readResults = await Promise.all(
        files.map(async (file, idx) => {
          const content = await file.text();
          return { file, content, idx };
        })
      );

      const baseStamp = Date.now();
      for (const { file, content, idx } of readResults) {
        const trimmed = content.trim();
        if (!trimmed) {
          failedNames.push(`${file.name} (empty)`);
          continue;
        }
        const looksLikeJson =
          file.name.toLowerCase().endsWith('.json') ||
          file.type === 'application/json' ||
          trimmed.startsWith('{') ||
          trimmed.startsWith('[');
        if (looksLikeJson) {
          const jsonCheck = parseQuestionsJson(trimmed, undefined, file.name);
          if (!jsonCheck.ok) {
            failedNames.push(`${file.name} (invalid JSON)`);
            continue;
          }
        }

        loaded.push({
          id: `file-${baseStamp}-${idx}-${file.name}`,
          name: file.name,
          content,
          size: file.size || content.length,
        });
      }

      if (loaded.length === 0) {
        setUploadError(
          failedNames.length > 0
            ? `Could not import: ${failedNames.join(', ')}.`
            : 'No valid .txt, .md, or .json files were selected.'
        );
        return;
      }

      if (failedNames.length > 0) {
        setUploadError(
          `Skipped ${failedNames.length} invalid or empty file(s): ${failedNames.join(', ')}`
        );
      }

      const nextBatch =
        appendToBatch || seedExisting.length > 0
          ? [...seedExisting, ...loaded]
          : loaded;

      onChangeText('');
      onChangeSingleFileName(undefined);
      onChangeOverrides({
        subject: '',
        paper: '',
        chapterNumber: '',
        chapterTitle: '',
      });
      onChangeUploadedFiles(nextBatch);
      setInputMode('upload');
    } catch {
      setUploadError(
        'Could not read one or more files. Please try valid .txt, .json, or .md files.'
      );
    }
  };

  const editorBox = (
    <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] overflow-hidden">
      {/* Editor Toolbar */}
      <div className="px-4 py-2.5 border-b border-[#EFECE7] dark:border-[#252130] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setInputMode('paste')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap ${
              inputMode === 'paste'
                ? 'text-[#6D28D9] dark:text-violet-300 bg-[#F4EFFD] dark:bg-violet-950/60'
                : 'text-[#6E6A78] dark:text-[#9892A8] hover:text-[#1E1B24] dark:hover:text-white'
            }`}
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>Paste text</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode('upload')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap ${
              inputMode === 'upload'
                ? 'text-[#6D28D9] dark:text-violet-300 bg-[#F4EFFD] dark:bg-violet-950/60'
                : 'text-[#6E6A78] dark:text-[#9892A8] hover:text-[#1E1B24] dark:hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>
              {isBatchMode
                ? `Upload files (${uploadedFiles.length})`
                : 'Upload files'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onChangeText('');
              onChangeSingleFileName(undefined);
              onChangeUploadedFiles([]);
              setUploadError(null);
            }}
            disabled={!rawText && !isBatchMode}
            aria-label="Clear source text"
            title="Clear source text"
            className="p-1.5 rounded-lg text-[#8B8696] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[#F5F2EC] dark:hover:bg-[#23202E] disabled:opacity-40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditorExpanded((v) => !v)}
            aria-label={editorExpanded ? 'Collapse text editor' : 'Expand text editor'}
            title={editorExpanded ? 'Collapse text editor' : 'Expand text editor'}
            className="p-1.5 rounded-lg text-[#8B8696] hover:text-[#1E1B24] dark:hover:text-white hover:bg-[#F5F2EC] dark:hover:bg-[#23202E] transition-colors"
          >
            {editorExpanded ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {inputMode === 'paste' ? (
        isBatchMode ? (
          <div className="p-6 sm:p-8 space-y-4">
            <div className="rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EFECE7] dark:border-[#262332] p-4 space-y-1.5">
              <div className="text-[13.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                Multi-file batch active ({uploadedFiles.length} files ·{' '}
                {parsed.questions.length.toLocaleString()} MCQs detected)
              </div>
              <p className="text-[12.5px] text-[#6E6A78] dark:text-[#9892A8]">
                Each file is automatically organized into its own detected subject, paper, chapter, and topics.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className="px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[12.5px] font-medium"
              >
                Manage uploaded files
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeUploadedFiles([]);
                  setUploadError(null);
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:border-rose-400"
              >
                Clear batch to paste text
              </button>
            </div>
          </div>
        ) : isLargePayload ? (
          <div className="p-6 sm:p-8 space-y-4">
            <div className="rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EFECE7] dark:border-[#262332] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                  Large MCQ import ready ({parsed.questions.length.toLocaleString()} detected)
                </span>
                <span className="text-[12px] font-mono-tabular text-[#6D28D9] dark:text-violet-300">
                  {(rawText.length / 1024).toFixed(1)} KB
                </span>
              </div>
              {singleFileName && (
                <div className="text-[12px] text-[#6E6A78] dark:text-[#9892A8]">
                  File: <span className="font-mono">{singleFileName}</span>
                </div>
              )}
              <p className="text-[12.5px] text-[#6E6A78] dark:text-[#9892A8]">
                Raw editor preview is paused for large imports to keep typing and navigation fast. Click{' '}
                <strong className="text-[#1E1B24] dark:text-[#F4F2F7]">Organize questions</strong>{' '}
                to review and save, or edit raw text below if needed.
              </p>
              <pre className="mt-2 p-3 rounded-lg bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] text-[11.5px] font-mono text-[#555061] dark:text-[#B4AEC2] max-h-40 overflow-hidden whitespace-pre-wrap">
                {rawText.slice(0, 600)}…
              </pre>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setForceShowLargeRaw(true)}
                className="px-3.5 py-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] hover:border-violet-400"
              >
                Edit raw text anyway
              </button>
              <button
                type="button"
                onClick={() => {
                  setForceShowLargeRaw(false);
                  onChangeSingleFileName(undefined);
                  onChangeText('');
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:border-rose-400"
              >
                Clear loaded text
              </button>
            </div>
          </div>
        ) : (
          <textarea
            aria-label="Paste your questions"
            value={rawText}
            onChange={(e) => {
              if (!e.target.value) onChangeSingleFileName(undefined);
              onChangeText(e.target.value);
            }}
            placeholder={`Physics 1st Paper - Chapter 01: Chapter title\n\nTOPIC 1: Your topic\n\n01. Paste your question here... [Source: MAT&DAT]\n(a) Option one (b) Option two\n(c) Option three (d) Option four\nAnswer: (b) Option two`}
            rows={editorExpanded ? 22 : 16}
            className="w-full px-4 py-3.5 bg-transparent font-mono text-[12.5px] leading-[1.7] text-[#2A2633] dark:text-[#E7E3F0] placeholder:text-[#A49EAE] dark:placeholder:text-[#5F596E] focus:outline-none resize-y"
          />
        )
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFilesUpload(e.dataTransfer.files, isBatchMode);
          }}
          className={`p-6 sm:p-8 transition-colors ${
            isDragging ? 'bg-[#F4EFFD]/60 dark:bg-violet-950/30' : ''
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".txt,.json,.md,.csv,application/json,text/plain"
            aria-label="Upload TXT or JSON question files"
            data-testid="upload-file-input"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files ? Array.from(e.target.files) : [];
              e.target.value = '';
              handleFilesUpload(selected, isBatchMode);
            }}
          />

          {isBatchMode ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-left">
                  <h3 className="text-[14px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                    Uploaded files ({uploadedFiles.length})
                  </h3>
                  <p className="text-[12px] text-[#7D7789] dark:text-[#9892A8]">
                    Drop or add more files — subject, chapter, and topics are detected per file.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Add more files</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeUploadedFiles([]);
                      setUploadError(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:border-rose-400 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="text-[12.5px] text-amber-700 dark:text-amber-300 text-left"
                >
                  {uploadError}
                </p>
              )}

              <div
                data-testid="uploaded-files-list"
                className="space-y-2 max-h-64 overflow-y-auto pr-1"
              >
                {uploadedFiles.map((file, idx) => {
                  const res = uploadedFileResults[idx];
                  const sec = res?.structure.sections?.[0];
                  const qCount = res?.structure.questions.length ?? 0;
                  const topicCount = res?.structure.topics.length ?? 0;
                  return (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EFECE7] dark:border-[#262332] text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-300 shrink-0" />
                          <span className="text-[13px] font-medium text-[#1E1B24] dark:text-[#F4F2F7] truncate">
                            {file.name}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-[#7D7789] dark:text-[#9892A8] truncate">
                          {res && !res.ok ? (
                            <span className="text-amber-700 dark:text-amber-300">
                              {res.error || 'No questions detected'}
                            </span>
                          ) : (
                            <span>
                              {sec
                                ? `${sec.subject} (${sec.paper}) · Ch ${sec.chapterNumber}: ${sec.chapterTitle}`
                                : `${res?.structure.subject ?? 'General'} · Ch ${res?.structure.chapterNumber ?? '01'}`}{' '}
                              · {topicCount} {topicCount === 1 ? 'topic' : 'topics'} ·{' '}
                              <strong className="font-semibold text-[#6D28D9] dark:text-violet-300">
                                {qCount} MCQ
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onChangeUploadedFiles(
                            uploadedFiles.filter((item) => item.id !== file.id)
                          )
                        }
                        aria-label={`Remove ${file.name}`}
                        className="p-1.5 rounded-lg text-[#8B8696] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-[#1E1C28] shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <div className="w-11 h-11 rounded-2xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#7C3AED] dark:text-violet-300 flex items-center justify-center mx-auto mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-[14px] font-medium text-[#1E1B24] dark:text-[#F4F2F7] mb-1">
                Import one or multiple TXT / JSON files
              </p>
              <p className="text-[12.5px] text-[#7D7789] dark:text-[#9892A8] mb-4">
                Select or drop multiple <code className="font-mono">.txt</code>,{' '}
                <code className="font-mono">.md</code>, and{' '}
                <code className="font-mono">.json</code> files at once — each file&apos;s subject, chapter, and topics are detected automatically.
              </p>
              {uploadError && (
                <p
                  role="alert"
                  className="text-[12.5px] text-rose-600 dark:text-rose-400 mb-3"
                >
                  {uploadError}
                </p>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Choose .txt or .json files</span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="px-4 py-2.5 border-t border-[#EFECE7] dark:border-[#252130] flex items-center justify-between text-[11.5px] text-[#8B8696] dark:text-[#8C869C]">
        <span className="inline-flex items-center gap-1.5">
          <span className="font-semibold text-[#6D28D9] dark:text-violet-300">অ</span>
          <span>English & বাংলা welcome</span>
        </span>
        <span className="tabular-nums">
          {isBatchMode
            ? `${uploadedFiles.length} files · ${uploadedTotalChars.toLocaleString()} characters`
            : `${rawText.length.toLocaleString()} characters`}
        </span>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#8B8696] dark:text-[#968FA8] mb-2">
            Less admin. More aha.
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[#1E1B24] dark:text-[#F4F2F7]">
            Your questions,{' '}
            <span className="font-editorial italic font-normal text-[#7C3AED] dark:text-[#A78BFA]">
              organized.
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#6E6A78] dark:text-[#A29CB2]">
            Paste a little or a lot. Turn your text into a study-ready question bank.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHowItWorks(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#17151E] border border-[#E5E0D8] dark:border-[#2B2738] hover:border-violet-300 dark:hover:border-violet-700 text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-[#8B8696]" />
          <span>How it works</span>
        </button>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 01 Bring your questions */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11.5px] font-mono-tabular font-semibold px-1.5 py-0.5 rounded bg-[#EFECE7] dark:bg-[#23202E] text-[#6E6A78] dark:text-[#ABA5BB]">
                  01
                </span>
                <h2 className="text-[17px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                  Bring your questions
                </h2>
              </div>
              <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8] mt-0.5">
                A full chapter, a few topics, or everything in between.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onChangeUploadedFiles([]);
                onChangeSingleFileName(undefined);
                onChangeText(SAMPLE_PHYSICS_TEXT);
                onChangeOverrides({
                  subject: '',
                  paper: '',
                  chapterNumber: '',
                  chapterTitle: '',
                });
                setInputMode('paste');
              }}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6D28D9] dark:text-violet-300 hover:underline whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load example</span>
            </button>
          </div>

          {editorBox}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[12px] text-[#8B8696] dark:text-[#868096]">
              Draft saved on this device
            </span>

            <button
              type="button"
              onClick={onOpenOrganize}
              disabled={parsed.questions.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Organize questions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Right Column: 02 See it take shape */}
        <section className="lg:col-span-5 space-y-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11.5px] font-mono-tabular font-semibold px-1.5 py-0.5 rounded bg-[#EFECE7] dark:bg-[#23202E] text-[#6E6A78] dark:text-[#ABA5BB]">
                02
              </span>
              <h2 className="text-[17px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                See it take shape
              </h2>
            </div>
            <p className="text-[13px] text-[#7D7789] dark:text-[#9892A8] mt-0.5">
              The right place for every question.
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#6D28D9] dark:text-violet-300">
                Auto-detected structure
              </span>
              <span className="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
                Live
              </span>
            </div>

            {parsed.sections && parsed.sections.length > 1 && !editingMeta ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-[#555061] dark:text-[#B4AEC2]">
                    Detected subjects &amp; chapters ({parsed.sections.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeOverrides({
                        subject: overrides.subject || parsed.subject,
                        paper: overrides.paper || parsed.paper,
                        chapterNumber: overrides.chapterNumber || parsed.chapterNumber,
                        chapterTitle: overrides.chapterTitle || parsed.chapterTitle,
                      });
                      setEditingMeta(true);
                    }}
                    aria-label="Edit detected details"
                    className="text-[11.5px] text-[#6D28D9] dark:text-violet-300 hover:underline"
                  >
                    Override all
                  </button>
                </div>
                <div
                  data-testid="detected-sections-list"
                  className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5"
                >
                  {parsed.sections.map((sec) => (
                    <div
                      key={sec.chapterKey}
                      className="rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EFECE7] dark:border-[#262332] px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#8B8696] dark:text-[#8C869C] truncate">
                          {sec.subject} · {sec.paper} · Chapter {sec.chapterNumber}
                        </div>
                        <strong className="block text-[13px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7] truncate">
                          {sec.chapterTitle}
                        </strong>
                      </div>
                      <span className="text-[11.5px] font-mono-tabular font-medium text-[#6D28D9] dark:text-violet-300 shrink-0">
                        {sec.questionCount} Q
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Subject & Paper */}
                <div className="rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EFECE7] dark:border-[#262332] p-3">
                  {!editingMeta ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="grid grid-cols-2 gap-4 flex-1">
                        <div>
                          <div className="text-[11px] text-[#8B8696] dark:text-[#8C869C]">
                            Subject
                          </div>
                          <strong className="text-[13.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                            {parsed.subject}
                          </strong>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#8B8696] dark:text-[#8C869C]">
                            Paper
                          </div>
                          <strong className="text-[13.5px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                            {parsed.paper}
                          </strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeOverrides({
                            subject: overrides.subject || parsed.subject,
                            paper: overrides.paper || parsed.paper,
                            chapterNumber: overrides.chapterNumber || parsed.chapterNumber,
                            chapterTitle: overrides.chapterTitle || parsed.chapterTitle,
                          });
                          setEditingMeta(true);
                        }}
                        aria-label="Edit detected details"
                        className="p-1.5 rounded-lg text-[#8B8696] hover:text-[#6D28D9] dark:hover:text-violet-300 hover:bg-white dark:hover:bg-[#1E1C28] transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10.5px] text-[#7D7789] mb-1">
                            Subject
                          </label>
                          <input
                            type="text"
                            value={overrides.subject}
                            onChange={(e) =>
                              onChangeOverrides({ ...overrides, subject: e.target.value })
                            }
                            className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1822] border border-[#E5E0D8] dark:border-[#302C3D] text-[12.5px] text-[#1E1B24] dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-[#7D7789] mb-1">
                            Paper
                          </label>
                          <input
                            type="text"
                            value={overrides.paper}
                            onChange={(e) =>
                              onChangeOverrides({ ...overrides, paper: e.target.value })
                            }
                            className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1822] border border-[#E5E0D8] dark:border-[#302C3D] text-[12.5px] text-[#1E1B24] dark:text-white"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10.5px] text-[#7D7789] mb-1">
                            Chapter #
                          </label>
                          <input
                            type="text"
                            value={overrides.chapterNumber}
                            onChange={(e) =>
                              onChangeOverrides({
                                ...overrides,
                                chapterNumber: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1822] border border-[#E5E0D8] dark:border-[#302C3D] text-[12.5px] text-[#1E1B24] dark:text-white"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[10.5px] text-[#7D7789] mb-1">
                            Chapter title
                          </label>
                          <input
                            type="text"
                            value={overrides.chapterTitle}
                            onChange={(e) =>
                              onChangeOverrides({
                                ...overrides,
                                chapterTitle: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1822] border border-[#E5E0D8] dark:border-[#302C3D] text-[12.5px] text-[#1E1B24] dark:text-white"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        {isBatchMode && (
                          <button
                            type="button"
                            onClick={() => {
                              onChangeOverrides({
                                subject: '',
                                paper: '',
                                chapterNumber: '',
                                chapterTitle: '',
                              });
                              setEditingMeta(false);
                            }}
                            className="text-[12px] text-[#7D7789] hover:underline"
                          >
                            Reset to auto-detected
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingMeta(false)}
                          className="text-[12px] font-medium text-[#6D28D9] dark:text-violet-300 hover:underline"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chapter */}
                <div className="rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EFECE7] dark:border-[#262332] p-3">
                  <div className="text-[10.5px] font-semibold tracking-wider uppercase text-[#8B8696] dark:text-[#8C869C]">
                    Chapter {parsed.chapterNumber}
                  </div>
                  <strong className="text-[14px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                    {parsed.chapterTitle}
                  </strong>
                </div>
              </>
            )}

            {/* Topics */}
            <div>
              <div className="flex items-center justify-between text-[12px] mb-2">
                <span className="font-medium text-[#555061] dark:text-[#B4AEC2]">
                  Topics
                </span>
                <span className="text-[#8B8696] dark:text-[#8C869C] tabular-nums">
                  {parsed.topics.length} detected
                </span>
              </div>

              {parsed.topics.length === 0 ? (
                <p className="text-[12.5px] text-[#8B8696]">
                  Paste questions to detect topics automatically.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {parsed.topics.map((topic) => (
                    <button
                      key={`${topic.number}-${topic.title}`}
                      type="button"
                      onClick={onOpenOrganize}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] hover:bg-[#F4EFFD] dark:hover:bg-violet-950/40 border border-[#EFECE7] dark:border-[#262332] text-left transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[11px] font-mono-tabular text-[#8B8696] dark:text-[#8C869C] shrink-0">
                          {topic.number}
                        </span>
                        <span className="text-[12.5px] text-[#2F2B38] dark:text-[#E2DFF0] truncate">
                          {topic.title}
                        </span>
                      </span>
                      <span className="text-[11.5px] font-mono-tabular font-medium text-[#6D28D9] dark:text-violet-300 shrink-0">
                        {topic.count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sources */}
            {parsed.sources.length > 0 && (
              <div>
                <div className="text-[12px] font-medium text-[#555061] dark:text-[#B4AEC2] mb-2">
                  Organized by source
                </div>
                <div className="space-y-1.5">
                  {parsed.sources.map((src) => (
                    <button
                      key={src.name}
                      type="button"
                      onClick={onOpenOrganize}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] hover:bg-[#F4EFFD] dark:hover:bg-violet-950/40 border border-[#EFECE7] dark:border-[#262332] text-[12.5px] transition-colors"
                    >
                      <span className="font-medium text-[#2F2B38] dark:text-[#E2DFF0]">
                        {src.name}
                      </span>
                      <span className="text-[#7D7789] dark:text-[#9892A8] tabular-nums">
                        {src.count} questions
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Total footer */}
            <button
              type="button"
              onClick={onOpenOrganize}
              disabled={parsed.questions.length === 0}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4EFFD] dark:bg-violet-950/50 border border-violet-200/80 dark:border-violet-800/70 text-[#5B21B6] dark:text-violet-200 transition-colors disabled:opacity-50"
            >
              <strong className="text-[13px] font-semibold tabular-nums">
                {parsed.questions.length} questions detected
              </strong>
              <span className="text-[11px] font-mono-tabular uppercase tracking-wider">
                MCQ
              </span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#8B8696] dark:text-[#868096]">
            <Lock className="w-3.5 h-3.5" />
            <span>Just you and your browser. No uploads, ever.</span>
          </div>
        </section>
      </div>

      {/* Format guide strip */}
      <div className="rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#F4EFFD] dark:bg-violet-950/60 text-[#7C3AED] dark:text-violet-300 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <strong className="block text-[14px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
              A familiar format. A smarter library.
            </strong>
            <p className="text-[13px] text-[#6E6A78] dark:text-[#9892A8]">
              Keep your topic headings, answer options, and source labels. We&apos;ll handle the rest.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFormatGuide(true)}
          className="px-4 py-2 rounded-xl border border-[#E5E0D8] dark:border-[#2E2A3B] hover:border-violet-300 dark:hover:border-violet-700 text-[13px] font-medium text-[#3E3A47] dark:text-[#E2DFF0] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          See the format guide
        </button>
      </div>

      {/* How it works Modal */}
      {showHowItWorks && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="How Qurio works"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                How Qurio works
              </h3>
              <button
                type="button"
                onClick={() => setShowHowItWorks(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#8B8696] hover:bg-[#F5F2EC] dark:hover:bg-[#23202E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-3 text-[13.5px] text-[#4B4657] dark:text-[#C5C0D2]">
              <li>
                <strong className="text-[#1E1B24] dark:text-white">
                  1. Paste text or upload a file:
                </strong>{' '}
                Paste questions or upload a `.txt` or `.json` file with chapter headers, TOPIC headings, `(a)–(d)` options, and `উত্তর:` or `Answer:` lines.
              </li>
              <li>
                <strong className="text-[#1E1B24] dark:text-white">
                  2. Review & fix in seconds:
                </strong>{' '}
                If any question is missing text, options, or an answer, use the jump arrow in the review modal to go straight to it.
              </li>
              <li>
                <strong className="text-[#1E1B24] dark:text-white">
                  3. Study or take an MCQ quiz:
                </strong>{' '}
                Answers stay hidden by default until you click to reveal, or launch a timed quiz by chapter and source (`MAT&DAT`, `অনুশীলনী`, `EXTRA`).
              </li>
            </ol>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowHowItWorks(false)}
                className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Format Guide Modal */}
      {showFormatGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Question format guide"
        >
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#17151E] border border-[#EAE6E1] dark:border-[#282433] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#1E1B24] dark:text-[#F4F2F7]">
                Supported MCQ format
              </h3>
              <button
                type="button"
                onClick={() => setShowFormatGuide(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#8B8696] hover:bg-[#F5F2EC] dark:hover:bg-[#23202E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#FAF9F7] dark:bg-[#121017] border border-[#EAE6E1] dark:border-[#282433] text-[12px] font-mono leading-relaxed text-[#2A2633] dark:text-[#E2DFF0] overflow-x-auto">
{`Physics 1st Paper - Chapter 01: ভৌত জগৎ ও পরিমাপ

TOPIC 1: ভৌত জগতের প্রকৃতি

০১। পদার্থবিদ্যার আওতায় আসে না কোনটি? [MAT: 19-20] [Source: MAT&DAT]
(a) Astronomy (b) Anthropometry (c) Electromagnetism (d) Thermodynamics
উত্তর: (b) Anthropometry`}
            </pre>
            <p className="text-[13px] text-[#6E6A78] dark:text-[#9892A8]">
              Works with English or বাংলা numerals (`01.` / `০১।`), `(a)-(d)` or `(ক)-(ঘ)` options, `[Source: MAT&DAT]`, `[Source: অনুশীলনী]`, `[Source: EXTRA]`, and `উত্তর:` or `Answer:` lines.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowFormatGuide(false)}
                className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
