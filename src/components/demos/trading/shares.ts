export interface Share {
  name: string;
  industry: string;
  // The price the sample ends near, in dollars.
  price: number;
  // What the whole company is worth, in billions.
  worth: number;
}

/**
 * The shares in this copy. The real site is offline, and so is the service its
 * prices came from, so these are samples.
 */
export const SHARES: Record<string, Share> = {
  TSLA: {
    name: "Tesla Inc",
    industry: "Automobiles",
    price: 700,
    worth: 660.4,
  },
  AMZN: { name: "Amazon.com Inc", industry: "Retail", price: 120, worth: 95.2 },
  T: {
    name: "AT&T Inc",
    industry: "Telecommunication",
    price: 21,
    worth: 140.7,
  },
  FB: { name: "Facebook Inc", industry: "Media", price: 310, worth: 820.3 },
  AAPL: { name: "Apple Inc", industry: "Technology", price: 150, worth: 910.5 },
};

export const CURRENCIES: [string, string][] = [
  ["USD/CAD", "1.28"],
  ["USD/CDF", "2000.10"],
  ["USD/CHF", "0.92"],
  ["USD/CLP", "850.40"],
  ["USD/CNY", "6.38"],
];

export const COINS: [string, string][] = [
  ["BTC", "33650.34"],
  ["ETH", "2105.60"],
  ["BNB", "310.25"],
  ["ADA", "1.20"],
  ["DOGE", "0.19"],
];

// The trading days in a year.
const YEAR = 252;

export interface Day {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
}

// The same numbers between -0.5 and 0.5 every time, for the same seed.
const randomFrom = (seed: number) => {
  let now = seed;
  return () => {
    now = (now * 48271) % 2147483647;
    return now / 2147483647 - 0.5;
  };
};

// The last trading days before today, without the weekends.
const tradingDays = () => {
  const dates: Date[] = [];
  const date = new Date();
  while (dates.length < YEAR) {
    date.setDate(date.getDate() - 1);
    if (date.getDay() % 6) dates.unshift(new Date(date));
  }
  return dates;
};

const known: Record<string, Day[]> = {};

// A year of sample prices, which climb towards the price of the share.
export const pricesOf = (ticker: string): Day[] => {
  if (known[ticker]) return known[ticker];
  const { price } = SHARES[ticker];
  const seed = Array.from(ticker).reduce(
    (sum, letter) => sum * 31 + letter.charCodeAt(0),
    7
  );
  const random = randomFrom((seed * 48271) % 2147483647);
  let last = price * 0.8;

  known[ticker] = tradingDays().map((date) => {
    const open = last * (1 + random() * 0.012);
    const close =
      open * (1 + random() * 0.05 + ((price - last) / price) * 0.03);
    const high = Math.max(open, close) * (1 + Math.abs(random()) * 0.02);
    const low = Math.min(open, close) * (1 - Math.abs(random()) * 0.02);
    last = close;
    return { date, open, high, low, close };
  });
  return known[ticker];
};

export const priceOf = (ticker: string) =>
  Math.round(pricesOf(ticker)[YEAR - 1].close * 100) / 100;

// The site trades in whole dollars.
export const wholePriceOf = (ticker: string) => Math.floor(priceOf(ticker));
