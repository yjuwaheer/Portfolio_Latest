import { dayAfter, eventsOn } from "./calendar";
import { FIRST_CALCULATOR, nice, withCommas } from "./calculator";
import {
  apart,
  CITIES,
  inStJohnsTime,
  offsetOf,
  sunTimes,
  timeIn,
  timeOf,
} from "./clock";
import type Computer from "./Computer";
import { isWithin } from "./files";
import { ALL, ProgramId, PROGRAMS, WORDS } from "./programs";
import { workOut } from "./terminal";
import { dayOf, ST_JOHNS } from "./time";

export type ResultIcon = "sun" | "gear" | "calendar" | "globe";

export interface Result {
  group: "Answer" | "Programs" | "Files" | "Settings" | "Calendar" | "The web";
  title: string;
  more?: string;
  // What it shows beside it: a program, a file or an icon.
  program?: ProgramId;
  file?: string;
  icon?: ResultIcon;
  go: () => void;
}

// Settings you can find by name, and where each one is.
const SETTINGS: [string, string, (computer: Computer) => void][] = [
  ["Wallpaper", "wallpaper background picture desktop", (c) => c.start("settings")],
  ["24-hour clock", "time clock hours", (c) => c.start("settings")],
  [
    "Volume",
    "sound volume loud mute audio",
    (c) => c.set({ popover: c.stand.wide ? "volume" : "controls" }),
  ],
  ["Key sounds", "keyboard clicks typing", (c) => c.set({ popover: "controls" })],
  ["Widgets on the desktop", "widgets desktop", (c) => c.start("settings")],
  [
    "Wi‑Fi",
    "wifi wi-fi internet network online offline",
    (c) => c.set({ popover: "controls" }),
  ],
  ["Do Not Disturb", "focus notifications quiet", (c) => c.set({ popover: "controls" })],
  ["Night Shift", "night warm eyes colour color", (c) => c.set({ popover: "controls" })],
  ["Brightness", "bright dim display screen", (c) => c.set({ popover: "controls" })],
  ["Erase this laptop", "erase reset start over wipe", (c) => c.start("settings")],
];

// [the unit it turns into, by how much, and the names of both]
const UNITS: Record<string, [string, number, string, string]> = {
  km: ["mi", 0.621371, "km", "miles"],
  mi: ["km", 1.609344, "miles", "km"],
  kg: ["lb", 2.204623, "kg", "lb"],
  lb: ["kg", 0.4535924, "lb", "kg"],
  cm: ["in", 0.3937008, "cm", "inches"],
  in: ["cm", 2.54, "inches", "cm"],
  m: ["ft", 3.28084, "m", "feet"],
  ft: ["m", 0.3048, "feet", "m"],
};

const OTHER_NAMES: Record<string, string> = {
  kilometre: "km",
  kilometres: "km",
  kilometer: "km",
  kilometers: "km",
  mile: "mi",
  miles: "mi",
  kilo: "kg",
  kilos: "kg",
  lbs: "lb",
  pound: "lb",
  pounds: "lb",
  inch: "in",
  inches: "in",
  metre: "m",
  metres: "m",
  meter: "m",
  meters: "m",
  foot: "ft",
  feet: "ft",
  "°c": "c",
  "°f": "f",
  celsius: "c",
  fahrenheit: "f",
};

const unitOf = (unit: string) => OTHER_NAMES[unit] || unit;
const tenths = (value: number) => nice(Math.round(value * 10) / 10);

// Sums, conversions, the time somewhere else and the sun, answered at once.
const answer = (computer: Computer, typed: string): Omit<Result, "group"> | undefined => {
  const { now, hours24 } = computer.state;
  const calculate = (shown: string, sum: string) => () => {
    computer.put("calc", { ...FIRST_CALCULATOR, shown, sum: `${sum} =` });
    computer.start("calc");
  };
  let match: RegExpMatchArray | null;

  if (typed === "sun" || typed === "sunset" || typed === "sunrise") {
    const [rise, set] = sunTimes(now).map((time) => inStJohnsTime(time, hours24));
    const rising = typed === "sunrise";
    return {
      title: rising ? `Sunrise at ${rise}` : `Sunset at ${set}`,
      more: `In St. John’s today. ${rising ? `It sets at ${set}` : `It rose at ${rise}`}.`,
      icon: "sun",
      go: () => computer.start("weather"),
    };
  }

  if ((match = typed.match(/^time in (.+)$/))) {
    const place = match[1].trim();
    const city = Object.values(CITIES).find(([name]) =>
      name.toLowerCase().startsWith(place)
    );
    if (city) {
      const date = new Date();
      const ahead = offsetOf(city[1], date) - offsetOf(ST_JOHNS, date);
      const words = apart(ahead);
      return {
        title: `${timeIn(city[1], date, hours24)} in ${city[0]}`,
        more: ahead
          ? `${words[0].toUpperCase()}${words.slice(1)} of St. John’s`
          : "Same time as St. John’s",
        program: "clock",
        go: () => computer.start("clock"),
      };
    }
  }

  if ((match = typed.match(/^(-?[\d.]+)\s*%\s*of\s*(-?[\d.]+)$/))) {
    const value = nice((Number(match[1]) * Number(match[2])) / 100);
    return {
      title: `= ${withCommas(value)}`,
      more: typed,
      program: "calc",
      go: calculate(value, typed),
    };
  }

  if ((match = typed.match(/^(-?[\d.]+)\s*([a-z°]+)\s+(?:in|to)\s+([a-z°]+)$/))) {
    const value = Number(match[1]);
    const from = unitOf(match[2]);
    const to = unitOf(match[3]);
    const none = () => {};
    if (from === "c" && to === "f") {
      return {
        title: `${tenths((value * 9) / 5 + 32)} °F`,
        more: `${match[1]} °C`,
        icon: "sun",
        go: none,
      };
    }
    if (from === "f" && to === "c") {
      return {
        title: `${tenths(((value - 32) * 5) / 9)} °C`,
        more: `${match[1]} °F`,
        icon: "sun",
        go: none,
      };
    }
    const unit = UNITS[from];
    if (unit && unit[0] === to && Number.isFinite(value)) {
      return {
        title: `${nice(Math.round(value * unit[1] * 100) / 100)} ${unit[3]}`,
        more: `${match[1]} ${unit[2]}`,
        program: "calc",
        go: none,
      };
    }
  }

  const sum = /^[\d\s.+\-*/×÷^()x]+$/.test(typed) && /\d\s*[+\-*/×÷^x]\s*[\d(-]/.test(typed);
  if (sum) {
    const value = workOut(typed.replace(/[×x]/g, "*").replace(/÷/g, "/"));
    if (Number.isFinite(value)) {
      return {
        title: `= ${withCommas(nice(value))}`,
        more: typed,
        program: "calc",
        go: calculate(nice(value), typed),
      };
    }
  }
  return undefined;
};

const startsAWord = (words: string, typed: string) =>
  typed.length > 1 && words.split(" ").some((word) => word.startsWith(typed));

// Programs whose name or other words fit what you typed. All apps uses it too.
export const programsFor = (typed: string): ProgramId[] => {
  const words = typed.trim().toLowerCase();
  return ALL.filter(
    (id) =>
      !words ||
      `${PROGRAMS[id].name} ${WORDS[id] || ""}`.toLowerCase().includes(words)
  );
};

// Everything Search finds: programs, files and what is in notes, settings, events, and Wikipedia.
export const searchFor = (computer: Computer, raw: string): Result[] => {
  const typed = raw.trim().toLowerCase();
  if (!typed) return [];
  const { fileTree, events, hours24, now } = computer.state;
  const results: Result[] = [];

  const quick = answer(computer, typed);
  if (quick) results.push({ group: "Answer", ...quick });

  ALL.forEach((id) => {
    const name = PROGRAMS[id].name.toLowerCase();
    if (
      name.startsWith(typed) ||
      name.includes(` ${typed}`) ||
      startsAWord(WORDS[id] || "", typed)
    ) {
      results.push({
        group: "Programs",
        title: PROGRAMS[id].name,
        program: id,
        go: () => computer.start(id),
      });
    }
  });

  Object.keys(fileTree).forEach((id) => {
    const file = fileTree[id];
    if (id === "home" || isWithin(fileTree, "trash", id)) return;
    const named = file.name.toLowerCase().includes(typed);
    const at =
      !named && typed.length > 1 && file.kind === "note"
        ? (file.text || "").toLowerCase().indexOf(typed)
        : -1;
    if (!named && at < 0) return;
    const folder = file.in === "home" ? "Home" : fileTree[file.in || "home"]?.name;
    const around = (file.text || "")
      .slice(Math.max(0, at - 22), at + 42)
      .replace(/\s+/g, " ")
      .trim();
    results.push({
      group: "Files",
      title: file.name,
      file: id,
      more: at >= 0 ? `…${around}…` : `In ${folder}`,
      go: () => computer.open(id),
    });
  });

  SETTINGS.forEach(([title, words, go]) => {
    if (title.toLowerCase().includes(typed) || startsAWord(words, typed)) {
      results.push({ group: "Settings", title, icon: "gear", go: () => go(computer) });
    }
  });

  if (typed.length > 2) {
    const today = dayOf(now);
    const found: Result[] = [];
    for (let away = 0; away < 400 && found.length < 3; away++) {
      const day = dayAfter(today, away);
      const named = eventsOn(events, day).filter((event) =>
        event.name.toLowerCase().includes(typed)
      );
      named.slice(0, 3 - found.length).forEach((event) => {
        const when = new Date(day.year, day.month, day.day).toLocaleDateString(
          "en-US",
          { weekday: "short", month: "short", day: "numeric" }
        );
        const word = away === 0 ? "Today" : away === 1 ? "Tomorrow" : when;
        const year = away > 1 && day.year !== today.year ? `, ${day.year}` : "";
        found.push({
          group: "Calendar",
          title: event.name,
          more: word + year + (event.time ? `, ${timeOf(event.time, hours24)}` : ""),
          icon: "calendar",
          go: () => {
            const at = (day.year - today.year) * 12 + day.month - today.month;
            computer.put("calendar", { at, picked: day });
            computer.start("calendar");
          },
        });
      });
    }
    results.push(...found);
  }

  results.push({
    group: "The web",
    title: `Look up “${raw.trim()}” on Wikipedia`,
    icon: "globe",
    go: () => computer.visit({ kind: "search", words: raw.trim() }),
  });
  return results.slice(0, 14);
};
