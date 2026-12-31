/**
 * Lightweight IndexedDB persistence for MAIDAN upload jobs.
 * Stores metadata, Drive file IDs, and resumable session URIs/offsets —
 * NEVER duplicates large File/Blob payloads into IndexedDB (iOS quota-safe).
 */

export type UploadJobStatus =
  | "QUEUED"
  | "HASHING"
  | "UPLOADING"
  | "PAUSED"
  | "INTERRUPTED"
  | "RETRYING"
  | "VERIFYING"
  | "DONE"
  | "CANCELLED"
  | "ERROR";

export interface PersistedUploadJob {
  id: string;
  fingerprint: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  lastModified: number;
  mediaKind: "PHOTO" | "VIDEO";
  status: UploadJobStatus;
  progress: number;
  uploadedBytes: number;
  driveFileId?: string;
  resumableUploadUrl?: string;
  nextChunkOffset?: number;
  targetFolderId?: string;
  fileHash?: string;
  eventId?: string;
  sport?: string;
  fixtureId?: string;
  tags?: string;
  description?: string;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

const DB_NAME = "maidan-upload-queue";
const DB_VERSION = 1;
const STORE_NAME = "jobs";

export function computeFileFingerprint(file: {
  name: string;
  size: number;
  lastModified: number;
}): string {
  return `${file.name}::${file.size}::${file.lastModified || 0}`;
}

export function getAdaptiveConcurrency(preferred: number | "AUTO"): number {
  const nav =
    typeof navigator !== "undefined"
      ? (navigator as Navigator & {
          connection?: { effectiveType?: string; saveData?: boolean };
          deviceMemory?: number;
        })
      : null;

  const effective = nav?.connection?.effectiveType;
  const saveData = Boolean(nav?.connection?.saveData);
  const mem = nav?.deviceMemory;

  let networkCap = 4;
  if (saveData || effective === "slow-2g" || effective === "2g") {
    networkCap = 1;
  } else if (effective === "3g") {
    networkCap = 2;
  } else if (effective === "4g") {
    networkCap = 3;
  }

  if (typeof mem === "number" && mem <= 2) {
    networkCap = Math.min(networkCap, 2);
  }

  if (preferred === "AUTO") {
    return Math.max(1, Math.min(3, networkCap));
  }
  return Math.max(1, Math.min(preferred, networkCap));
}

function openQueueDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
          store.createIndex("status", "status", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadPersistedJobs(): Promise<PersistedUploadJob[]> {
  const db = await openQueueDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as PersistedUploadJob[]) || [];
        list.sort((a, b) => a.createdAt - b.createdAt);
        resolve(list);
      };
      req.onerror = () => resolve([]);
      tx.oncomplete = () => db.close();
    } catch {
      resolve([]);
    }
  });
}

export async function savePersistedJobsBatch(
  jobs: PersistedUploadJob[]
): Promise<void> {
  if (jobs.length === 0) return;
  const db = await openQueueDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      for (const job of jobs) {
        store.put(job);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      resolve();
    }
  });
}

export async function deletePersistedJobs(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await openQueueDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      for (const id of ids) {
        store.delete(id);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      resolve();
    }
  });
}

export async function clearAllPersistedJobs(): Promise<void> {
  const db = await openQueueDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      resolve();
    }
  });
}
