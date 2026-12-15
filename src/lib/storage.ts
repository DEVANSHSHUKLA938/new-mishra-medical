const DB_NAME = "new_mishra_medical_db";
const DB_VERSION = 1;
const RX_STORE_NAME = "prescriptions";

export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function readStorageJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorageJson<T>(key: string, value: T): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function openPrescriptionDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isBrowser() || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(RX_STORE_NAME)) {
        db.createObjectStore(RX_STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB."));
  });
}

export async function savePrescriptionBlob(
  id: string,
  file: Blob
): Promise<void> {
  const db = await openPrescriptionDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(RX_STORE_NAME, "readwrite");
    const store = tx.objectStore(RX_STORE_NAME);
    store.put(file, id);

    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Failed to save prescription file."));
    };
  });
}

export async function getPrescriptionBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openPrescriptionDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(RX_STORE_NAME, "readonly");
      const store = tx.objectStore(RX_STORE_NAME);
      const req = store.get(id);

      req.onsuccess = () => {
        db.close();
        resolve((req.result as Blob | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error("Failed to read prescription file."));
      };
    });
  } catch {
    return null;
  }
}

export async function deletePrescriptionBlob(id: string): Promise<void> {
  try {
    const db = await openPrescriptionDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(RX_STORE_NAME, "readwrite");
      const store = tx.objectStore(RX_STORE_NAME);
      store.delete(id);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("Failed to delete prescription file."));
      };
    });
  } catch {
    // Ignore cleanup errors if DB unavailable
  }
}