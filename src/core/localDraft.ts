import { useState } from "react";

// Local teaching drafts keep their v1 payload. Check the exact raw snapshot
// before each synchronous write. This catches stale tabs, not simultaneous
// writes in independent processes (localStorage has no transaction API).
export class StaleDraft extends Error {}
export function putLocal(
  key: string,
  previous: string | null,
  next: string | null,
) {
  if (localStorage.getItem(key) !== previous) throw new StaleDraft();
  if (next === null) localStorage.removeItem(key);
  else localStorage.setItem(key, next);
}

export function useLocalDraft(key: string, lang: 0 | 1) {
  const [conflict, setConflict] = useState(false);
  const [cursor] = useState(() => {
    let previous: string | null | undefined;
    try {
      previous = localStorage.getItem(key);
    } catch {
      /* surfaced by read/write callers */
    }
    return {
      read: () => {
        if (previous === undefined) throw Error("storage");
        return previous;
      },
      save: (payload: unknown) => {
        if (previous === undefined) throw Error("storage");
        const next = payload === null ? null : JSON.stringify(payload);
        try {
          putLocal(key, previous, next);
          previous = next;
          setConflict(false);
        } catch (e) {
          if (e instanceof StaleDraft) setConflict(true);
          throw e;
        }
      },
    };
  });
  return {
    ...cursor,
    notice: conflict
      ? lang
        ? "另一标签页已更改草稿。本页改动仅在内存中，请先导出或复制，再刷新。"
        : "Another tab changed this draft. Your changes are only in memory. Export or copy them before reloading."
      : "",
  };
}
