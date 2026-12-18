import { CalendarEvent, eventsOn } from "./calendar";
import { CardsGame, deal } from "./cards";
import { FIRST_CALCULATOR, Calculator } from "./calculator";
import {
  Alarm,
  FIRST_CITIES,
  lengthName,
  minutesOf,
  pad,
  Stopwatch,
  timeOf,
  Timer,
} from "./clock";
import {
  allOf,
  Files,
  filesIn,
  firstFiles,
  freeName,
  isPlace,
  isWithin,
  LaptopFile,
  Look,
  NEW_PAINTING,
  Shot,
  Stroke,
} from "./files";
import { dig, mark, MinesGame, newGame } from "./mines";
import { clamp, px } from "./numbers";
import {
  DOCK,
  DockId,
  isProgram,
  MENU_BAR,
  openingBox,
  Part,
  keptBox,
  partBox,
  ProgramId,
  PROGRAMS,
} from "./programs";
import { forget, load, save } from "./saved";
import Sound, { SILENCE, STEPS, TUNE } from "./Sound";
import { Box, Stand, standIn } from "./stand";
import { Day, dayOf, minuteOf } from "./time";
import { fetchForecast, Forecast } from "./weather";
import { WebPage } from "./web";

export type Power = "locked" | "on" | "sleep" | "off" | "starting";

export interface OpenWindow extends Box {
  id: ProgramId;
  // The one with the highest is in front.
  order: number;
  // Put away in the dock.
  away?: boolean;
  // On its way out of the dock, or back into it.
  opening?: boolean;
  closing?: boolean;
  // Where its program is in the dock.
  door?: { x: number; y: number };
  // The part of the screen it fills, and what it goes back to from that.
  part?: Part;
  before?: Box;
}

// A line between two items is null.
export type MenuItem = { name: string; act: () => void } | null;

export interface Line {
  text: string;
  kind?: "typed" | "quiet" | "error";
  // The folder it was typed in.
  at?: string;
  // The files in a folder, and whether each is one itself.
  names?: { name: string; folder: boolean }[];
}

export type Tool = Exclude<Stroke["kind"], "clear"> | "eraser";

export type ClockTab = "world" | "alarms" | "timer" | "stopwatch";

// What only the visitor turns on and off, in Control Centre.
export interface Controls {
  wifi: boolean;
  focus: boolean;
  night: boolean;
  // From 0.3 to 1.
  bright: number;
}

// Something a program tells you, at the top right of the screen.
export interface Notice {
  id: string;
  app: ProgramId | "laptop";
  title: string;
  text: string;
  // It stays until you answer it.
  stay?: boolean;
  // Even Do Not Disturb lets it through, and it rings longer.
  loud?: boolean;
  // It makes no sound.
  mute?: boolean;
  actions?: { name: string; act?: () => void }[];
}

interface Programs {
  files: { folder: string };
  browser: { pages: WebPage[]; at: number };
  notes: { open?: string };
  paint: { open?: string; tool: Tool; color: string; width: number };
  beats: { playing: boolean; speed: number; rows: boolean[][] };
  mines: MinesGame;
  terminal: { folder: string; lines: Line[]; typed: string[] };
  clock: {
    tab: ClockTab;
    cities: string[];
    alarms: Alarm[];
    timer: Timer;
    stopwatch: Stopwatch;
  };
  calc: Calculator;
  // How many months from this one it shows, and the day you picked.
  calendar: { at: number; picked?: Day };
  camera: { look: Look; wait: boolean };
  photos: { open?: string; showing: boolean };
  cards: CardsGame;
}

export interface ComputerState extends Programs {
  power: Power;
  fileTree: Files;
  windows: OpenWindow[];
  now: Date;
  // On top of everything else.
  menu?: { x: number; y: number; items: MenuItem[] };
  popover?: "month" | "volume" | "controls";
  message?: string;
  // Search, with what you typed in it.
  search?: string;
  allApps: boolean;
  // Every window side by side.
  spread: boolean;
  notices: Notice[];
  banners: Notice[];
  controls: Controls;
  // The weather from Open-Meteo, and whether it could not be reached.
  forecast?: Forecast;
  noForecast?: boolean;
  // The file you pressed, and the one you are naming.
  selected?: string;
  naming?: string;
  // The part of the screen a window will fill once you let go of it.
  landing?: Part;
  // Settings
  wallpaper: string;
  hours24: boolean;
  clicks: boolean;
  volume: number;
  best?: number;
  dock: DockId[];
  widgets: boolean;
  events: CalendarEvent[];
}

// The battery of the visitor's own computer, where the browser tells.
interface Battery extends EventTarget {
  level: number;
}

interface Grip {
  id: ProgramId;
  sizing: boolean;
  x: number;
  y: number;
  box: OpenWindow;
  element: HTMLElement;
  scale: number;
  next?: Partial<Box>;
}

const INK = "#17151F";
// What is still there when you come back another day.
const KEPT = [
  "fileTree",
  "wallpaper",
  "hours24",
  "clicks",
  "volume",
  "best",
  "beats",
  "dock",
  "widgets",
  "events",
  "clock",
] as const;
// How long a window takes to go back into the dock.
const CLOSING = 190;

const MINUTE = 60 * 1000;

const firstState = (stand: Stand): ComputerState => {
  const { files, beat, dock, events, cities, alarms, ...settings } = load();
  const isList = (list: unknown) => Array.isArray(list);
  return {
    power: "locked",
    fileTree: files || firstFiles(!stand.wide),
    windows: [],
    now: new Date(),
    wallpaper: "row",
    hours24: false,
    clicks: false,
    volume: 0.6,
    widgets: true,
    ...settings,
    dock: isList(dock)
      ? (dock as DockId[]).filter((id) => id === "apps" || isProgram(id))
      : DOCK,
    events: isList(events) ? (events as CalendarEvent[]) : [],
    allApps: false,
    spread: false,
    notices: [],
    banners: [],
    controls: { wifi: true, focus: false, night: false, bright: 1 },
    files: { folder: "home" },
    browser: { pages: [{ kind: "start" }], at: 0 },
    notes: { open: "welcome" },
    paint: { tool: "brush", color: INK, width: 14 },
    beats: { playing: false, speed: 108, rows: TUNE, ...beat },
    mines: newGame(),
    terminal: {
      folder: "home",
      lines: [
        {
          text: "Signal Hill 1.0. Type help to see what you can do.",
          kind: "quiet",
        },
      ],
      typed: [],
    },
    clock: {
      tab: "world",
      cities: isList(cities) ? (cities as string[]) : FIRST_CITIES,
      alarms: isList(alarms)
        ? (alarms as Alarm[])
        : [{ id: "a0", hour: 7, minute: 30, on: false, name: "Wake up" }],
      timer: { length: 5 * MINUTE, left: 5 * MINUTE, end: 0, running: false },
      stopwatch: { running: false, from: 0, ran: 0, laps: [] },
    },
    calc: FIRST_CALCULATOR,
    calendar: { at: 0 },
    camera: { look: "natural", wait: false },
    photos: { showing: false },
    cards: deal(),
  };
};

/**
 * The laptop's own system: its files, windows, settings and power. The large
 * screen and the small one on the home page both show what is in here.
 */
class Computer {
  state: ComputerState;
  stand: Stand;
  // What the large screen is drawn in.
  screen: HTMLElement | null = null;
  // The last thing that touched the screen was a finger.
  byTouch = false;
  // Nothing should move by itself.
  still = false;
  battery?: Battery;
  // Steps back from the laptop, to the home page.
  leave = () => {};

  private listeners = new Set<() => void>();
  private sound = new Sound(() => this.state.volume);
  private grip?: Grip;
  private timers = new Set<number>();
  private messageTimer = 0;
  private startTimer = 0;
  private saveTimer = 0;
  private beat = 0;
  private full = false;
  // For ids, and the minute the clock last looked at.
  private count = 0;
  private minute?: number;
  // Somebody is sitting at it. Only then does it chime.
  private present = false;
  private welcomed = false;
  private askedForWeather = 0;

  constructor(stand = standIn(window.innerWidth, window.innerHeight)) {
    this.stand = stand;
    this.state = firstState(stand);
  }

  // ---- What everything on the screen listens to ----

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getState = () => this.state;

  set(change: Partial<ComputerState>) {
    const worthKeeping = KEPT.some(
      (key) => key in change && change[key] !== this.state[key]
    );
    this.state = { ...this.state, ...change };
    this.listeners.forEach((listener) => listener());
    if (worthKeeping && !this.saveTimer) {
      this.saveTimer = window.setTimeout(this.save, 400);
    }
  }

  // The same for one program.
  put<Id extends keyof Programs>(id: Id, change: Partial<Programs[Id]>) {
    this.set({
      [id]: { ...this.state[id], ...change },
    } as unknown as Partial<ComputerState>);
  }

  private later(act: () => void, wait: number) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      act();
    }, wait);
    this.timers.add(timer);
  }

  private save = () => {
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    const { state } = this;
    const { speed, rows } = state.beats;
    const kept = save({
      files: state.fileTree,
      wallpaper: state.wallpaper,
      hours24: state.hours24,
      clicks: state.clicks,
      volume: state.volume,
      best: state.best,
      beat: { speed, rows },
      dock: state.dock,
      widgets: state.widgets,
      events: state.events,
      cities: state.clock.cities,
      alarms: state.clock.alarms,
    });
    if (!kept && !this.full && state.power === "on") {
      this.say("Your browser can’t keep this. It is gone once you reload.");
    }
    this.full = !kept;
  };

  // Plugs it in: from here on it keeps the time. Returns what unplugs it.
  plugIn() {
    const clock = window.setInterval(() => {
      const now = new Date();
      if (now.getMinutes() !== this.state.now.getMinutes()) this.set({ now });
    }, 2000);
    // Timers, alarms and events keep going while it is on.
    const jobs = window.setInterval(this.tick, 500);

    type BatteryNavigator = Navigator & { getBattery?: () => Promise<Battery> };
    (window.navigator as BatteryNavigator).getBattery?.().then(
      (battery) => {
        this.battery = battery;
        battery.addEventListener("levelchange", () => this.set({}));
        this.set({});
      },
      () => {}
    );

    const keep = () => this.saveTimer && this.save();
    window.addEventListener("pagehide", keep);
    // A page you do not see is not on time for a beat.
    const hush = () => document.hidden && this.stopBeat();
    document.addEventListener("visibilitychange", hush);

    return () => {
      keep();
      window.removeEventListener("pagehide", keep);
      document.removeEventListener("visibilitychange", hush);
      window.clearInterval(clock);
      window.clearInterval(jobs);
      window.clearInterval(this.beat);
      [this.messageTimer, this.startTimer, ...Array.from(this.timers)].forEach(
        (timer) => window.clearTimeout(timer)
      );
      this.sound.close();
    };
  }

  // The page has another size.
  fit(stand: Stand) {
    this.stand = stand;
    const { screen, wide } = stand;
    if (!wide) return this.set({});
    const windows = this.state.windows.map((open) => ({
      ...open,
      ...(open.part ? partBox(open.part, screen) : keptBox(open, screen)),
      before: open.before && keptBox(open.before, screen),
    }));
    this.set({ windows });
  }

  // How large the screen is drawn, next to its own size.
  get scale() {
    const width = this.screen?.getBoundingClientRect().width;
    return width ? width / this.stand.screen.width : 1;
  }

  // Where something is on the screen.
  spotOf(x: number, y: number) {
    const corner = this.screen?.getBoundingClientRect();
    return {
      x: (x - (corner?.left || 0)) / this.scale,
      y: (y - (corner?.top || 0)) / this.scale,
    };
  }

  // ---- Files ----

  file(id: string): LaptopFile | undefined {
    return this.state.fileTree[id];
  }

  make(folder: string, file: Omit<LaptopFile, "in">): string {
    const { fileTree } = this.state;
    let count = 1;
    while (`f${count}` in fileTree) count++;
    const id = `f${count}`;
    const name = freeName(fileTree, folder, file.name);
    this.set({
      fileTree: { ...fileTree, [id]: { ...file, name, in: folder } },
    });
    return id;
  }

  change(id: string, change: Partial<LaptopFile>) {
    const { fileTree } = this.state;
    if (!fileTree[id]) return;
    this.set({
      fileTree: { ...fileTree, [id]: { ...fileTree[id], ...change } },
    });
  }

  // Tells whether it can go there.
  move(id: string, folder: string): boolean {
    const { fileTree } = this.state;
    const file = fileTree[id];
    if (!file || isPlace(id)) return false;
    if (file.in === folder || isWithin(fileTree, id, folder)) return false;
    this.change(id, {
      in: folder,
      name: freeName(fileTree, folder, file.name, id),
      x: undefined,
      y: undefined,
      from: folder === "trash" ? file.in : undefined,
    });
    if (folder === "trash") this.shut(id);
    this.set({ selected: undefined });
    return true;
  }

  // Closes what is open of a file, or of a folder, that goes away.
  private shut(id: string) {
    const { fileTree, paint, notes } = this.state;
    if (isWithin(fileTree, id, paint.open)) {
      this.put("paint", { open: undefined });
    }
    if (isWithin(fileTree, id, notes.open)) {
      this.put("notes", { open: undefined });
    }
    if (isWithin(fileTree, id, this.state.photos.open)) {
      this.put("photos", { open: undefined, showing: false });
    }
  }

  putBack(id: string) {
    const { fileTree } = this.state;
    const folder = fileTree[id]?.from || "";
    const there = folder in fileTree && !isWithin(fileTree, "trash", folder);
    this.move(id, there ? folder : "desktop");
  }

  erase(id: string) {
    this.shut(id);
    const { fileTree } = this.state;
    const left = Object.entries(fileTree).filter(
      ([other]) => !isWithin(fileTree, id, other)
    );
    this.set({ fileTree: Object.fromEntries(left), selected: undefined });
  }

  emptyTrash() {
    filesIn(this.state.fileTree, "trash").forEach((id) => this.erase(id));
  }

  rename(id: string, typed: string) {
    this.set({ naming: undefined });
    const file = this.file(id);
    const name = typed.replace(/\//g, "").trim();
    if (!file?.in || !name || name === file.name) return;
    this.change(id, {
      name: freeName(this.state.fileTree, file.in, name, id),
    });
  }

  open(id: string) {
    const file = this.file(id);
    if (!file) return;
    this.set({ menu: undefined, selected: undefined });
    if (id !== "trash" && isWithin(this.state.fileTree, "trash", id)) {
      return this.say(`Take “${file.name}” out of the Trash to open it.`);
    }
    if (file.kind === "folder") this.put("files", { folder: id });
    else if (file.kind === "note") this.put("notes", { open: id });
    else if (file.kind === "photo") {
      this.put("photos", { open: id, showing: false });
    } else this.put("paint", { open: id });
    this.start(
      (
        {
          folder: "files",
          note: "notes",
          painting: "paint",
          photo: "photos",
        } as const
      )[file.kind]
    );
  }

  // A photo from the Camera goes to Pictures.
  takePhoto(shot: Omit<Shot, "at">) {
    const { fileTree } = this.state;
    const count = Object.values(fileTree).filter(
      ({ kind }) => kind === "photo"
    ).length;
    if (this.present) this.sound.shutter();
    return this.make("pictures", {
      kind: "photo",
      name: `Photo ${count + 1}`,
      shot: { ...shot, at: Date.now() },
    });
  }

  newNote(folder = "documents") {
    const id = this.make(folder, {
      kind: "note",
      name: "Untitled.txt",
      text: "",
    });
    this.put("notes", { open: id });
    this.start("notes");
    this.later(
      () => this.screen?.querySelector<HTMLElement>(".os-note-text")?.focus(),
      60
    );
  }

  newPainting(folder = "pictures") {
    const id = this.make(folder, {
      kind: "painting",
      name: NEW_PAINTING,
      strokes: [],
    });
    this.put("paint", { open: id });
    this.start("paint");
  }

  newFolder(folder: string) {
    const id = this.make(folder, { kind: "folder", name: "New folder" });
    this.set({ selected: id, naming: id, menu: undefined });
  }

  tidyUp() {
    const files = Object.entries(this.state.fileTree).map(([id, file]) => [
      id,
      file.in === "desktop" ? { ...file, x: undefined, y: undefined } : file,
    ]);
    this.set({ fileTree: Object.fromEntries(files) });
  }

  // A line at the top of the screen, for a moment.
  say(message: string) {
    this.set({ message });
    window.clearTimeout(this.messageTimer);
    this.messageTimer = window.setTimeout(
      () => this.set({ message: undefined }),
      3200
    );
  }

  // ---- Windows ----

  // The window in front.
  first(): OpenWindow | undefined {
    return this.state.windows
      .filter(({ away, closing }) => !away && !closing)
      .sort((a, b) => b.order - a.order)[0];
  }

  private window(id: ProgramId) {
    return this.state.windows.find((open) => open.id === id);
  }

  private changeWindow(id: ProgramId, change: Partial<OpenWindow>) {
    this.set({
      windows: this.state.windows.map((open) =>
        open.id === id ? { ...open, ...change } : open
      ),
    });
  }

  private nextOrder() {
    return Math.max(0, ...this.state.windows.map(({ order }) => order)) + 1;
  }

  // Where a program is in the dock. The others come out of the last one there.
  private doorOf(id: ProgramId) {
    const door =
      this.screen?.querySelector(`[data-dock="${id}"]`) ||
      this.screen?.querySelector('[data-dock="apps"]') ||
      this.screen?.querySelector('[data-dock="settings"]');
    if (!door) return undefined;
    const { left, top, width, height } = door.getBoundingClientRect();
    return this.spotOf(left + width / 2, top + height / 2);
  }

  // Opens a program, or brings it to the front.
  start(id: ProgramId) {
    this.set({
      menu: undefined,
      popover: undefined,
      allApps: false,
      search: undefined,
      spread: false,
    });
    if (id === "paint" && !this.state.paint.open) {
      this.put("paint", { open: this.blankPainting() });
    }
    const { windows } = this.state;
    const open = this.window(id);
    const order = this.nextOrder();
    if (open) {
      this.changeWindow(id, {
        away: false,
        closing: false,
        opening: open.away,
        order,
      });
    } else {
      this.set({
        windows: [
          ...windows,
          {
            id,
            ...openingBox(id, windows.length, this.stand.screen),
            order,
            opening: true,
            door: this.doorOf(id),
          },
        ],
      });
    }
    this.later(() => this.focus(id), 0);
  }

  // Pressing the program in front puts it away.
  press(id: ProgramId) {
    if (this.stand.wide && this.first()?.id === id) this.putAway(id);
    else this.start(id);
  }

  // One you have not used yet, so that they do not pile up.
  private blankPainting(): string {
    const { fileTree } = this.state;
    const blank = allOf(fileTree, "painting").find(
      (id) =>
        fileTree[id].name.startsWith(NEW_PAINTING) &&
        !fileTree[id].strokes?.length
    );
    return (
      blank ||
      this.make("pictures", {
        kind: "painting",
        name: NEW_PAINTING,
        strokes: [],
      })
    );
  }

  focus(id: ProgramId) {
    const element = this.screen?.querySelector<HTMLElement>(
      `[data-window="${id}"]`
    );
    if (!element || element.contains(document.activeElement)) return;
    // With a finger, this would bring up a keyboard nobody asked for.
    const first = this.byTouch
      ? null
      : element.querySelector<HTMLElement>("[data-first]");
    (first || element).focus({ preventScroll: true });
  }

  focusFirst() {
    const first = this.first();
    if (first) this.focus(first.id);
    else this.screen?.focus({ preventScroll: true });
  }

  toFront(id: ProgramId) {
    const first = this.first();
    if (first && first.id !== id) {
      this.changeWindow(id, { order: this.nextOrder() });
    }
  }

  putAway(id: ProgramId) {
    this.goOut(id, () => this.changeWindow(id, { away: true, closing: false }));
  }

  close(id: ProgramId) {
    if (id === "beats") this.put("beats", { playing: false });
    this.goOut(id, () =>
      this.set({
        windows: this.state.windows.filter((open) => open.id !== id),
      })
    );
  }

  private goOut(id: ProgramId, then: () => void) {
    this.changeWindow(id, {
      closing: true,
      opening: false,
      door: this.doorOf(id),
    });
    this.set({ menu: undefined });
    this.later(
      () => {
        then();
        this.later(() => this.focusFirst(), 0);
      },
      this.still ? 0 : CLOSING
    );
  }

  // Fills the screen, or goes back to what it was.
  fill(id: ProgramId) {
    const open = this.window(id);
    if (!open || !this.stand.wide || PROGRAMS[id].fixed) return;
    const { x, y, width, height, before } = open;
    this.changeWindow(id, {
      ...(before || partBox("all", this.stand.screen)),
      part: before ? undefined : "all",
      before: before ? undefined : { x, y, width, height },
      opening: false,
    });
  }

  /*
   * Dragging a window moves it on the page at once, and tells the rest of the
   * laptop once you let go.
   */
  grab(event: React.PointerEvent<HTMLElement>, id: ProgramId, sizing = false) {
    const box = this.window(id);
    const element = event.currentTarget.closest<HTMLElement>(".os-window");
    if (!box || !element || !this.stand.wide || event.button) return;
    if ((event.target as Element).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    this.grip = {
      id,
      sizing,
      box,
      element,
      x: event.clientX,
      y: event.clientY,
      scale: this.scale,
    };
  }

  drag(event: React.PointerEvent) {
    const { grip } = this;
    if (!grip) return;
    const { screen } = this.stand;
    const { element, scale } = grip;
    const x = (event.clientX - grip.x) / scale;
    const y = (event.clientY - grip.y) / scale;
    if (!grip.next && Math.hypot(x, y) < 4) return;

    if (grip.sizing) {
      const { box } = grip;
      const width = clamp(box.width + x, 300, screen.width - box.x - 4);
      const height = clamp(box.height + y, 210, screen.height - box.y - 4);
      grip.next = { width: Math.round(width), height: Math.round(height) };
      element.style.width = px(width);
      element.style.height = px(height);
      return;
    }

    // Pulled off the edge, it has its own size again, under the pointer.
    if (grip.box.before) {
      const { width, height } = grip.box.before;
      const start = this.spotOf(grip.x, grip.y);
      grip.box = {
        ...grip.box,
        width,
        height,
        x: start.x - width / 2,
        part: undefined,
        before: undefined,
      };
      grip.next = { width, height };
      element.style.width = px(width);
      element.style.height = px(height);
    }

    const { box } = grip;
    const left = clamp(box.x + x, 120 - box.width, screen.width - 120);
    const top = clamp(box.y + y, MENU_BAR, screen.height - 60);
    grip.next = { ...grip.next, x: Math.round(left), y: Math.round(top) };
    element.style.left = px(left);
    element.style.top = px(top);

    const landing = this.landingAt(event, grip.id);
    if (landing !== this.state.landing) this.set({ landing });
  }

  private landingAt(event: React.PointerEvent, id: ProgramId) {
    if (PROGRAMS[id].fixed) return undefined;
    const { x, y } = this.spotOf(event.clientX, event.clientY);
    if (x < 14) return "left";
    if (x > this.stand.screen.width - 14) return "right";
    return y < 8 ? "all" : undefined;
  }

  drop() {
    const { grip } = this;
    const { landing } = this.state;
    const { screen } = this.stand;
    this.grip = undefined;
    if (!grip?.next) return;
    if (!landing) {
      return this.changeWindow(grip.id, {
        ...grip.next,
        part: undefined,
        before: undefined,
        opening: false,
      });
    }
    const { width, height } = grip.box;
    this.set({ landing: undefined });
    this.changeWindow(grip.id, {
      ...partBox(landing, screen),
      part: landing,
      opening: false,
      before: {
        x: clamp(grip.next.x || 0, 12, screen.width - width - 12),
        y: grip.next.y || MENU_BAR,
        width,
        height,
      },
    });
  }

  // ---- Menus ----

  // Opens one under what you pressed, or else where you pressed.
  openMenu(event: React.MouseEvent, items: MenuItem[], under?: Element) {
    event.preventDefault();
    let { x, y } = this.spotOf(event.clientX, event.clientY);
    // The menu key has no place of its own.
    if (under || !event.clientX) {
      const box = (under || event.currentTarget).getBoundingClientRect();
      ({ x, y } = this.spotOf(box.left, box.bottom));
    }
    const { screen, wide } = this.stand;
    const row = this.byTouch || !wide ? 44 : 30;
    const height = items.reduce((sum, item) => sum + (item ? row : 9), 12);
    this.set({
      popover: undefined,
      menu: {
        x: Math.round(clamp(x, 6, screen.width - 226)),
        y: Math.round(clamp(y, 4, Math.max(4, screen.height - height - 6))),
        items,
      },
    });
    this.later(
      () =>
        this.screen
          ?.querySelector<HTMLElement>(".os-menu button")
          ?.focus({ preventScroll: true }),
      0
    );
  }

  // And whatever else lies over the desktop: Search, All apps, or the windows spread out.
  closeMenus() {
    this.set({
      menu: undefined,
      popover: undefined,
      search: undefined,
      allApps: false,
      spread: false,
    });
  }

  // And goes back to what was in front.
  uncover() {
    this.closeMenus();
    this.later(() => this.focusFirst(), 0);
  }

  get covered() {
    const { menu, popover, search, allApps, spread } = this.state;
    return !!(menu || popover || search !== undefined || allApps || spread);
  }

  // Opens Search, with what you have typed so far.
  find(typed = "") {
    this.set({
      search: typed,
      allApps: false,
      menu: undefined,
      popover: undefined,
      spread: false,
    });
    this.later(() => {
      const input =
        this.screen?.querySelector<HTMLInputElement>(".os-search input");
      input?.focus({ preventScroll: true });
      input?.setSelectionRange(input.value.length, input.value.length);
    }, 0);
  }

  showAllApps(on: boolean) {
    this.set({
      allApps: on,
      search: undefined,
      menu: undefined,
      popover: undefined,
      spread: false,
    });
    if (!on) this.later(() => this.focusFirst(), 0);
  }

  // Every window side by side, or back where they were.
  spreadOut(on: boolean) {
    const some = this.state.windows.some(({ away, closing }) => !away && !closing);
    this.set({
      spread: on && some,
      menu: undefined,
      popover: undefined,
      allApps: false,
      search: undefined,
    });
    if (!on) this.later(() => this.focusFirst(), 0);
  }

  // Keeps a program in the dock, or takes it out.
  keep(id: ProgramId, on: boolean) {
    const { dock } = this.state;
    this.set({
      dock: on ? [...dock, id] : dock.filter((other) => other !== id),
    });
  }

  control(change: Partial<Controls>) {
    this.set({ controls: { ...this.state.controls, ...change } });
  }

  // ---- Notifications ----

  notify(
    app: Notice["app"],
    title: string,
    text: string,
    more: Partial<Notice> = {}
  ) {
    this.count++;
    const notice: Notice = { id: `n${this.count}`, app, title, text, ...more };
    const { notices, banners, controls } = this.state;
    const quiet = controls.focus && !notice.loud;
    this.set({
      notices: [notice, ...notices].slice(0, 30),
      banners: quiet
        ? banners
        : [notice, ...banners.filter(({ stay }) => stay)].slice(0, 3),
    });
    if (!notice.stay) this.later(() => this.dismiss(notice.id), 6500);
    if (!quiet && !notice.mute && this.present) this.sound.chime(!!notice.loud);
    return notice.id;
  }

  dismiss(id: string) {
    const { banners } = this.state;
    if (banners.some((notice) => notice.id === id)) {
      this.set({ banners: banners.filter((notice) => notice.id !== id) });
    }
  }

  // What the clock and the calendar keep doing, twice a second.
  private tick = () => {
    if (this.state.power !== "on") return;
    const { timer } = this.state.clock;
    if (timer.running && Date.now() >= timer.end) {
      this.put("clock", {
        timer: { ...timer, running: false, end: 0, left: timer.length },
      });
      this.notify(
        "clock",
        "Timer",
        `Your ${lengthName(timer.length)} timer is done.`,
        {
          stay: true,
          loud: true,
          actions: [{ name: "Again", act: () => this.timer("go") }, { name: "Done" }],
        }
      );
    }

    const now = new Date();
    const minute = minuteOf(now);
    if (this.minute === undefined) this.minute = minute;
    if (minute === this.minute) return;
    this.minute = minute;

    const { hours24, events } = this.state;
    const { alarms } = this.state.clock;
    const ringing = alarms.filter(
      (alarm) => alarm.on && alarm.hour * 60 + alarm.minute === minute
    );
    ringing.forEach((alarm) =>
      this.notify(
        "clock",
        alarm.name || "Alarm",
        timeOf(`${pad(alarm.hour)}:${pad(alarm.minute)}`, hours24),
        {
          stay: true,
          loud: true,
          actions: [
            { name: "Snooze", act: () => this.snooze(alarm) },
            { name: "Stop" },
          ],
        }
      )
    );
    if (ringing.some(({ once }) => once)) {
      this.put("clock", {
        alarms: this.state.clock.alarms.filter(
          (alarm) => !(alarm.once && ringing.includes(alarm))
        ),
      });
    }

    eventsOn(events, dayOf(now))
      .filter(({ time }) => time && minutesOf(time) === minute)
      .forEach(({ name, time }) =>
        this.notify("calendar", name, `Starting now, at ${timeOf(time, hours24)}`)
      );
  };

  // ---- Clock ----

  private id(start: string) {
    this.count++;
    return `${start}${Date.now().toString(36)}${this.count}`;
  }

  snooze(alarm: Alarm) {
    const later = (alarm.hour * 60 + alarm.minute + 9) % 1440;
    this.put("clock", {
      alarms: [
        ...this.state.clock.alarms,
        {
          id: this.id("a"),
          hour: Math.floor(later / 60),
          minute: later % 60,
          on: true,
          name: `${alarm.name || "Alarm"}, snoozed`,
          once: true,
        },
      ],
    });
  }

  addAlarm(hour: number, minute: number, name: string) {
    const alarms = [
      ...this.state.clock.alarms,
      { id: this.id("a"), hour, minute, on: true, name: name.trim() },
    ].sort((a, b) => a.hour * 60 + a.minute - b.hour * 60 - b.minute);
    this.put("clock", { alarms });
  }

  changeAlarm(id: string, change: Partial<Alarm> | null) {
    const { alarms } = this.state.clock;
    this.put("clock", {
      alarms: change
        ? alarms.map((alarm) => (alarm.id === id ? { ...alarm, ...change } : alarm))
        : alarms.filter((alarm) => alarm.id !== id),
    });
  }

  timer(what: "go" | "pause" | "reset" | "add" | "set", length = 0) {
    const { timer } = this.state.clock;
    const now = Date.now();
    const changes: Record<typeof what, () => Partial<Timer>> = {
      go: () => ({
        running: true,
        end: now + (timer.running ? timer.end - now : timer.left),
      }),
      pause: () => ({
        running: false,
        left: Math.max(0, timer.end - now),
        end: 0,
      }),
      reset: () => ({ running: false, left: timer.length, end: 0 }),
      add: () =>
        timer.running
          ? { end: timer.end + MINUTE }
          : {
              left: timer.left + MINUTE,
              length:
                timer.left === timer.length ? timer.length + MINUTE : timer.length,
            },
      set: () => ({ length, left: length, running: false, end: 0 }),
    };
    this.put("clock", { timer: { ...timer, ...changes[what]() } });
  }

  stopwatch(what: "go" | "stop" | "lap" | "reset") {
    const { stopwatch: watch } = this.state.clock;
    const now = Date.now();
    const ran = watch.ran + (watch.running ? now - watch.from : 0);
    const changes: Record<typeof what, Stopwatch> = {
      go: { ...watch, running: true, from: now },
      stop: { ...watch, running: false, ran },
      lap: { ...watch, laps: [ran, ...watch.laps] },
      reset: { running: false, ran: 0, from: 0, laps: [] },
    };
    this.put("clock", { stopwatch: changes[what] });
  }

  // ---- Calendar ----

  addEvent(day: Day, name: string, time: string) {
    const event = {
      id: this.id("e"),
      ...day,
      name: name.trim() || "New event",
      time,
    };
    this.set({ events: [...this.state.events, event] });
    return event.id;
  }

  dropEvent(id: string) {
    this.set({ events: this.state.events.filter((event) => event.id !== id) });
  }

  // ---- Solitaire ----

  // Tells whether the cards moved.
  playCards(next: CardsGame | undefined) {
    const { cards } = this.state;
    if (!next || next === cards) return false;
    this.set({ cards: next });
    if (next.won && !cards.won) {
      this.notify("cards", "You won", `Every card is home, in ${next.moves} moves.`);
    }
    return true;
  }

  // ---- Weather ----

  // Asks Open-Meteo, unless it answered in the last half hour.
  getWeather() {
    const { forecast } = this.state;
    const now = Date.now();
    if (forecast && now - forecast.at < 30 * MINUTE) return;
    if (now - this.askedForWeather < MINUTE) return;
    if (typeof window.fetch !== "function") return;
    this.askedForWeather = now;
    fetchForecast().then(
      (next) => this.set({ forecast: next, noForecast: false }),
      () => this.set({ noForecast: true })
    );
  }

  // ---- Power ----

  sleep() {
    this.stopBeat();
    this.closeMenus();
    this.set({ power: "sleep" });
    this.later(() => this.leave(), this.still ? 0 : 500);
  }

  shutDown() {
    this.switchOff();
    this.later(() => this.leave(), this.still ? 0 : 600);
  }

  restart() {
    this.switchOff();
    this.later(() => this.startUp(), 700);
  }

  private switchOff() {
    this.stopBeat();
    this.closeMenus();
    this.set({
      windows: [],
      power: "off",
      search: undefined,
      allApps: false,
      spread: false,
      banners: [],
    });
  }

  private startUp() {
    this.set({ power: "starting" });
    window.clearTimeout(this.startTimer);
    this.startTimer = window.setTimeout(
      () => {
        this.set({ power: "on" });
        this.later(() => this.focusFirst(), 0);
      },
      this.still ? 600 : 2300
    );
  }

  lock() {
    this.set({
      power: "locked",
      menu: undefined,
      popover: undefined,
      search: undefined,
      allApps: false,
      spread: false,
    });
    this.later(() => this.screen?.focus({ preventScroll: true }), 0);
  }

  unlock() {
    if (this.state.power !== "locked") return;
    this.set({ power: "on" });
    this.later(() => this.focusFirst(), 0);
    // A tip the first time somebody signs in.
    if (this.welcomed) return;
    this.welcomed = true;
    this.later(
      () =>
        this.notify(
          "laptop",
          "Welcome",
          "Search with the magnifier at the top, or just start typing on the desktop."
        ),
      1400
    );
  }

  // Somebody sat down at it.
  arrive() {
    this.present = true;
    this.getWeather();
    const { power } = this.state;
    if (power === "off") this.later(() => this.startUp(), 250);
    if (power === "sleep") this.set({ power: "locked" });
    if (power === "sleep" || power === "locked") {
      const wait = power === "sleep" ? 900 : 550;
      this.later(() => this.unlock(), this.still ? 0 : wait);
    }
  }

  // And stood up again.
  depart() {
    this.present = false;
    this.stopBeat();
    window.speechSynthesis?.cancel();
    this.closeMenus();
  }

  // Puts it back as it was when you first found it.
  wipe() {
    forget();
    this.state = firstState(this.stand);
    this.set({ power: "off" });
    this.later(() => this.startUp(), 700);
  }

  // ---- Browser ----

  visit(page: WebPage) {
    const { pages, at } = this.state.browser;
    const next = [...pages.slice(0, at + 1), page];
    this.put("browser", { pages: next, at: next.length - 1 });
    this.start("browser");
  }

  // A search has found its page, which takes its place.
  turnInto(page: WebPage) {
    const { pages, at } = this.state.browser;
    this.put("browser", {
      pages: pages.map((old, index) => (index === at ? page : old)),
    });
  }

  step(by: number) {
    const { pages, at } = this.state.browser;
    this.put("browser", { at: clamp(at + by, 0, pages.length - 1) });
  }

  // ---- Mines ----

  dig(index: number) {
    const game = dig(this.state.mines, index, Date.now());
    const { best } = this.state;
    if (game.state === "won" && this.state.mines.state !== "won") {
      this.set({ best: Math.min(game.seconds, best ?? Infinity) });
    }
    this.put("mines", game);
  }

  mark(index: number) {
    this.put("mines", mark(this.state.mines, index));
  }

  // ---- Sound ----

  click() {
    if (this.state.clicks) this.sound.click();
  }

  note(index: number) {
    this.sound.note(index);
  }

  // Turns one step of one instrument on or off.
  setStep(row: number, step: number) {
    const { rows, playing } = this.state.beats;
    const on = !rows[row][step];
    if (on && !playing) this.sound.hit(row, step);
    this.put("beats", {
      rows: rows.map((steps, index) =>
        index === row ? steps.map((old, i) => (i === step ? on : old)) : steps
      ),
    });
  }

  clearBeat() {
    this.put("beats", { rows: SILENCE });
  }

  stopBeat() {
    if (this.state.beats.playing) this.put("beats", { playing: false });
  }

  // Plans every step a moment ahead, as a page is not on time by itself.
  play() {
    if (this.state.beats.playing) return this.stopBeat();
    if (!this.sound.ready()) return;
    this.put("beats", { playing: true });
    window.clearInterval(this.beat);
    let step = 0;
    let next = this.sound.now + 0.06;
    this.beat = window.setInterval(() => {
      if (!this.state.beats.playing) {
        window.clearInterval(this.beat);
        return this.showStep(-1);
      }
      while (next < this.sound.now + 0.12) {
        this.playStep(step, next);
        next += 30 / this.state.beats.speed;
        step = (step + 1) % STEPS;
      }
    }, 25);
  }

  private playStep(step: number, when: number) {
    this.state.beats.rows.forEach((row, index) => {
      if (row[step]) this.sound.hit(index, step, when);
    });
    this.later(
      () => this.showStep(this.state.beats.playing ? step : -1),
      Math.max(0, (when - this.sound.now) * 1000)
    );
  }

  private showStep(step: number) {
    this.screen
      ?.querySelectorAll<HTMLElement>(".os-pad")
      .forEach((pad) =>
        pad.toggleAttribute("data-now", Number(pad.dataset.step) === step)
      );
  }
}

export default Computer;
