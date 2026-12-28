import { maxBytes } from "./verify";
import type { Save } from "./run";
export async function readSnapshot(file: File): Promise<Save> {
  if (file.size > maxBytes || file.size === 0) throw Error("Size");
  const text = await file.text();
  const worker = new Worker(new URL("./verify.worker.ts", import.meta.url), {
    type: "module",
  });
  return new Promise<Save>((resolve, reject) => {
    function close() {
      clearTimeout(timer);
      worker.terminate();
    }
    function fail() {
      close();
      reject(Error("Invalid file"));
    }
    const timer = setTimeout(fail, 30000);
    worker.onmessage = (e: MessageEvent<Save | null>) => {
      if (e.data) {
        close();
        resolve(e.data);
      } else fail();
    };
    worker.onerror = fail;
    worker.onmessageerror = fail;
    worker.postMessage(text);
  });
}
