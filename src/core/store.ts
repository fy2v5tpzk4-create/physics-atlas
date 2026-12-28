import { migrate } from "./migrate";
import { valid, type Save } from "./run";
async function db<T>(action: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const req = indexedDB.open("physics-atlas-v1", 1);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("labs", { keyPath: "date" });
    req.onsuccess = () => {
      const tx = req.result.transaction("labs", "readwrite");
      tx.onabort = () => reject(tx.error);
      try {
        const res = action(tx.objectStore("labs"));
        tx.oncomplete = () => resolve(res.result);
      } catch (e) {
        reject(e);
      } finally {
        req.result.close();
      }
    };
  });
}
export const list = async () =>
  ((await db((s) => s.getAll())) as Save[])
    .filter(valid)
    .map(migrate)
    .reverse();
export async function save(file: Save) {
  if (!valid(file)) throw new Error("Invalid notebook");
  return db((s) => s.add(file));
}
export const remove = (date: number) => db((s) => s.delete(date));
export function pref<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("atlas." + key) ?? "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function write(key: string, v: unknown) {
  try {
    localStorage.setItem("atlas." + key, JSON.stringify(v));
  } catch {
    /* in-memory preferences remain available */
  }
}

// Keep the recovery database and raw Save format readable across upgrades.
// A tab remembers its slot and the revision it last saw. Duplicating a tab can
// copy sessionStorage, so compare again *inside* the IndexedDB transaction.
export type RecoveryEntry = { slot: string; file: Save };
const pointer = "atlas.recovery.active";
type Cursor = { slot: string; date: number };
function currentSlot(): Cursor | undefined {
  try {
    const c = JSON.parse(sessionStorage.getItem(pointer) ?? "null");
    if (c && typeof c.slot === "string" && Number.isSafeInteger(c.date))
      return c;
  } catch {
    /* A private profile may only allow in-memory tracking. */
  }
}
let active = currentSlot();
function remember(c: Cursor | undefined) {
  active = c;
  try {
    if (c) sessionStorage.setItem(pointer, JSON.stringify(c));
    else sessionStorage.removeItem(pointer);
  } catch {
    /* The on-disk draft can still be selected on the home page. */
  }
}
export function selectDraft({ slot, file }: RecoveryEntry) {
  remember({ slot, date: file.date });
}
function recovery<T>(
  action: (store: IDBObjectStore, done: (result: T) => void) => void,
) {
  return new Promise<T>((resolve, reject) => {
    const req = indexedDB.open("physics-atlas-recovery", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("draft");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction("draft", "readwrite");
        let result: T;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error);
        action(tx.objectStore("draft"), (v) => {
          result = v;
        });
      } catch (e) {
        reject(e);
      } finally {
        db.close();
      }
    };
  });
}
function newSlot() {
  return "tab." + crypto.getRandomValues(new Uint32Array(4)).join(".");
}
export async function writeDraft(file: Save) {
  const prior = active;
  const updated = await recovery<Cursor>((s, done) => {
    function insert() {
      const slot = newSlot();
      s.add(file, slot);
      done({ slot, date: file.date });
    }
    if (!prior) return insert();
    const req = s.get(prior.slot);
    req.onsuccess = () => {
      if (req.result?.date !== prior.date) return insert();
      const date = Math.max(file.date, prior.date + 1);
      s.put({ ...file, date }, prior.slot);
      done({ slot: prior.slot, date });
    };
  });
  if (active === prior) remember(updated);
}
export async function clearDraft(entry: RecoveryEntry) {
  const deleted = await recovery<boolean>((s, done) => {
    const req = s.get(entry.slot);
    req.onsuccess = () => {
      if (req.result?.date !== entry.file.date) return done(false);
      s.delete(entry.slot);
      done(true);
    };
  });
  if (!deleted) throw Error("Draft changed");
  if (active?.slot === entry.slot) remember(undefined);
}
export function readDrafts() {
  return recovery<RecoveryEntry[]>((s, done) => {
    const entries: RecoveryEntry[] = [];
    const req = s.openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return done(entries.sort((a, b) => b.file.date - a.file.date));
      if (typeof c.key === "string" && valid(c.value))
        entries.push({ slot: c.key, file: migrate(c.value) });
      c.continue();
    };
  });
}
