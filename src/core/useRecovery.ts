import { useEffect, useRef, useState } from "react";
import type { Save } from "./run";
import { writeDraft } from "./store";

// Debounce edits, checkpoint long runs and flush when Safari backgrounds the tab.
// Don't replace another experiment's draft by merely opening an empty workbench.
export function useRecovery(get: () => Save, enabled = true) {
  const latest = useRef(get);
  latest.current = get;
  const [failed, fail] = useState(false);
  const previous = useRef<Save | null>(null);
  const pending = useRef(false);
  const debounce = useRef<number | undefined>(undefined);
  const flush = () => {
    if (!pending.current) return;
    pending.current = false;
    writeDraft(latest.current()).then(
      () => fail(false),
      () => fail(true),
    );
  };
  useEffect(() => {
    if (!enabled) return;
    const next = get(),
      last = previous.current;
    previous.current = next;
    if (
      !last ||
      (last.run === next.run &&
        last.marks === next.marks &&
        last.notes === next.notes &&
        last.lesson === next.lesson &&
        last.report === next.report &&
        last.assessment === next.assessment &&
        last.activity === next.activity &&
        last.instrument === next.instrument &&
        last.sampleIds === next.sampleIds &&
        last.hz === next.hz &&
        JSON.stringify(last.view) === JSON.stringify(next.view))
    )
      return;
    pending.current = true;
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(flush, 450);
  });
  useEffect(() => {
    const timer = setInterval(flush, 4500);
    const hide = () => {
      if (document.hidden) flush();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(timer);
      window.clearTimeout(debounce.current);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hide);
      flush();
    };
  }, []);
  return failed;
}
