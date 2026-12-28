import { verifySnapshot } from "./verify";
self.onmessage = (event: MessageEvent<string>) => {
  try {
    self.postMessage(verifySnapshot(event.data));
  } catch {
    self.postMessage(null);
  }
};
