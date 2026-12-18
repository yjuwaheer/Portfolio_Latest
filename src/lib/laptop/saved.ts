import type { CalendarEvent } from "./calendar";
import type { Alarm } from "./clock";
import { Files, isPlace } from "./files";
import type { DockId } from "./programs";

// What the laptop keeps in the visitor's own browser, and nowhere else.
export interface Saved {
  files: Files;
  // "row", "hill", a color, or the painting it shows.
  wallpaper: string;
  hours24: boolean;
  clicks: boolean;
  volume: number;
  // The fastest game of Mines, in seconds.
  best?: number;
  beat: { speed: number; rows: boolean[][] };
  dock?: DockId[];
  widgets?: boolean;
  events?: CalendarEvent[];
  // The cities on the world clock.
  cities?: string[];
  alarms?: Alarm[];
}

const KEY = "laptop";
// Changes when what is kept changes shape, so that nothing old is misread.
const VERSION = 1;

const isFiles = (files: unknown): files is Files => {
  if (!files || typeof files !== "object") return false;
  const all = files as Files;
  return (
    ["home", "desktop", "documents", "pictures", "trash"].every(
      (id) => all[id]?.kind === "folder"
    ) &&
    Object.keys(all).every(
      (id) =>
        typeof all[id]?.name === "string" &&
        (isPlace(id) || (all[id].in || "") in all)
    )
  );
};

export const load = (): Partial<Saved> => {
  try {
    const kept = JSON.parse(window.localStorage.getItem(KEY) || "null");
    if (kept?.version !== VERSION || !isFiles(kept.files)) return {};
    const { version, ...saved } = kept;
    return saved;
  } catch {
    // A browser can be set to keep nothing. The laptop then starts afresh.
    return {};
  }
};

export const forget = () => {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Then there was nothing to forget.
  }
};

// Tells whether it worked. There may be no room left, or no storage at all.
export const save = (saved: Saved): boolean => {
  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ version: VERSION, ...saved })
    );
    return true;
  } catch {
    return false;
  }
};
