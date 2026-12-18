import { timeOf } from "./clock";
import { Day } from "./time";

export interface CalendarEvent extends Day {
  id: string;
  name: string;
  // "14:30", or nothing for all day.
  time: string;
  // A holiday, which nobody can delete.
  holiday?: boolean;
}

// When an event is, from today: its day and how many days away that is.
export interface Coming extends CalendarEvent {
  away: number;
}

const easter = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
};

// The Monday nearest a day.
const nearestMonday = (year: number, month: number, day: number) => {
  const date = new Date(year, month, day);
  const weekday = date.getDay();
  const back = (weekday + 6) % 7;
  const on = (8 - weekday) % 7;
  date.setDate(day + (back <= on ? -back : on));
  return date;
};

// The first Monday of a month is nthDay(year, month, 1, 1).
const nthDay = (year: number, month: number, weekday: number, n: number) => {
  const date = new Date(year, month, 1);
  date.setDate(1 + ((weekday - date.getDay() + 7) % 7) + 7 * (n - 1));
  return date;
};

const HOLIDAYS: Record<number, CalendarEvent[]> = {};

// The holidays of Newfoundland and Labrador in a year.
export const holidaysIn = (year: number): CalendarEvent[] => {
  if (HOLIDAYS[year]) return HOLIDAYS[year];
  const sunday = easter(year);
  const victoria = new Date(year, 4, 24);
  victoria.setDate(24 - ((victoria.getDay() + 6) % 7));
  const days: [Date, string][] = [
    [new Date(year, 0, 1), "New Year’s Day"],
    [nearestMonday(year, 2, 17), "St. Patrick’s Day"],
    [
      new Date(year, sunday.getMonth(), sunday.getDate() - 2),
      "Good Friday",
    ],
    [nearestMonday(year, 3, 23), "St. George’s Day"],
    [victoria, "Victoria Day"],
    [nearestMonday(year, 5, 24), "Discovery Day"],
    [new Date(year, 6, 1), "Memorial Day and Canada Day"],
    [nearestMonday(year, 6, 12), "Orangemen’s Day"],
    [nthDay(year, 7, 3, 1), "Regatta Day, if the weather holds"],
    [nthDay(year, 8, 1, 1), "Labour Day"],
    [nthDay(year, 9, 1, 2), "Thanksgiving"],
    [new Date(year, 10, 11), "Remembrance Day"],
    [new Date(year, 11, 25), "Christmas Day"],
    [new Date(year, 11, 26), "Boxing Day"],
  ];
  HOLIDAYS[year] = days.map(([date, name]) => ({
    id: `h${year}.${date.getMonth()}.${date.getDate()}`,
    year,
    month: date.getMonth(),
    day: date.getDate(),
    time: "",
    name,
    holiday: true,
  }));
  return HOLIDAYS[year];
};

// What is on a day, the holidays first and then by the time.
export const eventsOn = (
  events: CalendarEvent[],
  { year, month, day }: Day
): CalendarEvent[] =>
  [...holidaysIn(year), ...events]
    .filter((event) => event.year === year && event.month === month)
    .filter((event) => event.day === day)
    .sort((a, b) => a.time.localeCompare(b.time));

// A day some days after another.
export const dayAfter = ({ year, month, day }: Day, days: number): Day => {
  const date = new Date(year, month, day + days);
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
  };
};

// What is coming up in the next days, at most a few of them.
export const comingUp = (
  events: CalendarEvent[],
  today: Day,
  days: number,
  most = 3
): Coming[] => {
  const coming: Coming[] = [];
  for (let away = 0; away < days && coming.length < most; away++) {
    eventsOn(events, dayAfter(today, away)).forEach((event) =>
      coming.push({ ...event, away })
    );
  }
  return coming.slice(0, most);
};

// "Today", "Tomorrow", or "Mon, Dec 21".
export const dayWord = (today: Day, away: number) => {
  if (away === 0) return "Today";
  if (away === 1) return "Tomorrow";
  const { year, month, day } = dayAfter(today, away);
  return new Date(year, month, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

// When it is: "Tomorrow, 6:00 PM".
export const whenOf = (event: Coming, today: Day, hours24: boolean) =>
  dayWord(today, event.away) + (event.time ? `, ${timeOf(event.time, hours24)}` : "");

export const dateOf = ({ year, month, day }: Day) => new Date(year, month, day);
