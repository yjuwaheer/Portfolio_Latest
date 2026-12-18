export const ST_JOHNS = "America/St_Johns";

// The laptop keeps the time of St. John's, wherever its visitor is.
export const inStJohns = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleString("en-US", { timeZone: ST_JOHNS, ...options });

// The time on a clock there. Where there is little room it leaves out AM and PM.
export const clockOf = (date: Date, hours24: boolean, short = false) => {
  const time = inStJohns(date, {
    hour: "numeric",
    minute: "2-digit",
    hour12: !hours24,
  });
  return short ? time.replace(/\s[AP]M$/, "") : time;
};

export interface Month {
  name: string;
  year: number;
  today: number;
  // The day of the week it starts on, where 0 is Sunday.
  first: number;
  days: number;
}

export interface Day {
  year: number;
  // From 0, as a Date counts them.
  month: number;
  day: number;
}

// The day it is there.
export const dayOf = (date: Date): Day => {
  const [month, day, year] = inStJohns(date, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
    .split("/")
    .map(Number);
  return { year, month: month - 1, day };
};

// The hour and minute it is there.
export const minuteOf = (date: Date) => {
  const [hour, minute] = inStJohns(date, {
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  })
    .split(":")
    .map((part) => parseInt(part, 10));
  return (hour % 24) * 60 + minute;
};

// This month there, for the calendars.
export const monthOf = (date: Date): Month => {
  const { year, month: from0, day: today } = dayOf(date);
  const month = from0 + 1;
  const start = new Date(year, month - 1, 1);
  return {
    name: start.toLocaleString("en-US", { month: "long" }),
    year,
    today,
    first: start.getDay(),
    days: new Date(year, month, 0).getDate(),
  };
};
