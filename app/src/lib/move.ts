// Wizzit used to live at wizzit.shindig.icu. Browsers keep progress per address, so the first
// visit at the new one fetches the old days from a small page left there (public/progress.html).

import { mergeStore } from "./storage.ts";

const OLD = "https://wizzit.shindig.icu";
const NEW = "https://shindig.icu";
const DONE = "wizzit:moved";

/** The old progress, null if there is none, or undefined if the old address didn't answer. */
function askOldAddress(): Promise<string | null | undefined> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    const finish = (value?: string | null) => {
      clearTimeout(timer);
      removeEventListener("message", onMessage);
      frame.remove();
      resolve(value);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin === OLD && e.source === frame.contentWindow) finish(e.data as string | null);
    };
    const timer = setTimeout(finish, 3000);
    addEventListener("message", onMessage);
    frame.hidden = true;
    frame.src = `${OLD}/progress.html`;
    document.body.append(frame);
  });
}

export async function bringOldProgress() {
  if (location.origin !== NEW) return;
  try {
    if (localStorage.getItem(DONE)) return;
    const old = await askOldAddress();
    if (old === undefined) return; // try again next visit
    if (old) mergeStore(old);
    localStorage.setItem(DONE, "1");
  } catch {
    // storage blocked or unreadable: play still works
  }
}
