export const STORAGE_QUOTA_MB = 100;
export const STORAGE_QUOTA_BYTES = STORAGE_QUOTA_MB * 1024 * 1024;

// Keep localStorage mirror strictly under 2 MB so standard 5 MB localStorage never stalls or throws
const LOCAL_STORAGE_MIRROR_LIMIT_CHARS = 2 * 1024 * 1024;

const IDB_NAME = 'qurio-workspace-db';
const IDB_VERSION = 1;
const IDB_STORE = 'kv';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function calculateStoragePercent(bytes: number): number {
  if (bytes <= 0) return 2;
  return Math.min(
    100,
    Math.max(2, Math.round((bytes / STORAGE_QUOTA_BYTES) * 100))
  );
}

/**
 * Computes workspace storage size without running huge synchronous JSON.stringify
 * calls during React render when thousands of questions are stored.
 */
export function estimateWorkspaceBytes(parts: {
  rawTextLength: number;
  libraryCount: number;
  mistakesCount: number;
  savedCount: number;
  settingsObj: unknown;
  sampleQuestionBytes?: number;
}): number {
  const avgQuestionBytes = parts.sampleQuestionBytes ?? 480;
  const settingsLen = JSON.stringify(parts.settingsObj).length;
  return (
    parts.rawTextLength +
    parts.libraryCount * avgQuestionBytes +
    parts.mistakesCount * (avgQuestionBytes + 140) +
    parts.savedCount * (avgQuestionBytes + 60) +
    settingsLen
  );
}

function openWorkspaceDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbSetValue(key: string, value: unknown): Promise<void> {
  const db = await openWorkspaceDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(value, key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function persistWorkspaceValue(
  key: string,
  value: unknown,
  options?: { isRawString?: boolean }
): Promise<void> {
  // Store structured clone natively in IndexedDB (supports 100 MB+ without JSON.stringify overhead)
  await idbSetValue(key, value);

  try {
    if (options?.isRawString && typeof value === 'string') {
      if (value.length <= LOCAL_STORAGE_MIRROR_LIMIT_CHARS) {
        window.localStorage.setItem(key, value);
      } else {
        window.localStorage.removeItem(key);
      }
      return;
    }

    // Only mirror small arrays/objects to localStorage so main thread never blocks
    if (Array.isArray(value) && value.length > 400) {
      window.localStorage.removeItem(key);
      return;
    }

    const serialized = JSON.stringify(value);
    if (serialized.length <= LOCAL_STORAGE_MIRROR_LIMIT_CHARS) {
      window.localStorage.setItem(key, serialized);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
}

export async function persistWorkspaceRaw(
  key: string,
  rawValue: string
): Promise<void> {
  await persistWorkspaceValue(key, rawValue, { isRawString: true });
}

export async function loadAllWorkspaceValues(
  keys: string[]
): Promise<Record<string, unknown>> {
  const db = await openWorkspaceDb();
  const out: Record<string, unknown> = {};
  for (const k of keys) out[k] = undefined;
  if (!db) return out;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      for (const k of keys) {
        const req = store.get(k);
        req.onsuccess = () => {
          out[k] = req.result;
        };
      }
      tx.oncomplete = () => {
        db.close();
        resolve(out);
      };
      tx.onerror = () => {
        db.close();
        resolve(out);
      };
    } catch {
      db.close();
      resolve(out);
    }
  });
}
