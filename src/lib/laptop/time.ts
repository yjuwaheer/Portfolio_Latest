// The laptop keeps the time of St. John's, wherever its visitor is.
export const inStJohns = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleString("en-US", { timeZone: "America/St_Johns", ...options });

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

// This month there, for the calendars.
export const monthOf = (date: Date): Month => {
  const [month, today, year] = inStJohns(date, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
    .split("/")
    .map(Number);
  const start = new Date(year, month - 1, 1);
  return {
    name: start.toLocaleString("en-US", { month: "long" }),
    year,
    today,
    first: start.getDay(),
    days: new Date(year, month, 0).getDate(),
  };
};
