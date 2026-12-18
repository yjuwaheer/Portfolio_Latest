import { clamp } from "./numbers";
import type { Box } from "./stand";

export type ProgramId =
  | "files"
  | "browser"
  | "notes"
  | "paint"
  | "beats"
  | "mines"
  | "terminal"
  | "settings"
  | "about"
  | "clock"
  | "calc"
  | "calendar"
  | "weather"
  | "camera"
  | "photos"
  | "cards";

interface Program {
  name: string;
  width: number;
  height: number;
  // Its window always has this size.
  fixed?: boolean;
}

export const PROGRAMS: Record<ProgramId, Program> = {
  files: { name: "Files", width: 620, height: 390 },
  browser: { name: "Browser", width: 780, height: 486 },
  notes: { name: "Notes", width: 610, height: 400 },
  paint: { name: "Paint", width: 700, height: 490 },
  beats: { name: "Beats", width: 620, height: 396, fixed: true },
  mines: { name: "Mines", width: 372, height: 470, fixed: true },
  terminal: { name: "Terminal", width: 620, height: 380 },
  settings: { name: "Settings", width: 560, height: 450 },
  about: { name: "About This Laptop", width: 400, height: 344, fixed: true },
  clock: { name: "Clock", width: 540, height: 410 },
  calc: { name: "Calculator", width: 290, height: 440, fixed: true },
  calendar: { name: "Calendar", width: 780, height: 500 },
  weather: { name: "Weather", width: 640, height: 450 },
  camera: { name: "Camera", width: 600, height: 470 },
  photos: { name: "Photos", width: 680, height: 460 },
  cards: { name: "Solitaire", width: 720, height: 510 },
};

// Every program, as All apps shows them. On a phone this is the home screen.
export const ALL: ProgramId[] = [
  "files",
  "browser",
  "notes",
  "calendar",
  "clock",
  "weather",
  "calc",
  "camera",
  "photos",
  "paint",
  "beats",
  "mines",
  "cards",
  "terminal",
  "settings",
];

// What the dock keeps, until you change it. "apps" opens All apps.
export type DockId = ProgramId | "apps";
export const DOCK: DockId[] = [
  "apps",
  "files",
  "browser",
  "notes",
  "calendar",
  "clock",
  "weather",
  "paint",
  "beats",
  "mines",
  "terminal",
  "settings",
];

// Other words that find a program in Search and All apps.
export const WORDS: Partial<Record<ProgramId, string>> = {
  files: "folders documents finder",
  browser: "web internet wikipedia website",
  notes: "text write writing",
  calendar: "events dates holidays day month schedule",
  clock: "time alarm timer stopwatch world",
  weather: "forecast rain snow fog wind sun temperature",
  calc: "calculator sum maths math numbers add",
  camera: "photo selfie picture webcam",
  photos: "pictures images gallery slideshow",
  paint: "draw drawing art picture",
  beats: "music drums sound",
  mines: "game minesweeper",
  cards: "game cards klondike patience solitaire",
  terminal: "command shell console",
  settings: "preferences wallpaper volume",
};

export const isProgram = (name: string): name is ProgramId => name in PROGRAMS;

// The height of the bar at the top, and of that with the dock under it.
export const MENU_BAR = 32;
export const MENU_BAR_PHONE = 48;
export const DOCK_HEIGHT = 84;

interface Size {
  width: number;
  height: number;
}

// Where a window opens. The next ones step aside, so that you see them all.
export const openingBox = (id: ProgramId, count: number, screen: Size): Box => {
  const { width: across, height: tall, fixed } = PROGRAMS[id];
  const grown = fixed ? 1 : clamp(screen.width / 1002, 1, 1.5);
  const free = screen.height - MENU_BAR - DOCK_HEIGHT;
  const width = Math.round(Math.min(across * grown, screen.width - 24));
  const height = Math.round(Math.min(tall * grown, free - 12));
  const step = [0, 30, -30, 60, -60][count % 5];
  const x = (screen.width - width) / 2 + step;
  const y = (free - height) / 2 + step * 0.4;
  return {
    width,
    height,
    x: Math.round(clamp(x, 12, screen.width - width - 12)),
    y: Math.round(MENU_BAR + clamp(y, 6, Math.max(6, free - height - 4))),
  };
};

// Keeps a window above the dock when the screen gets smaller.
export const keptBox = (box: Box, screen: Size): Box => {
  const free = screen.height - MENU_BAR - DOCK_HEIGHT;
  const width = Math.min(box.width, screen.width - 12);
  const height = Math.min(box.height, free - 12);
  return {
    width,
    height,
    x: clamp(box.x, 0, screen.width - width),
    y: clamp(box.y, MENU_BAR, MENU_BAR + free - height - 4),
  };
};

// The parts of the screen a window can fill.
export type Part = "all" | "left" | "right";

export const partBox = (part: Part, screen: Size): Box => {
  const height = screen.height - MENU_BAR - DOCK_HEIGHT + 2;
  if (part === "all") {
    return { x: 0, y: MENU_BAR, width: screen.width, height };
  }
  const half = Math.round(screen.width / 2);
  return {
    x: part === "left" ? 6 : half + 3,
    y: MENU_BAR + 6,
    width: half - 9,
    height: height - 6,
  };
};
