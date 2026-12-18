import { sunAt } from "./sky";
import { ST_JOHNS } from "./time";

// The cities you can add to the world clock: their names and time zones.
export const CITIES: Record<string, [string, string]> = {
  london: ["London", "Europe/London"],
  dublin: ["Dublin", "Europe/Dublin"],
  paris: ["Paris", "Europe/Paris"],
  reykjavik: ["Reykjavík", "Atlantic/Reykjavik"],
  halifax: ["Halifax", "America/Halifax"],
  toronto: ["Toronto", "America/Toronto"],
  newyork: ["New York", "America/New_York"],
  chicago: ["Chicago", "America/Chicago"],
  vancouver: ["Vancouver", "America/Vancouver"],
  mexico: ["Mexico City", "America/Mexico_City"],
  saopaulo: ["São Paulo", "America/Sao_Paulo"],
  lagos: ["Lagos", "Africa/Lagos"],
  cairo: ["Cairo", "Africa/Cairo"],
  dubai: ["Dubai", "Asia/Dubai"],
  mumbai: ["Mumbai", "Asia/Kolkata"],
  kathmandu: ["Kathmandu", "Asia/Kathmandu"],
  singapore: ["Singapore", "Asia/Singapore"],
  tokyo: ["Tokyo", "Asia/Tokyo"],
  adelaide: ["Adelaide", "Australia/Adelaide"],
  sydney: ["Sydney", "Australia/Sydney"],
  auckland: ["Auckland", "Pacific/Auckland"],
};

export const FIRST_CITIES = ["london", "vancouver", "tokyo"];

export interface Alarm {
  id: string;
  hour: number;
  minute: number;
  on: boolean;
  name: string;
  // It rings once, and then it goes. A snoozed alarm is one of these.
  once?: boolean;
}

export interface Timer {
  // How long it was set for, and how much is left while it is paused.
  length: number;
  left: number;
  // When it rings, while it runs.
  end: number;
  running: boolean;
}

export interface Stopwatch {
  running: boolean;
  // When it last started, and how long it had run before that.
  from: number;
  ran: number;
  // How long it had run at each lap, the last one first.
  laps: number[];
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export const pad = (value: number) => String(value).padStart(2, "0");

// "07:30" as the clock shows it. Without a time, it lasts all day.
export const timeOf = (time: string, hours24: boolean) => {
  if (!time) return "All day";
  const [hour, minute] = time.split(":").map(Number);
  if (hours24) return `${pad(hour)}:${pad(minute)}`;
  return `${((hour + 11) % 12) + 1}:${pad(minute)} ${hour < 12 ? "AM" : "PM"}`;
};

export const minutesOf = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

// An hour of the forecast: "9 AM", or "09".
export const hourName = (hour: number, hours24: boolean) =>
  hours24
    ? pad(hour)
    : `${((hour + 11) % 12) + 1} ${hour < 12 ? "AM" : "PM"}`;

// "5-minute", for "Your 5-minute timer is done."
export const lengthName = (length: number) => {
  const minutes = Math.round(length / MINUTE);
  return minutes >= 60 && minutes % 60 === 0
    ? `${minutes / 60}-hour`
    : `${minutes}-minute`;
};

// The time zone the visitor's own computer is in.
export const ownZone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
};

// How many minutes ahead of UTC a time zone is, at a moment.
export const offsetOf = (zone: string, date: Date) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value])
  );
  const there = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) % 24,
    Number(parts.minute)
  );
  return Math.round((there - Math.floor(date.getTime() / MINUTE) * MINUTE) / MINUTE);
};

// The day it is in a time zone, as 2026-12-18, so that days compare.
export const dayIn = (zone: string, date: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

// "3½ hours ahead", for a difference in minutes.
export const apart = (minutes: number) => {
  if (!minutes) return "same time";
  const all = Math.abs(minutes);
  const hours = Math.floor(all / 60);
  const left = all % 60;
  const way = minutes > 0 ? " ahead" : " behind";
  if (!hours && left === 30) return `half an hour${way}`;
  if (left === 30) return `${hours}½ hours${way}`;
  if (!left) return `${hours} ${hours === 1 ? "hour" : "hours"}${way}`;
  return `${hours ? `${hours} h ` : ""}${left} min${way}`;
};

// The time somewhere, as its clock shows it.
export const timeIn = (zone: string, date: Date, hours24: boolean) =>
  date.toLocaleTimeString("en-US", {
    timeZone: zone,
    hour: "numeric",
    minute: "2-digit",
    hour12: !hours24,
  });

// When the sun rises and sets in St. John's on that day.
export const sunTimes = (date: Date): [Date, Date] => {
  const { half } = sunAt(date);
  const day = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  return [
    new Date(day + (15.51 - half) * HOUR),
    new Date(day + (15.51 + half) * HOUR),
  ];
};

export const inStJohnsTime = (date: Date, hours24: boolean) =>
  timeIn(ST_JOHNS, date, hours24);

// What is left on a timer: "4:59", or "1:04:59".
export const leftOf = (length: number) => {
  const seconds = Math.ceil(length / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return `${hours ? `${hours}:${pad(minutes)}` : minutes}:${pad(seconds % 60)}`;
};

// How long a stopwatch ran: "01:02.35".
export const ranFor = (length: number) =>
  `${pad(Math.floor(length / MINUTE))}:${pad(
    Math.floor(length / 1000) % 60
  )}.${pad(Math.floor(length / 10) % 100)}`;
